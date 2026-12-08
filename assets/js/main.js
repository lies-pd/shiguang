/* 拾光集 · 交互脚本（无依赖） */
(function () {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'sg-theme';
  var THEMES = ['tech', 'classic', 'minimal'];

  /* ---------- 主题 ---------- */
  function applyTheme(name, persist) {
    if (THEMES.indexOf(name) === -1) name = 'tech';
    root.classList.add('theme-switching');
    root.setAttribute('data-theme', name);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', { tech: '#05060c', classic: '#f3ead9', minimal: '#fbfbfa' }[name]);
    }
    document.querySelectorAll('[data-theme-set]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-theme-set') === name));
    });
    window.setTimeout(function () { root.classList.remove('theme-switching'); }, 60);
    if (persist) {
      try { localStorage.setItem(THEME_KEY, name); } catch (e) { /* 无痕模式忽略 */ }
      document.dispatchEvent(new CustomEvent('themechange', { detail: name }));
    }
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) { /* ignore */ }

    // 支持 ?theme=classic 直接分享某种风格
    var fromQuery = null;
    try {
      fromQuery = new URLSearchParams(location.search).get('theme');
    } catch (e) { /* 老浏览器忽略 */ }

    var initial = THEMES.indexOf(fromQuery) > -1 ? fromQuery
      : (THEMES.indexOf(saved) > -1 ? saved : (root.getAttribute('data-theme') || 'tech'));
    applyTheme(initial, false);

    document.querySelectorAll('[data-theme-set]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyTheme(btn.getAttribute('data-theme-set'), true);
      });
    });

    // 首页风格卡片的「试试这个风格」按钮
    document.querySelectorAll('[data-try-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyTheme(btn.getAttribute('data-try-theme'), true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  /* ---------- 移动端导航 ---------- */
  function initNav() {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('nav');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  /* ---------- 当前页高亮 ---------- */
  function initActiveNav() {
    var path = location.pathname.replace(/\/+$/, '/');
    var file = path.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(function (a) {
      var href = (a.getAttribute('href') || '').split('/').pop();
      var match = href === file || (file === 'index.html' && href === '');
      if (match) a.classList.add('is-active');
    });
  }

  /* ---------- 滚动出现动画 ---------- */
  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el, i) {
      el.style.transitionDelay = (Math.min(i, 5) * 60) + 'ms';
      io.observe(el);
    });
  }

  /* ---------- 阅读进度 ---------- */
  function initProgress() {
    var bar = document.querySelector('.progress');
    var article = document.querySelector('.prose');
    if (!bar || !article) return;
    var ticking = false;
    function update() {
      var rect = article.getBoundingClientRect();
      var total = article.offsetHeight - window.innerHeight * 0.35;
      var passed = -rect.top + window.innerHeight * 0.25;
      var pct = total > 0 ? (passed / total) * 100 : 0;
      bar.style.width = Math.max(0, Math.min(100, pct)) + '%';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- 代码复制 ---------- */
  function initCopy() {
    document.querySelectorAll('.prose pre').forEach(function (pre) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-btn';
      btn.textContent = 'COPY';
      btn.addEventListener('click', function () {
        var code = pre.querySelector('code');
        var text = code ? code.innerText : pre.innerText;
        var done = function () {
          btn.textContent = 'COPIED';
          window.setTimeout(function () { btn.textContent = 'COPY'; }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(function () { fallback(text, done); });
        } else {
          fallback(text, done);
        }
      });
      pre.appendChild(btn);
    });

    function fallback(text, done) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
      document.body.removeChild(ta);
    }
  }

  /* ---------- 文章筛选 ---------- */
  function initFilter() {
    var list = document.getElementById('post-list');
    if (!list) return;

    var search = document.getElementById('post-search');
    var chips = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
    var cards = Array.prototype.slice.call(list.querySelectorAll('[data-post]'));
    var count = document.getElementById('result-count');
    var empty = document.getElementById('empty-state');
    var activeTag = 'all';

    function apply() {
      var q = (search ? search.value : '').trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (card) {
        var title = (card.getAttribute('data-title') || '').toLowerCase();
        var tags = (card.getAttribute('data-tags') || '').toLowerCase();
        var text = (card.textContent || '').toLowerCase();
        var matchTag = activeTag === 'all' || tags.split(' ').indexOf(activeTag) > -1;
        var matchQuery = !q || title.indexOf(q) > -1 || text.indexOf(q) > -1;
        var visible = matchTag && matchQuery;
        card.style.display = visible ? '' : 'none';
        if (visible) shown++;
      });
      if (count) count.textContent = shown + ' / ' + cards.length + ' 篇文章';
      if (empty) empty.hidden = shown !== 0;
    }

    if (search) search.addEventListener('input', apply);
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        activeTag = chip.getAttribute('data-filter');
        chips.forEach(function (c) { c.classList.toggle('is-active', c === chip); });
        apply();
      });
    });
    apply();
  }

  /* ---------- 回到顶部 & 年份 ---------- */
  function initMisc() {
    var top = document.querySelector('.to-top');
    if (top) top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* ---------- 启动 ---------- */
  function boot() {
    initTheme();
    initNav();
    initActiveNav();
    initReveal();
    initProgress();
    initCopy();
    initFilter();
    initMisc();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
