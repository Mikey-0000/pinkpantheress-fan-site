/* ==========================================================================
   gallery.js — scrapbook masonry, category filters, visitor uploads
   (kept in memory only) and the full-screen lightbox.
   ========================================================================== */
(function () {
  'use strict';
  var PP = window.PP, D = PP.DATA, $ = PP.$, $$ = PP.$$, esc = PP.esc, icon = PP.icon;
  var rot = [-2.2, 1.4, -0.8, 2.1, -1.5, 0.9, -2.6, 1.8];

  /* ---------- lightbox ---------- */
  var lb = null, lbList = [], lbIdx = 0, lbOpener = null;

  function lbShow(i, first) {
    lbIdx = (i + lbList.length) % lbList.length;
    var g = lbList[lbIdx];
    var img = $('.lb__img', lb);
    var fig = $('.lb__fig', lb);
    fig.classList.remove('is-in');
    var swap = function () {
      img.src = g.src;
      img.alt = g.title + (g.note ? ' (' + g.note + ')' : '');
      img.width = g.w; img.height = g.h;
      $('.lb__title', lb).textContent = g.title;
      $('.lb__meta', lb).textContent = (D.catLabels[g.cat] || g.cat) + (g.note ? ' · ' + g.note : '');
      $('.lb__count', lb).textContent = (lbIdx + 1) + ' / ' + lbList.length;
      var orig = $('.lb__orig', lb);
      orig.href = g.src;
      var done = function () {
        fig.classList.add('is-in');
        if (first && lbOpener && !PP.reduceMotion) {
          var a = lbOpener.getBoundingClientRect(), b = img.getBoundingClientRect();
          if (b.width && a.width) {
            var dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
            var s = a.width / b.width;
            img.style.transition = 'none';
            img.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')';
            void img.offsetWidth;
            img.style.transition = 'transform .55s cubic-bezier(.2,.8,.2,1)';
            img.style.transform = 'none';
          }
        } else { img.style.transform = 'none'; }
      };
      if (img.complete && img.naturalWidth) done(); else { img.onload = done; img.onerror = done; }
    };
    if (first || PP.reduceMotion) swap(); else setTimeout(swap, 140);
    /* warm the neighbours */
    [1, -1].forEach(function (d) { var n = lbList[(lbIdx + d + lbList.length) % lbList.length]; if (n) { var p = new Image(); p.src = n.src; } });
  }

  function lbOpen(list, i, opener) {
    lbList = list; lbOpener = opener;
    lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Image viewer');
    lb.innerHTML =
      '<button class="lb__close" type="button" aria-label="Close viewer">' + icon('close') + '</button>' +
      '<button class="lb__nav lb__prev" type="button" aria-label="Previous image">' + icon('prev') + '</button>' +
      '<figure class="lb__fig"><div class="lb__frame"><img class="lb__img" alt=""></div>' +
        '<figcaption><span class="lb__title hand"></span><span class="lb__meta mono"></span></figcaption></figure>' +
      '<button class="lb__nav lb__next" type="button" aria-label="Next image">' + icon('next') + '</button>' +
      '<div class="lb__foot mono"><span class="lb__count"></span><a class="lb__orig" target="_blank" rel="noopener">open original ' + icon('arrow') + '</a></div>';
    document.body.appendChild(lb);
    document.documentElement.classList.add('is-locked');
    requestAnimationFrame(function () { lb.classList.add('is-open'); });
    lbShow(i, true);
    $('.lb__close', lb).focus({ preventScroll: true });

    lb.addEventListener('click', function (e) {
      if (e.target.closest('.lb__close') || e.target === lb || e.target.classList.contains('lb__fig')) lbClose();
      else if (e.target.closest('.lb__prev')) lbShow(lbIdx - 1);
      else if (e.target.closest('.lb__next')) lbShow(lbIdx + 1);
    });
    var sx = null;
    lb.addEventListener('pointerdown', function (e) { if (e.target.closest('.lb__frame')) sx = e.clientX; });
    lb.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 60) lbShow(lbIdx + (dx < 0 ? 1 : -1));
    });
  }

  function lbClose() {
    if (!lb) return;
    var el = lb; lb = null;
    el.classList.remove('is-open');
    document.documentElement.classList.remove('is-locked');
    setTimeout(function () { el.remove(); }, PP.reduceMotion ? 0 : 350);
    if (lbOpener && document.contains(lbOpener)) lbOpener.focus({ preventScroll: true });
  }

  document.addEventListener('keydown', function (e) {
    if (!lb) return;
    if (e.key === 'Escape') lbClose();
    else if (e.key === 'ArrowRight') lbShow(lbIdx + 1);
    else if (e.key === 'ArrowLeft') lbShow(lbIdx - 1);
    else if (e.key === 'Tab') {
      var f = $$('button,a[href]', lb);
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- gallery page ---------- */
  PP.pages.gallery = function () {
    var root = $('.gallery');
    if (!root) return;
    var grid = $('.masonry', root);
    var chips = $('.gallery__chips', root);
    var count = $('#gal-count', root);
    var items = D.gallery.slice();
    var filter = 'all';
    var objectUrls = [];

    var shown = function () { return items.filter(function (g) { return filter === 'all' || g.cat === filter; }); };

    function renderChips() {
      var cats = [];
      items.forEach(function (g) { if (cats.indexOf(g.cat) < 0) cats.push(g.cat); });
      chips.innerHTML = ['all'].concat(cats).map(function (c) {
        var n = c === 'all' ? items.length : items.filter(function (g) { return g.cat === c; }).length;
        return '<button type="button" class="chip" data-cat="' + c + '" aria-pressed="' + (c === filter) + '">' +
          (c === 'all' ? 'All' : esc(D.catLabels[c] || c)) + ' <span class="mono">' + n + '</span></button>';
      }).join('');
    }

    function render() {
      var arr = shown();
      count.textContent = arr.length + (arr.length === 1 ? ' picture' : ' pictures');
      grid.innerHTML = arr.map(function (g, i) {
        var polaroid = i % 3 === 1;
        return '<figure class="shot' + (polaroid ? ' shot--polaroid' : '') + ' shot--t' + (i % 4) + '" style="--r:' + rot[i % rot.length] + 'deg" data-reveal>' +
          '<button class="shot__btn" type="button" data-i="' + i + '" aria-label="Open ' + esc(g.title) + ' full screen">' +
            '<img src="' + g.src + '" width="' + g.w + '" height="' + g.h + '" alt="' + esc(g.title) + '" loading="lazy" decoding="async"></button>' +
          '<figcaption><span class="hand">' + esc(g.title) + '</span><span class="mono">' + esc(g.note || D.catLabels[g.cat] || g.cat) + '</span></figcaption></figure>';
      }).join('');
      /* reveal: elements added after init need the observer, so just show them */
      $$('.shot', grid).forEach(function (s, i) { setTimeout(function () { s.classList.add('in'); }, Math.min(i, 12) * 40); });
    }

    chips.addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      filter = b.dataset.cat;
      renderChips(); render();
    });
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('.shot__btn');
      if (!b) return;
      lbOpen(shown(), parseInt(b.dataset.i, 10), b);
    });

    /* visitor uploads: stay in this tab, never leave the browser */
    var form = $('#gal-upload', root);
    var fileInput = $('#gal-file', root);
    var catSel = $('#gal-cat', root);
    var msg = $('#gal-msg', root);
    fileInput.addEventListener('change', function () {
      var files = Array.prototype.slice.call(fileInput.files || []).filter(function (f) { return /^image\//.test(f.type); });
      fileInput.value = '';
      if (!files.length) { msg.textContent = 'Pick an image file (jpg, png, webp, gif).'; return; }
      var pending = files.length;
      files.forEach(function (f) {
        var url = URL.createObjectURL(f);
        objectUrls.push(url);
        var im = new Image();
        im.onload = function () {
          items.push({ src: url, w: im.naturalWidth, h: im.naturalHeight, cat: catSel.value, title: f.name.replace(/\.[^.]+$/, '').slice(0, 40), note: 'added by you' });
          if (!--pending) done(files.length);
        };
        im.onerror = function () { if (!--pending) done(files.length); };
        im.src = url;
      });
    });
    function done(n) {
      msg.textContent = n + (n === 1 ? ' picture' : ' pictures') + ' added to this page. They stay in your browser tab only.';
      filter = catSel.value;
      renderChips(); render();
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    PP.onLeave(function () { /* uploaded pictures are session-only; free memory when leaving */ objectUrls.forEach(function (u) { URL.revokeObjectURL(u); }); });

    renderChips(); render();
  };
})();
