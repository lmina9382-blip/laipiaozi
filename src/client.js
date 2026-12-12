(function () {
  'use strict';

  var root = (document.body && document.body.dataset.root) || '';
  var page = (document.body && document.body.dataset.page) || '';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var html = document.documentElement;
  var PAYMENT_ADDRESS = 'TLuqQUBhVKe34TeRc7yCcxRrGtXWizRVbY';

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
    if (page !== 'docs') return;
    var dataEl = document.getElementById('docs-data');
    if (!dataEl) return;
    var data;
    try { data = JSON.parse(dataEl.textContent); } catch (e) { return; }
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
    var contactEndpoint = 'https://formsubmit.co/ajax/aipiaozi1@gmail.com';

    function sendMessage(values) {
      var payload = {
        name: values.name,
        email: values.email,
        subject: values.subject || '',
        message: values.message,
        _subject: 'laipiaozii.com 新留言：' + (values.subject || values.name),
        _template: 'table',
        _captcha: 'false'
      };
      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 20000);
      return fetch(contactEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (!res.ok || String(data.success) !== 'true') {
            throw new Error((data && data.message) || ('HTTP ' + res.status));
          }
          return data;
        });
      }).finally(function () { clearTimeout(timer); });
    }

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

      var honey = form.elements._honey ? form.elements._honey.value : '';
      if (honey) {
        form.reset();
        refresh();
        toast('消息已发送，我会尽快回复。');
        return;
      }

      if (submit) {
        submit.disabled = true;
        submit.textContent = '发送中…';
      }

      sendMessage(values).then(function () {
        form.reset();
        refresh();
        toast('消息已发送，我会尽快回复。');
      }).catch(function () {
        toast('发送失败，请稍后再试。');
      }).finally(function () {
        if (submit) {
          submit.disabled = false;
          submit.innerHTML = submitHtml;
        }
      });
    });
  }

  /* ---------------------------------------------------------------- */
  /* Hero terminal                                                     */
  /* ---------------------------------------------------------------- */

  (function initTerminal() {
    var canvas = $('.hero-terminal-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var COL_W = 360;
    var LINE_H = 20;
    var FONT = '13px ui-monospace, SFMono-Regular, Menlo, monospace';
    var INK = '200, 240, 49';
    var LINES = [
      '$ ssh deploy@edge-01',
      'connecting to 10.0.4.17:22 ...',
      '[ OK ] handshake complete (ed25519)',
      '$ ./deploy --zero-downtime',
      'building release ............. done',
      'uploading artifact 4.2 MB  ██████████ 100%',
      '[ OK ] health check passed',
      'switching traffic -> blue',
      '0x7ffd3a10  4f 52 44 45 52 00 1a 9c  ORDER...',
      '0x7ffd3a20  e3 01 7f 00 00 2c 88 41  ......,.A',
      'sha256 9f2c1e7a4b0d...e01d  verified',
      'GET /orders?page=1  200  3ms',
      'ws: 1,284 clients online',
      'tick 18,422/s  p99 1.8ms',
      'cache hit ratio 98.7%',
      '$ tail -f /var/log/edge.log',
      'worker[3] ready',
      'TLS 1.3 · h2 · brotli',
      'backup snapshot #4127 stored',
      '[WARN] retrying peer node-2 (1/3)',
      '[ OK ] peer node-2 reconnected',
      'migrations up to date',
      '$ uptime',
      'up 214 days, load 0.18 0.22 0.19',
      '$ ping -c 1 gateway',
      '64 bytes from 10.0.0.1: ttl=64 time=0.42 ms'
    ];

    var cols = [];
    var W = 0, H = 0, dpr = 1;
    var raf = 0, running = false, last = 0;
    var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    function pick() {
      return LINES[Math.floor(Math.random() * LINES.length)];
    }

    function brightness(line) {
      if (line.indexOf('$') === 0) return 0.95;
      if (line.indexOf('[ OK ]') === 0) return 0.85;
      if (line.indexOf('[WARN]') === 0) return 0.75;
      return 0.5;
    }

    function paint(alpha) {
      ctx.fillStyle = 'rgba(' + INK + ',' + alpha.toFixed(3) + ')';
    }

    function layout() {
      var rect = canvas.parentElement.getBoundingClientRect();
      W = Math.max(1, Math.round(rect.width));
      H = Math.max(1, Math.round(rect.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = FONT;
      ctx.textBaseline = 'top';

      var count = Math.max(1, Math.floor(W / COL_W));
      var gap = (W - count * COL_W) / (count + 1);
      var rows = Math.max(1, Math.floor((H - 16) / LINE_H));
      cols = [];
      for (var i = 0; i < count; i++) {
        var x = gap + i * (COL_W + gap) + 12;
        var dim = count > 1 && Math.abs(x + COL_W / 2 - W / 2) < W * 0.22 ? 0.35 : 1;
        var lines = [];
        var n = Math.floor(Math.random() * rows);
        for (var j = 0; j < n; j++) lines.push(pick());
        cols.push({
          x: x,
          dim: dim,
          lines: lines,
          current: pick(),
          typed: 0,
          cps: 35 + Math.random() * 55,
          wait: Math.random()
        });
      }
    }

    function step(dt) {
      var rows = Math.max(1, Math.floor((H - 16) / LINE_H));
      for (var i = 0; i < cols.length; i++) {
        var col = cols[i];
        if (col.wait > 0) {
          col.wait -= dt;
        } else if (col.typed < col.current.length) {
          col.typed = Math.min(col.current.length, col.typed + col.cps * dt);
        } else {
          col.lines.push(col.current);
          while (col.lines.length > rows) col.lines.shift();
          col.current = pick();
          col.typed = 0;
          col.wait = col.current.indexOf('$') === 0 ? 0.4 + Math.random() * 0.6 : Math.random() * 0.25;
        }
      }
    }

    function draw(now) {
      ctx.clearRect(0, 0, W, H);
      ctx.font = FONT;
      ctx.textBaseline = 'top';
      var caret = reduceMotion || now % 1000 < 520;
      var rows = Math.max(1, Math.floor((H - 16) / LINE_H));
      for (var i = 0; i < cols.length; i++) {
        var col = cols[i];
        for (var j = 0; j < col.lines.length; j++) {
          var a = (0.35 + 0.65 * ((j + 1) / rows)) * brightness(col.lines[j]) * col.dim;
          paint(a);
          ctx.fillText(col.lines[j], col.x, 8 + j * LINE_H);
        }
        var y = 8 + col.lines.length * LINE_H;
        var text = col.current.slice(0, Math.floor(col.typed));
        paint(brightness(col.current) * col.dim);
        ctx.fillText(text, col.x, y);
        if (caret) {
          paint(0.9 * col.dim);
          ctx.fillRect(col.x + ctx.measureText(text).width + 2, y + 1, 7, 14);
        }
      }
    }

    function frame(now) {
      if (!running) return;
      var dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      step(dt);
      draw(now);
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running || reduceMotion || !cols.length) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    function reset() {
      stop();
      layout();
      if (reduceMotion) draw(0);
      else start();
    }

    layout();
    draw(0);
    start();

    var roTimer = 0;
    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      new ResizeObserver(function () {
        clearTimeout(roTimer);
        roTimer = setTimeout(reset, 140);
      }).observe(canvas.parentElement);
    } else {
      var resizeTimer = 0;
      window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(reset, 160);
      });
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) start();
        else stop();
      }, { threshold: 0.02 }).observe(canvas.parentElement);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else start();
    });
  })();

  /* ---------------------------------------------------------------- */
  /* Store                                                             */
  /* ---------------------------------------------------------------- */

  function readOrders() {
    try {
      var raw = localStorage.getItem('laipiaozi-orders');
      var list = raw ? JSON.parse(raw) : [];
      return Object.prototype.toString.call(list) === '[object Array]' ? list : [];
    } catch (e) {
      return [];
    }
  }

  function saveOrder(order) {
    try {
      var list = readOrders();
      list.unshift(order);
      localStorage.setItem('laipiaozi-orders', JSON.stringify(list.slice(0, 50)));
    } catch (e) {}
  }

  function orderId() {
    var d = new Date();
    function p(n) { return String(n).padStart(2, '0'); }
    return 'SP' + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) +
      p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds()) +
      String(Math.floor(Math.random() * 9000) + 1000);
  }

  var SORT_VALUES = ['recommended', 'latest', 'price-asc', 'price-desc', 'sales'];

  (function initStoreIndex() {
    if (page !== 'store') return;
    var grid = document.getElementById('store-grid');
    if (!grid) return;
    var cards = $$('.store-card', grid);
    cards.forEach(function (card, i) { card.dataset.index = String(i); });
    var perPage = 16;
    var state = { category: 'all', q: '', sort: 'recommended', page: 1 };
    var search = document.getElementById('store-search');
    var empty = document.getElementById('store-empty');
    var sortWrap = $('[data-store-sort]');
    var sortBtn = sortWrap && $('.store-sort-btn', sortWrap);
    var sortMenu = sortWrap && $('.store-sort-menu', sortWrap);
    var sortValue = sortWrap && $('[data-sort-value]', sortWrap);
    var chips = $$('[data-store-filter]');

    function filtered() {
      return cards.filter(function (card) {
        if (state.category !== 'all' && card.dataset.category !== state.category) return false;
        if (state.q && card.dataset.search.toLowerCase().indexOf(state.q) === -1) return false;
        return true;
      });
    }

    function sortList(list) {
      var sorted = list.slice();
      if (state.sort === 'price-asc') {
        sorted.sort(function (a, b) { return parseFloat(a.dataset.priceValue) - parseFloat(b.dataset.priceValue); });
      } else if (state.sort === 'price-desc') {
        sorted.sort(function (a, b) { return parseFloat(b.dataset.priceValue) - parseFloat(a.dataset.priceValue); });
      } else if (state.sort === 'sales') {
        sorted.sort(function (a, b) {
          var diff = Number(b.dataset.sold || 0) - Number(a.dataset.sold || 0);
          return diff || Number(a.dataset.index) - Number(b.dataset.index);
        });
      } else if (state.sort === 'latest') {
        sorted.sort(function (a, b) { return Number(b.dataset.index) - Number(a.dataset.index); });
      } else {
        sorted.sort(function (a, b) { return Number(a.dataset.index) - Number(b.dataset.index); });
      }
      return sorted;
    }

    function syncUrl() {
      var url = new URL(window.location.href);
      if (state.category === 'all') url.searchParams.delete('category');
      else url.searchParams.set('category', state.category);
      if (state.q) url.searchParams.set('q', state.q);
      else url.searchParams.delete('q');
      if (state.sort === 'recommended') url.searchParams.delete('sort');
      else url.searchParams.set('sort', state.sort);
      if (state.page === 1) url.searchParams.delete('page');
      else url.searchParams.set('page', String(state.page));
      window.history.replaceState(null, '', url.pathname + (url.search || '') + url.hash);
    }

    function syncChips() {
      chips.forEach(function (c) { c.classList.toggle('is-active', c.dataset.storeFilter === state.category); });
    }

    function render() {
      var list = sortList(filtered());
      var pages = Math.max(1, Math.ceil(list.length / perPage));
      if (state.page > pages) state.page = pages;
      cards.forEach(function (c) { c.hidden = true; });
      list.slice((state.page - 1) * perPage, state.page * perPage).forEach(function (c) {
        c.hidden = false;
        grid.appendChild(c);
      });
      if (empty) empty.hidden = list.length !== 0;
      $$('[data-page-total]').forEach(function (el) { el.textContent = String(pages); });
      var nums = $('[data-pager-nums]');
      if (nums) {
        var html = '';
        for (var i = 1; i <= pages; i++) {
          html += '<button class="pager-btn' + (i === state.page ? ' is-active' : '') + '" type="button" data-page-num="' + i + '">' + i + '</button>';
        }
        nums.innerHTML = html;
        $$('[data-page-num]', nums).forEach(function (btn) {
          btn.addEventListener('click', function () { go(Number(btn.dataset.pageNum)); });
        });
      }
      $$('[data-page-prev]').forEach(function (b) { b.disabled = state.page <= 1; });
      $$('[data-page-next]').forEach(function (b) { b.disabled = state.page >= pages; });
      var first = $('[data-page-first]');
      var last = $('[data-page-last]');
      if (first) first.disabled = state.page <= 1;
      if (last) last.disabled = state.page >= pages;
      $$('.pager-jump input, .pager-jump-mobile input').forEach(function (input) {
        if (document.activeElement !== input) input.value = String(state.page);
      });
    }

    function go(n) {
      state.page = n;
      render();
      syncUrl();
      var pager = $('.store-pager');
      if (pager && pager.getBoundingClientRect().top < 0) {
        pager.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      }
    }

    function applyJump(input) {
      var n = parseInt(input.value, 10);
      var pages = Math.max(1, Math.ceil(filtered().length / perPage));
      if (!n || n < 1) n = 1;
      if (n > pages) n = pages;
      go(n);
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function (e) {
        e.preventDefault();
        state.category = chip.dataset.storeFilter;
        state.page = 1;
        syncChips();
        render();
        syncUrl();
      });
    });

    if (search) {
      search.addEventListener('input', function () {
        state.q = search.value.trim().toLowerCase();
        state.page = 1;
        render();
        syncUrl();
      });
      search.addEventListener('search', function () {
        state.q = search.value.trim().toLowerCase();
        state.page = 1;
        render();
        syncUrl();
      });
    }

    if (sortBtn && sortMenu) {
      sortBtn.addEventListener('click', function () {
        var open = sortMenu.hidden;
        sortMenu.hidden = !open;
        sortBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      $$('[data-sort]', sortMenu).forEach(function (opt) {
        opt.addEventListener('click', function () {
          state.sort = opt.dataset.sort;
          state.page = 1;
          if (sortValue) sortValue.textContent = opt.textContent.trim();
          $$('[data-sort]', sortMenu).forEach(function (o) {
            o.classList.toggle('is-active', o === opt);
            o.setAttribute('aria-selected', o === opt ? 'true' : 'false');
          });
          sortMenu.hidden = true;
          sortBtn.setAttribute('aria-expanded', 'false');
          render();
          syncUrl();
        });
      });
      document.addEventListener('click', function (e) {
        if (!sortWrap.contains(e.target)) {
          sortMenu.hidden = true;
          sortBtn.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !sortMenu.hidden) {
          sortMenu.hidden = true;
          sortBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    $$('[data-page-prev]').forEach(function (b) { b.addEventListener('click', function () { go(Math.max(1, state.page - 1)); }); });
    $$('[data-page-next]').forEach(function (b) {
      b.addEventListener('click', function () {
        var pages = Math.max(1, Math.ceil(filtered().length / perPage));
        go(Math.min(pages, state.page + 1));
      });
    });
    var firstBtn = $('[data-page-first]');
    var lastBtn = $('[data-page-last]');
    if (firstBtn) firstBtn.addEventListener('click', function () { go(1); });
    if (lastBtn) {
      lastBtn.addEventListener('click', function () {
        go(Math.max(1, Math.ceil(filtered().length / perPage)));
      });
    }
    $$('[data-pager-jump]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        applyJump($('input', form));
      });
    });
    $$('.pager-jump-mobile input').forEach(function (input) {
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          applyJump(input);
        }
      });
      input.addEventListener('change', function () { applyJump(input); });
    });

    var params = new URLSearchParams(window.location.search);
    var cat = params.get('category');
    if (cat && chips.some(function (c) { return c.dataset.storeFilter === cat; })) state.category = cat;
    var q = params.get('q');
    if (q) {
      state.q = q.trim().toLowerCase();
      if (search) search.value = q;
    }
    var sort = params.get('sort');
    if (sort && SORT_VALUES.indexOf(sort) !== -1) {
      state.sort = sort;
      var opt = $('[data-sort="' + sort + '"]', sortMenu);
      if (opt) {
        if (sortValue) sortValue.textContent = opt.textContent.trim();
        $$('[data-sort]', sortMenu).forEach(function (o) {
          o.classList.toggle('is-active', o === opt);
          o.setAttribute('aria-selected', o === opt ? 'true' : 'false');
        });
      }
    }
    var pg = parseInt(params.get('page'), 10);
    if (pg > 0) state.page = pg;

    syncChips();
    render();
  })();

  (function initCheckout() {
    if (page !== 'store-detail') return;
    var modal = document.getElementById('checkout');
    var form = document.getElementById('checkout-form');
    if (!modal || !form) return;
    var success = $('.checkout-success', modal);
    var titleEl = $('[data-checkout-product]', modal);
    var priceEl = $('[data-checkout-price]', modal);
    var contact = document.getElementById('checkout-contact');
    var note = document.getElementById('checkout-note');
    var current = null;
    var couponRow = $('.coupon-row', modal);
    var couponInput = $('.coupon-input', modal);

    function open(btn) {
      current = { slug: btn.dataset.product, title: btn.dataset.title, price: btn.dataset.price };
      if (titleEl) titleEl.textContent = current.title;
      if (priceEl) priceEl.textContent = current.price;
      form.hidden = false;
      success.hidden = true;
      form.reset();
      var field = contact.parentElement;
      field.classList.remove('has-error');
      if (couponRow) couponRow.hidden = true;
      if (couponInput) couponInput.value = '';
      modal.hidden = false;
      document.body.classList.add('checkout-open');
      window.setTimeout(function () { contact.focus(); }, 40);
    }

    function close() {
      modal.hidden = true;
      document.body.classList.remove('checkout-open');
    }

    $$('[data-buy]').forEach(function (b) { b.addEventListener('click', function () { open(b); }); });
    if (new URLSearchParams(window.location.search).get('buy') === '1') {
      var direct = $('[data-buy]');
      if (direct) window.setTimeout(function () { open(direct); }, 150);
    }
    $$('[data-checkout-close]', modal).forEach(function (b) { b.addEventListener('click', close); });
    var copyAddress = $('[data-copy-address]', modal);
    if (copyAddress) {
      copyAddress.addEventListener('click', function () {
        function fallback() {
          var ta = document.createElement('textarea');
          ta.value = PAYMENT_ADDRESS;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); toast('收款地址已复制'); }
          catch (err) { toast('复制失败，请手动选择地址'); }
          document.body.removeChild(ta);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(PAYMENT_ADDRESS).then(function () { toast('收款地址已复制'); }, fallback);
        } else {
          fallback();
        }
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) close();
    });

    var toggle = $('[data-coupon-toggle]', modal);
    var apply = $('[data-coupon-apply]', modal);
    if (toggle && couponRow) {
      toggle.addEventListener('click', function () { couponRow.hidden = !couponRow.hidden; });
    }
    if (apply) {
      apply.addEventListener('click', function () {
        if (!couponInput.value.trim()) toast('请输入优惠码');
        else toast('优惠码无效或已过期');
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = contact.value.trim();
      var field = contact.parentElement;
      if (!value || !/^([^@\s]+@[^@\s]+\.[^@\s]+|@?[A-Za-z0-9_]{3,})$/.test(value)) {
        field.classList.add('has-error');
        var err = $('[data-error-for="contact"]', field);
        if (err) err.textContent = '请填写有效的电子邮件或 Telegram 用户名';
        return;
      }
      field.classList.remove('has-error');
      var order = {
        id: orderId(),
        product: current.slug,
        title: current.title,
        price: current.price,
        contact: value,
        note: note.value.trim(),
        date: new Date().toISOString(),
        status: '待付款',
      };
      saveOrder(order);
      $('[data-order-id]', success).textContent = order.id;
      $('[data-order-contact]', success).textContent = value;
      form.hidden = true;
      success.hidden = false;
      toast('订单已创建：' + order.id);
    });
  })();

  (function initLookup() {
    if (page !== 'store-lookup') return;
    var form = document.getElementById('lookup-form');
    if (!form) return;
    var orderInput = document.getElementById('lookup-order');
    var contactInput = document.getElementById('lookup-contact');
    var result = document.getElementById('lookup-result');
    var params = new URLSearchParams(window.location.search);
    if (params.get('order')) orderInput.value = params.get('order');

    function error(input, msg) {
      var field = input.parentElement;
      field.classList.add('has-error');
      var el = $('[data-error-for="' + (input.name) + '"]', field);
      if (el) el.textContent = msg;
    }

    function clearError(input) {
      input.parentElement.classList.remove('has-error');
    }

    [orderInput, contactInput].forEach(function (input) {
      input.addEventListener('input', function () { clearError(input); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var id = orderInput.value.trim().toUpperCase();
      var contact = contactInput.value.trim();
      var ok = true;
      if (!id) { error(orderInput, '请输入订单号'); ok = false; }
      if (!contact) { error(contactInput, '请输入电子邮件或 Telegram'); ok = false; }
      if (!ok) return;
      var found = readOrders().filter(function (o) {
        return String(o.id).toUpperCase() === id && String(o.contact).toLowerCase() === contact.toLowerCase();
      })[0];
      if (!found) {
        toast('未找到订单，请检查订单号和联系方式');
        return;
      }
      var when = new Date(found.date);
      result.hidden = false;
      result.innerHTML = '<h2>订单详情</h2>' +
        '<dl>' +
        '<dt>订单号</dt><dd>' + escapeHtml(found.id) + '</dd>' +
        '<dt>产品</dt><dd>' + escapeHtml(found.title) + '</dd>' +
        '<dt>金额</dt><dd>' + escapeHtml(found.price) + ' USDT</dd>' +
        '<dt>收款地址</dt><dd class="lookup-addr">' + escapeHtml(PAYMENT_ADDRESS) + '</dd>' +
        '<dt>状态</dt><dd><span class="lookup-status">' + escapeHtml(found.status || '待付款') + '</span></dd>' +
        '<dt>下单时间</dt><dd>' + escapeHtml(isNaN(when.getTime()) ? found.date : when.toLocaleString('zh-CN')) + '</dd>' +
        '</dl>';
      toast('已找到订单');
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

  (function initCtaField() {
    var canvas = document.querySelector('.cta-plus');
    if (!canvas || !canvas.getContext) return;
    var panel = canvas.closest('.cta-panel');
    if (!panel) return;
    var ctx = canvas.getContext('2d');
    var CHARS = '  ..::-=+*#%@';
    var CELL_W = 11;
    var CELL_H = 18;
    var FRAME_MS = 70;
    var cols = 0;
    var rows = 0;
    var noise = new Float32Array(0);
    var dpr = 1;
    var raf = 0;
    var last = 0;
    var started = 0;
    var pointer = { x: 0, y: 0, active: false };

    function resize() {
      var rect = panel.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      cols = Math.ceil(rect.width / CELL_W);
      rows = Math.ceil(rect.height / CELL_H);
      noise = new Float32Array(cols * rows);
      for (var i = 0; i < noise.length; i++) noise[i] = Math.random() * 0.12;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(timeMs) {
      var w = canvas.width / dpr;
      var h = canvas.height / dpr;
      ctx.clearRect(0, 0, w, h);
      ctx.font = "12px 'IBM Plex Mono', ui-monospace, monospace";
      ctx.textBaseline = 'top';
      var time = (timeMs - started) / 1000;
      var px = pointer.x / CELL_W;
      var py = pointer.y / CELL_H;
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var v = Math.sin(c * 0.09 + time * 0.7) +
            Math.sin(r * 0.21 - time * 0.5) +
            Math.sin((c + r * 1.6) * 0.06 + time * 0.35) +
            Math.sin(Math.hypot(c - cols * 0.7, (r - rows * 0.5) * 1.8) * 0.16 - time * 1.1);
          v = (v + 4) / 8;
          v = Math.max(0, (v - 0.32) / 0.5) + noise[r * cols + c];
          if (pointer.active) {
            var d = Math.hypot(c - px, (r - py) * 1.6);
            if (d < 9) v += (1 - d / 9) * 0.6;
          }
          var idx = Math.min(12, Math.floor(v * 12));
          if (idx < 2) continue;
          ctx.fillStyle = idx >= 11 ? 'rgba(200, 240, 49, 0.85)' : 'rgba(255, 255, 255, ' + (0.08 + (idx / 12) * 0.42).toFixed(3) + ')';
          ctx.fillText(CHARS.charAt(idx), c * CELL_W, r * CELL_H);
        }
      }
    }

    function frame(t) {
      raf = window.requestAnimationFrame(frame);
      if (t - last < FRAME_MS) return;
      last = t;
      draw(t);
    }

    panel.addEventListener('pointermove', function (e) {
      var rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    });
    panel.addEventListener('pointerleave', function () { pointer.active = false; });

    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { resize(); if (reduceMotion) draw(started); }).observe(panel);
    } else {
      window.addEventListener('resize', function () { resize(); if (reduceMotion) draw(started); });
    }
    resize();
    started = window.performance ? performance.now() : Date.now();
    if (reduceMotion) {
      draw(started);
      return;
    }
    raf = window.requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        window.cancelAnimationFrame(raf);
      } else {
        last = 0;
        raf = window.requestAnimationFrame(frame);
      }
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
