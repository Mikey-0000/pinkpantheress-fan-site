/* more5.js: motion and interaction layer (scroll ribbon, tilt cards, magnetic buttons, tap sparkles, marquee scroll speed, image fade-in) */
(function () {
  'use strict';
  var PP = window.PP; if (!PP) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  var root = document.documentElement;
  if (reduce) { root.classList.add('fx-reduce'); }

  /* 1. scroll ribbon with a bow that rides along it */
  var bar = document.createElement('div'); bar.className = 'fxbar'; bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<i class="fxbar__fill"></i><b class="fxbar__bow"></b>'; document.body.appendChild(bar);
  var fill = bar.firstChild, bow = bar.lastChild, lastY = window.scrollY, vel = 0, ticking = false;
  function onScroll() {
    var h = root.scrollHeight - innerHeight, p = h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0;
    fill.style.transform = 'scaleX(' + p + ')'; bow.style.left = (p * 100) + '%';
    vel += scrollY - lastY; lastY = scrollY; ticking = false;
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* 2. marquees speed up with scroll velocity, then settle */
  if (!reduce) {
    var rate = 1;
    (function loop() {
      vel *= 0.9; var target = 1 + Math.min(6, Math.abs(vel) / 18);
      rate += (target - rate) * 0.12;
      if (!document.hidden && Math.abs(rate - 1) > 0.02) {
        document.querySelectorAll('.marquee__track').forEach(function (t) { try { t.getAnimations().forEach(function (a) { a.playbackRate = rate; }); } catch (e) {} });
      }
      requestAnimationFrame(loop);
    })();
  }

  /* 3. tilt + glare on cards, magnetic buttons (mouse only) */
  var TILT = '.soc__card,.tl__card,.dyk__card,.sw__card,.rd__card,.eq__card,.shot__btn,.dy__item,.gd__item,.sbook__grid > *,.sg,.rk';
  var MAG = '.btn,.hero__btns a,.foot__install';
  var curT = null, curM = null;
  function reset(el) { if (!el) return; el.style.transform = ''; el.style.removeProperty('--gx'); el.style.removeProperty('--gy'); el.classList.remove('fx-tilt'); }
  if (fine && !reduce) {
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var t = e.target.closest ? e.target.closest(TILT) : null;
      if (curT && curT !== t) { reset(curT); curT = null; }
      if (t) {
        var r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        t.classList.add('fx-tilt'); curT = t;
        t.style.transform = 'perspective(800px) rotateX(' + ((.5 - y) * 9).toFixed(2) + 'deg) rotateY(' + ((x - .5) * 11).toFixed(2) + 'deg) translateZ(0) scale(1.02)';
        t.style.setProperty('--gx', (x * 100).toFixed(0) + '%'); t.style.setProperty('--gy', (y * 100).toFixed(0) + '%');
      }
      var m = e.target.closest ? e.target.closest(MAG) : null;
      if (curM && curM !== m) { curM.style.translate = ''; curM = null; }
      if (m) { var b = m.getBoundingClientRect(); curM = m; m.style.translate = ((e.clientX - b.left - b.width / 2) * .18).toFixed(1) + 'px ' + ((e.clientY - b.top - b.height / 2) * .28).toFixed(1) + 'px'; }
    }, { passive: true });
    document.addEventListener('pointerleave', function () { reset(curT); curT = null; if (curM) { curM.style.translate = ''; curM = null; } }, true);
  }

  /* 4. tiny sparkles on every tap or click */
  var GL = ['\u2726', '\u2665', '\u273F', '\u2727', '\u2605'], CL = ['#ba3a63', '#a8192b', '#1c3578', '#e3b7c2', '#d9a43a'];
  document.addEventListener('pointerdown', function (e) {
    if (reduce || (e.button && e.button !== 0) || (e.target.closest && e.target.closest('.dock'))) return;
    var n = 5;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span'); s.className = 'fxsp'; s.textContent = GL[(Math.random() * GL.length) | 0];
      var a = Math.random() * Math.PI * 2, d = 26 + Math.random() * 34;
      s.style.cssText = 'left:' + e.clientX + 'px;top:' + e.clientY + 'px;color:' + CL[(Math.random() * CL.length) | 0] + ';font-size:' + (10 + Math.random() * 12) + 'px;--dx:' + Math.cos(a) * d + 'px;--dy:' + (Math.sin(a) * d - 14) + 'px;--rr:' + ((Math.random() * 120 - 60) | 0) + 'deg';
      document.body.appendChild(s); setTimeout(function (el) { el.remove(); }.bind(null, s), 720);
    }
  }, { passive: true });

  /* 5. images fade in as they load (never hides a loaded image) */
  function fades() {
    document.querySelectorAll('#page img[loading=lazy]').forEach(function (im) {
      if (im.complete || im.dataset.fx) return; im.dataset.fx = '1'; im.classList.add('fx-wait');
      var d = function () { im.classList.remove('fx-wait'); };
      im.addEventListener('load', d, { once: true }); im.addEventListener('error', d, { once: true }); setTimeout(d, 4000);
    });
  }

  /* 6. headline letters wobble on hover (split once per page) */
  function split() {
    if (reduce) return;
    document.querySelectorAll('.pagehead__t:not([data-split])').forEach(function (h) {
      h.dataset.split = '1';
      var w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), nodes = [], n; while ((n = w.nextNode())) nodes.push(n);
      nodes.forEach(function (t) {
        if (!t.nodeValue.trim()) return; var f = document.createDocumentFragment(), k = 0;
        t.nodeValue.split('').forEach(function (c) { if (c === ' ') { f.appendChild(document.createTextNode(' ')); return; } var s = document.createElement('span'); s.className = 'fxl'; s.style.setProperty('--i', k++); s.textContent = c; f.appendChild(s); });
        t.parentNode.replaceChild(f, t);
      });
      h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    });
  }

  function init() { fades(); split(); }
  var obs = new MutationObserver(function () { init(); }), pg = document.getElementById('page');
  if (pg) obs.observe(pg, { childList: true });
  init();
  document.addEventListener('visibilitychange', function () { root.classList.toggle('fx-hidden', document.hidden); });
})();

