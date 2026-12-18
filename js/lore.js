/* ==========================================================================
   lore.js — the Lore page (timeline, sample map, facts, palette) and the
   album wall of Spotify embeds on the discography page.
   ========================================================================== */
(function () {
  'use strict';
  var PP = window.PP, D = PP.DATA, $ = PP.$, $$ = PP.$$, esc = PP.esc;

  /* ---------- timeline ---------- */
  function timeline() {
    var rail = $('#tl-rail'), card = $('#tl-card');
    if (!rail || !card) return;
    var L = D.lore, i = 0;
    rail.innerHTML = L.map(function (e, n) {
      return '<button type="button" class="tl__dot tl__dot--' + e.tag + '" data-i="' + n + '" aria-label="' + esc(e.when + ': ' + e.title) + '"><i></i><span class="mono">' + esc(e.when) + '</span></button>';
    }).join('');
    var bar = $('#tl-bar'), count = $('#tl-count');
    function show(n, dir) {
      i = (n + L.length) % L.length;
      var e = L[i];
      var song = e.song ? PP.song(e.song) : null;
      card.className = 'tl__card tl__card--' + e.tag;
      card.innerHTML =
        '<p class="tl__when">' + esc(e.when) + '</p>' +
        '<h3 class="tl__title">' + esc(e.title) + '</h3>' +
        '<p class="tl__text">' + esc(e.text) + '</p>' +
        (song ? '<button type="button" class="btn btn--small" data-tl-play="' + song.id + '">' + PP.icon('play') + ' Hear &ldquo;' + esc(song.title) + '&rdquo;</button>' : '');
      card.classList.remove('is-in'); void card.offsetWidth; card.classList.add('is-in');
      if (dir) card.dataset.dir = dir;
      $$('.tl__dot', rail).forEach(function (b, k) {
        b.classList.toggle('is-on', k === i);
        b.setAttribute('aria-current', k === i ? 'step' : 'false');
        b.classList.toggle('is-past', k < i);
      });
      var on = $('.tl__dot.is-on', rail);
      if (on && rail.scrollTo) rail.scrollTo({ left: on.offsetLeft - rail.clientWidth / 2 + on.offsetWidth / 2, behavior: 'smooth' });
      if (bar) bar.style.width = ((i + 1) / L.length * 100) + '%';
      if (count) count.textContent = (i + 1) + ' / ' + L.length;
    }
    rail.addEventListener('click', function (e) {
      var b = e.target.closest('.tl__dot'); if (b) { show(+b.dataset.i, 'f'); PP.burst && PP.burst(e.clientX, e.clientY, 5); }
    });
    card.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tl-play]'); if (b) PP.player.playSong(b.dataset.tlPlay, 'all');
    });
    $('#tl-prev').addEventListener('click', function () { show(i - 1, 'b'); });
    $('#tl-next').addEventListener('click', function () { show(i + 1, 'f'); });
    var key = function (e) {
      if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) return;
      if (e.key === 'ArrowRight') { show(i + 1, 'f'); }
      if (e.key === 'ArrowLeft') { show(i - 1, 'b'); }
    };
    document.addEventListener('keydown', key);
    PP.onLeave(function () { document.removeEventListener('keydown', key); });
    show(0);
  }

  /* ---------- sample map ---------- */
  function samples() {
    var grid = $('#smp-grid'); if (!grid) return;
    var filter = 'all';
    function draw() {
      var list = D.songs.filter(function (s) { return s.sample && (filter === 'all' || s.release === filter); });
      grid.innerHTML = list.map(function (s) {
        return '<li class="smp__item smp__item--' + s.theme + '">' +
          '<button type="button" class="smp__card" aria-pressed="false" aria-label="Reveal what ' + esc(s.title) + ' samples">' +
            '<span class="smp__face smp__front"><b>' + esc(s.title) + '</b><small class="mono">' + esc(s.releaseTitle) + '</small><em class="hand">tap to flip</em></span>' +
            '<span class="smp__face smp__back"><small class="mono">samples</small><b>' + esc(s.sample[1]) + '</b><span>' + esc(s.sample[0]) + '</span></span>' +
          '</button>' +
          '<button type="button" class="smp__play" data-sp="' + s.id + '" aria-label="Play ' + esc(s.title) + '">' + PP.icon('play') + '</button></li>';
      }).join('');
    }
    $$('[data-smp-filter]').forEach(function (b) {
      b.addEventListener('click', function () {
        filter = b.dataset.smpFilter;
        $$('[data-smp-filter]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        draw();
      });
    });
    grid.addEventListener('click', function (e) {
      var pl = e.target.closest('.smp__play');
      if (pl) { PP.player.playSong(pl.dataset.sp, 'all'); return; }
      var c = e.target.closest('.smp__card');
      if (c) { var on = c.getAttribute('aria-pressed') !== 'true'; c.setAttribute('aria-pressed', on ? 'true' : 'false'); if (on && PP.burst) PP.burst(e.clientX, e.clientY, 4); }
    });
    var all = $('#smp-all');
    if (all) all.addEventListener('click', function () {
      var cards = $$('.smp__card', grid), allOn = cards.every(function (c) { return c.getAttribute('aria-pressed') === 'true'; });
      cards.forEach(function (c) { c.setAttribute('aria-pressed', allOn ? 'false' : 'true'); });
      all.textContent = allOn ? 'Flip all' : 'Flip all back';
    });
    draw();
  }

  /* ---------- did you know ---------- */
  function didYouKnow() {
    var btn = $('#dyk-btn'), out = $('#dyk-card'); if (!btn || !out) return;
    var order = D.facts.map(function (_, i) { return i; }), pos = -1;
    for (var k = order.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)); var t = order[k]; order[k] = order[j]; order[j] = t; }
    function next() {
      pos = (pos + 1) % order.length;
      out.classList.remove('is-in'); void out.offsetWidth; out.classList.add('is-in');
      out.innerHTML = '<span class="mono">fact ' + (pos + 1) + ' of ' + order.length + '</span><p>' + esc(D.facts[order[pos]]) + '</p>';
    }
    btn.addEventListener('click', function (e) { next(); if (PP.burst) PP.burst(e.clientX, e.clientY, 6); });
    next();
  }

  /* ---------- palette ---------- */
  function palette() {
    var host = $('#pal'); if (!host) return;
    host.innerHTML = D.palette.map(function (c) {
      return '<li><button type="button" class="pal__sw" data-hex="' + c.hex + '" style="--c:' + c.hex + '" aria-label="Copy ' + esc(c.name) + ' ' + c.hex + '">' +
        '<i></i><b>' + esc(c.name) + '</b><span class="mono">' + c.hex + '</span><small>' + esc(c.note) + '</small></button></li>';
    }).join('');
    host.addEventListener('click', function (e) {
      var b = e.target.closest('.pal__sw'); if (!b) return;
      var hex = b.dataset.hex;
      var done = function () { PP.toast('Copied ' + hex); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(hex).then(done, function () { PP.toast(hex); });
      else PP.toast(hex);
      if (PP.burst) PP.burst(e.clientX, e.clientY, 5);
    });
  }

  /* ---------- the turntable (home) ---------- */
  function deck() {
    var rec = $('#deck-rec'); if (!rec) return;
    var arm = $('#deck-arm'), read = $('#deck-read'), label = $('#deck-label'), speedBtn = $('#deck-speed');
    var rel = 'fancy-that', rpm = 33, angle = 0, vel = 0, dragging = false, lastA = 0, lastT = 0, raf = 0, last = 0, visible = true;
    var playing = function () { return PP.player && PP.player.isPlaying(); };
    function curSong() { var s = PP.player && PP.player.current() ? PP.song(PP.player.current()) : null; return s; }
    function sync() {
      var on = !!playing(), s = curSong();
      arm.setAttribute('aria-pressed', on ? 'true' : 'false');
      arm.classList.toggle('is-on', on);
      $('.deck__plinth').classList.toggle('is-on', on); $('.deck__plinth').dataset.rpm = rpm;
      if (s && s.release === rel) read.textContent = (on ? 'now spinning: ' : 'cued: ') + s.title;
      else read.textContent = on && s ? 'now spinning: ' + s.title : (PP.release(rel).display + ' on the deck');
    }
    function setRel(id) {
      rel = id; var r = PP.release(id);
      label.src = r.art;
      $$('[data-deck-rel]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.deckRel === id ? 'true' : 'false'); });
      if (playing()) PP.player.playQueue(r.trackIds.slice(), 0, id); else sync();
    }
    function ang(e) { var r = rec.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; }
    rec.addEventListener('pointerdown', function (e) {
      dragging = true; lastA = ang(e); lastT = performance.now();
      try { rec.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
      rec.classList.add('is-grab'); e.preventDefault();
    });
    rec.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var a = ang(e), t = performance.now(), d = a - lastA;
      if (d > 180) d -= 360; if (d < -180) d += 360;
      angle += d;
      var dt = Math.max(0.008, (t - lastT) / 1000);
      vel = vel * 0.6 + (d / dt) * 0.4;
      lastA = a; lastT = t;
    });
    var release = function () { dragging = false; rec.classList.remove('is-grab'); };
    rec.addEventListener('pointerup', release); rec.addEventListener('pointercancel', release);
    rec.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') vel += 400; if (e.key === 'ArrowLeft') vel -= 400; });
    function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      if (!dragging) {
        var target = playing() ? (rpm === 33 ? 200 : 270) : 0;
        vel += (target - vel) * Math.min(1, dt * (playing() ? 2.5 : 1.4));
        angle += vel * dt;
      }
      rec.style.transform = 'rotate(' + angle.toFixed(2) + 'deg)';
      rec.dataset.speed = Math.abs(vel) > 900 ? 'fast' : '';
      raf = visible ? requestAnimationFrame(loop) : 0;
    }
    raf = requestAnimationFrame(loop);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
      });
      io.observe(rec);
      PP.onLeave(function () { io.disconnect(); });
    }
    arm.addEventListener('click', function () {
      var s = curSong();
      if (playing()) PP.player.toggle();
      else if (s && s.release === rel) PP.player.toggle();
      else PP.player.playQueue(PP.release(rel).trackIds.slice(), 0, rel);
      setTimeout(sync, 300);
    });
    $$('[data-deck-rel]').forEach(function (b) { b.addEventListener('click', function () { setRel(b.dataset.deckRel); }); });
    $('#deck-prev').addEventListener('click', function () { PP.player.prev(); });
    $('#deck-next').addEventListener('click', function () { PP.player.next(); });
    speedBtn.addEventListener('click', function () {
      rpm = rpm === 33 ? 45 : 33; speedBtn.textContent = rpm + ' rpm'; speedBtn.setAttribute('aria-pressed', rpm === 45 ? 'true' : 'false'); $('.deck__plinth').dataset.rpm = rpm;
    });
    document.addEventListener('pp:player', sync);
    PP.onLeave(function () { document.removeEventListener('pp:player', sync); cancelAnimationFrame(raf); raf = 0; visible = false; });
    sync();
  }
  PP.pages.home = deck;

  PP.pages.lore = function () { timeline(); samples(); didYouKnow(); palette(); };

  /* ---------- album wall (discography page) ---------- */
  PP.wall = function () {
    var host = $('#wall'); if (!host) return;
    var A = D.spotify.albums;
    var items = [
      { id: 'to-hell-with-it', title: 'to hell with it', meta: 'Mixtape · 2021 · 10 songs', note: 'The debut mixtape.' },
      { id: 'heaven-knows', title: D.more[0].title, meta: D.more[0].type + ' · ' + D.more[0].year, note: D.more[0].note },
      { id: 'fancy-that', title: 'Fancy That', meta: 'Mixtape · 2025 · 9 songs', note: 'The kitsch, crowned, club-ready one.' },
      { id: 'fancy-some-more', title: D.more[1].title, meta: D.more[1].type + ' · ' + D.more[1].year, note: D.more[1].note },
      { id: 'take-me-home', title: D.more[2].title, meta: D.more[2].type + ' · ' + D.more[2].year, note: D.more[2].note }
    ];
    host.innerHTML = items.map(function (a) {
      return '<li class="wall__item" data-wall="' + a.id + '"><div class="wall__frame" data-embed="album/' + A[a.id] + '"><span class="mono">loading Spotify&hellip;</span></div>' +
        '<h3>' + esc(a.title) + '</h3><p class="mono">' + esc(a.meta) + '</p><p>' + esc(a.note) + '</p>' +
        '<a class="mono wall__link" href="https://open.spotify.com/album/' + A[a.id] + '" target="_blank" rel="noopener">Open in Spotify &#8599;</a></li>';
    }).join('');
    var mount = function (f) {
      if (f.dataset.done) return; f.dataset.done = '1';
      f.innerHTML = '<iframe title="Spotify album player" src="https://open.spotify.com/embed/' + f.dataset.embed + '?utm_source=generator&theme=0" width="100%" height="352" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>';
    };
    var frames = $$('.wall__frame', host);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { mount(en.target); io.unobserve(en.target); } }); }, { rootMargin: '200px' });
      frames.forEach(function (f) { io.observe(f); });
      PP.onLeave(function () { io.disconnect(); });
    } else frames.forEach(mount);
  };
})();
