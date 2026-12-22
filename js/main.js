/* =========================================================
   幸远航纺织 · 独立站交互脚本（原生 JS，无任何依赖）
   功能：移动端菜单 / 导航滚动阴影 / 滚动入场动画 / 数字滚动
        复制微信号 / 微信弹层 / 产品筛选 / FAQ 手风琴
        询盘表单组装（WhatsApp + 邮件）/ 回到顶部 / Toast
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 语言检测：<html lang="en"> 的英文页使用英文提示与询盘文案 ---------- */
  var IS_EN = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;

  /* ---------- 全局配置：改联系方式只改这里（页面文字同步替换） ---------- */
  var CONFIG = {
    wechat: '18837628378',
    whatsapp: '8618837628378',          // 国际格式，不带 + 号和空格
    email: 'qiux3946@gmail.com'
  };

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Toast 轻提示 ---------- */
  var toastTimer = null;
  function showToast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }

  /* ---------- 复制文本（Clipboard API + 降级方案） ---------- */
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  function copyText(text, okMsg) {
    var done = function () { showToast(okMsg || (IS_EN ? 'Copied to clipboard' : '已复制到剪贴板')); };
    var fail = function () { showToast((IS_EN ? 'Copy failed, please copy manually: ' : '复制失败，请手动复制：') + text); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () {
        fallbackCopy(text) ? done() : fail();
      });
    } else {
      fallbackCopy(text) ? done() : fail();
    }
  }

  /* ---------- 顶部导航：滚动阴影 + 移动端菜单 ---------- */
  var nav = $('.nav');
  var navToggle = $('.nav-toggle');
  var navLinks = $('.nav-links');

  function closeMenu() {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    // 点击菜单项后收起
    $$('a', navLinks).forEach(function (a) { a.addEventListener('click', closeMenu); });
    // 点击菜单外部收起
    document.addEventListener('click', function (e) {
      if (!navLinks.classList.contains('open')) return;
      if (navLinks.contains(e.target) || navToggle.contains(e.target)) return;
      closeMenu();
    });
  }

  /* ---------- 微信弹层 ---------- */
  var wechatModal = $('#wechat-modal');
  var lastFocus = null;
  function openWechat() {
    if (!wechatModal) return;
    lastFocus = document.activeElement;
    wechatModal.hidden = false;
    document.body.style.overflow = 'hidden';
    var closeBtn = $('.modal-close', wechatModal);
    if (closeBtn) closeBtn.focus();
  }
  function closeWechat() {
    if (!wechatModal || wechatModal.hidden) return;
    wechatModal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$('[data-wechat-open]').forEach(function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); openWechat(); });
  });
  if (wechatModal) {
    $$('[data-modal-close]', wechatModal).forEach(function (el) {
      el.addEventListener('click', closeWechat);
    });
  }

  /* ---------- 复制按钮（data-copy / data-copy-text） ---------- */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-copy], [data-copy-text]') : null;
    if (!btn) return;
    var text = btn.getAttribute('data-copy') || btn.getAttribute('data-copy-text') || '';
    if (!text) return;
    copyText(text, btn.getAttribute('data-copy-msg') || (IS_EN ? 'Copied to clipboard' : '已复制到剪贴板'));
  });

  /* ---------- 产品卡片 3D 展示区：点击（非拖动）进入产品详情 ---------- */
  document.addEventListener('click', function (e) {
    var media = e.target.closest ? e.target.closest('[data-href]') : null;
    if (!media) return;
    if (e.target.closest('a, button')) return;
    window.location.href = media.getAttribute('data-href');
  });

  /* ---------- 导航滚动状态 + 回到顶部按钮 ---------- */
  var topBtn = $('.float-btn.top');
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle('scrolled', y > 8);
    if (topBtn) topBtn.classList.toggle('show', y > 640);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (topBtn) {
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- 滚动入场动画 ---------- */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 数字滚动动画（data-count） ---------- */
  var counters = $$('[data-count]');
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;
    var duration = 1600;
    var startTime = null;
    function frame(ts) {
      if (!startTime) startTime = ts;
      var p = Math.min((ts - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = Math.round(target * eased).toLocaleString('en-US');
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if ('IntersectionObserver' in window && counters.length) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { countObserver.observe(el); });
  }

  /* ---------- 产品分类筛选（products.html） ---------- */
  var filterBtns = $$('.filter-btn');
  if (filterBtns.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        $$('.product-detail').forEach(function (item) {
          var show = filter === 'all' || item.getAttribute('data-category') === filter;
          item.hidden = !show;
        });
      });
    });
  }

  /* ---------- FAQ 手风琴（同时只展开一项） ---------- */
  $$('.faq-item').forEach(function (item) {
    var q = $('.faq-q', item);
    if (!q) return;
    q.addEventListener('click', function () {
      var wasOpen = item.classList.contains('open');
      $$('.faq-item.open').forEach(function (o) {
        o.classList.remove('open');
        var oq = $('.faq-q', o);
        if (oq) oq.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('open');
        q.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- 询盘表单：校验 → 组装文本 → 生成 WhatsApp / 邮件链接 ---------- */
  var form = $('#inquiry-form');
  if (form) {
    var resultBox = $('#form-result');
    var resultText = $('#result-text');
    var resultWa = $('#result-wa');
    var resultMail = $('#result-mail');
    var resultCopy = $('#result-copy');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var d = new FormData(form);
      var val = function (k) { return String(d.get(k) || '').trim(); };

      var name = val('name');
      var company = val('company') || '—';
      var contact = val('contact');
      var category = val('category') || (IS_EN ? 'Not specified' : '未指定');
      var quantity = val('quantity') || '—';
      var usage = val('usage') || '—';
      var message = val('message');

      var lines = IS_EN ? [
        '[Yarn Inquiry]',
        'Name: ' + name,
        'Company: ' + company,
        'Contact: ' + contact,
        'Product Category: ' + category,
        'Quantity: ' + quantity,
        'Application: ' + usage,
        'Requirements: ' + message
      ] : [
        '【纱线询盘】',
        '姓名：' + name,
        '公司：' + company,
        '联系方式：' + contact,
        '产品类别：' + category,
        '采购数量：' + quantity,
        '主要用途：' + usage,
        '需求说明：' + message
      ];
      var text = lines.join('\n');
      var subject = IS_EN
        ? 'Yarn Inquiry - ' + name + ' - ' + category
        : '纱线询盘 - ' + name + ' - ' + category;

      resultText.textContent = text;
      resultWa.href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(text);
      resultMail.href = 'mailto:' + CONFIG.email +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(text);
      resultCopy.setAttribute('data-copy-text', text);
      resultBox.hidden = false;
      resultBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    form.addEventListener('reset', function () {
      if (resultBox) resultBox.hidden = true;
    });
  }

  /* ---------- 页脚年份 ---------- */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- 键盘：Esc 关闭菜单与弹层 ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      closeMenu();
      closeWechat();
    }
  });
})();