/* ===== part 2: home depth, ink-in text, count-up, vinyl spin, command palette ===== */
(function () {
  'use strict';
  var PP = window.PP; if (!PP || !PP.kit) return;
  var K = PP.kit, $ = PP.$, $$ = PP.$$, esc = PP.esc, D = PP.DATA;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;

  K.wrap('home', function () {
    var off = [];
    function on(t, ev, fn, o) { t.addEventListener(ev, fn, o); off.push(function () { t.removeEventListener(ev, fn, o); }); }

    /* hero depth: layers drift at different speeds with the pointer */
    var hero = $('.hero');
    if (hero && fine && !reduce) {
      var layers = $$('.hero .cut, .hero .stamp, .hero .wordmark, .hero .win--mini').map(function (el, i) { return { el: el, k: [14, -10, 6, 8, -12, 10][i % 6] }; });
      var tx = 0, ty = 0, cx = 0, cy = 0, run = true;
      on(hero, 'pointermove', function (e) { var r = hero.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; });
      on(hero, 'pointerleave', function () { tx = 0; ty = 0; });
      (function loop() { if (!run) return; cx += (tx - cx) * .07; cy += (ty - cy) * .07;
        if (!document.hidden && (Math.abs(tx - cx) > .001 || Math.abs(ty - cy) > .001)) layers.forEach(function (l) { l.el.style.translate = (cx * l.k * 2).toFixed(1) + 'px ' + (cy * l.k * 1.6).toFixed(1) + 'px'; });
        requestAnimationFrame(loop); })();
      off.push(function () { run = false; });
    }

    /* count-up stats */
    $$('.intro__stats b').forEach(function (b) {
      var m = b.textContent.match(/^(\d+)(%?)$/); if (!m || reduce) return;
      var n = +m[1], suf = m[2], done = false; b.style.minWidth = b.offsetWidth + 'px';
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting || done) return; done = true; var t0 = performance.now(), d = 1100;
        (function tick(now) { var p = Math.min(1, (now - t0) / d), v = Math.round(n * (1 - Math.pow(1 - p, 3))); b.textContent = v + suf; if (p < 1) requestAnimationFrame(tick); })(t0); io.disconnect(); }); }, { threshold: .6 });
      b.textContent = '0' + suf; io.observe(b); off.push(function () { io.disconnect(); });
    });

    /* ink-in: words of the intro darken as you scroll through them */
    var ps = $$('.intro__text p'), words = [];
    if (!reduce) ps.forEach(function (pEl) {
      var walk = document.createTreeWalker(pEl, NodeFilter.SHOW_TEXT), nodes = [], n; while ((n = walk.nextNode())) nodes.push(n);
      var list = [];
      nodes.forEach(function (t) { var f = document.createDocumentFragment(); t.nodeValue.split(/(\s+)/).forEach(function (w) { if (!w) return; if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(w)); return; } var sp = document.createElement('span'); sp.className = 'ink'; sp.textContent = w; f.appendChild(sp); list.push(sp); }); t.parentNode.replaceChild(f, t); });
      words.push({ p: pEl, w: list });
    });
    function ink() { var vh = innerHeight; words.forEach(function (g) { var r = g.p.getBoundingClientRect(); var prog = (vh * .88 - r.top) / (vh * .5 + r.height * .5); prog = Math.max(0, Math.min(1, prog)); var cut = prog * g.w.length * 1.15; g.w.forEach(function (sp, i) { var v = Math.max(0, Math.min(1, cut - i)); sp.style.opacity = (.18 + .82 * v).toFixed(2); }); }); }
    if (words.length) { var tk = false, h = function () { if (!tk) { tk = true; requestAnimationFrame(function () { tk = false; ink(); }); } }; on(window, 'scroll', h, { passive: true }); on(window, 'resize', h); ink(); }

    /* vinyl spins with scroll */
    var vin = $('.featured__vinyl');
    if (vin && !reduce) { var vt = false, vh2 = function () { if (vt) return; vt = true; requestAnimationFrame(function () { vt = false; var r = vin.getBoundingClientRect(); vin.style.rotate = ((r.top / innerHeight) * -240).toFixed(1) + 'deg'; }); }; on(window, 'scroll', vh2, { passive: true }); vh2(); }

    PP.onLeave && PP.onLeave(function () { off.forEach(function (f) { f(); }); });
  });

  /* ---------- command palette: press / or Ctrl/Cmd+K, or tap the jump button ---------- */
  var PAGES = [['Home', 'index.html'], ['Discography', 'discography.html'], ['Songs', 'songs.html'], ['Gallery', 'gallery.html'], ['About', 'about.html'], ['Lore', 'lore.html'], ['Play', 'play.html'], ['Make', 'make.html'], ['Feed', 'feed.html']];
  var TOOLS = [['pp.ide (code editor)', 'play.html', 'ide'], ['Cover maker', 'make.html', 'cover-h'], ['Wallpaper maker', 'make.html', 'poster-h'], ['Tartan maker', 'make.html', 'tm-h'], ['Photobooth', 'make.html', 'pb-h'], ['Setlist maker', 'make.html', 'sl-h'], ['Dress-up doll', 'make.html', 'dd-h'], ['Dear diary', 'make.html', 'dy-h'], ['Gig diary', 'make.html', 'gd-h'], ['Mixtape maker', 'make.html', 'mt-h'], ['Poster maker', 'make.html', 'ps-h'], ['Scrapbook', 'index.html', 'scrap-h'], ['Turntable', 'index.html', 'deck-h']];
  var ACTS = [['Toggle night mode', '#night-btn'], ['Change font style', '#type-btn'], ['Living tartan on or off', '#live-btn'], ['Bow cursor on or off', '#cursor-btn']];
  var box, inp, listEl, items = [], sel = 0, prevFocus = null;
  function build() {
    if (box) return;
    box = document.createElement('div'); box.className = 'cmd'; box.hidden = true;
    box.innerHTML = '<div class="cmd__bg" data-close="1"></div><div class="cmd__box" role="dialog" aria-modal="true" aria-label="Jump to anything"><label class="cmd__lab mono" for="cmd-in">Jump to a page, tool or song</label><input id="cmd-in" type="text" autocomplete="off" spellcheck="false" placeholder="try: tonight, diary, night mode"><ul class="cmd__list" id="cmd-list" role="listbox"></ul><p class="cmd__hint mono">up and down to move &middot; enter to go &middot; esc to close</p></div>';
    document.body.appendChild(box); inp = $('#cmd-in'); listEl = $('#cmd-list');
    box.addEventListener('click', function (e) { if (e.target.dataset.close) close(); var li = e.target.closest('li[data-i]'); if (li) run(+li.dataset.i); });
    inp.addEventListener('input', render);
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
    });
  }
  function score(label, q) { var l = label.toLowerCase(); if (!q) return 1; if (l === q) return 100; if (l.indexOf(q) === 0) return 60; var i = l.indexOf(q); if (i > -1) return 40 - Math.min(20, i); var j = 0; for (var k = 0; k < l.length && j < q.length; k++) if (l[k] === q[j]) j++; return j === q.length ? 5 : 0; }
  function all() {
    var out = [];
    PAGES.forEach(function (p) { out.push({ k: 'Page', t: p[0], go: function () { PP.go ? PP.go(p[1], true) : (location.href = p[1]); } }); });
    TOOLS.forEach(function (t) { out.push({ k: 'Tool', t: t[0], go: function () { toAnchor(t[1], t[2]); } }); });
    ACTS.forEach(function (a) { out.push({ k: 'Do', t: a[0], go: function () { var b = $(a[1]); if (b) b.click(); } }); });
    (D.songs || []).forEach(function (s) { var r = null; try { r = PP.release(s.release); } catch (e) {} out.push({ k: 'Song', t: s.title, sub: r ? (r.display || r.title) : '', go: function () { try { PP.player.playSong(s.id); } catch (e) {} } }); });
    return out;
  }
  function toAnchor(page, id) {
    function scroll() { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return !!el; }
    var here = location.pathname.replace(/\/$/, '/index.html').split('/').pop() || 'index.html';
    if (here === page && scroll()) return;
    if (PP.go) PP.go(page, true); else location.href = page + '#' + id;
    var n = 0, iv = setInterval(function () { if (scroll() || ++n > 40) clearInterval(iv); }, 150);
  }
  function render() {
    var q = inp.value.trim().toLowerCase(), pool = all();
    items = pool.map(function (it) { it.s = score(it.t, q) + (q ? 0 : it.k === 'Page' ? 3 : it.k === 'Tool' ? 2 : 0); return it; }).filter(function (it) { return it.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, q ? 9 : 9);
    sel = 0;
    listEl.innerHTML = items.length ? items.map(function (it, i) { return '<li role="option" data-i="' + i + '"><span class="cmd__k mono">' + it.k + '</span><b>' + esc(it.t) + '</b>' + (it.sub ? '<em>' + esc(it.sub) + '</em>' : '') + '</li>'; }).join('') : '<li class="cmd__none">Nothing matches. Try a song or page name.</li>';
    mark();
  }
  function mark() { $$('#cmd-list li[data-i]').forEach(function (li, i) { li.setAttribute('aria-selected', String(i === sel)); if (i === sel) li.scrollIntoView({ block: 'nearest' }); }); }
  function run(i) { var it = items[i]; if (!it) return; close(); setTimeout(it.go, 60); }
  function open() { build(); prevFocus = document.activeElement; box.hidden = false; document.documentElement.classList.add('cmd-open'); inp.value = ''; render(); inp.focus(); }
  function close() { if (!box || box.hidden) return; box.hidden = true; document.documentElement.classList.remove('cmd-open'); if (prevFocus && prevFocus.focus) try { prevFocus.focus({ preventScroll: true }); } catch (e) {} }
  document.addEventListener('keydown', function (e) {
    var tag = (document.activeElement && document.activeElement.tagName) || '', typing = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (document.activeElement && document.activeElement.isContentEditable);
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); box && !box.hidden ? close() : open(); }
    else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) { e.preventDefault(); open(); }
    else if (e.key === 'Escape' && box && !box.hidden) { e.preventDefault(); close(); }
  });
  var jb = document.createElement('button'); jb.type = 'button'; jb.className = 'cmd__btn mono'; jb.setAttribute('aria-label', 'Jump to a page, tool or song'); jb.innerHTML = '<span aria-hidden="true">\u2726</span> jump'; jb.addEventListener('click', open); document.body.appendChild(jb);
})();

