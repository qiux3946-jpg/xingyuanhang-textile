/* =========================================================
   幸远航纺织 · 3D 纱线筒展示（基于 three.js r128）
   - 程序化生成 7 种纱线外观：混纺 / 竹节 / 色纺 / 包芯 / 喷毛 / 彩点 / 花式
   - 鼠标或触摸拖动旋转，支持方向键、双击复位、桌面端缓慢自动旋转
   - 进入视口才初始化，离屏暂停渲染；WebGL 不可用时保留静态海报图
   ========================================================= */
(function () {
  'use strict';
  if (!window.THREE) return;

  var THREE = window.THREE;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  /* ---------- 几何尺寸（纱线筒） ---------- */
  var TOP_R = 0.5;
  var BOT_R = 0.92;
  var CONE_H = 1.86;
  var TUBE_R = 0.2;
  var TUBE_H = 2.14;

  /* ---------- 七种纱线的配色与外观 ---------- */
  var KINDS = {
    blend: {
      base: '#c9cdd0', light: '#ffffff', dark: '#6f7a84', accent: '#4f6478',
      style: 'marl', gap: 4.2, lineAlpha: 0.26, rough: 0.92,
      palette: ['#aeb6bd', '#e8ebed', '#7d8892', '#5f7284', '#f4f5f5']
    },
    slub: {
      base: '#e3d6c0', light: '#fbf5e9', dark: '#9c876c', accent: '#7e674b',
      style: 'slub', gap: 4.6, lineAlpha: 0.3, rough: 0.95
    },
    colored: {
      base: '#4c6e8b', light: '#bcd0e0', dark: '#1f354b', accent: '#e2cfb6',
      style: 'marl', gap: 4.0, lineAlpha: 0.24, rough: 0.95,
      palette: ['#6f93b1', '#a9c2d6', '#dfccb2', '#31506c', '#c88d6a', '#2b4258']
    },
    core: {
      base: '#f1eee7', light: '#ffffff', dark: '#b9b1a4', accent: '#9c9487',
      style: 'smooth', gap: 3.2, lineAlpha: 0.18, rough: 0.58
    },
    airjet: {
      base: '#e4d5bf', light: '#fffaf0', dark: '#ac967b', accent: '#e7b7a0',
      style: 'fluffy', gap: 5.2, lineAlpha: 0.18, rough: 1.0, fuzz: true,
      palette: ['#e9b9a2', '#b9c6a8', '#cbb8d2', '#f6ecd9', '#d8c3a5', '#e6c9b5']
    },
    fleck: {
      base: '#efe6d5', light: '#fffbf2', dark: '#b3a389', accent: '#c9583f',
      style: 'fleck', gap: 4.4, lineAlpha: 0.24, rough: 0.95, neps: true,
      palette: ['#d9a531', '#c9583f', '#2f7f86', '#2c3e63', '#d98a9a', '#6f9b6a']
    },
    fancy: {
      base: '#efe4d2', light: '#fffaf0', dark: '#ad987d', accent: '#c95f48',
      style: 'fancy', gap: 5.0, lineAlpha: 0.2, rough: 0.97, loops: true,
      palette: ['#c95f48', '#2c7a80', '#d6a23a', '#f5ecdc', '#8a5a7a', '#e08d6a']
    }
  };

  /* ---------- 小工具 ---------- */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rgba(hex, a) {
    var c = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((c >> 16) & 255) + ',' + ((c >> 8) & 255) + ',' + (c & 255) + ',' + a + ')';
  }
  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function canvasTexture(canvas, repeatWrap) {
    var t = new THREE.CanvasTexture(canvas);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    if (repeatWrap) t.wrapS = THREE.RepeatWrapping;
    return t;
  }

  /* ---------- 程序化纹理 ---------- */
  // 在画布上画一条线，同时在左右各补一份，保证水平方向无缝衔接
  function wrapLine(ctx, x1, y1, x2, y2, W) {
    for (var k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(x1 + k * W, y1);
      ctx.lineTo(x2 + k * W, y2);
      ctx.stroke();
    }
  }

  function drawFibers(ctx, W, H, colors, count, lenMin, lenMax, aMin, aMax, slope) {
    ctx.lineCap = 'round';
    for (var i = 0; i < count; i++) {
      var x = Math.random() * W;
      var y = Math.random() * H;
      var ang = Math.atan2(1, slope) + (Math.random() - 0.5) * 0.55;
      if (Math.random() < 0.3) ang = Math.random() * Math.PI;
      var len = lenMin + Math.random() * (lenMax - lenMin);
      var dx = Math.cos(ang) * len;
      var dy = Math.sin(ang) * len;
      var col = colors[(Math.random() * colors.length) | 0];
      ctx.strokeStyle = rgba(col, aMin + Math.random() * (aMax - aMin));
      ctx.lineWidth = 0.8 + Math.random() * 1.5;
      wrapLine(ctx, x, y, x + dx, y + dy, W);
    }
  }

  function drawWinding(ctx, W, H, cfg, slope, secondary) {
    var gap = cfg.gap;
    var x;
    ctx.lineCap = 'round';
    if (secondary !== false) {
      ctx.strokeStyle = rgba(cfg.dark, 0.07);
      ctx.lineWidth = 1.2;
      for (x = -H * slope * 0.9; x < W + H * slope; x += gap * 2.8) {
        wrapLine(ctx, x, -4, x - slope * 0.9 * (H + 8), H + 4, W);
      }
    }
    for (x = -H * slope; x < W + H * slope; x += gap) {
      var t = Math.random();
      ctx.strokeStyle = rgba(cfg.dark, (cfg.lineAlpha || 0.25) * (0.55 + t * 0.9));
      ctx.lineWidth = 2.3;
      wrapLine(ctx, x, -4, x + slope * (H + 8), H + 4, W);
      ctx.strokeStyle = rgba(cfg.light, 0.1 + t * 0.16);
      ctx.lineWidth = 0.9;
      wrapLine(ctx, x - 1.5, -4, x - 1.5 + slope * (H + 8), H + 4, W);
    }
  }

  function drawSlubs(ctx, W, H, cfg, slope) {
    var ang = Math.atan2(1, slope);
    for (var i = 0; i < 78; i++) {
      var x = Math.random() * W;
      var y = Math.random() * H;
      var len = 14 + Math.random() * 34;
      var th = 4.5 + Math.random() * 6;
      for (var k = -1; k <= 1; k++) {
        ctx.save();
        ctx.translate(x + k * W, y);
        ctx.rotate(ang);
        ctx.fillStyle = rgba(cfg.dark, 0.3);
        ctx.beginPath();
        ctx.ellipse(1.6, 2.2, len, th, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba(cfg.light, 0.92);
        ctx.beginPath();
        ctx.ellipse(0, 0, len, th * 0.82, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rgba(cfg.dark, 0.22);
        ctx.lineWidth = 1;
        for (var j = -1; j <= 1; j++) {
          ctx.beginPath();
          ctx.moveTo(-len * 0.78, j * th * 0.38);
          ctx.lineTo(len * 0.78, j * th * 0.38);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  function drawFlecks(ctx, W, H, cfg) {
    var pal = cfg.palette;
    var i, x, y, r, col, k, rot;
    // 细碎小点
    for (i = 0; i < 520; i++) {
      x = Math.random() * W; y = Math.random() * H;
      r = 0.8 + Math.random() * 1.6;
      col = pal[(Math.random() * pal.length) | 0];
      ctx.fillStyle = rgba(col, 0.55 + Math.random() * 0.35);
      for (k = -1; k <= 1; k++) {
        ctx.beginPath(); ctx.arc(x + k * W, y, r, 0, Math.PI * 2); ctx.fill();
      }
    }
    // 明显的彩点颗粒
    for (i = 0; i < 230; i++) {
      x = Math.random() * W; y = Math.random() * H;
      r = 2.4 + Math.random() * 4.2;
      col = pal[(Math.random() * pal.length) | 0];
      rot = Math.random() * Math.PI;
      for (k = -1; k <= 1; k++) {
        ctx.save();
        ctx.translate(x + k * W, y);
        ctx.rotate(rot);
        ctx.fillStyle = rgba('#3b2f22', 0.18);
        ctx.beginPath(); ctx.ellipse(0.8, 1.2, r * 1.35, r * 0.95, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = rgba(col, 0.95);
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.3, r * 0.9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = rgba('#ffffff', 0.22);
        ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.28, r * 0.45, r * 0.28, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
  }

  function drawFancy(ctx, W, H, cfg, slope) {
    var pal = cfg.palette;
    var x0, y, seg, col, xa, xb, k, lx, ly, r, i;
    // 先铺一层细密的底色纱线
    ctx.lineCap = 'round';
    for (x0 = -H * slope; x0 < W + H * slope; x0 += 7) {
      ctx.strokeStyle = rgba(cfg.dark, 0.1 + Math.random() * 0.1);
      ctx.lineWidth = 2;
      wrapLine(ctx, x0, -4, x0 + slope * (H + 8), H + 4, W);
    }
    // 多色粗节段 + 圈圈
    for (x0 = -H * slope; x0 < W + H * slope; x0 += 48) {
      y = -24 - Math.random() * 20;
      while (y < H + 24) {
        seg = 32 + Math.random() * 46;
        col = pal[(Math.random() * pal.length) | 0];
        xa = x0 + slope * y;
        xb = x0 + slope * (y + seg);
        for (k = -1; k <= 1; k++) {
          ctx.strokeStyle = rgba(col, 0.95);
          ctx.lineWidth = 10 + Math.random() * 4;
          ctx.beginPath(); ctx.moveTo(xa + k * W, y); ctx.lineTo(xb + k * W, y + seg); ctx.stroke();
          ctx.strokeStyle = rgba('#ffffff', 0.2);
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(xa + k * W - 2.4, y); ctx.lineTo(xb + k * W - 2.4, y + seg); ctx.stroke();
          ctx.strokeStyle = rgba(cfg.dark, 0.2);
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(xa + k * W + 2.8, y); ctx.lineTo(xb + k * W + 2.8, y + seg); ctx.stroke();
        }
        if (Math.random() < 0.55) {
          lx = xa + (xb - xa) * (0.3 + Math.random() * 0.4);
          ly = y + seg * (0.3 + Math.random() * 0.4);
          r = 6 + Math.random() * 5;
          for (k = -1; k <= 1; k++) {
            ctx.strokeStyle = rgba(col, 0.95);
            ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.arc(lx + k * W, ly, r, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = rgba('#ffffff', 0.24);
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.arc(lx + k * W, ly, r * 0.55, 0, Math.PI * 2); ctx.stroke();
          }
        }
        y += seg + 5 + Math.random() * 10;
      }
    }
    // 少量卷曲短绒
    for (i = 0; i < 260; i++) {
      var px = Math.random() * W, py = Math.random() * H;
      var pc = pal[(Math.random() * pal.length) | 0];
      ctx.strokeStyle = rgba(pc, 0.7);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(px, py, 2 + Math.random() * 3, 0, Math.PI * 1.6);
      ctx.stroke();
    }
  }

  function makeYarnTexture(cfg) {
    var W = 1024, H = 512;
    var canvas = makeCanvas(W, H);
    var ctx = canvas.getContext('2d');
    var slope = 1.05;
    ctx.fillStyle = cfg.base;
    ctx.fillRect(0, 0, W, H);

    if (cfg.style === 'marl') {
      drawFibers(ctx, W, H, cfg.palette, 3600, 4, 15, 0.22, 0.62, slope);
      drawWinding(ctx, W, H, cfg, slope, false);
      drawFibers(ctx, W, H, [cfg.light, cfg.dark], 900, 3, 9, 0.1, 0.3, slope);
    } else if (cfg.style === 'slub') {
      drawWinding(ctx, W, H, cfg, slope, false);
      drawSlubs(ctx, W, H, cfg, slope);
      drawFibers(ctx, W, H, [cfg.light, cfg.dark], 1300, 4, 13, 0.08, 0.24, slope);
    } else if (cfg.style === 'smooth') {
      drawWinding(ctx, W, H, cfg, slope, true);
      drawFibers(ctx, W, H, [cfg.light], 500, 6, 18, 0.06, 0.18, slope);
    } else if (cfg.style === 'fluffy') {
      drawFibers(ctx, W, H, cfg.palette, 3400, 5, 18, 0.22, 0.6, slope);
      drawWinding(ctx, W, H, cfg, slope, false);
      // 柔和云雾感
      for (var i = 0; i < 160; i++) {
        var x = Math.random() * W, y = Math.random() * H, r = 10 + Math.random() * 26;
        var g = ctx.createRadialGradient(x, y, 0, x, y, r);
        var c = cfg.palette[(Math.random() * cfg.palette.length) | 0];
        g.addColorStop(0, rgba(c, 0.16));
        g.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      drawFibers(ctx, W, H, [cfg.light], 900, 4, 14, 0.12, 0.34, slope);
    } else if (cfg.style === 'fleck') {
      drawWinding(ctx, W, H, cfg, slope, false);
      drawFlecks(ctx, W, H, cfg);
      drawFibers(ctx, W, H, [cfg.light], 700, 4, 12, 0.08, 0.22, slope);
    } else if (cfg.style === 'fancy') {
      drawFancy(ctx, W, H, cfg, slope);
    }
    return canvasTexture(canvas, true);
  }

  function makeTopTexture(cfg) {
    var S = 256;
    var canvas = makeCanvas(S, S);
    var ctx = canvas.getContext('2d');
    var cx = S / 2, cy = S / 2;
    ctx.fillStyle = cfg.base;
    ctx.fillRect(0, 0, S, S);
    // 从中心向外画出一圈圈缠绕的纱线
    for (var r = 24; r < S * 0.52; r += 2.2 + Math.random() * 1.8) {
      var t = Math.random();
      ctx.strokeStyle = rgba(t > 0.5 ? cfg.light : cfg.dark, 0.16 + Math.random() * 0.26);
      ctx.lineWidth = 1.2 + Math.random() * 1.4;
      ctx.beginPath();
      ctx.arc(cx + (Math.random() - 0.5) * 1.6, cy + (Math.random() - 0.5) * 1.6, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // 中心纸管孔阴影
    var g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 34);
    g.addColorStop(0, 'rgba(30,22,14,0.55)');
    g.addColorStop(1, 'rgba(30,22,14,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();
    return canvasTexture(canvas, false);
  }

  function makeFuzzTexture(cfg) {
    var W = 512, H = 512;
    var canvas = makeCanvas(W, H);
    var ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    var cols = [cfg.light, cfg.light, cfg.light, cfg.base, cfg.accent, cfg.palette[0], cfg.palette[1]];
    for (var i = 0; i < 1700; i++) {
      var x = Math.random() * W, y = Math.random() * H;
      var ang = Math.random() * Math.PI * 2;
      var len = 6 + Math.random() * 22;
      var dx = Math.cos(ang) * len, dy = Math.sin(ang) * len;
      var col = cols[(Math.random() * cols.length) | 0];
      ctx.strokeStyle = rgba(col, 0.28 + Math.random() * 0.55);
      ctx.lineWidth = 0.7 + Math.random() * 1.4;
      wrapLine(ctx, x, y, x + dx, y + dy, W);
    }
    return canvasTexture(canvas, true);
  }

  function makeCardboardTexture() {
    var W = 256, H = 256;
    var canvas = makeCanvas(W, H);
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#b48a5d';
    ctx.fillRect(0, 0, W, H);
    for (var i = 0; i < 900; i++) {
      ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(255,240,215,0.08)' : 'rgba(70,45,20,0.08)';
      ctx.lineWidth = 1;
      var y = Math.random() * H;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y + (Math.random() - 0.5) * 4);
      ctx.stroke();
    }
    // 上下纸管边缘压痕
    ctx.fillStyle = 'rgba(70,45,20,0.28)';
    ctx.fillRect(0, 0, W, 10);
    ctx.fillRect(0, H - 10, W, 10);
    ctx.fillStyle = 'rgba(255,240,215,0.2)';
    ctx.fillRect(0, 10, W, 3);
    return canvasTexture(canvas, true);
  }

  function makeShadowTexture() {
    var S = 256;
    var canvas = makeCanvas(S, S);
    var ctx = canvas.getContext('2d');
    var g = ctx.createRadialGradient(S / 2, S / 2, 4, S / 2, S / 2, S / 2);
    g.addColorStop(0, 'rgba(20,16,10,0.55)');
    g.addColorStop(0.45, 'rgba(20,16,10,0.28)');
    g.addColorStop(1, 'rgba(20,16,10,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
    return canvasTexture(canvas, false);
  }

  var TEX_CACHE = {};
  function getTextures(kind, cfg) {
    if (TEX_CACHE[kind]) return TEX_CACHE[kind];
    TEX_CACHE[kind] = {
      yarn: makeYarnTexture(cfg),
      top: makeTopTexture(cfg),
      fuzz: cfg.fuzz ? makeFuzzTexture(cfg) : null,
      cardboard: TEX_CACHE._cardboard || (TEX_CACHE._cardboard = makeCardboardTexture()),
      shadow: TEX_CACHE._shadow || (TEX_CACHE._shadow = makeShadowTexture())
    };
    return TEX_CACHE[kind];
  }

  /* ---------- 构建 3D 纱线筒 ---------- */
  function addExtras(root, cfg) {
    var dummy = new THREE.Object3D();
    var col = new THREE.Color();
    var i, t, a, r, s;

    if (cfg.neps) {
      var count = 120;
      var geo = new THREE.SphereGeometry(1, 8, 6);
      var mat = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 });
      var mesh = new THREE.InstancedMesh(geo, mat, count);
      for (i = 0; i < count; i++) {
        t = Math.random(); a = Math.random() * Math.PI * 2;
        r = (BOT_R + (TOP_R - BOT_R) * t) + 0.008;
        dummy.position.set(Math.cos(a) * r, -CONE_H / 2 + t * CONE_H, Math.sin(a) * r);
        dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
        s = 0.016 + Math.random() * 0.026;
        dummy.scale.set(s * 1.2, s * 0.85, s);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        mesh.setColorAt(i, col.set(cfg.palette[(Math.random() * cfg.palette.length) | 0]));
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      root.add(mesh);
    }

    if (cfg.loops) {
      var lcount = 58;
      var lgeo = new THREE.TorusGeometry(1, 0.24, 6, 14);
      var lmat = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 });
      var lmesh = new THREE.InstancedMesh(lgeo, lmat, lcount);
      for (i = 0; i < lcount; i++) {
        t = Math.random(); a = Math.random() * Math.PI * 2;
        r = (BOT_R + (TOP_R - BOT_R) * t) + 0.025;
        var px = Math.cos(a) * r, py = -CONE_H / 2 + t * CONE_H, pz = Math.sin(a) * r;
        dummy.position.set(px, py, pz);
        dummy.rotation.set(0, 0, 0);
        dummy.lookAt(px * 1.8, py + (Math.random() - 0.5) * 0.5, pz * 1.8);
        dummy.rotateZ(Math.random() * Math.PI);
        s = 0.045 + Math.random() * 0.055;
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        lmesh.setMatrixAt(i, dummy.matrix);
        lmesh.setColorAt(i, col.set(cfg.palette[(Math.random() * cfg.palette.length) | 0]));
      }
      lmesh.instanceMatrix.needsUpdate = true;
      if (lmesh.instanceColor) lmesh.instanceColor.needsUpdate = true;
      root.add(lmesh);
    }
  }

  function buildYarn(kind, cfg) {
    var tex = getTextures(kind, cfg);
    var group = new THREE.Group();

    // 纱线主体：上窄下宽的圆台
    var yarnMat = new THREE.MeshStandardMaterial({
      map: tex.yarn, bumpMap: tex.yarn, bumpScale: 0.032,
      roughness: cfg.rough, metalness: 0, side: THREE.DoubleSide
    });
    var body = new THREE.Mesh(new THREE.CylinderGeometry(TOP_R, BOT_R, CONE_H, 96, 24, true), yarnMat);
    group.add(body);

    // 顶面 / 底面：从中心向外缠绕的纹路
    var capMat = new THREE.MeshStandardMaterial({
      map: tex.top, roughness: cfg.rough, metalness: 0, side: THREE.DoubleSide
    });
    var topRing = new THREE.Mesh(new THREE.RingGeometry(TUBE_R, TOP_R, 72), capMat);
    topRing.rotation.x = -Math.PI / 2;
    topRing.position.y = CONE_H / 2;
    group.add(topRing);
    var botRing = new THREE.Mesh(new THREE.RingGeometry(TUBE_R, BOT_R, 72), capMat);
    botRing.rotation.x = Math.PI / 2;
    botRing.position.y = -CONE_H / 2;
    group.add(botRing);

    // 纸管
    var tubeMat = new THREE.MeshStandardMaterial({
      map: tex.cardboard, roughness: 0.88, metalness: 0, side: THREE.DoubleSide
    });
    group.add(new THREE.Mesh(new THREE.CylinderGeometry(TUBE_R, TUBE_R, TUBE_H, 56, 1, true), tubeMat));
    var rimMat = new THREE.MeshStandardMaterial({ color: 0x8c6641, roughness: 0.85, metalness: 0 });
    var rimGeo = new THREE.TorusGeometry(TUBE_R, 0.017, 10, 56);
    var rimTop = new THREE.Mesh(rimGeo, rimMat);
    rimTop.rotation.x = Math.PI / 2;
    rimTop.position.y = TUBE_H / 2;
    group.add(rimTop);
    var rimBot = rimTop.clone();
    rimBot.position.y = -TUBE_H / 2;
    group.add(rimBot);

    // 喷毛纱：外层绒毛
    if (cfg.fuzz && tex.fuzz) {
      var fuzzMat = new THREE.MeshStandardMaterial({
        map: tex.fuzz, transparent: true, alphaTest: 0.05, depthWrite: false,
        roughness: 1, metalness: 0, side: THREE.DoubleSide
      });
      var fuzz = new THREE.Mesh(new THREE.CylinderGeometry(TOP_R + 0.075, BOT_R + 0.085, CONE_H + 0.03, 64, 18, true), fuzzMat);
      group.add(fuzz);
      var fuzz2 = new THREE.Mesh(new THREE.CylinderGeometry(TOP_R + 0.13, BOT_R + 0.14, CONE_H + 0.06, 48, 12, true), fuzzMat);
      fuzz2.material = fuzzMat.clone();
      fuzz2.material.opacity = 0.55;
      group.add(fuzz2);
    }

    // 立体彩点 / 立体圈圈
    addExtras(group, cfg);

    // 地面柔和阴影
    var shadowMat = new THREE.MeshBasicMaterial({
      map: tex.shadow, transparent: true, depthWrite: false, opacity: 0.8
    });
    var shadow = new THREE.Mesh(new THREE.CircleGeometry(1.55, 48), shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -(TUBE_H / 2) - 0.012;
    group.add(shadow);

    return group;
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
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.className = 'yarn3d-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    el.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    camera.position.set(0, 0.5, 6.7);
    camera.lookAt(0, -0.02, 0);

    // 灯光：暖主光 + 冷补光 + 顶部轮廓光
    scene.add(new THREE.HemisphereLight(0xfff4e4, 0x27303a, 0.92));
    var key = new THREE.DirectionalLight(0xfff0da, 1.3);
    key.position.set(3.2, 5.2, 4.2);
    scene.add(key);
    var fill = new THREE.DirectionalLight(0xc4d8ff, 0.42);
    fill.position.set(-4.2, 1.6, 3.2);
    scene.add(fill);
    var rim = new THREE.DirectionalLight(0xffffff, 0.5);
    rim.position.set(-1.2, 3.2, -4.6);
    scene.add(rim);

    var tiltGroup = new THREE.Group();
    var spinGroup = new THREE.Group();
    tiltGroup.add(spinGroup);
    spinGroup.add(buildYarn(kind, cfg));
    scene.add(tiltGroup);

    var DEFAULT_SPIN = -0.55;
    var DEFAULT_TILT = 0.1;
    var v = {
      el: el, renderer: renderer, scene: scene, camera: camera,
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
    // 页面首次进入：先初始化前两个（首屏可见），其余交给 IntersectionObserver 延迟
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
