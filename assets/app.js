(function () {
  'use strict';

  var root = (document.body && document.body.dataset.root) || '';
  var page = (document.body && document.body.dataset.page) || '';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var html = document.documentElement;

  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }

  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function isDark() { return html.classList.contains('dark'); }

  /* ---------------------------------------------------------------- */
  /* Toast                                                             */
  /* ---------------------------------------------------------------- */

  function toast(message) {
    var wrap = $('#toast-wrap');
    if (!wrap) return;
    var el = document.createElement('div');
    el.className = 'toast';
    var dot = document.createElement('span');
    dot.className = 'toast-dot';
    var text = document.createElement('span');
    text.textContent = message;
    el.appendChild(dot);
    el.appendChild(text);
    wrap.appendChild(el);
    setTimeout(function () {
      el.classList.add('is-out');
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 320);
    }, 2600);
  }

  /* ---------------------------------------------------------------- */
  /* Theme                                                             */
  /* ---------------------------------------------------------------- */

  function syncThemeMeta() {
    var meta = $('#meta-theme-color');
    if (meta) meta.setAttribute('content', isDark() ? '#18181b' : '#ffffff');
  }

  function applyTheme(dark) {
    html.classList.toggle('dark', !!dark);
    try { localStorage.setItem('laipiaozi-theme', dark ? 'dark' : 'light'); } catch (e) {}
    syncThemeMeta();
    window.dispatchEvent(new CustomEvent('themechange'));
  }

  syncThemeMeta();

  $$('.theme-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyTheme(!isDark());
    });
  });

  /* ---------------------------------------------------------------- */
  /* Language dropdown                                                 */
  /* ---------------------------------------------------------------- */

  $$('.lang-wrap').forEach(function (wrap) {
    var btn = $('.lang-btn', wrap);
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = wrap.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  document.addEventListener('click', function (e) {
    var wrap = e.target.closest ? e.target.closest('.lang-wrap') : null;
    $$('.lang-wrap.is-open').forEach(function (w) {
      if (w !== wrap) {
        w.classList.remove('is-open');
        var b = $('.lang-btn', w);
        if (b) b.setAttribute('aria-expanded', 'false');
      }
    });
    if (e.target.closest && e.target.closest('[data-lang-en]')) {
      var current = e.target.closest('.lang-wrap');
      if (current) {
        current.classList.remove('is-open');
        var cb = $('.lang-btn', current);
        if (cb) cb.setAttribute('aria-expanded', 'false');
      }
      toast('当前站点仅提供中文内容。');
    }
  });

  /* ---------------------------------------------------------------- */
  /* Mobile menu                                                       */
  /* ---------------------------------------------------------------- */

  var menuToggle = $('[data-menu-toggle]');
  var mobileMenu = $('#mobile-menu');
  var menuBackdrop = $('[data-menu-close]');

  function setMenu(open) {
    if (!mobileMenu) return;
    mobileMenu.hidden = !open;
    if (menuBackdrop) menuBackdrop.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    if (menuToggle) {
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuToggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      setMenu(mobileMenu.hidden);
    });
    if (menuBackdrop) {
      menuBackdrop.addEventListener('click', function () { setMenu(false); });
    }
    $$('a', mobileMenu).forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 960) setMenu(false);
  });

  /* ---------------------------------------------------------------- */
  /* Header shadow                                                     */
  /* ---------------------------------------------------------------- */

  var headerEl = $('.site-header');
  if (headerEl) {
    var onScroll = function () {
      headerEl.classList.toggle('is-scrolled', window.scrollY > 4);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------------------------------------------------------- */
  /* Search                                                            */
  /* ---------------------------------------------------------------- */

  (function initSearch() {
    var modal = $('#search-modal');
    if (!modal) return;
    var input = $('#search-input');
    var resultsEl = $('#search-results');
    var data = window.SITE_SEARCH || [];
    var items = [];
    var selected = 0;

    var ICON_PATHS = {
      dashboard: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
      file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M16 13H8M16 17H8M10 9H8"/>',
      mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/>',
      store: '<path d="M3 9.5 4.5 4h15L21 9.5"/><path d="M4 9.5V20h16V9.5"/><path d="M9 20v-5h6v5"/><path d="M3 9.5h18"/>',
      candlestick: '<path d="M8 4v3M8 15v3M5.5 7h5v8h-5zM16 2v3M16 18v3M13.5 5h5v13h-5z"/>',
      zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'
    };

    function itemIcon(name) {
      var body = ICON_PATHS[name] || ICON_PATHS.file;
      return '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
    }

    function highlight(text, q) {
      var safe = escapeHtml(text);
      if (!q) return safe;
      var idx = safe.toLowerCase().indexOf(q.toLowerCase());
      if (idx < 0) return safe;
      return safe.slice(0, idx) + '<mark>' + safe.slice(idx, idx + q.length) + '</mark>' + safe.slice(idx + q.length);
    }

    function openSearch() {
      setMenu(false);
      modal.hidden = false;
      document.body.classList.add('search-open');
      input.value = '';
      render('');
      window.setTimeout(function () { input.focus(); input.select(); }, 30);
    }

    function closeSearch() {
      modal.hidden = true;
      document.body.classList.remove('search-open');
    }

    $$('[data-search-open]').forEach(function (btn) {
      btn.addEventListener('click', openSearch);
    });

    $$('[data-search-close]').forEach(function (el) {
      el.addEventListener('click', closeSearch);
    });

    function score(item, q) {
      var title = (item.title || '').toLowerCase();
      var desc = (item.description || '').toLowerCase();
      var keys = (item.keywords || '').toLowerCase();
      if (title.indexOf(q) === 0) return 120;
      if (title.indexOf(q) > -1) return 80;
      if (desc.indexOf(q) > -1) return 45;
      if (keys.indexOf(q) > -1) return 20;
      if ((item.type || '').toLowerCase().indexOf(q) > -1) return 10;
      return 0;
    }

    function render(query) {
      var q = (query || '').trim();
      var list;
      if (!q) {
        list = data.slice();
      } else {
        list = data
          .map(function (item) {
            return { item: item, s: score(item, q.toLowerCase()) };
          })
          .filter(function (x) { return x.s > 0; })
          .sort(function (a, b) { return b.s - a.s; })
          .map(function (x) { return x.item; });
      }

      items = list;
      selected = 0;

      if (!list.length) {
        resultsEl.innerHTML = '<div class="search-empty">没有找到与 “' + escapeHtml(q) + '” 相关的结果。<br>试试 “文档”、“Rust” 或 “定价”。</div>';
        return;
      }

      var order = ['页面', '项目', '文档', '文章'];
      var groups = {};
      list.forEach(function (item, index) {
        item.__index = index;
        var type = item.type || '其他';
        if (!groups[type]) groups[type] = [];
        groups[type].push(item);
      });

      function itemMarkup(item) {
        return '<div class="search-item" role="option" data-index="' + item.__index + '">' +
          '<span class="search-item-icon">' + itemIcon(item.icon) + '</span>' +
          '<span class="search-item-body">' +
            '<span class="search-item-title">' + highlight(item.title, q) + '</span>' +
            (item.description ? '<span class="search-item-desc">' + highlight(item.description, q) + '</span>' : '') +
          '</span>' +
          '<span class="search-item-type">' + escapeHtml(item.type || '') + '</span>' +
        '</div>';
      }

      var htmlParts;
      if (q) {
        htmlParts = list.map(itemMarkup);
      } else {
        htmlParts = order.concat(Object.keys(groups).filter(function (t) { return order.indexOf(t) < 0; }))
          .map(function (type) {
            var group = groups[type];
            if (!group || !group.length) return '';
            return '<div class="search-group" role="group" aria-label="' + escapeHtml(type) + '">' +
              '<div class="search-group-title">' + escapeHtml(type) + '</div>' +
              group.map(itemMarkup).join('') +
            '</div>';
          });
      }

      resultsEl.innerHTML = htmlParts.join('');
      updateSelection();
    }

    function resultNodes() { return $$('.search-item', resultsEl); }

    function updateSelection() {
      resultNodes().forEach(function (node, i) {
        var isSel = i === selected;
        node.classList.toggle('is-selected', isSel);
        node.setAttribute('aria-selected', isSel ? 'true' : 'false');
        if (isSel && node.scrollIntoView) {
          node.scrollIntoView({ block: 'nearest' });
        }
      });
    }

    function go(index) {
      var item = items[index];
      if (!item) return;
      closeSearch();
      window.location.href = root + item.url;
    }

    input.addEventListener('input', function () { render(input.value); });

    input.addEventListener('keydown', function (e) {
      var nodes = resultNodes();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!nodes.length) return;
        selected = (selected + 1) % nodes.length;
        updateSelection();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!nodes.length) return;
        selected = (selected - 1 + nodes.length) % nodes.length;
        updateSelection();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        var chosen = nodes[selected];
        if (chosen) go(Number(chosen.getAttribute('data-index')));
      }
    });

    resultsEl.addEventListener('click', function (e) {
      var node = e.target.closest ? e.target.closest('.search-item') : null;
      if (!node) return;
      go(Number(node.getAttribute('data-index')));
    });

    resultsEl.addEventListener('mousemove', function (e) {
      var node = e.target.closest ? e.target.closest('.search-item') : null;
      if (!node) return;
      var nodes = resultNodes();
      var pos = nodes.indexOf(node);
      if (pos > -1 && pos !== selected) {
        selected = pos;
        updateSelection();
      }
    });

    document.addEventListener('keydown', function (e) {
      var isOpen = !modal.hidden;
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (isOpen) closeSearch(); else openSearch();
        return;
      }
      if (isOpen && e.key === 'Escape') {
        e.preventDefault();
        closeSearch();
      }
    });
  })();

  /* ---------------------------------------------------------------- */
  /* Reveals                                                           */
  /* ---------------------------------------------------------------- */

  (function initReveals() {
    var els = $$('[data-reveal]');
    if (!els.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ---------------------------------------------------------------- */
  /* Project filters                                                   */
  /* ---------------------------------------------------------------- */

  (function initProjectFilters() {
    var grid = $('#project-grid');
    if (!grid) return;
    var cards = $$('.project-card', grid);
    var catButtons = $$('[data-filter="category"]');
    var tagButtons = $$('[data-filter="tag"]');
    var empty = $('#project-empty');
    var params = new URLSearchParams(window.location.search);
    var state = {
      category: params.get('category') || 'all',
      tag: params.get('tag') || 'all'
    };

    function exists(buttons, value) {
      return buttons.some(function (b) { return b.getAttribute('data-value') === value; });
    }

    if (!exists(catButtons, state.category)) state.category = 'all';
    if (!exists(tagButtons, state.tag)) state.tag = 'all';

    function apply() {
      catButtons.forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-value') === state.category);
      });
      tagButtons.forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-value') === state.tag);
      });

      var visible = 0;
      cards.forEach(function (card) {
        var cat = card.getAttribute('data-category');
        var tags = (card.getAttribute('data-tags') || '').split('|');
        var ok = (state.category === 'all' || cat === state.category) &&
                 (state.tag === 'all' || tags.indexOf(state.tag) > -1);
        card.hidden = !ok;
        if (ok) {
          visible++;
          card.classList.add('is-visible');
        }
      });

      if (empty) empty.hidden = visible > 0;

      var url = new URL(window.location.href);
      if (state.category !== 'all') url.searchParams.set('category', state.category);
      else url.searchParams.delete('category');
      if (state.tag !== 'all') url.searchParams.set('tag', state.tag);
      else url.searchParams.delete('tag');
      window.history.replaceState(null, '', url.pathname + (url.search || '') + url.hash);
    }

    catButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.category = btn.getAttribute('data-value');
        apply();
      });
    });

    tagButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var value = btn.getAttribute('data-value');
        state.tag = state.tag === value ? 'all' : value;
        apply();
      });
    });

    apply();
  })();

  /* ---------------------------------------------------------------- */
  /* Blog filters                                                      */
  /* ---------------------------------------------------------------- */

  (function initPostFilters() {
    var list = $('#post-list');
    if (!list) return;
    var rows = $$('.post-card', list);
    var buttons = $$('[data-post-filter]');
    var empty = $('#post-empty');
    var params = new URLSearchParams(window.location.search);
    var current = params.get('tag') || 'all';

    var exists = buttons.some(function (b) { return b.getAttribute('data-post-filter') === current; });
    if (!exists) current = 'all';

    function apply() {
      buttons.forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-post-filter') === current);
      });
      var visible = 0;
      rows.forEach(function (row) {
        var tags = (row.getAttribute('data-tags') || '').split('|');
        var ok = current === 'all' || tags.indexOf(current) > -1;
        row.hidden = !ok;
        if (ok) {
          visible++;
          row.classList.add('is-visible');
        }
      });
      if (empty) empty.hidden = visible > 0;

      var url = new URL(window.location.href);
      if (current !== 'all') url.searchParams.set('tag', current);
      else url.searchParams.delete('tag');
      window.history.replaceState(null, '', url.pathname + (url.search || '') + url.hash);
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        current = btn.getAttribute('data-post-filter');
        apply();
      });
    });

    apply();
  })();

  /* ---------------------------------------------------------------- */
  /* Copy / share                                                      */
  /* ---------------------------------------------------------------- */

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error('copy failed'));
      } catch (err) {
        reject(err);
      }
    });
  }

  document.addEventListener('click', function (e) {
    var copyBtn = e.target.closest ? e.target.closest('[data-copy]') : null;
    if (copyBtn) {
      var block = copyBtn.closest('.codeblock');
      var code = block ? $('pre code', block) : null;
      if (!code) return;
      copyText(code.textContent).then(function () {
        var label = $('span', copyBtn);
        if (label) {
          var old = label.textContent;
          label.textContent = '已复制';
          setTimeout(function () { label.textContent = old; }, 1500);
        }
        toast('代码已复制');
      }).catch(function () { toast('复制失败，请手动选择代码'); });
      return;
    }

    var linkBtn = e.target.closest ? e.target.closest('[data-copy-link]') : null;
    if (linkBtn) {
      copyText(window.location.href).then(function () {
        toast('链接已复制');
      }).catch(function () { toast('复制失败'); });
    }
  });

  (function initShare() {
    var url = encodeURIComponent(window.location.href);
    var title = encodeURIComponent(document.title);
    var xLink = $('[data-share="x"]');
    if (xLink) xLink.href = 'https://twitter.com/intent/tweet?text=' + title + '&url=' + url;
    var liLink = $('[data-share="linkedin"]');
    if (liLink) liLink.href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + url;
    [xLink, liLink].forEach(function (a) {
      if (a && a.href.indexOf('http') === 0) a.target = '_blank';
    });
  })();

  /* ---------------------------------------------------------------- */
  /* Docs router                                                       */
  /* ---------------------------------------------------------------- */

  (function initDocs() {
    if (page !== 'docs' || !window.DOCS_DATA) return;
    var data = window.DOCS_DATA;
    var flat = [];
    data.groups.forEach(function (group) {
      group.pages.forEach(function (pg) {
        flat.push(pg);
      });
    });
    if (!flat.length) return;

    var article = $('#doc-article');
    var tocEl = $('#doc-toc');
    var pagerEl = $('#doc-pager');
    var sidebar = $('.docs-sidebar');
    var navToggle = $('.docs-nav-toggle');
    var spyHandler = null;

    function closeMobileNav() {
      if (!sidebar) return;
      sidebar.classList.remove('is-open');
      if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
    }

    function tocMarkup(toc) {
      if (!toc || !toc.length) return '<p class="toc-empty">暂无小节目录</p>';
      return '<ul class="toc-list">' + toc.map(function (item) {
        return '<li class="toc-level-' + item.level + '"><a href="#' + item.id + '">' + escapeHtml(item.text) + '</a></li>';
      }).join('') + '</ul>';
    }

    function initSpy() {
      if (spyHandler) window.removeEventListener('scroll', spyHandler);
      var links = $$('#doc-toc a');
      if (!links.length) return;
      var headings = $$('#doc-article h2[id], #doc-article h3[id]');
      spyHandler = function () {
        var active = null;
        var offset = 120;
        headings.forEach(function (h) {
          if (h.getBoundingClientRect().top <= offset) active = h.id;
        });
        if (!active && headings.length) active = headings[0].id;
        links.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + active);
        });
      };
      window.addEventListener('scroll', spyHandler, { passive: true });
      spyHandler();
    }

    function render(slug, options) {
      options = options || {};
      var idx = flat.findIndex(function (p) { return p.slug === slug; });
      if (idx < 0) idx = 0;
      var pg = flat[idx];

      article.innerHTML = '<h1>' + escapeHtml(pg.title) + '</h1>' +
        (pg.description ? '<p class="doc-desc">' + escapeHtml(pg.description) + '</p>' : '') +
        pg.html;

      document.title = pg.title + ' · ' + data.project.name + ' 文档 · 矮子技术';
      tocEl.innerHTML = tocMarkup(pg.toc);

      $$('.docs-nav-link').forEach(function (a) {
        a.classList.toggle('is-active', a.getAttribute('data-doc-link') === pg.slug);
      });

      var prev = flat[idx - 1];
      var next = flat[idx + 1];
      var pagerCard = function (item, isNext) {
        return '<a' + (isNext ? ' class="pager-next"' : '') + ' href="#' + item.slug + '">' +
          '<span class="pager-label">' + (isNext ? '下一页 &rarr;' : '&larr; 上一页') + '</span>' +
          '<strong>' + escapeHtml(item.title) + '</strong>' +
          (item.description ? '<span class="pager-summary">' + escapeHtml(item.description) + '</span>' : '') +
        '</a>';
      };
      pagerEl.innerHTML =
        (prev ? pagerCard(prev, false) : '') +
        (next ? pagerCard(next, true) : '');

      closeMobileNav();
      initSpy();

      if (options.scroll) {
        var layout = $('.docs-layout');
        if (layout) {
          var top = layout.getBoundingClientRect().top + window.scrollY - 82;
          window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
        }
      }
    }

    function slugFromHash() {
      var raw = window.location.hash.replace(/^#\/?/, '');
      try { return decodeURIComponent(raw); } catch (e) { return raw; }
    }

    var initialSlug = flat.some(function (p) { return p.slug === slugFromHash(); })
      ? slugFromHash()
      : flat[0].slug;

    render(initialSlug);

    window.addEventListener('hashchange', function () {
      var slug = slugFromHash();
      if (flat.some(function (p) { return p.slug === slug; })) {
        render(slug, { scroll: true });
      }
    });

    if (navToggle) {
      navToggle.addEventListener('click', function () {
        if (!sidebar) return;
        var open = sidebar.classList.toggle('is-open');
        navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    if (sidebar) {
      sidebar.addEventListener('click', function (e) {
        if (e.target.closest('.docs-nav-link') && window.innerWidth <= 960) {
          closeMobileNav();
        }
      });
    }
  })();

  /* ---------------------------------------------------------------- */
  /* Contact form                                                      */
  /* ---------------------------------------------------------------- */

  (function initContact() {
    var form = $('#contact-form');
    if (!form) return;

    var canvas = $('#captcha-canvas');
    if (canvas) {
      initCaptcha(form, canvas);
    }

    var plan = new URLSearchParams(window.location.search).get('plan');
    var subjectInput = $('#cf-subject');
    if (plan && subjectInput && !subjectInput.value) {
      subjectInput.value = '咨询：' + plan;
    }
  })();

  function initCaptcha(form, canvas) {
    var ctx = canvas.getContext('2d');
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var code = '';
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    function paint() {
      var w = canvas.clientWidth || 118;
      var h = canvas.clientHeight || 38;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);

      var i;
      for (i = 0; i < 5; i++) {
        ctx.strokeStyle = 'rgba(107,114,128,' + (0.18 + Math.random() * 0.18) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(Math.random() * w, Math.random() * h);
        ctx.lineTo(Math.random() * w, Math.random() * h);
        ctx.stroke();
      }
      for (i = 0; i < 26; i++) {
        ctx.fillStyle = 'rgba(113,113,122,0.32)';
        ctx.fillRect(Math.random() * w, Math.random() * h, 1.3, 1.3);
      }

      var colors = ['#3f3f46', '#18181b', '#52525b', '#27272a'];

      var step = w / 5;
      code.split('').forEach(function (ch, index) {
        ctx.save();
        ctx.translate(step * (index + 0.8), h / 2 + (Math.random() * 5 - 2.5));
        ctx.rotate(Math.random() * 0.34 - 0.17);
        ctx.font = '600 19px "Instrument Sans", "IBM Plex Mono", sans-serif';
        ctx.fillStyle = colors[index % colors.length];
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ch, 0, 0);
        ctx.restore();
      });
    }

    function refresh() {
      code = Array.from({ length: 4 }, function () {
        return chars.charAt(Math.floor(Math.random() * chars.length));
      }).join('');
      paint();
    }

    refresh();
    canvas.addEventListener('click', refresh);
    var refreshBtn = $('[data-captcha-refresh]');
    if (refreshBtn) refreshBtn.addEventListener('click', refresh);
    window.addEventListener('themechange', paint);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(paint);
    }

    var submit = $('#contact-submit');
    var submitHtml = submit ? submit.innerHTML : '';

    function setError(name, message) {
      var input = form.elements[name];
      if (!input) return;
      var field = input.closest('.field');
      if (!field) return;
      var err = $('[data-error-for="' + name + '"]', field);
      field.classList.toggle('has-error', !!message);
      if (err) err.textContent = message || '';
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }

    form.addEventListener('input', function (e) {
      if (e.target.name) setError(e.target.name, '');
    });
    form.addEventListener('change', function (e) {
      if (e.target.name) setError(e.target.name, '');
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var values = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        subject: form.elements.subject.value.trim(),
        message: form.elements.message.value.trim(),
        captcha: form.elements.captcha.value.trim()
      };

      var checks = [
        ['name', values.name ? '' : '请输入姓名'],
        ['email', !values.email ? '请输入电子邮件' : (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) ? '电子邮件格式不正确' : '')],
        ['message', values.message ? '' : '请输入消息'],
        ['captcha', !values.captcha ? '请输入验证码' : (values.captcha.toUpperCase() !== code ? '验证码不正确' : '')]
      ];

      var firstInvalid = null;
      checks.forEach(function (pair) {
        setError(pair[0], pair[1]);
        if (pair[1] && !firstInvalid) firstInvalid = pair[0];
      });

      if (firstInvalid) {
        var input = form.elements[firstInvalid];
        if (input) input.focus();
        return;
      }

      if (submit) {
        submit.disabled = true;
        submit.textContent = '发送中…';
      }

      window.setTimeout(function () {
        if (submit) {
          submit.disabled = false;
          submit.innerHTML = submitHtml;
        }
        form.reset();
        refresh();
        toast('消息已发送，我会尽快回复。');
      }, 700);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Hero terminal                                                     */
  /* ---------------------------------------------------------------- */

  (function initTerminal() {
    var canvas = $('#hero-canvas');
    if (!canvas) return;
    var lines = window.HERO_LINES || [];
    if (!lines.length) return;

    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, cols = [];
    var raf = 0, running = false, last = 0;
    var lineHeight = 20;
    var COL_W = 360;
    var colors = { ink: '228, 228, 231' };

    function readColors() {
      var cs = getComputedStyle(document.documentElement);
      colors.ink = cs.getPropertyValue('--terminal-ink').trim() || colors.ink;
    }

    function maxBuffer() {
      return Math.max(1, Math.floor((H - 16) / lineHeight));
    }

    function pickLine() {
      return lines[Math.floor(Math.random() * lines.length)];
    }

    function lineWeight(text) {
      if (text.charAt(0) === '$') return 0.95;
      if (text.indexOf('[ OK ]') === 0) return 0.85;
      if (text.indexOf('[WARN]') === 0) return 0.75;
      return 0.5;
    }

    function makeColumns() {
      var layoutW = Math.max(W, window.innerWidth || W);
      var count = Math.max(1, Math.ceil(layoutW / COL_W));
      var colW = layoutW / count;
      cols = [];
      for (var i = 0; i < count; i++) {
        var x = i * colW;
        var dim = count > 1 && Math.abs(x + colW / 2 - layoutW / 2) < layoutW * 0.22 ? 0.35 : 1;
        var buffer = [];
        var pre = Math.floor(Math.random() * maxBuffer());
        for (var k = 0; k < pre; k++) buffer.push(pickLine());
        cols.push({
          x: x,
          dim: dim,
          buffer: buffer,
          cur: pickLine(),
          typed: 0,
          cps: 35 + Math.random() * 55,
          wait: Math.random()
        });
      }
    }

    function measure() {
      var parent = canvas.parentElement;
      if (!parent) return false;
      var rect = parent.getBoundingClientRect();
      if (rect.width < 8 || rect.height < 8) return false;
      W = Math.round(rect.width);
      H = Math.round(rect.height);
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeColumns();
      readColors();
      if (reduceMotion) {
        cols.forEach(function (col, ci) {
          col.buffer = [];
          for (var i = 0; i < maxBuffer() - 1; i++) {
            col.buffer.push(lines[(ci * 7 + i) % lines.length]);
          }
          col.cur = '';
        });
        draw(performance.now());
      }
      return true;
    }

    function draw(now) {
      if (W < 8 || H < 8) return;
      ctx.clearRect(0, 0, W, H);
      ctx.font = '13px "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textBaseline = 'top';
      var d = maxBuffer();
      var blink = Math.floor(now / 500) % 2 === 0;

      cols.forEach(function (col) {
        col.buffer.forEach(function (text, i) {
          var alpha = (0.35 + 0.65 * ((i + 1) / d)) * lineWeight(text) * col.dim;
          ctx.fillStyle = 'rgba(' + colors.ink + ',' + alpha.toFixed(3) + ')';
          ctx.fillText(text, col.x, 8 + i * lineHeight);
        });
        var y = 8 + col.buffer.length * lineHeight;
        if (y > H - lineHeight) return;
        var typed = col.cur.slice(0, Math.floor(col.typed));
        ctx.fillStyle = 'rgba(' + colors.ink + ',' + (lineWeight(col.cur) * col.dim).toFixed(3) + ')';
        ctx.fillText(typed, col.x, y);
        if (blink) {
          ctx.fillStyle = 'rgba(' + colors.ink + ',' + (0.9 * col.dim).toFixed(3) + ')';
          ctx.fillRect(col.x + ctx.measureText(typed).width + 2, y + 1, 7, 14);
        }
      });
    }

    function step(dt) {
      cols.forEach(function (col) {
        if (col.wait > 0) {
          col.wait -= dt;
          return;
        }
        if (col.typed < col.cur.length) {
          col.typed = Math.min(col.cur.length, col.typed + col.cps * dt);
          return;
        }
        col.buffer.push(col.cur);
        while (col.buffer.length > maxBuffer()) col.buffer.shift();
        col.cur = pickLine();
        col.typed = 0;
        col.wait = col.cur.charAt(0) === '$' ? 0.4 + Math.random() * 0.6 : Math.random() * 0.25;
      });
    }

    function frame(now) {
      if (!running) return;
      var dt = Math.min((now - last) / 1000, 0.064);
      last = now;
      step(dt);
      draw(now);
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (reduceMotion) {
        if (cols.length) draw(performance.now());
        return;
      }
      if (running || !cols.length) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    measure();
    start();

    var roTimer = 0;
    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      new ResizeObserver(function () {
        clearTimeout(roTimer);
        roTimer = setTimeout(function () {
          stop();
          measure();
          start();
        }, 140);
      }).observe(canvas.parentElement);
    } else {
      var resizeTimer = 0;
      window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
          stop();
          measure();
          start();
        }, 160);
      });
    }

    window.addEventListener('themechange', function () {
      readColors();
      if (reduceMotion) draw(performance.now());
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) start();
        else stop();
      }, { threshold: 0.02 }).observe(canvas.parentElement);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) start();
    });
  })();

  /* ---------------------------------------------------------------- */
  /* Misc                                                              */
  /* ---------------------------------------------------------------- */

  (function initToTop() {
    var toTop = document.querySelector('.to-top');
    if (!toTop) return;
    function sync() {
      toTop.classList.toggle('is-visible', window.scrollY > 600);
    }
    window.addEventListener('scroll', sync, { passive: true });
    sync();
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  })();

  $$('a[href^="#"]').forEach(function (a) {
    if (a.closest('.docs-nav') || a.closest('#doc-toc') || a.closest('#doc-pager') || a.closest('.pager-card')) {
      a.addEventListener('click', function (e) {
        var href = a.getAttribute('href');
        if (href && href.length > 1) {
          var target = document.getElementById(href.slice(1));
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
            window.history.replaceState(null, '', href);
          }
        }
      });
    }
  });
})();