/* ===== part 3: grain, cursor glow, hero glitter ===== */
(function () {
  'use strict';
  var PP = window.PP; if (!PP || !PP.kit) return;
  var K = PP.kit, $ = PP.$;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  var g = document.createElement('div'); g.className = 'fxgrain'; g.setAttribute('aria-hidden', 'true'); document.body.appendChild(g);
  if (fine && !reduce) {
    var gl = document.createElement('div'); gl.className = 'fxglow'; gl.setAttribute('aria-hidden', 'true'); document.body.appendChild(gl);
    var gx = -400, gy = -400, tx = -400, ty = -400, seen = false;
    document.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; tx = e.clientX; ty = e.clientY; if (!seen) { seen = true; gx = tx; gy = ty; gl.style.opacity = 1; } }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () { gl.style.opacity = 0; seen = false; });
    (function loop() { gx += (tx - gx) * .14; gy += (ty - gy) * .14; if (!document.hidden) gl.style.transform = 'translate(' + (gx - 260).toFixed(0) + 'px,' + (gy - 260).toFixed(0) + 'px)'; requestAnimationFrame(loop); })();
  }
  K.wrap('home', function () {
    var hero = $('.hero'); if (!hero || reduce) return;
    var cv = document.createElement('canvas'); cv.className = 'fxglit'; cv.setAttribute('aria-hidden', 'true'); hero.insertBefore(cv, hero.firstChild);
    var c = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(2, devicePixelRatio || 1), P = [], run = true, vis = true;
    function size() { W = hero.clientWidth; H = hero.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); var ro = window.ResizeObserver ? new ResizeObserver(size) : null; if (ro) ro.observe(hero);
    var n = innerWidth < 700 ? 28 : 56, COL = ['#ffffff', '#f6c9d6', '#e3b7c2', '#ffe9a8', '#cfd8ff'];
    for (var i = 0; i < n; i++) P.push({ x: Math.random(), y: Math.random(), r: .8 + Math.random() * 2.6, ph: Math.random() * 6.28, sp: .6 + Math.random() * 1.4, vy: .004 + Math.random() * .012, c: COL[(Math.random() * COL.length) | 0], star: Math.random() < .35 });
    var io = new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }); io.observe(hero);
    function star(x, y, r) { c.beginPath(); c.moveTo(x, y - r * 2.2); c.quadraticCurveTo(x, y, x + r * 2.2, y); c.quadraticCurveTo(x, y, x, y + r * 2.2); c.quadraticCurveTo(x, y, x - r * 2.2, y); c.quadraticCurveTo(x, y, x, y - r * 2.2); c.fill(); }
    var t0 = performance.now();
    (function frame(now) {
      if (!run) return; requestAnimationFrame(frame); if (!vis || document.hidden) return;
      var t = (now - t0) / 1000; c.clearRect(0, 0, W, H);
      P.forEach(function (p) { p.y -= p.vy * .016; if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); }
        var a = .25 + .75 * Math.abs(Math.sin(t * p.sp + p.ph)); c.globalAlpha = a; c.fillStyle = p.c; c.shadowColor = p.c; c.shadowBlur = 8;
        if (p.star) star(p.x * W, p.y * H, p.r); else { c.beginPath(); c.arc(p.x * W, p.y * H, p.r * .7, 0, 6.283); c.fill(); } });
      c.globalAlpha = 1; c.shadowBlur = 0;
    })(t0);
    PP.onLeave && PP.onLeave(function () { run = false; io.disconnect(); if (ro) ro.disconnect(); });
  });
})();

