/* =========================================================
   幸远航纺织 · 3D 纱线筒展示（基于 three.js r128）
   - 真实感渲染：Lathe 圆台 + 圆角肩部 + 纸管 + 密集螺旋缠绕纹理
     （颜色贴图 + 由高度图实时计算的法线贴图）+ 纤维绒毛 + 影棚布光与地面阴影
   - 7 种纱线：混纺 / 竹节 / 色纺 / 包芯 / 喷毛 / 彩点 / 花式
   - 鼠标或触摸拖动旋转，支持方向键、双击复位、桌面端缓慢自动旋转
   - 进入视口才初始化，离屏暂停渲染；WebGL 不可用时保留静态海报图
   ========================================================= */
(function () {
  'use strict';
  if (!window.THREE) return;

  var THREE = window.THREE;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  // 真实照片贴图目录（相对本脚本解析，根目录与 /en/ 子目录都适用）
  var ASSET_BASE = (function () {
    var s = document.currentScript && document.currentScript.src;
    if (s && s.indexOf('js/yarn3d.js') !== -1) return s.replace(/js\/yarn3d\.js.*$/, 'assets/img/3d/');
    return 'assets/img/3d/';
  })();

  /* ---------- 几何尺寸（纱线筒） ---------- */
  var TOP_R = 0.5;
  var BOT_R = 0.93;
  var CONE_H = 1.86;
  var H2 = CONE_H / 2;
  var CORNER_B = 0.075;
  var CORNER_T = 0.07;
  var TUBE_R = 0.19;
  var TUBE_BOT = -0.985;
  var TUBE_TOP = 1.09;
  var TUBE_H = TUBE_TOP - TUBE_BOT;
  var TUBE_CY = (TUBE_TOP + TUBE_BOT) / 2;
  var FLOOR_Y = TUBE_BOT - 0.004;
  var TQ = coarse ? 0.75 : 1;          // 纹理尺寸系数（移动端略降分辨率）

  /* ---------- 七种纱线的配色与外观 ---------- */
  var KINDS = {
    blend: {
      seed: 1101, style: 'marl', mode: 'palette',
      base: '#c8cdd2', light: '#f7f9fa', dark: '#69747f', accent: '#51667a',
      palette: ['#aab3bb', '#e9edf0', '#7c8894', '#5e7286', '#f3f5f6', '#8d9aa6'],
      gap: 3.7, slope: 1.12, rough: 0.93, sheen: 0.45, sheenColor: '#ffffff',
      normalScale: 1.15
    },
    slub: {
      seed: 2202, style: 'slub', mode: 'plain',
      base: '#e2d4bc', light: '#fbf3e4', dark: '#957f62', accent: '#7e674b',
      gap: 4.0, slope: 1.05, rough: 0.95, sheen: 0.4, sheenColor: '#fff8ec',
      normalScale: 1.2, slubAmp: 0.024
    },
    colored: {
      seed: 3303, style: 'marl', mode: 'palette',
      base: '#456886', light: '#a3bdd2', dark: '#1b2f43', accent: '#dfcbb0',
      palette: ['#6a8fad', '#a4bdd2', '#dcc7aa', '#2b4a66', '#c48664', '#233b54', '#89abc3'],
      gap: 3.7, slope: 1.12, rough: 0.94, sheen: 0.5, sheenColor: '#cfe0ee',
      normalScale: 1.15
    },
    core: {
      seed: 4404, style: 'smooth', mode: 'plain',
      base: '#ede8de', light: '#fdfbf7', dark: '#a99f90', accent: '#9c9487',
      gap: 3.0, slope: 1.2, rough: 0.7, sheen: 0.6, sheenColor: '#ffffff',
      normalScale: 1.05
    },
    airjet: {
      seed: 5505, style: 'fluffy', mode: 'palette',
      base: '#e3d2ba', light: '#fbf2e2', dark: '#a48c6f', accent: '#e7b7a0',
      palette: ['#e2a98f', '#a8b995', '#bfa9c8', '#f0e2c8', '#cfa984', '#dbbba2'],
      gap: 4.4, slope: 1.0, rough: 1.0, sheen: 0.7, sheenColor: '#fff3df',
      normalScale: 0.95, lumpAmp: 0.016
    },
    fleck: {
      seed: 6606, style: 'fleck', mode: 'plain',
      base: '#ece2cf', light: '#fbf5e8', dark: '#a8987d', accent: '#c9583f',
      palette: ['#cf9a24', '#bf4b33', '#26757c', '#25365c', '#cf7a8c', '#5f8d5a'],
      gap: 3.8, slope: 1.08, rough: 0.95, sheen: 0.4, sheenColor: '#fffaf2',
      normalScale: 1.15, nep3d: 170
    },
    fancy: {
      seed: 7707, style: 'fancy', mode: 'plain',
      base: '#ebdfca', light: '#fbf4e5', dark: '#a08a6d', accent: '#c95f48',
      palette: ['#bf4f38', '#226c72', '#c8922c', '#f0e4cf', '#7d4e6e', '#d47b56', '#4e7098'],
      gap: 4.2, slope: 1.05, rough: 0.96, sheen: 0.45, sheenColor: '#fff8ec',
      normalScale: 1.15, loop3d: 30, bobble3d: 26, slubAmp: 0.014
    }
  };

  /* ---------- 小工具 ---------- */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function toRgb(hex) {
    var c = parseInt(hex.slice(1), 16);
    return [(c >> 16) & 255, (c >> 8) & 255, c & 255];
  }
  function css(rgb, a) {
    if (a == null) return 'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ')';
    return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a + ')';
  }
  function rgba(hex, a) { return css(toRgb(hex), a); }
  function mixArr(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }
  function gray(v) {
    v = Math.round(clamp(v, 0, 255));
    return 'rgb(' + v + ',' + v + ',' + v + ')';
  }
  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function makeRng(seed) {
    var s = seed >>> 0;
    return function () {
      s += 0x6D2B79F5;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function canvasTexture(canvas, opts) {
    opts = opts || {};
    var t = new THREE.CanvasTexture(canvas);
    if (opts.srgb !== false) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    if (opts.wrapS) t.wrapS = opts.wrapS;
    if (opts.wrapT) t.wrapT = opts.wrapT;
    if (opts.repeat) t.repeat.set(opts.repeat[0], opts.repeat[1]);
    return t;
  }
  function prepCfg(cfg) {
    if (cfg.rgb) return;
    cfg.rgb = {
      base: toRgb(cfg.base), light: toRgb(cfg.light), dark: toRgb(cfg.dark),
      palette: (cfg.palette || []).map(toRgb)
    };
  }

  /* ---------- 纹理绘制基础 ---------- */
  // 在画布上画一条线，同时在左右各补一份，保证水平方向无缝衔接
  function wrapLine(ctx, x1, y1, x2, y2, W) {
    for (var k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(x1 + k * W, y1);
      ctx.lineTo(x2 + k * W, y2);
      ctx.stroke();
    }
  }

  function pickThread(rgb, rng, mode, style) {
    var r = rng();
    if (style === 'fluffy') {
      if (r < 0.42) return mixArr(rgb.palette[(rng() * rgb.palette.length) | 0], rgb.light, 0.2 + rng() * 0.4);
      if (r < 0.8) return mixArr(rgb.base, rgb.light, rng() * 0.55);
      return mixArr(rgb.base, rgb.palette[(rng() * rgb.palette.length) | 0], 0.25 + rng() * 0.25);
    }
    if (mode === 'palette') {
      if (r < 0.5) return rgb.palette[(rng() * rgb.palette.length) | 0];
      if (r < 0.72) return mixArr(rgb.base, rgb.light, 0.15 + rng() * 0.6);
      if (r < 0.88) return mixArr(rgb.base, rgb.dark, rng() * 0.42);
      return mixArr(rgb.base, rgb.palette[(rng() * rgb.palette.length) | 0], 0.3 + rng() * 0.3);
    }
    if (r < 0.48) return mixArr(rgb.base, rgb.light, 0.12 + rng() * 0.55);
    if (r < 0.82) return rgb.base;
    return mixArr(rgb.base, rgb.dark, rng() * 0.38);
  }

  // 密集螺旋缠绕的纱线层：每根纱线 = 暗槽 + 分色纱身 + 细微高光，同时写入高度图
  function drawThreadLayer(ctx, hctx, W, H, cfg, rng, slope, gap, scale) {
    var rgb = cfg.rgb;
    var lwBody = gap * 0.66, lwGroove = gap * 0.92, lwRidge = gap * 0.44;
    var segBase = (cfg.style === 'smooth' ? 20 : 15) * scale, segVar = 16 * scale;
    ctx.lineCap = 'round';
    hctx.lineCap = 'round';

    for (var x0 = -slope * H - gap * 2; x0 < W + gap * 2; x0 += gap * (0.94 + rng() * 0.12)) {
      var xa = x0 + (rng() - 0.5) * gap * 0.3;

      // 1) 纱线之间的暗槽（颜色贴图 + 高度图低谷）
      ctx.strokeStyle = css(rgb.dark, 0.24 + rng() * 0.16);
      ctx.lineWidth = lwGroove;
      wrapLine(ctx, xa + gap * 0.33, -8, xa + gap * 0.33 + slope * (H + 16), H + 8, W);
      hctx.strokeStyle = gray(38 + rng() * 30);
      hctx.lineWidth = lwGroove * 0.85;
      wrapLine(hctx, xa + gap * 0.33, -8, xa + gap * 0.33 + slope * (H + 16), H + 8, W);

      // 2) 纱身：分段绘制，让每一段纱线有独立的色泽深浅
      var y = -8 - rng() * 12;
      while (y < H + 8) {
        var seg = segBase + rng() * segVar;
        var col = pickThread(rgb, rng, cfg.mode, cfg.style);
        ctx.strokeStyle = css(col, (cfg.style === 'smooth' ? 0.55 : 0.68) + rng() * 0.28);
        ctx.lineWidth = lwBody * (0.86 + rng() * 0.3);
        wrapLine(ctx, xa + slope * y, y, xa + slope * (y + seg + 1), y + seg + 1, W);
        hctx.strokeStyle = gray(170 + rng() * 62);
        hctx.lineWidth = lwRidge * (0.85 + rng() * 0.3);
        wrapLine(hctx, xa + slope * y, y, xa + slope * (y + seg + 1), y + seg + 1, W);
        y += seg;
      }

      // 3) 纱线顶部极淡的丝光
      if (rng() < 0.75) {
        ctx.strokeStyle = css(rgb.light, 0.06 + rng() * 0.1);
        ctx.lineWidth = 1.0 * scale;
        var ox = xa - gap * 0.15;
        wrapLine(ctx, ox, -8, ox + slope * (H + 16), H + 8, W);
      }
    }
  }

  // 表面短纤维：沿缠绕方向随机飘散，增加毛羽感；heightMode 时写入高度图
  function drawFiberOverlay(ctx, W, H, cfg, rng, slope, scale, count, alphaMul, heightMode) {
    var rgb = cfg.rgb;
    var ang0 = Math.atan2(1, slope);
    var fluffy = cfg.style === 'fluffy';
    ctx.lineCap = 'round';
    for (var i = 0; i < count; i++) {
      var x = rng() * W, y = rng() * H;
      var ang = ang0 + (rng() - 0.5) * (fluffy ? 1.15 : 0.65);
      var len = (fluffy ? 12 + rng() * 34 : 6 + rng() * 22) * scale;
      var dx = Math.cos(ang) * len, dy = Math.sin(ang) * len;
      if (heightMode) {
        var hv = rng() < 0.5 ? 210 + rng() * 35 : 55 + rng() * 35;
        ctx.strokeStyle = css([hv, hv, hv], (0.22 + rng() * 0.34) * alphaMul);
      } else {
        var r = rng(), col;
        if (r < 0.45) col = rgb.light;
        else if (r < 0.72) col = rgb.base;
        else if (r < 0.9) col = rgb.dark;
        else col = rgb.palette.length ? rgb.palette[(rng() * rgb.palette.length) | 0] : rgb.base;
        ctx.strokeStyle = css(col, (0.1 + rng() * 0.24) * alphaMul);
      }
      ctx.lineWidth = (0.6 + rng() * 0.9) * scale;
      wrapLine(ctx, x, y, x + dx, y + dy, W);
    }
  }

  // 竹节纱：粗节（颜色 + 高度）
  function drawSlubOverlay(ctx, hctx, W, H, cfg, rng, slope, gap, scale) {
    var rgb = cfg.rgb;
    var ang0 = Math.atan2(1, slope);
    for (var i = 0; i < 56; i++) {
      var x = rng() * W, y = rng() * H;
      var len = (15 + rng() * 32) * scale, th = gap * (0.68 + rng() * 0.5);
      var rot = ang0 + (rng() - 0.5) * 0.12;
      var bodyCol = mixArr(rgb.base, rgb.light, 0.32 + rng() * 0.4);
      for (var k = -1; k <= 1; k++) {
        ctx.save();
        ctx.translate(x + k * W, y); ctx.rotate(rot);
        ctx.fillStyle = css(rgb.dark, 0.28);
        ctx.beginPath(); ctx.ellipse(1.6 * scale, 2.2 * scale, len, th * 1.05, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = css(bodyCol, 0.9);
        ctx.beginPath(); ctx.ellipse(0, 0, len, th, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = css(rgb.light, 0.28);
        ctx.beginPath(); ctx.ellipse(-len * 0.2, -th * 0.35, len * 0.6, th * 0.3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = css(rgb.dark, 0.2); ctx.lineWidth = 1.0 * scale;
        for (var j = -1; j <= 1; j++) {
          ctx.beginPath(); ctx.moveTo(-len * 0.8, j * th * 0.42); ctx.lineTo(len * 0.8, j * th * 0.42 + 1.5 * scale); ctx.stroke();
        }
        ctx.restore();
        hctx.save();
        hctx.translate(x + k * W, y); hctx.rotate(rot);
        hctx.fillStyle = 'rgba(235,235,235,0.35)';
        hctx.beginPath(); hctx.ellipse(0, 0, len * 1.08, th * 1.12, 0, 0, Math.PI * 2); hctx.fill();
        hctx.fillStyle = 'rgba(248,248,248,0.8)';
        hctx.beginPath(); hctx.ellipse(0, 0, len * 0.9, th * 0.86, 0, 0, Math.PI * 2); hctx.fill();
        hctx.restore();
      }
    }
  }

  // 彩点纱：彩色颗粒（颜色 + 高度）
  function drawFleckOverlay(ctx, hctx, W, H, cfg, rng, scale, circleMode) {
    var pal = cfg.rgb.palette;
    var i, k, x, y, r, col;
    function copies(fn) {
      for (var kk = -1; kk <= 1; kk++) {
        if (circleMode) { fn(0, 0, 0); break; }
        fn(kk * W, 0, kk);
      }
    }
    // 细碎小点
    for (i = 0; i < 460; i++) {
      x = rng() * W; y = rng() * H; r = (0.7 + rng() * 1.3) * scale;
      col = pal[(rng() * pal.length) | 0];
      copies(function (ox) {
        ctx.fillStyle = css(col, 0.55 + rng() * 0.35);
        ctx.beginPath(); ctx.arc(x + ox, y, r, 0, Math.PI * 2); ctx.fill();
        if (hctx) {
          hctx.fillStyle = 'rgba(225,225,225,0.55)';
          hctx.beginPath(); hctx.arc(x + ox, y, r * 0.9, 0, Math.PI * 2); hctx.fill();
        }
      });
    }
    // 明显的彩点颗粒
    for (i = 0; i < 230; i++) {
      x = rng() * W; y = rng() * H; r = (1.8 + rng() * 2.8) * scale;
      col = pal[(rng() * pal.length) | 0];
      var rot = rng() * Math.PI;
      copies(function (ox) {
        ctx.save(); ctx.translate(x + ox, y); ctx.rotate(rot);
        ctx.fillStyle = 'rgba(59,47,34,0.22)';
        ctx.beginPath(); ctx.ellipse(0.9 * scale, 1.3 * scale, r * 1.35, r * 0.95, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = css(col, 0.96);
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.3, r * 0.88, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.24)';
        ctx.beginPath(); ctx.ellipse(-r * 0.32, -r * 0.26, r * 0.48, r * 0.28, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        if (hctx) {
          hctx.save(); hctx.translate(x + ox, y); hctx.rotate(rot);
          hctx.fillStyle = 'rgba(242,242,242,0.8)';
          hctx.beginPath(); hctx.ellipse(0, 0, r * 1.22, r * 0.85, 0, 0, Math.PI * 2); hctx.fill();
          hctx.restore();
        }
      });
    }
  }

  // 花式纱：多色粗节段 + 圈圈（颜色 + 高度）
  function drawFancyOverlay(ctx, hctx, W, H, cfg, rng, slope, gap, scale) {
    var rgb = cfg.rgb, pal = rgb.palette;
    var cols = pal.length ? pal : [rgb.accent];
    var i, k;
    ctx.lineCap = 'round'; hctx.lineCap = 'round';
    // 多色粗节段（沿缠绕方向，带合股捻纹与柔和明暗）
    for (i = 0; i < 150; i++) {
      var x0 = -slope * H + rng() * (W + slope * H);
      var y0 = rng() * H;
      var segLen = (18 + rng() * 44) * scale;
      var w = gap * (1.05 + rng() * 0.6);
      var raw = cols[(rng() * cols.length) | 0];
      var col = mixArr(raw, rgb.base, 0.04 + rng() * 0.07);
      var xa = x0 + slope * y0, xb = xa + slope * segLen;
      for (k = -1; k <= 1; k++) {
        ctx.strokeStyle = css(rgb.dark, 0.22); ctx.lineWidth = w * 1.12;
        wrapLine(ctx, xa + k * W + 1.2 * scale, y0 + 1.3 * scale, xb + k * W + 1.2 * scale, y0 + segLen + 1.3 * scale, W);
        ctx.strokeStyle = css(col, 0.93); ctx.lineWidth = w;
        wrapLine(ctx, xa + k * W, y0, xb + k * W, y0 + segLen, W);
        // 捻纹：一深一浅两条细线
        ctx.strokeStyle = css(mixArr(col, rgb.dark, 0.4), 0.42); ctx.lineWidth = w * 0.17;
        wrapLine(ctx, xa + k * W - w * 0.14, y0, xb + k * W - w * 0.14, y0 + segLen, W);
        ctx.strokeStyle = css(mixArr(col, rgb.light, 0.45), 0.4); ctx.lineWidth = w * 0.15;
        wrapLine(ctx, xa + k * W + w * 0.16, y0, xb + k * W + w * 0.16, y0 + segLen, W);
        ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = w * 0.2;
        wrapLine(ctx, xa + k * W - w * 0.3, y0, xb + k * W - w * 0.3, y0 + segLen, W);
        hctx.strokeStyle = 'rgba(238,238,238,0.8)'; hctx.lineWidth = w * 0.86;
        wrapLine(hctx, xa + k * W, y0, xb + k * W, y0 + segLen, W);
      }
    }
    // 圈圈标记（未闭合的弧线，更像绕在筒面上的线圈）
    for (i = 0; i < 52; i++) {
      var lx = rng() * W, ly = rng() * H, r = (4.5 + rng() * 4.5) * scale;
      var lc = cols[(rng() * cols.length) | 0];
      var a0 = rng() * Math.PI * 2, sweep = Math.PI * (1.1 + rng() * 0.7);
      for (k = -1; k <= 1; k++) {
        ctx.strokeStyle = css(lc, 0.9); ctx.lineWidth = (2.2 + rng() * 0.9) * scale;
        ctx.beginPath(); ctx.arc(lx + k * W, ly, r, a0, a0 + sweep); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 0.9 * scale;
        ctx.beginPath(); ctx.arc(lx + k * W - 0.8 * scale, ly - 0.8 * scale, r * 0.66, a0 + 0.2, a0 + sweep * 0.8); ctx.stroke();
        hctx.strokeStyle = 'rgba(242,242,242,0.7)'; hctx.lineWidth = 2.0 * scale;
        hctx.beginPath(); hctx.arc(lx + k * W, ly, r, a0, a0 + sweep); hctx.stroke();
      }
    }
  }

  // 喷毛纱：柔和云雾状色晕
  function drawFluffyOverlay(ctx, W, H, cfg, rng, scale) {
    var pal = cfg.rgb.palette;
    for (var i = 0; i < 150; i++) {
      var x = rng() * W, y = rng() * H, r = (12 + rng() * 28) * scale;
      var c = pal.length ? pal[(rng() * pal.length) | 0] : cfg.rgb.base;
      for (var k = -1; k <= 1; k++) {
        var g = ctx.createRadialGradient(x + k * W, y, 0, x + k * W, y, r);
        g.addColorStop(0, css(c, 0.13));
        g.addColorStop(1, css(c, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x + k * W, y, r, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  /* ---------- 高度图 → 法线贴图 ---------- */
  function heightToNormal(hcanvas, strength) {
    var W = hcanvas.width, H = hcanvas.height;
    var src = hcanvas.getContext('2d').getImageData(0, 0, W, H).data;
    var out = makeCanvas(W, H);
    var octx = out.getContext('2d');
    var img = octx.createImageData(W, H);
    var d = img.data;
    for (var y = 0; y < H; y++) {
      var yUp = y > 0 ? y - 1 : 0;
      var yDn = y < H - 1 ? y + 1 : H - 1;
      var row = y * W, rowUp = yUp * W, rowDn = yDn * W;
      for (var x = 0; x < W; x++) {
        var xL = x > 0 ? x - 1 : W - 1;
        var xR = x < W - 1 ? x + 1 : 0;
        var dx = (src[(row + xR) * 4] - src[(row + xL) * 4]) / 255;
        var dy = (src[(rowDn + x) * 4] - src[(rowUp + x) * 4]) / 255;
        var nx = -dx * strength, ny = dy * strength, nz = 1;
        var il = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
        var i4 = (row + x) * 4;
        d[i4] = (nx * il * 0.5 + 0.5) * 255;
        d[i4 + 1] = (ny * il * 0.5 + 0.5) * 255;
        d[i4 + 2] = (nz * il * 0.5 + 0.5) * 255;
        d[i4 + 3] = 255;
      }
    }
    octx.putImageData(img, 0, 0);
    return out;
  }

  /* ---------- 贴图：筒身 ---------- */
  function makeBodyMaps(cfg) {
    var W = Math.round(1024 * TQ), H = Math.round(512 * TQ);
    var c = makeCanvas(W, H), ctx = c.getContext('2d');
    var hc = makeCanvas(W, H), hctx = hc.getContext('2d');
    var rng = makeRng(cfg.seed);
    var rgb = cfg.rgb, slope = cfg.slope, scale = TQ, gap = cfg.gap * TQ;
    var i, k;

    ctx.fillStyle = cfg.base; ctx.fillRect(0, 0, W, H);
    hctx.fillStyle = gray(120); hctx.fillRect(0, 0, W, H);

    // 大尺度色晕（避免整体死板）
    for (i = 0; i < 26; i++) {
      var bx = rng() * W, by = rng() * H, br = (70 + rng() * 130) * scale;
      var bc = rng() < 0.5 ? rgb.light : rgb.dark, ba = 0.04 + rng() * 0.05;
      for (k = -1; k <= 1; k++) {
        var g = ctx.createRadialGradient(bx + k * W, by, 0, bx + k * W, by, br);
        g.addColorStop(0, css(bc, ba)); g.addColorStop(1, css(bc, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx + k * W, by, br, 0, Math.PI * 2); ctx.fill();
      }
    }
    // 高度图的柔和起伏
    for (i = 0; i < 14; i++) {
      var hx = rng() * W, hy = rng() * H, hr = (80 + rng() * 140) * scale;
      var hv = rng() < 0.5 ? 150 : 95;
      for (k = -1; k <= 1; k++) {
        var g2 = hctx.createRadialGradient(hx + k * W, hy, 0, hx + k * W, hy, hr);
        g2.addColorStop(0, 'rgba(' + hv + ',' + hv + ',' + hv + ',0.25)');
        g2.addColorStop(1, 'rgba(' + hv + ',' + hv + ',' + hv + ',0)');
        hctx.fillStyle = g2; hctx.beginPath(); hctx.arc(hx + k * W, hy, hr, 0, Math.PI * 2); hctx.fill();
      }
    }

    // 主缠绕层
    drawThreadLayer(ctx, hctx, W, H, cfg, rng, slope, gap, scale);

    // 风格叠加
    if (cfg.style === 'slub') drawSlubOverlay(ctx, hctx, W, H, cfg, rng, slope, gap, scale);
    if (cfg.style === 'fleck') drawFleckOverlay(ctx, hctx, W, H, cfg, rng, scale, false);
    if (cfg.style === 'fancy') drawFancyOverlay(ctx, hctx, W, H, cfg, rng, slope, gap, scale);
    if (cfg.style === 'fluffy') drawFluffyOverlay(ctx, W, H, cfg, rng, scale);

    // 表面纤维（颜色 + 高度）
    var fiberCount = cfg.style === 'fluffy' ? 3400 : (cfg.style === 'smooth' ? 900 : 1900);
    drawFiberOverlay(ctx, W, H, cfg, rng, slope, scale, fiberCount, cfg.style === 'fluffy' ? 1.0 : 0.55, false);
    drawFiberOverlay(hctx, W, H, cfg, rng, slope, scale, 700, 0.35, true);

    // 上下边缘的柔和环境遮蔽（画布顶部 = 筒顶）
    var vg = ctx.createLinearGradient(0, 0, 0, H);
    vg.addColorStop(0, 'rgba(50,38,26,0.20)');
    vg.addColorStop(0.06, 'rgba(50,38,26,0.04)');
    vg.addColorStop(0.16, 'rgba(50,38,26,0)');
    vg.addColorStop(0.78, 'rgba(50,38,26,0)');
    vg.addColorStop(1, 'rgba(40,30,20,0.24)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

    var map = canvasTexture(c, { wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping });
    var normalMap = canvasTexture(heightToNormal(hc, 2.0), { srgb: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping });
    return { map: map, normalMap: normalMap };
  }

  /* ---------- 贴图：顶面 / 底面 ---------- */
  function makeCapMaps(cfg) {
    var S = Math.round(512 * TQ);
    var c = makeCanvas(S, S), ctx = c.getContext('2d');
    var hc = makeCanvas(S, S), hctx = hc.getContext('2d');
    var rng = makeRng(cfg.seed + 77);
    var rgb = cfg.rgb, scale = TQ;
    var i, k, cx = S / 2, cy = S / 2;

    ctx.fillStyle = cfg.base; ctx.fillRect(0, 0, S, S);
    hctx.fillStyle = gray(120); hctx.fillRect(0, 0, S, S);

    for (i = 0; i < 10; i++) {
      var bx = rng() * S, by = rng() * S, br = (50 + rng() * 90) * scale;
      var bc = rng() < 0.5 ? rgb.light : rgb.dark;
      var g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      g.addColorStop(0, css(bc, 0.05)); g.addColorStop(1, css(bc, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    }

    // 一圈圈同心缠绕的纱线
    ctx.lineCap = 'round'; hctx.lineCap = 'round';
    var rMin = S * 0.085, rMax = S * 0.52;
    for (var r = rMin; r < rMax; r += (2.3 + rng() * 1.3) * scale) {
      var start = rng() * Math.PI * 2;
      var sweep = Math.PI * (1.1 + rng() * 0.95);
      var jx = (rng() - 0.5) * 1.6 * scale, jy = (rng() - 0.5) * 1.6 * scale;
      ctx.strokeStyle = css(rgb.dark, 0.22 + rng() * 0.16);
      ctx.lineWidth = 2.6 * scale;
      ctx.beginPath(); ctx.arc(cx + jx + 1.2 * scale, cy + jy + 1.2 * scale, r, start, start + sweep); ctx.stroke();
      hctx.strokeStyle = gray(55 + rng() * 35);
      hctx.lineWidth = 2.2 * scale;
      hctx.beginPath(); hctx.arc(cx + jx + 1.0 * scale, cy + jy + 1.0 * scale, r, start, start + sweep); hctx.stroke();

      var col = pickThread(rgb, rng, cfg.mode, cfg.style);
      ctx.strokeStyle = css(col, 0.72 + rng() * 0.24);
      ctx.lineWidth = 2.0 * scale;
      ctx.beginPath(); ctx.arc(cx + jx, cy + jy, r, start, start + sweep); ctx.stroke();
      hctx.strokeStyle = gray(178 + rng() * 55);
      hctx.lineWidth = 1.5 * scale;
      hctx.beginPath(); hctx.arc(cx + jx, cy + jy, r, start, start + sweep); hctx.stroke();

      if (rng() < 0.6) {
        ctx.strokeStyle = css(rgb.light, 0.1 + rng() * 0.1);
        ctx.lineWidth = 0.9 * scale;
        ctx.beginPath(); ctx.arc(cx + jx - 0.8 * scale, cy + jy - 0.8 * scale, r, start, start + sweep); ctx.stroke();
      }
    }

    // 顶面的彩点 / 花式细节
    if (cfg.style === 'fleck') drawFleckOverlay(ctx, hctx, S, S, cfg, rng, scale, true);
    if (cfg.style === 'fancy') {
      var cols = rgb.palette.length ? rgb.palette : [rgb.accent];
      for (i = 0; i < 26; i++) {
        var ang = rng() * Math.PI * 2;
        var rr = rMin + rng() * (rMax - rMin);
        var arcLen = 0.25 + rng() * 0.5;
        var lc = cols[(rng() * cols.length) | 0];
        ctx.strokeStyle = css(lc, 0.92); ctx.lineWidth = 5.5 * scale;
        ctx.beginPath(); ctx.arc(cx, cy, rr, ang, ang + arcLen); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.2 * scale;
        ctx.beginPath(); ctx.arc(cx, cy, rr - 1.4 * scale, ang, ang + arcLen); ctx.stroke();
        hctx.strokeStyle = 'rgba(240,240,240,0.8)'; hctx.lineWidth = 4.2 * scale;
        hctx.beginPath(); hctx.arc(cx, cy, rr, ang, ang + arcLen); hctx.stroke();
      }
    }

    drawFiberOverlay(ctx, S, S, cfg, rng, 1, scale, 700, 0.7, false);

    // 内圈（纸管处）与外圈（肩部）的柔和遮蔽
    var rg = ctx.createRadialGradient(cx, cy, rMin, cx, cy, rMax);
    rg.addColorStop(0, 'rgba(40,30,20,0.20)');
    rg.addColorStop(0.12, 'rgba(40,30,20,0.02)');
    rg.addColorStop(0.85, 'rgba(40,30,20,0)');
    rg.addColorStop(1, 'rgba(40,30,20,0.16)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, S, S);

    var map = canvasTexture(c, {});
    var normalMap = canvasTexture(heightToNormal(hc, 1.7), { srgb: false });
    return { map: map, normalMap: normalMap };
  }

  /* ---------- 贴图：纸管 / 阴影 / 绒毛 ---------- */
  function makeCardboardTexture() {
    var W = 256, H = 512;
    var c = makeCanvas(W, H), ctx = c.getContext('2d');
    var rng = makeRng(9001);
    ctx.fillStyle = '#bd9163'; ctx.fillRect(0, 0, W, H);
    // 纸纤维（竖向）
    for (var i = 0; i < 700; i++) {
      var x = rng() * W, y = rng() * H, len = 16 + rng() * 70;
      ctx.strokeStyle = rng() < 0.5 ? 'rgba(255,238,210,' + (0.05 + rng() * 0.08) + ')' : 'rgba(70,45,20,' + (0.05 + rng() * 0.08) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rng() - 0.5) * 5, y + len); ctx.stroke();
    }
    // 纸管分层环带
    for (var yb = 0; yb < H; yb += 9 + rng() * 8) {
      ctx.strokeStyle = 'rgba(70,45,20,0.06)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(0, yb); ctx.lineTo(W, yb); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,215,0.06)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, yb + 1.6); ctx.lineTo(W, yb + 1.6); ctx.stroke();
    }
    // 螺旋接缝
    var y0 = H * 0.22;
    for (var k = -1; k <= 1; k++) {
      ctx.strokeStyle = 'rgba(70,45,20,0.34)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, y0 + k * H); ctx.lineTo(W, y0 + k * H + H * 0.42); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,215,0.24)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, y0 + k * H + 2.2); ctx.lineTo(W, y0 + k * H + H * 0.42 + 2.2); ctx.stroke();
    }
    // 上下边缘
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(60,38,16,0.35)');
    g.addColorStop(0.04, 'rgba(60,38,16,0)');
    g.addColorStop(0.96, 'rgba(60,38,16,0)');
    g.addColorStop(1, 'rgba(60,38,16,0.35)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    return canvasTexture(c, { wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping });
  }

  function makeShadowTexture() {
    var S = 512;
    var c = makeCanvas(S, S), ctx = c.getContext('2d');
    // 投射阴影（略偏右上，与左上主光一致；渐变在画布内收束，避免出现硬边）
    ctx.save();
    ctx.translate(S * 0.525, S * 0.485); ctx.scale(1.1, 0.84);
    var g = ctx.createRadialGradient(0, 0, S * 0.06, 0, 0, S * 0.40);
    g.addColorStop(0, 'rgba(48,36,22,0.30)');
    g.addColorStop(0.45, 'rgba(48,36,22,0.14)');
    g.addColorStop(0.8, 'rgba(48,36,22,0.035)');
    g.addColorStop(1, 'rgba(48,36,22,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, S * 0.40, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // 接触阴影（筒底正下方）
    ctx.save();
    ctx.translate(S * 0.5, S * 0.5); ctx.scale(1.0, 0.9);
    var g2 = ctx.createRadialGradient(0, 0, S * 0.04, 0, 0, S * 0.26);
    g2.addColorStop(0, 'rgba(30,22,12,0.5)');
    g2.addColorStop(0.55, 'rgba(30,22,12,0.2)');
    g2.addColorStop(1, 'rgba(30,22,12,0)');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, 0, S * 0.26, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return canvasTexture(c, {});
  }

  // 影棚环境立方体贴图（柔和的环境反射与补光）
  function makeEnvCube() {
    var S = 128;
    var defs = [
      { bg: ['#6f6a63', '#8d877e'], box: [0.5, 0.45, 0.55, 'rgba(255,250,240,0.5)'] },   // +X
      { bg: ['#e6dfd3', '#f7f2e8'], box: [0.5, 0.5, 0.7, 'rgba(255,255,252,0.9)'] },     // -X
      { bg: ['#fffdf8', '#efe8dc'], box: [0.5, 0.5, 0.65, 'rgba(255,255,255,0.95)'] },   // +Y
      { bg: ['#8b7f6f', '#6d6457'], box: null },                                         // -Y
      { bg: ['#b9b1a4', '#d8d0c2'], box: [0.35, 0.3, 0.5, 'rgba(255,250,240,0.75)'] },   // +Z
      { bg: ['#5e5a54', '#76716a'], box: null }                                          // -Z
    ];
    var faces = [];
    for (var i = 0; i < 6; i++) {
      var cv = makeCanvas(S, S), ctx = cv.getContext('2d');
      var g = ctx.createLinearGradient(0, 0, 0, S);
      g.addColorStop(0, defs[i].bg[0]); g.addColorStop(1, defs[i].bg[1]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
      var b = defs[i].box;
      if (b) {
        var bx = b[0] * S, by = b[1] * S, br = b[2] * S;
        var rg = ctx.createRadialGradient(bx, by, 0, bx, by, br);
        rg.addColorStop(0, b[3]); rg.addColorStop(0.55, 'rgba(255,252,245,0.28)'); rg.addColorStop(1, 'rgba(255,252,245,0)');
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      }
      faces.push(cv);
    }
    var tex = new THREE.CubeTexture(faces);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  /* ---------- 几何：带圆角肩部的纱线筒 ---------- */
  function yarnRadiusAt(y) {
    var t = clamp((y + H2) / CONE_H, 0, 1);
    var r = BOT_R + (TOP_R - BOT_R) * t;
    var ts = clamp((y + H2 - CORNER_B) / (CONE_H - CORNER_B - CORNER_T), 0, 1);
    return r + Math.sin(Math.PI * ts) * 0.015;
  }

  function displaceGeometry(geo, cfg) {
    var rng = makeRng(cfg.seed + 9);
    var slubs = [];
    var nSlub = cfg.slubAmp ? 22 : 0;
    for (var s = 0; s < nSlub; s++) {
      slubs.push({
        a: rng() * Math.PI * 2, y: (rng() - 0.5) * (CONE_H - 0.5),
        amp: cfg.slubAmp * (0.6 + rng() * 0.8),
        sa: 0.16 + rng() * 0.14, sy: 0.07 + rng() * 0.07
      });
    }
    var pos = geo.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      var r = Math.sqrt(x * x + z * z);
      if (r < 0.02 || Math.abs(y) > H2 - 0.03) continue;
      var a = Math.atan2(z, x);
      var d = Math.sin(a * 3 + y * 4.3) * 0.0035 + Math.sin(a * 5 - y * 7.1 + 1.3) * 0.0022;
      if (cfg.lumpAmp) d += Math.sin(a * 4 + y * 9.0) * cfg.lumpAmp * 0.5 + Math.sin(a * 7 - y * 5.2) * cfg.lumpAmp * 0.35;
      for (var k = 0; k < slubs.length; k++) {
        var sl = slubs[k];
        var da = Math.atan2(Math.sin(a - sl.a), Math.cos(a - sl.a));
        var dy = y - sl.y;
        var q = (da * da) / (sl.sa * sl.sa) + (dy * dy) / (sl.sy * sl.sy);
        if (q < 5) d += sl.amp * Math.exp(-q);
      }
      var f = (r + d) / r;
      pos.setX(i, x * f); pos.setZ(i, z * f);
    }
    pos.needsUpdate = true;
  }

  function buildYarnGeometry(cfg) {
    var pts = [];
    var yb = -H2 + CORNER_B, yt = H2 - CORNER_T;
    var i, t, y, r, a;
    // 底部圆角
    for (i = 0; i <= 6; i++) {
      a = -Math.PI / 2 + (i / 6) * (Math.PI / 2);
      pts.push(new THREE.Vector2(BOT_R - CORNER_B + Math.cos(a) * CORNER_B, -H2 + CORNER_B + Math.sin(a) * CORNER_B));
    }
    // 筒身（略带外鼓的锥面）
    for (i = 1; i < 40; i++) {
      t = i / 40;
      y = yb + (yt - yb) * t;
      r = BOT_R + (TOP_R - BOT_R) * ((y + H2) / CONE_H);
      r += Math.sin(Math.PI * t) * 0.015;
      pts.push(new THREE.Vector2(r, y));
    }
    // 顶部圆角
    for (i = 0; i <= 6; i++) {
      a = (i / 6) * (Math.PI / 2);
      pts.push(new THREE.Vector2(TOP_R - CORNER_T + Math.cos(a) * CORNER_T, H2 - CORNER_T + Math.sin(a) * CORNER_T));
    }
    var geo = new THREE.LatheGeometry(pts, 112);
    displaceGeometry(geo, cfg);
    geo.computeVertexNormals();
    return geo;
  }

  /* ---------- 立体彩点 / 立体圈圈 / 立体毛粒 ---------- */
  function surfacePoint(a, y, offset) {
    var r = yarnRadiusAt(y) + offset;
    return { x: Math.cos(a) * r, y: y, z: Math.sin(a) * r, nx: Math.cos(a), nz: Math.sin(a), r: r };
  }

  // 彩点：压扁并贴合筒面，像嵌在纱线里的彩色纤维粒
  function buildNeps(cfg) {
    var rng = makeRng(cfg.seed + 21);
    var count = cfg.nep3d;
    var geo = new THREE.SphereGeometry(1, 10, 8);
    var mat = new THREE.MeshStandardMaterial({ roughness: 0.97, metalness: 0, envMapIntensity: 0.25 });
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    var dummy = new THREE.Object3D(), col = new THREE.Color();
    for (var i = 0; i < count; i++) {
      var a = rng() * Math.PI * 2;
      var y = -H2 + CORNER_B + rng() * (CONE_H - CORNER_B - CORNER_T);
      var p = surfacePoint(a, y, -0.004);
      dummy.position.set(p.x, p.y, p.z);
      dummy.up.set(0, 1, 0);
      dummy.lookAt(p.x + p.nx, p.y + (rng() - 0.5) * 0.12, p.z + p.nz);
      dummy.rotateZ(rng() * Math.PI);
      var s = 0.008 + rng() * 0.011;
      dummy.scale.set(s * 1.55, s * 1.05, s * 0.6);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      col.set(cfg.palette[(rng() * cfg.palette.length) | 0]).multiplyScalar(0.8);
      mesh.setColorAt(i, col);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return mesh;
  }

  // 花式纱：立体圈圈
  function buildLoops(cfg) {
    var rng = makeRng(cfg.seed + 31);
    var count = cfg.loop3d;
    var geo = new THREE.TorusGeometry(1, 0.14, 6, 18);
    var mat = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, envMapIntensity: 0.15 });
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    var dummy = new THREE.Object3D(), col = new THREE.Color();
    for (var i = 0; i < count; i++) {
      var a = rng() * Math.PI * 2;
      var y = -H2 + CORNER_B + rng() * (CONE_H - CORNER_B - CORNER_T);
      var p = surfacePoint(a, y, 0.001);
      dummy.position.set(p.x, p.y, p.z);
      dummy.up.set(0, 1, 0);
      dummy.lookAt(p.x + p.nx, p.y + (rng() - 0.5) * 0.9, p.z + p.nz);
      dummy.rotateZ(rng() * Math.PI);
      var s = 0.026 + rng() * 0.03;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      col.set(cfg.palette[(rng() * cfg.palette.length) | 0]).multiplyScalar(0.82);
      mesh.setColorAt(i, col);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return mesh;
  }

  // 花式纱：立体毛粒
  function buildBobbles(cfg) {
    var rng = makeRng(cfg.seed + 41);
    var count = cfg.bobble3d;
    var geo = new THREE.SphereGeometry(1, 12, 10);
    var mat = new THREE.MeshStandardMaterial({ roughness: 0.97, metalness: 0, envMapIntensity: 0.25 });
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    var dummy = new THREE.Object3D(), col = new THREE.Color();
    for (var i = 0; i < count; i++) {
      var a = rng() * Math.PI * 2;
      var y = -H2 + CORNER_B + rng() * (CONE_H - CORNER_B - CORNER_T);
      var p = surfacePoint(a, y, 0.004);
      dummy.position.set(p.x, p.y, p.z);
      dummy.up.set(0, 1, 0);
      dummy.lookAt(p.x + p.nx, p.y + (rng() - 0.5) * 0.3, p.z + p.nz);
      dummy.rotateZ(rng() * Math.PI);
      var s = 0.018 + rng() * 0.02;
      dummy.scale.set(s * 1.2, s * 0.95, s * 0.8);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      col.set(cfg.palette[(rng() * cfg.palette.length) | 0]).multiplyScalar(0.9);
      mesh.setColorAt(i, col);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return mesh;
  }

  /* ---------- 资源缓存 ---------- */
  var ASSETS = {};
  var SHARED = null;

  function getShared() {
    if (SHARED) return SHARED;
    var card = makeCardboardTexture();
    SHARED = {
      cardboard: card,
      shadow: makeShadowTexture(),
      env: makeEnvCube(),
      tubeGeo: new THREE.CylinderGeometry(TUBE_R, TUBE_R, TUBE_H, 48, 1, true),
      tubeMat: new THREE.MeshStandardMaterial({ map: card, roughness: 0.9, metalness: 0, envMapIntensity: 0.35 }),
      tubeInnerGeo: new THREE.CylinderGeometry(TUBE_R - 0.034, TUBE_R - 0.034, TUBE_H, 36, 1, true),
      tubeInnerMat: new THREE.MeshStandardMaterial({ color: 0x3a2819, roughness: 1, metalness: 0, side: THREE.BackSide }),
      holeGeo: new THREE.CircleGeometry(TUBE_R - 0.034, 32),
      holeMat: new THREE.MeshBasicMaterial({ color: 0x140e08 }),
      lipGeo: new THREE.RingGeometry(TUBE_R - 0.034, TUBE_R + 0.001, 40),
      lipMat: new THREE.MeshStandardMaterial({ color: 0xdcbd90, roughness: 0.92, metalness: 0 }),
      shadowGeo: new THREE.CircleGeometry(2.6, 48),
      shadowMat: new THREE.MeshBasicMaterial({ map: makeShadowTexture(), transparent: true, depthWrite: false, opacity: 0.95 })
    };
    SHARED.shadowMat.map = SHARED.shadow;
    return SHARED;
  }

  function makeYarnMat(maps, cfg) {
    var mat = new THREE.MeshPhysicalMaterial({
      color: maps ? 0xffffff : new THREE.Color(cfg.base),
      map: maps ? maps.map : null, normalMap: maps ? maps.normalMap : null,
      normalScale: new THREE.Vector2(cfg.normalScale || 1, cfg.normalScale || 1),
      roughness: cfg.rough, metalness: 0, envMapIntensity: 0.4
    });
    // r128 中 sheen 是颜色（vec3 均匀量），用亮度控制强度
    if ('sheen' in mat) {
      mat.sheen = new THREE.Color(cfg.sheenColor || cfg.light).multiplyScalar(cfg.sheen || 0.4);
    }
    return mat;
  }

  /* ---------- 真实照片贴图（assets/img/3d/{kind}-body|normal|cap|cap-normal.jpg） ---------- */
  function prepPhotoTexture(tex, srgb, wrapS) {
    if (srgb) tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = wrapS ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }

  function applyProcedural(A, cfg) {
    prepCfg(cfg);
    var bodyMaps = makeBodyMaps(cfg);
    var capMaps = makeCapMaps(cfg);
    A.yarnMat.map = bodyMaps.map;
    A.yarnMat.normalMap = bodyMaps.normalMap;
    A.yarnMat.normalScale.set(cfg.normalScale || 1, cfg.normalScale || 1);
    A.yarnMat.color.set(0xffffff);
    A.yarnMat.needsUpdate = true;
    A.capMat.map = capMaps.map;
    A.capMat.normalMap = capMaps.normalMap;
    A.capMat.normalScale.set((cfg.normalScale || 1) * 0.85, (cfg.normalScale || 1) * 0.85);
    A.capMat.color.set(0xffffff);
    A.capMat.needsUpdate = true;
  }

  function loadPhotoMaps(kind, A, cfg) {
    var base = ASSET_BASE + kind;
    var loader = new THREE.TextureLoader();
    var got = { body: null, normal: null, cap: null, capNormal: null };
    var pending = 4, failed = false;
    function finish() {
      if (failed) {
        applyProcedural(A, cfg);
      } else {
        A.yarnMat.map = got.body;
        A.yarnMat.normalMap = got.normal;
        A.yarnMat.normalScale.set(0.95, 0.95);
        A.yarnMat.color.set(0xffffff);
        A.yarnMat.needsUpdate = true;
        A.capMat.map = got.cap;
        A.capMat.normalMap = got.capNormal;
        A.capMat.normalScale.set(0.8, 0.8);
        A.capMat.color.set(0xffffff);
        A.capMat.needsUpdate = true;
      }
      A.texReady = true;
      markKindDirty(kind);
    }
    function done() {
      pending -= 1;
      if (pending <= 0) finish();
    }
    function load(name, srgb, wrapS, key) {
      loader.load(base + '-' + name + '.jpg', function (t) {
        got[key] = prepPhotoTexture(t, srgb, wrapS);
        done();
      }, undefined, function () {
        failed = true;
        done();
      });
    }
    load('body', true, true, 'body');
    load('normal', false, true, 'normal');
    load('cap', true, false, 'cap');
    load('cap-normal', false, false, 'capNormal');
  }

  function markKindDirty(kind) {
    for (var i = 0; i < viewers.length; i++) {
      if (viewers[i].kind === kind) {
        viewers[i].dirty = true;
        viewers[i].lastInteract = performance.now() - 2000;
      }
    }
    ensureLoop();
  }

  function getAssets(kind, cfg) {
    if (ASSETS[kind]) return ASSETS[kind];
    prepCfg(cfg);
    var S = getShared();
    var A = { shared: S, texReady: false };

    A.bodyGeo = buildYarnGeometry(cfg);
    A.topGeo = new THREE.RingGeometry(TUBE_R + 0.002, TOP_R - CORNER_T + 0.008, 96, 1);
    A.botGeo = new THREE.RingGeometry(TUBE_R + 0.002, BOT_R - CORNER_B + 0.008, 96, 1);
    A.yarnMat = makeYarnMat(null, cfg);
    A.capMat = makeYarnMat(null, cfg);

    A.neps = cfg.nep3d ? buildNeps(cfg) : null;
    A.loops = cfg.loop3d ? buildLoops(cfg) : null;
    A.bobbles = cfg.bobble3d ? buildBobbles(cfg) : null;

    ASSETS[kind] = A;
    loadPhotoMaps(kind, A, cfg);
    return A;
  }

  /* ---------- 构建 3D 纱线筒 ---------- */
  function buildYarn(kind, cfg) {
    var A = getAssets(kind, cfg);
    var S = A.shared;
    var g = new THREE.Group();

    // 纱线主体
    g.add(new THREE.Mesh(A.bodyGeo, A.yarnMat));
    // 顶面 / 底面
    var topCap = new THREE.Mesh(A.topGeo, A.capMat);
    topCap.rotation.x = -Math.PI / 2; topCap.position.y = H2;
    g.add(topCap);
    var botCap = new THREE.Mesh(A.botGeo, A.capMat);
    botCap.rotation.x = Math.PI / 2; botCap.position.y = -H2;
    g.add(botCap);

    // 纸管：外壁 + 内壁 + 管口纸边 + 管底暗部
    var tube = new THREE.Mesh(S.tubeGeo, S.tubeMat);
    tube.position.y = TUBE_CY;
    g.add(tube);
    var tubeInner = new THREE.Mesh(S.tubeInnerGeo, S.tubeInnerMat);
    tubeInner.position.y = TUBE_CY;
    g.add(tubeInner);
    var lip = new THREE.Mesh(S.lipGeo, S.lipMat);
    lip.rotation.x = -Math.PI / 2; lip.position.y = TUBE_TOP + 0.0006;
    g.add(lip);
    var hole = new THREE.Mesh(S.holeGeo, S.holeMat);
    hole.rotation.x = -Math.PI / 2; hole.position.y = TUBE_TOP - 0.4;
    g.add(hole);

    // 立体彩点 / 立体圈圈 / 立体毛粒
    if (A.neps) g.add(A.neps);
    if (A.loops) g.add(A.loops);
    if (A.bobbles) g.add(A.bobbles);

    // 地面柔和阴影
    var shadow = new THREE.Mesh(S.shadowGeo, S.shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = FLOOR_Y;
    g.add(shadow);

    return g;
  }

  /* ---------- 每个展示位的控制器 ---------- */
  var viewers = [];
  var rafId = 0;
  var lastTime = 0;

  function ensureLoop() {
    if (rafId) return;
    lastTime = 0;
    rafId = requestAnimationFrame(loop);
  }

  function loop(now) {
    rafId = 0;
    var dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
    lastTime = now;
    var anyActive = false;

    for (var i = 0; i < viewers.length; i++) {
      var v = viewers[i];
      if (!v.ready || !v.visible) continue;
      anyActive = true;

      // 拖动惯性 / 松手后缓慢自动旋转
      if (!v.dragging) {
        if (Math.abs(v.vx) > 0.0002 || Math.abs(v.vy) > 0.0002) {
          v.spin += v.vx;
          v.tilt = clamp(v.tilt + v.vy, -0.38, 0.55);
          v.vx *= 0.93;
          v.vy *= 0.9;
          v.dirty = true;
        } else if (v.auto && now - v.lastInteract > 1600) {
          v.spin += 0.3 * dt;
          v.dirty = true;
        }
      }

      if (v.dirty) {
        // 贴图（真实照片或回退的程序化贴图）就绪前保持海报图，避免闪出无纹理的纱筒
        if (!v.assets.texReady) {
          anyActive = true;
          continue;
        }
        if (v.auto && !v.dragging && now - v.lastRender < 30) {
          // 自动旋转时限帧到约 30fps，降低 GPU 占用
          anyActive = true;
          continue;
        }
        v.applyRotation();
        v.renderer.render(v.scene, v.camera);
        v.dirty = false;
        v.lastRender = now;
        if (!v.shown) {
          v.shown = true;
          v.el.classList.add('is-ready');
        }
      }
    }

    if (anyActive) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function createViewer(el) {
    if (el._y3d) return;
    el._y3d = true;
    var kind = el.getAttribute('data-yarn3d') || 'blend';
    var cfg = KINDS[kind] || KINDS.blend;
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch (err) {
      el.classList.add('is-fallback');
      return;
    }
    renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.domElement.className = 'yarn3d-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    el.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(27, 1, 0.1, 100);
    camera.position.set(0, 1.72, 6.35);
    camera.lookAt(0, 0.02, 0);
    scene.environment = getShared().env;

    // 影棚布光：左上暖主光 + 右侧冷补光 + 后侧轮廓光 + 顶部柔光
    scene.add(new THREE.HemisphereLight(0xfff8ee, 0x8a7d6c, 0.42));
    var key = new THREE.DirectionalLight(0xfff2df, 1.05);
    key.position.set(-2.7, 4.6, 4.4);
    scene.add(key);
    var fill = new THREE.DirectionalLight(0xdde9ff, 0.32);
    fill.position.set(4.0, 1.6, 3.6);
    scene.add(fill);
    var rim = new THREE.DirectionalLight(0xfff7ec, 0.5);
    rim.position.set(1.6, 3.2, -4.6);
    scene.add(rim);
    var top = new THREE.DirectionalLight(0xffffff, 0.16);
    top.position.set(0.2, 5.2, 1.2);
    scene.add(top);

    var assets = getAssets(kind, cfg);
    var tiltGroup = new THREE.Group();
    var spinGroup = new THREE.Group();
    tiltGroup.add(spinGroup);
    spinGroup.add(buildYarn(kind, cfg));
    scene.add(tiltGroup);

    var DEFAULT_SPIN = 0.0;
    var DEFAULT_TILT = 0.1;
    var v = {
      el: el, renderer: renderer, scene: scene, camera: camera, kind: kind, assets: assets,
      tiltGroup: tiltGroup, spinGroup: spinGroup,
      spin: DEFAULT_SPIN, tilt: DEFAULT_TILT, vx: 0, vy: 0,
      dragging: false, moved: false, suppressClick: false,
      visible: false, ready: false, shown: false, dirty: true,
      auto: !reduceMotion && !coarse, lastInteract: 0, lastRender: 0,
      px: 0, py: 0, resize: null,
      applyRotation: function () {
        tiltGroup.rotation.x = v.tilt;
        spinGroup.rotation.y = v.spin;
      }
    };
    v.applyRotation();

    function resize() {
      var w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      v.dirty = true;
      if (v.visible) ensureLoop();
    }
    v.resize = resize;
    if ('ResizeObserver' in window) {
      new ResizeObserver(resize).observe(el);
    } else {
      window.addEventListener('resize', resize);
    }

    /* ----- 交互：拖动旋转 ----- */
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      v.dragging = true;
      v.moved = false;
      v.suppressClick = false;
      v.px = e.clientX; v.py = e.clientY;
      v.vx = 0; v.vy = 0;
      v.lastInteract = performance.now();
      el.classList.add('is-dragging');
      if (el.setPointerCapture) {
        try { el.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
      }
    });

    el.addEventListener('pointermove', function (e) {
      if (!v.dragging) return;
      var dx = e.clientX - v.px;
      var dy = e.clientY - v.py;
      if (Math.abs(dx) + Math.abs(dy) > 2) v.moved = true;
      v.spin += dx * 0.0095;
      v.tilt = clamp(v.tilt + dy * 0.0045, -0.38, 0.55);
      v.vx = dx * 0.0095;
      v.vy = dy * 0.0045;
      v.px = e.clientX; v.py = e.clientY;
      v.lastInteract = performance.now();
      v.dirty = true;
      if (v.moved) {
        el.classList.add('is-touched');
        if (e.pointerType === 'mouse') e.preventDefault();
      }
      ensureLoop();
    });

    function endDrag(e) {
      if (!v.dragging) return;
      v.dragging = false;
      el.classList.remove('is-dragging');
      if (v.moved) v.suppressClick = true;
      v.lastInteract = performance.now();
      if (e && e.pointerId != null && el.releasePointerCapture) {
        try { el.releasePointerCapture(e.pointerId); } catch (err) { /* noop */ }
      }
      ensureLoop();
    }
    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);

    // 拖动结束后拦截紧随其后的点击，避免误触进入产品详情
    el.addEventListener('click', function (e) {
      if (v.suppressClick) {
        e.preventDefault();
        e.stopPropagation();
        v.suppressClick = false;
      }
    }, true);

    // 双击复位
    el.addEventListener('dblclick', function (e) {
      e.preventDefault();
      v.spin = DEFAULT_SPIN; v.tilt = DEFAULT_TILT; v.vx = 0; v.vy = 0;
      v.dirty = true; v.lastInteract = performance.now();
      ensureLoop();
    });

    // 键盘：方向键旋转，Home 复位
    el.addEventListener('keydown', function (e) {
      var handled = true;
      if (e.key === 'ArrowLeft') v.spin -= 0.28;
      else if (e.key === 'ArrowRight') v.spin += 0.28;
      else if (e.key === 'ArrowUp') v.tilt = clamp(v.tilt - 0.14, -0.38, 0.55);
      else if (e.key === 'ArrowDown') v.tilt = clamp(v.tilt + 0.14, -0.38, 0.55);
      else if (e.key === 'Home' || e.key === '0') { v.spin = DEFAULT_SPIN; v.tilt = DEFAULT_TILT; }
      else handled = false;
      if (handled) {
        e.preventDefault();
        v.vx = 0; v.vy = 0;
        v.lastInteract = performance.now();
        v.dirty = true;
        el.classList.add('is-touched');
        ensureLoop();
      }
    });

    // WebGL 上下文丢失时回退到静态海报图
    renderer.domElement.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      el.classList.remove('is-ready');
      v.shown = false;
    });
    renderer.domElement.addEventListener('webglcontextrestored', function () {
      v.dirty = true;
      ensureLoop();
    });

    v.ready = true;
    viewers.push(v);
    resize();

    // 进入视口附近才初始化，真正可见时才渲染
    if ('IntersectionObserver' in window) {
      var near = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            resize();
            near.unobserve(el);
          }
        });
      }, { rootMargin: '300px 0px' });
      near.observe(el);

      var vis = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          v.visible = entry.isIntersecting;
          if (v.visible) {
            v.lastInteract = performance.now() - 2000;
            v.dirty = true;
            ensureLoop();
          }
        });
      }, { threshold: 0.01 });
      vis.observe(el);
    } else {
      v.visible = true;
      v.lastInteract = performance.now() - 2000;
      ensureLoop();
    }
  }

  function init() {
    var els = document.querySelectorAll('[data-yarn3d]');
    if (!els.length) return;
    // 页面首次进入：先初始化首屏附近的展示位，其余交给 IntersectionObserver 延迟
    if ('IntersectionObserver' in window) {
      var lazy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            createViewer(entry.target);
            lazy.unobserve(entry.target);
          }
        });
      }, { rootMargin: '260px 0px' });
      Array.prototype.forEach.call(els, function (el) { lazy.observe(el); });
    } else {
      Array.prototype.forEach.call(els, createViewer);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
