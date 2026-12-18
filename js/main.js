/* ==========================================================================
   main.js — shared behaviour: storage, playlist, nav, cursor, reveals,
   parallax, tilt, marquees, desktop windows, era dial and the
   page-transition router (which keeps the music player alive between pages).
   ========================================================================== */
(function () {
  'use strict';
  var PP = window.PP = window.PP || {};
  var D = PP.DATA;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  PP.$ = $; PP.$$ = $$;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  PP.reduceMotion = reduce;

  /* ---------- safe storage ---------- */
  PP.store = {
    get: function (k, d) {
      try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* noop */ } }
  };

  /* ---------- helpers ---------- */
  PP.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  PP.icon = function (id, cls) {
    return '<svg class="ico ' + (cls || '') + '" aria-hidden="true" focusable="false"><use href="#i-' + id + '"/></svg>';
  };
  var cleanups = [];
  PP.onLeave = function (fn) { cleanups.push(fn); };
  var toastTimer;
  PP.toast = function (msg) {
    var t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, 2200);
  };

  /* ---------- playlist ("my playlist") ---------- */
  var valid = function (id) { return !!PP.song(id); };
  var pl = {
    ids: (PP.store.get('pp.playlist', []) || []).filter(valid),
    name: PP.store.get('pp.playlistName', 'my playlist'),
    emit: function () {
      PP.store.set('pp.playlist', pl.ids);
      document.dispatchEvent(new CustomEvent('pp:playlist', { detail: { ids: pl.ids.slice() } }));
    },
    has: function (id) { return pl.ids.indexOf(id) > -1; },
    add: function (id) { if (valid(id) && !pl.has(id)) { pl.ids.push(id); pl.emit(); return true; } return false; },
    remove: function (id) { var i = pl.ids.indexOf(id); if (i > -1) { pl.ids.splice(i, 1); pl.emit(); } },
    toggle: function (id) { if (pl.has(id)) { pl.remove(id); return false; } pl.add(id); return true; },
    move: function (id, dir) {
      var i = pl.ids.indexOf(id), j = i + dir;
      if (i < 0 || j < 0 || j >= pl.ids.length) return;
      pl.ids.splice(j, 0, pl.ids.splice(i, 1)[0]);
      pl.emit();
    },
    clear: function () { pl.ids = []; pl.emit(); },
    setName: function (n) { pl.name = (n || 'my playlist').slice(0, 40); PP.store.set('pp.playlistName', pl.name); }
  };
  PP.playlist = pl;

  /* ---------- clock ---------- */
  function tickClock() {
    var el = $('#clock');
    if (!el) return;
    var d = new Date();
    el.textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }

  /* ---------- nav ---------- */
  function setActiveNav() {
    var page = document.body.dataset.page;
    $$('.dock__nav a').forEach(function (a) {
      var on = a.dataset.nav === page;
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  function closeNav() {
    document.body.classList.remove('nav-open');
    var b = $('.dock__burger');
    if (b) b.setAttribute('aria-expanded', 'false');
  }
  function initNav() {
    var burger = $('.dock__burger');
    if (burger) burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      burger.setAttribute('aria-expanded', String(open));
    });
    $$('.dock__nav a').forEach(function (a) { a.addEventListener('click', closeNav); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });
    setActiveNav();
    tickClock();
    setInterval(tickClock, 20000);
  }

  /* ---------- custom cursor ---------- */
  function initCursor() {
    if (!window.matchMedia('(pointer: fine)').matches || reduce) return;
    var dot = document.createElement('div');
    dot.className = 'cursor'; dot.setAttribute('aria-hidden', 'true');
    dot.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 0C13 8 16 11 24 12 16 13 13 16 12 24 11 16 8 13 0 12 8 11 11 8 12 0Z"/></svg>';
    var ring = document.createElement('div');
    ring.className = 'cursor-ring'; ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ring); document.body.appendChild(dot);
    document.documentElement.classList.add('has-cursor');
    var x = -100, y = -100, rx = -100, ry = -100, lastTrail = { x: 0, y: 0 };
    window.addEventListener('pointermove', function (e) {
      x = e.clientX; y = e.clientY;
      dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      document.documentElement.classList.add('cursor-live');
      var t = e.target.closest ? e.target.closest('a,button,[role=button],summary,label,select,input[type=range],[data-tilt],.shot') : null;
      ring.classList.toggle('is-link', !!t);
      var tx = e.target.closest ? e.target.closest('input:not([type=range]):not([type=checkbox]),textarea,[contenteditable]') : null;
      document.documentElement.classList.toggle('cursor-text', !!tx);
      var dx = x - lastTrail.x, dy = y - lastTrail.y;
      if (dx * dx + dy * dy > 2600) {
        lastTrail = { x: x, y: y };
        var s = document.createElement('i');
        s.className = 'trail';
        s.style.left = x + 'px'; s.style.top = y + 'px';
        s.style.setProperty('--tr', (Math.random() * 120 - 60) + 'deg');
        s.style.color = ['#BA3A63', '#E3B7C2', '#C9D0E4', '#521A2E'][Math.floor(Math.random() * 4)];
        document.body.appendChild(s);
        setTimeout(function () { s.remove(); }, 900);
      }
    }, { passive: true });
    document.addEventListener('pointerleave', function () { document.documentElement.classList.remove('cursor-live'); });
    (function loop() {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- reveal on scroll ---------- */
  var revealIO;
  function initReveal() {
    var els = $$('[data-reveal]');
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    if (revealIO) revealIO.disconnect();
    revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (e, i) {
      var d = e.dataset.reveal;
      if (d && !isNaN(d)) e.style.transitionDelay = d + 'ms';
      revealIO.observe(e);
    });
  }

  /* ---------- parallax ---------- */
  var pxEls = [], pxTick = false;
  function runParallax() {
    pxTick = false;
    var vh = window.innerHeight;
    pxEls.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var off = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.parallax);
      el.style.setProperty('--py', off.toFixed(1) + 'px');
    });
  }
  function initParallax() {
    pxEls = reduce ? [] : $$('[data-parallax]');
    runParallax();
  }
  window.addEventListener('scroll', function () {
    if (!pxTick && pxEls.length) { pxTick = true; requestAnimationFrame(runParallax); }
  }, { passive: true });

  /* ---------- tilt on artwork ---------- */
  function initTilt() {
    if (reduce || !window.matchMedia('(pointer: fine)').matches) return;
    $$('[data-tilt]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--ry', ((px - 0.5) * 14).toFixed(2) + 'deg');
        el.style.setProperty('--rx', ((0.5 - py) * 14).toFixed(2) + 'deg');
        el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg');
      });
    });
  }

  /* ---------- marquees ---------- */
  function initMarquees() {
    var titles = D.songs.filter(function (s) { return !s.bonus; }).map(function (s) { return s.title; });
    var albums = D.releases.map(function (r) { return r.display + ' (' + r.year + ')'; });
    $$('[data-marquee]').forEach(function (m) {
      var kind = m.dataset.marquee, items;
      if (kind === 'albums') items = albums.concat(albums);
      else if (kind === 'songs') items = titles;
      else { items = []; for (var i = 0; i < Math.max(titles.length, 4); i++) { items.push(titles[i]); if (i % 4 === 3) items.push(albums[(i / 4 | 0) % albums.length]); } }
      var group = items.map(function (t) {
        return '<span class="marquee__item">' + PP.esc(t) + PP.icon(['sparkle', 'heart', 'star'][t.length % 3]) + '</span>';
      }).join('');
      m.innerHTML = '<div class="marquee__track"><div class="marquee__group">' + group + '</div><div class="marquee__group" aria-hidden="true">' + group + '</div></div>';
      if (m.dataset.speed) m.style.setProperty('--dur', m.dataset.speed + 's');
    });
  }

  /* ---------- desktop windows (home) ---------- */
  function initDesktop() {
    var desk = $('.desk');
    if (!desk) return;
    var fill = $('[data-fill-tracks]', desk);
    if (fill) fill.innerHTML = D.songs.map(function (s) {
      return '<li><button type="button" data-play-song="' + s.id + '">' + PP.esc(s.title) + '<small>' + s.year + '</small></button></li>';
    }).join('');
    var z = 10;
    var canDrag = function () { return window.matchMedia('(min-width: 861px)').matches; };
    var wins = $$('.win[data-win]', desk);
    var tasks = $$('.desk__task', desk);
    var front = function (w) { w.style.zIndex = ++z; };
    wins.forEach(function (w) {
      w.addEventListener('pointerdown', function () { front(w); });
      var bar = $('.win__bar', w);
      var close = $('[data-win-close]', w);
      if (close) close.addEventListener('click', function () { setWin(w.dataset.win, false); });
      if (!bar) return;
      bar.addEventListener('pointerdown', function (e) {
        if (!canDrag() || e.target.closest('button')) return;
        var dr = $('.desk__area', desk).getBoundingClientRect(), wr = w.getBoundingClientRect();
        var ox = e.clientX - wr.left, oy = e.clientY - wr.top;
        bar.setPointerCapture(e.pointerId);
        w.classList.add('is-dragging');
        var move = function (ev) {
          var nx = Math.min(Math.max(ev.clientX - ox - dr.left, -20), dr.width - 120);
          var ny = Math.min(Math.max(ev.clientY - oy - dr.top, 0), dr.height - 80);
          w.style.left = nx + 'px'; w.style.top = ny + 'px'; w.style.right = 'auto';
        };
        var up = function () {
          bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up);
          w.classList.remove('is-dragging');
        };
        bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', up);
      });
    });
    function setWin(id, show) {
      wins.forEach(function (w) { if (w.dataset.win === id) { w.hidden = !show; if (show) front(w); } });
      tasks.forEach(function (t) { if (t.dataset.task === id) t.setAttribute('aria-pressed', String(show)); });
    }
    tasks.forEach(function (t) {
      t.addEventListener('click', function () {
        var w = wins.filter(function (x) { return x.dataset.win === t.dataset.task; })[0];
        setWin(t.dataset.task, w ? w.hidden : true);
      });
    });
    var spin = $('[data-spin-cd]', desk);
    if (spin) spin.addEventListener('click', function () { spin.classList.toggle('is-spinning'); });
  }

  /* ---------- era dial (compare) ---------- */
  function initDial() {
    $$('.dial').forEach(function (d) {
      var input = $('input[type=range]', d);
      var stage = $('.dial__stage', d);
      var set = function (v) { v = Math.min(100, Math.max(0, +v)); d.style.setProperty('--pos', v + '%'); input.value = v; };
      set(input.value);
      input.addEventListener('input', function () { stop(); set(input.value); });
      var anim = null;
      function stop() { if (anim) { cancelAnimationFrame(anim); anim = null; } d.classList.remove('is-hint'); }
      function xToVal(x) { var r = stage.getBoundingClientRect(); return ((x - r.left) / r.width) * 100; }
      /* pointer events (mouse, pen, most touch) */
      var dragging = false;
      stage.addEventListener('pointerdown', function (e) { stop(); dragging = true; try { stage.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } set(xToVal(e.clientX)); });
      stage.addEventListener('pointermove', function (e) { if (dragging) set(xToVal(e.clientX)); });
      var up = function () { dragging = false; };
      stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
      /* touch fallback for iOS Safari: horizontal swipes move the dial, vertical swipes still scroll the page */
      var t0 = null, horiz = null;
      stage.addEventListener('touchstart', function (e) { stop(); var t = e.touches[0]; t0 = { x: t.clientX, y: t.clientY }; horiz = null; set(xToVal(t.clientX)); }, { passive: true });
      stage.addEventListener('touchmove', function (e) {
        if (!t0) return;
        var t = e.touches[0];
        if (horiz === null && (Math.abs(t.clientX - t0.x) > 6 || Math.abs(t.clientY - t0.y) > 6)) horiz = Math.abs(t.clientX - t0.x) >= Math.abs(t.clientY - t0.y);
        if (horiz) { e.preventDefault(); set(xToVal(t.clientX)); }
      }, { passive: false });
      stage.addEventListener('touchend', function () { t0 = null; });
      stage.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { set(+input.value - 5); e.preventDefault(); }
        if (e.key === 'ArrowRight') { set(+input.value + 5); e.preventDefault(); }
      });
      $$('[data-dial-to]', d).forEach(function (b) {
        b.addEventListener('click', function () {
          stop();
          var from = +input.value, to = +b.dataset.dialTo, t = 0;
          var step = function () { t += 0.08; var k = 1 - Math.pow(1 - Math.min(1, t), 3); set(from + (to - from) * k); anim = t < 1 ? requestAnimationFrame(step) : null; };
          anim = requestAnimationFrame(step);
        });
      });
      /* a little demo sweep the first time it scrolls into view, so it is obvious it moves */
      if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        d.classList.add('is-hint');
        var io = new IntersectionObserver(function (es) {
          if (!es[0].isIntersecting) return;
          io.disconnect();
          var t = 0;
          var step = function () { t += 0.012; set(50 + Math.sin(t * Math.PI * 2) * 40 * (1 - t)); anim = t < 1 ? requestAnimationFrame(step) : (set(50), d.classList.remove('is-hint'), null); };
          anim = requestAnimationFrame(step);
        }, { threshold: 0.6 });
        io.observe(stage);
        PP.onLeave(function () { io.disconnect(); stop(); });
      }
    });
  }

  /* ---------- hover-preview list on the home page ---------- */
  function initEnterList() {
    $$('.enter__row').forEach(function (row) {
      var img = $('.enter__peek', row);
      if (!img) return;
      row.addEventListener('pointermove', function (e) {
        var r = row.getBoundingClientRect();
        img.style.setProperty('--x', (e.clientX - r.left) + 'px');
      });
    });
  }

  /* ---------- generic buttons that start playback ---------- */
  function initPlayButtons() {
    $$('[data-play-song]').forEach(function (b) {
      b.addEventListener('click', function () { PP.player && PP.player.playSong(b.dataset.playSong, 'all'); });
    });
    $$('[data-play-release]').forEach(function (b) {
      b.addEventListener('click', function () {
        var r = PP.release(b.dataset.playRelease);
        if (r && PP.player) PP.player.playQueue(r.trackIds.slice(), 0, b.dataset.playRelease);
      });
    });
    $$('[data-open-player]').forEach(function (b) {
      b.addEventListener('click', function () { PP.player && PP.player.open(); });
    });
  }


  /* ---------- little bursts of hearts, bows and sparkles ---------- */
  var BURST = ['#i-heart', '#i-sparkle', '#i-bow', '#i-star'];
  PP.burst = function (x, y, n) {
    if (reduce) return;
    for (var i = 0; i < (n || 6); i++) {
      var el = document.createElement('i');
      el.className = 'burst';
      el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="' + BURST[Math.floor(Math.random() * BURST.length)] + '"/></svg>';
      var a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
      el.style.left = x + 'px'; el.style.top = y + 'px';
      el.style.setProperty('--bx', Math.cos(a) * d + 'px'); el.style.setProperty('--by', Math.sin(a) * d + 'px');
      el.style.setProperty('--br', (Math.random() * 240 - 120) + 'deg');
      el.style.color = ['#BA3A63', '#A8192B', '#1C3578', '#E3B7C2'][Math.floor(Math.random() * 4)];
      document.body.appendChild(el);
      setTimeout(function (e2) { return function () { e2.remove(); }; }(el), 950);
    }
  };
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.btn,.chip,.icon-btn,.tray button,[data-act=add],.dock__nav a')) PP.burst(e.clientX, e.clientY, 5);
  });
  function initHeroMouse() {
    var h = $('.hero');
    if (!h || reduce) return;
    h.addEventListener('pointermove', function (e) {
      var r = h.getBoundingClientRect();
      h.style.setProperty('--hx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      h.style.setProperty('--hy', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
  }


  /* ---------- sparkle trail behind the mouse (desktop only) ---------- */
  (function () {
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var glyphs = ['✦', '♡', '★', '✧'], cols = ['#ba3a63', '#a8192b', '#1c3578', '#e3b7c2'];
    var lx = 0, ly = 0, n = 0;
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var dx = e.clientX - lx, dy = e.clientY - ly;
      if (dx * dx + dy * dy < 1600) return;
      lx = e.clientX; ly = e.clientY;
      if (document.querySelectorAll('.trail').length > 14) return;
      var el = document.createElement('i');
      el.className = 'trail'; el.setAttribute('aria-hidden', 'true');
      el.textContent = glyphs[n % glyphs.length]; n++;
      el.style.cssText = 'left:' + e.clientX + 'px;top:' + e.clientY + 'px;color:' + cols[n % cols.length] + ';--dx:' + ((Math.random() - .5) * 40).toFixed(0) + 'px;font-size:' + (12 + Math.random() * 12).toFixed(0) + 'px';
      document.body.appendChild(el);
      setTimeout(function () { el.remove(); }, 900);
    }, { passive: true });
  })();

  /* ---------- page registry ---------- */
  PP.pages = PP.pages || {};
  PP.initPage = function () {
    var run = function (n) { if (PP.pages[n]) PP.pages[n](); };
    initReveal(); initParallax(); initTilt(); initMarquees(); initDesktop(); initDial(); initEnterList(); initPlayButtons(); initHeroMouse();
    run(document.body.dataset.page);
    document.dispatchEvent(new CustomEvent('pp:page'));
  };

  /* ---------- page-transition router ---------- */
  var curtain, busy = false;
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function eligible(a) {
    if (!a || !a.href) return false;
    if (a.target && a.target !== '_self') return false;
    if (a.hasAttribute('download') || a.hasAttribute('data-no-pjax')) return false;
    var u;
    try { u = new URL(a.href, location.href); } catch (e) { return false; }
    if (u.origin !== location.origin || location.protocol === 'file:') return false;
    if (!/(\.html|\/)$/.test(u.pathname)) return false;
    if (u.pathname === location.pathname && u.hash) return false; /* same-page anchors: native */
    return true;
  }
  function go(url, push) {
    if (busy) return;
    busy = true;
    var t0 = performance.now();
    if (!reduce && curtain) curtain.dataset.state = 'in';
    fetch(url, { credentials: 'same-origin' }).then(function (res) {
      if (!res.ok) throw new Error('bad');
      return res.text();
    }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var next = doc.getElementById('page');
      if (!next) throw new Error('no page');
      return sleep(reduce ? 0 : Math.max(0, 700 - (performance.now() - t0))).then(function () {
        cleanups.splice(0).forEach(function (fn) { try { fn(); } catch (e) { /* noop */ } });
        $$('.release.is-open,.lightbox.is-open').forEach(function (o) { o.remove(); });
        document.documentElement.classList.remove('is-locked');
        closeNav();
        var page = $('#page');
        page.innerHTML = next.innerHTML;
        document.title = doc.title;
        document.body.dataset.page = doc.body.dataset.page;
        if (push) history.pushState({}, '', url);
        window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
        setActiveNav();
        PP.initPage();
        var f = $('#page h1, #page h2'); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
        if (!reduce && curtain) { curtain.dataset.state = 'out'; return sleep(700); }
      });
    }).then(function () {
      if (curtain) curtain.dataset.state = 'idle';
      busy = false;
    }).catch(function () {
      busy = false;
      location.href = url;
    });
  }
  PP.go = go;

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!eligible(a)) return;
    e.preventDefault();
    go(a.href, true);
  });
  window.addEventListener('popstate', function () { if (location.protocol !== 'file:') go(location.href, false); });

  /* ---------- boot ---------- */
  function boot() {
    curtain = $('.curtain');
    if (curtain) curtain.dataset.state = 'idle';
    initNav();
    initCursor();
    PP.initPage();
    document.documentElement.classList.add('is-ready');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