/* ===== part 4: Songs page, singles shelf and full records ===== */
(function () {
  'use strict';
  var PP = window.PP; if (!PP || !PP.kit) return;
  var K = PP.kit, $ = PP.$, $$ = PP.$$, esc = PP.esc, D = PP.DATA;
  var PAL = [['#a8192b', '#f3e6d6'], ['#1c3578', '#f3e6d6'], ['#ba3a63', '#fff3ec'], ['#2a1620', '#e3b7c2'], ['#7d1236', '#f3e6d6'], ['#3b5ba5', '#fff3ec']];
  K.wrap('songs', function () {
    var rail = $('#shelf-rail'); if (!rail) return;
    var all = D.songs.filter(function (s) { return s.release === 'singles'; }), kind = 'all';
    function paint() {
      var list = all.filter(function (s) { return kind === 'all' || s.kind === kind; });
      rail.innerHTML = list.map(function (s, i) {
        var p = PAL[all.indexOf(s) % PAL.length], pat = ['sg--gingham', 'sg--check', 'sg--tartan'][all.indexOf(s) % 3];
        return '<article class="sg ' + pat + '" style="--a:' + p[0] + ';--b:' + p[1] + '" data-id="' + esc(s.id) + '">'
          + '<button type="button" class="sg__play" data-play="' + esc(s.id) + '" aria-label="Play ' + esc(s.title) + '"><span class="sg__ico" aria-hidden="true">&#9654;</span></button>'
          + '<p class="mono sg__k">' + esc(s.kind) + ' &middot; ' + s.year + '</p><h3 class="sg__t">' + esc(s.title) + '</h3><p class="sg__w">' + esc(s.who) + '</p>'
          + '<p class="mono sg__m">' + esc(s.time) + ' &middot; <a href="' + esc(s.links.spotify) + '" target="_blank" rel="noopener">Spotify</a></p></article>';
      }).join('');
    }
    paint();
    function mark() { var cur = null; try { cur = PP.player.current && PP.player.current(); } catch (e) {} var id = cur && (cur.id || cur); $$('.sg', rail).forEach(function (el) { el.classList.toggle('is-on', el.dataset.id === id); }); }
    rail.addEventListener('click', function (e) {
      var b = e.target.closest('[data-play]'); if (!b) return;
      try { PP.player.playSong(b.dataset.play, 'singles'); PP.toast && PP.toast('Playing ' + PP.song(b.dataset.play).title); } catch (x) {}
      mark();
    });
    $('#shelf-all').addEventListener('click', function () { try { PP.player.playQueue(all.map(function (s) { return s.id; }), 0, 'singles'); } catch (x) {} });
    $$('.shelf__chips .chip').forEach(function (c) { c.addEventListener('click', function () { kind = c.dataset.sk; $$('.shelf__chips .chip').forEach(function (z) { z.setAttribute('aria-pressed', String(z === c)); }); paint(); }); });
    var onP = function () { mark(); }; document.addEventListener('pp:player', onP); PP.onLeave && PP.onLeave(function () { document.removeEventListener('pp:player', onP); });
    /* drag the rail with the mouse */
    var down = false, sx = 0, sl = 0, moved = false;
    rail.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; });
    window.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; rail.scrollLeft = sl - dx; });
    window.addEventListener('pointerup', function () { down = false; });
    rail.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);

    var grid = $('#recs-grid');
    grid.innerHTML = (D.records || []).map(function (r) {
      var rel = PP.release(r.id), art = (rel && rel.art) || 'assets/album-art/album-' + r.id + '.jpg';
      return '<article class="rk" data-rk="' + r.id + '"><div class="rk__top">' + (art ? '<img class="rk__art" src="' + esc(art) + '" alt="' + esc(r.title) + ' cover" loading="lazy">' : '')
        + '<div><p class="mono">' + r.year + ' &middot; ' + r.tracks.length + ' tracks</p><h3>' + esc(r.title) + '</h3><button type="button" class="btn btn--small" data-open="' + r.id + '">&#9654; Play this record</button></div></div>'
        + '<ol class="rk__list">' + r.tracks.map(function (t) { return '<li><span>' + esc(t[0]) + '</span><span class="mono">' + esc(t[1]) + '</span></li>'; }).join('') + '</ol><div class="rk__embed" hidden></div></article>';
    }).join('');
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('[data-open]'); if (!b) return; var card = b.closest('.rk'), em = $('.rk__embed', card), id = D.spotify.albums[b.dataset.open];
      if (!em.hidden) { em.hidden = true; em.innerHTML = ''; b.innerHTML = '&#9654; Play this record'; return; }
      try { PP.player.pause && PP.player.pause(); } catch (x) {}
      em.innerHTML = '<iframe title="Spotify player: ' + esc(b.dataset.open) + '" src="https://open.spotify.com/embed/album/' + id + '?utm_source=generator&theme=0" width="100%" height="352" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>';
      em.hidden = false; b.innerHTML = '&#10005; Close player';
    });
  });
})();
