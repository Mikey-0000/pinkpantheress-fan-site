/* extras: theme switch, install, lookbook, fan wall, sample lab, stopwatch, wallpaper builder, ticket stub */
(function () {
  'use strict';
  var PP = window.PP; if (!PP) return;
  var $ = PP.$, $$ = PP.$$, esc = PP.esc;
  var store = function (k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } return null; };
  var wrap = function (name, fn) { var old = PP.pages[name]; PP.pages[name] = function () { if (old) old(); fn(); }; };

  /* ---------- look switch: Fancy That -> Y2K gloss -> London tartan ---------- */
  (function () {
    var btn = $('#theme-btn'); if (!btn) return;
    var ORDER = ['fancy', 'y2k', 'tartan'], LABEL = { fancy: 'Fancy', y2k: 'Y2K', tartan: 'Tartan' }, TC = { fancy: '#521A2E', y2k: '#4A3A78', tartan: '#B3121C' };
    var MSG = { fancy: 'Fancy That: tartan, cobalt, red.', y2k: 'Y2K gloss: pastel, shiny, 2005.', tartan: 'London tartan: red plaid, blue sky, a clock tower.' };
    function apply(name, quiet) {
      if (name === 'fancy') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', name);
      btn.setAttribute('aria-pressed', name === 'fancy' ? 'false' : 'true');
      btn.setAttribute('data-look', name);
      btn.firstChild.textContent = LABEL[name];
      btn.title = 'Look: ' + LABEL[name] + '. Tap to change.';
      var m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', TC[name]);
      try { localStorage.setItem('pp.theme', name); } catch (e) { /* ignore */ }
      if (!quiet) PP.toast(MSG[name]);
    }
    var cur = document.documentElement.getAttribute('data-theme') || 'fancy';
    apply(ORDER.indexOf(cur) < 0 ? 'fancy' : cur, true);
    btn.addEventListener('click', function () {
      var c = document.documentElement.getAttribute('data-theme') || 'fancy';
      apply(ORDER[(ORDER.indexOf(c) + 1) % ORDER.length]);
    });
  })();

  /* ---------- install as app ---------- */
  (function () {
    var deferred = null;
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; });
    document.addEventListener('click', function (e) {
      var b = e.target.closest('#install-btn'); if (!b) return;
      if (deferred) { deferred.prompt(); deferred = null; return; }
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) { PP.toast('You are already using the app.'); return; }
      PP.toast('iPhone: tap Share, then Add to Home Screen. Chrome: menu, then Install app.');
    });
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { /* optional */ }); });
    }
  })();

  /* ---------- lookbook (songs page) ---------- */
  var TAGS = {
    'pain': 'bruised · bouncy · quick', 'i-must-apologise': 'sorry · sparkly · soft', 'last-valentines': 'short · wistful · pink',
    'passion': 'slow-burn · glossy · wanting', 'just-for-me': 'tender · selfish · cosy', 'noticed-i-cried': 'hushed · bus-window · blue',
    'reason': 'restless · pleading · neon', 'all-my-friends-know': 'gossip · wry · dancefloor', 'nineteen': 'nostalgic · hazy · wide-eyed',
    'break-it-off': 'brisk · brave · rattling', 'illegal': 'swagger · sleek · red', 'girl-like-me': 'bold · knowing · velvet',
    'tonight': 'club · gleaming · long', 'stars': 'glittery · airy · night', 'intermission': 'breath · 24 seconds · still',
    'noises': 'restless · buzzing · close', 'nice-to-know-you': 'flirty · polite · warm', 'stateside': 'long-distance · bright · yearning', 'romeo': 'dramatic · cinematic · cherry'
  };
  var PAL = { 'fancy-that': ['#A8192B', '#1C3578', '#F5EADD', '#521A2E'], 'to-hell-with-it': ['#E3B7C2', '#C9D0E4', '#BA3A63', '#F5EADD'] };
  var FAB = ['tartan', 'gingham', 'lace', 'check'];
  function look() {
    var host = $('#look-grid'); if (!host) return;
    host.innerHTML = PP.DATA.songs.map(function (s, i) {
      var p = PAL[s.release] || PAL['fancy-that'], r = i % 4, c = [p[r], p[(r + 1) % 4], p[(r + 2) % 4]];
      return '<button type="button" class="look__card" data-id="' + esc(s.id) + '" aria-label="Play ' + esc(s.title) + '">' +
        '<span class="look__sw"><i style="background:' + c[0] + '"></i><i style="background:' + c[1] + '"></i><i style="background:' + c[2] + '"></i></span>' +
        '<span class="look__fab look__fab--' + FAB[i % 4] + '" style="--a:' + c[0] + ';--b:' + c[1] + ';--c:' + c[2] + '"></span>' +
        '<span class="look__t">' + esc(s.title) + '</span><span class="look__m mono">' + esc(TAGS[s.slug] || TAGS[s.id.replace(s.release + '-', '')] || '') + '</span>' +
        '<span class="look__r mono">' + esc(s.releaseTitle) + ' &middot; ' + esc(s.time) + '</span></button>';
    }).join('');
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-id]'); if (!b) return;
      PP.player.playSong(b.dataset.id, 'all'); if (PP.burst) PP.burst(e.clientX, e.clientY, 6);
    });
  }
  wrap('songs', look);

  /* ---------- fan wall (lore page) ---------- */
  function wall() {
    var form = $('#fw-form'); if (!form) return;
    var KEY = 'pp.wall', cols = ['#E3B7C2', '#C9D0E4', '#F5EADD', '#E8C36A'], cur = cols[0];
    var notes = store(KEY) || [];
    var wallEl = $('#fw-wall'), cnt = $('#fw-count'), txt = $('#fw-text');
    $('#fw-cols').innerHTML = cols.map(function (c, i) { return '<button type="button" class="chip fw__col" aria-pressed="' + (i === 0) + '" data-c="' + c + '" aria-label="Note colour ' + (i + 1) + '" style="--c:' + c + '"></button>'; }).join('');
    function draw() {
      wallEl.innerHTML = notes.length ? notes.map(function (n, i) {
        return '<figure class="fw__note" style="--c:' + n.c + ';--r:' + n.r + 'deg"><blockquote>' + esc(n.t) + '</blockquote><figcaption class="mono">' + esc(n.n || 'a fan') + '</figcaption><button type="button" data-del="' + i + '" aria-label="Remove this note">&times;</button></figure>';
      }).join('') : '<p class="mono fw__empty">Your wall is empty. Pin the first note.</p>';
    }
    $('#fw-cols').addEventListener('click', function (e) {
      var b = e.target.closest('[data-c]'); if (!b) return; cur = b.dataset.c;
      $$('[data-c]', $('#fw-cols')).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    });
    txt.addEventListener('input', function () { cnt.textContent = txt.value.length + ' / 140'; });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var t = txt.value.trim(); if (!t) return;
      notes.unshift({ t: t, n: $('#fw-name').value.trim(), c: cur, r: (Math.random() * 6 - 3).toFixed(1) });
      notes = notes.slice(0, 40); store(KEY, notes); txt.value = ''; cnt.textContent = '0 / 140'; draw(); PP.toast('Pinned.');
    });
    wallEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-del]'); if (!b) return; notes.splice(+b.dataset.del, 1); store(KEY, notes); draw();
    });
    draw();
  }
  wrap('lore', wall);

  /* ---------- sample-flip lab (play page) ---------- */
  function lab() {
    var grid = $('#lab-grid'); if (!grid) return;
    var ROWS = ['Kick', 'Snare', 'Hat', 'Chop'], N = 16;
    var SCALE = [0, 3, 5, 7, 10, 12, 15]; /* minor-ish */
    var pat = ROWS.map(function () { return new Array(N).fill(false); }), notes = new Array(N).fill(0);
    var PRE = {
      jungle: { k: [0, 10], s: [4, 12], h: [0, 2, 4, 6, 8, 10, 12, 14], c: [0, 3, 6, 9, 11, 14] },
      two: { k: [0, 7, 10], s: [4, 12], h: [2, 6, 10, 14], c: [0, 4, 7, 12] },
      skip: { k: [0, 3, 8, 11], s: [4, 12, 15], h: [0, 1, 4, 5, 8, 9, 12, 13], c: [2, 5, 8, 13] }
    };
    var ac = null, master = null, playing = false, step = 0, next = 0, timer = 0, bpm = 168, msg = $('#lab-msg'), playBtn = $('#lab-play');
    function build() {
      grid.innerHTML = ROWS.map(function (r, ri) {
        var cells = '';
        for (var i = 0; i < N; i++) cells += '<button type="button" class="lab__c' + (i % 4 === 0 ? ' is-beat' : '') + '" data-r="' + ri + '" data-i="' + i + '" aria-pressed="false" aria-label="' + r + ' step ' + (i + 1) + '"></button>';
        return '<div class="lab__row"><span class="mono">' + r + '</span><div class="lab__cells">' + cells + '</div></div>';
      }).join('');
    }
    function paint() { $$('.lab__c', grid).forEach(function (b) { b.setAttribute('aria-pressed', pat[+b.dataset.r][+b.dataset.i] ? 'true' : 'false'); }); }
    function load(name) {
      var p = PRE[name]; pat = ROWS.map(function () { return new Array(N).fill(false); });
      p.k.forEach(function (i) { pat[0][i] = true; }); p.s.forEach(function (i) { pat[1][i] = true; }); p.h.forEach(function (i) { pat[2][i] = true; }); p.c.forEach(function (i) { pat[3][i] = true; });
      flip(true); paint();
    }
    function flip(quiet) { for (var i = 0; i < N; i++) notes[i] = Math.floor(Math.random() * SCALE.length); if (!quiet) { msg.textContent = 'Re-chopped. Same rhythm, new melody.'; } }
    function ensure() {
      if (ac) { if (ac.state === 'suspended') ac.resume(); return true; }
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) { msg.textContent = 'This browser cannot make sound here.'; return false; }
      ac = new AC(); var comp = ac.createDynamicsCompressor(); master = ac.createGain(); master.gain.value = .7; master.connect(comp); comp.connect(ac.destination); return true;
    }
    function noiseBuf() { var b = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
    var nb = null;
    function env(g, t, a, d, peak) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
    function kick(t) { var o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); env(g, t, .005, .26, 1); o.connect(g); g.connect(master); o.start(t); o.stop(t + .32); }
    function snare(t) {
      nb = nb || noiseBuf(); var n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = nb; f.type = 'highpass'; f.frequency.value = 1400; env(g, t, .002, .16, .7); n.connect(f); f.connect(g); g.connect(master); n.start(t); n.stop(t + .2);
      var o = ac.createOscillator(), og = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(140, t + .1); env(og, t, .002, .1, .4); o.connect(og); og.connect(master); o.start(t); o.stop(t + .14);
    }
    function hat(t) { nb = nb || noiseBuf(); var n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = nb; f.type = 'highpass'; f.frequency.value = 7000; env(g, t, .001, .045, .35); n.connect(f); f.connect(g); g.connect(master); n.start(t); n.stop(t + .08); }
    function chop(t, semi) {
      var base = 220 * Math.pow(2, semi / 12), lp = ac.createBiquadFilter(), g = ac.createGain(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(700, t + .2); env(g, t, .004, .22, .32);
      [-7, 7].forEach(function (det) { var o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = base; o.detune.value = det; o.connect(lp); o.start(t); o.stop(t + .3); });
      lp.connect(g); g.connect(master);
    }
    function mark(i, t) { setTimeout(function () { $$('.lab__c', grid).forEach(function (b) { b.classList.toggle('is-now', +b.dataset.i === i); }); }, Math.max(0, (t - ac.currentTime) * 1000)); }
    function tick() {
      while (next < ac.currentTime + .12) {
        if (pat[0][step]) kick(next); if (pat[1][step]) snare(next); if (pat[2][step]) hat(next); if (pat[3][step]) chop(next, SCALE[notes[step]]);
        mark(step, next); next += 60 / bpm / 4; step = (step + 1) % N;
      }
    }
    function start() { if (!ensure()) return; playing = true; step = 0; next = ac.currentTime + .06; timer = setInterval(tick, 25); playBtn.textContent = 'Stop'; playBtn.setAttribute('aria-pressed', 'true'); msg.textContent = 'Playing. Click cells while it loops.'; }
    function stop() { playing = false; clearInterval(timer); playBtn.textContent = 'Play'; playBtn.setAttribute('aria-pressed', 'false'); $$('.lab__c', grid).forEach(function (b) { b.classList.remove('is-now'); }); }
    build(); load('jungle');
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('.lab__c'); if (!b) return; var r = +b.dataset.r, i = +b.dataset.i; pat[r][i] = !pat[r][i]; b.setAttribute('aria-pressed', pat[r][i] ? 'true' : 'false');
      if (ac && playing) { var t = ac.currentTime + .01; if (pat[r][i]) [kick, snare, hat, function (tt) { chop(tt, SCALE[notes[i]]); }][r](t); }
    });
    playBtn.addEventListener('click', function () { playing ? stop() : start(); });
    $('#lab-flip').addEventListener('click', function () { flip(); if (!playing) { if (ensure()) { var t = ac.currentTime + .02; chop(t, SCALE[notes[0]]); chop(t + .2, SCALE[notes[3]]); } } });
    $('#lab-clear').addEventListener('click', function () { pat = ROWS.map(function () { return new Array(N).fill(false); }); paint(); msg.textContent = 'Cleared. Build something.'; });
    $('#lab-preset').addEventListener('change', function (e) { load(e.target.value); });
    $('#lab-bpm').addEventListener('input', function (e) { bpm = +e.target.value; $('#lab-bpm-out').textContent = bpm; });
    PP.onLeave(function () { stop(); if (ac) { try { ac.close(); } catch (x) { /* ignore */ } ac = null; } });
  }

  /* ---------- short-song stopwatch (play page) ---------- */
  function stopwatch() {
    var go = $('#sw-go'); if (!go) return;
    var clock = $('#sw-clock'), tgt = $('#sw-target'), out = $('#sw-out'), rd = $('#sw-round'), best = $('#sw-best'), again = $('#sw-again');
    var waitNext = false, rounds = [], round = 0, total = 0, t0 = 0, raf = 0, running = false, target = 0;
    var secs = function (t) { var p = t.split(':'); return (+p[0]) * 60 + (+p[1]); };
    var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
    function showBest() { var b = store('pp.swBest'); best.textContent = b != null ? 'Best total miss: ' + b.toFixed(2) + 's' : ''; }
    function setup() {
      rounds = shuffle(PP.DATA.songs).slice(0, 5); round = 0; total = 0; again.hidden = true; go.hidden = false; waitNext = false; running = false; go.textContent = 'Start'; out.textContent = ''; show();
    }
    function show() {
      var s = rounds[round]; target = secs(s.time) / 10;
      rd.textContent = 'Round ' + (round + 1) + ' of 5';
      tgt.innerHTML = esc(s.title) + ' is ' + esc(s.time) + '. Stop at <b>' + target.toFixed(2) + 's</b>';
      clock.textContent = '0.00'; clock.classList.remove('is-hid');
    }
    function frame() {
      var e = (performance.now() - t0) / 1000;
      if (e > 2) { clock.textContent = '?.??'; clock.classList.add('is-hid'); } else clock.textContent = e.toFixed(2);
      raf = requestAnimationFrame(frame);
    }
    go.addEventListener('click', function () {
      if (waitNext) { waitNext = false; show(); go.textContent = 'Start'; out.textContent = ''; return; }
      if (!running) { running = true; t0 = performance.now(); go.textContent = 'Stop'; out.textContent = ''; raf = requestAnimationFrame(frame); return; }
      var e = (performance.now() - t0) / 1000; cancelAnimationFrame(raf); running = false;
      var miss = Math.abs(e - target); total += miss; clock.classList.remove('is-hid'); clock.textContent = e.toFixed(2);
      out.textContent = (miss < .1 ? 'Dead on. ' : '') + 'You stopped at ' + e.toFixed(2) + 's, off by ' + miss.toFixed(2) + 's.';
      round++;
      if (round < 5) { go.textContent = 'Next round'; waitNext = true; return; }
      go.hidden = true; again.hidden = false; rd.textContent = 'Finished';
      var b = store('pp.swBest'); if (b == null || total < b) { store('pp.swBest', total); out.textContent += ' New best total miss: ' + total.toFixed(2) + 's.'; } else out.textContent += ' Total miss: ' + total.toFixed(2) + 's.';
      showBest();
    });
    again.addEventListener('click', setup);
    PP.onLeave(function () { cancelAnimationFrame(raf); });
    setup(); showBest();
  }
  wrap('play', function () { lab(); stopwatch(); });

  /* ---------- wallpaper builder + ticket stub (make page) ---------- */
  var CROWN = 'M3 18h18l1-11-5 4-5-7-5 7-5-4zM4 20h16v2.5H4z';
  var BOWP = ['M80 58C62 22 14 4 6 36c-7 30 38 40 74 22z', 'M80 58C98 22 146 4 154 36c7 30-38 40-74 22z', 'M72 60C70 70 52 88 30 104c-6 3-13-1-11-8 4-14 18-28 40-38z', 'M88 60c2 10 20 28 42 44 6 3 13-1 11-8-4-14-18-28-40-38z', 'M66 42h28a9 9 0 0 1 9 9v14a9 9 0 0 1-9 9H66a9 9 0 0 1-9-9V51a9 9 0 0 1 9-9z'];
  var HEART = 'M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z', STAR = 'M12 0C13 8 16 11 24 12 16 13 13 16 12 24 11 16 8 13 0 12 8 11 11 8 12 0Z';
  var PHOTOS = [['detail-roses', 'Roses'], ['detail-lilies', 'Lilies'], ['detail-crown', 'Crown photo'], ['detail-silver-star', 'Silver star'], ['detail-phone-box', 'Phone box'], ['detail-big-ben', 'Big Ben']];
  function tartan(ctx, sz) {
    var c = document.createElement('canvas'); c.width = c.height = sz || 120; var g = c.getContext('2d'), k = c.width / 120;
    g.fillStyle = '#8f1626'; g.fillRect(0, 0, c.width, c.width);
    g.fillStyle = 'rgba(14,20,60,.8)'; g.fillRect(0, 30 * k, c.width, 22 * k); g.fillRect(30 * k, 0, 22 * k, c.width);
    g.fillStyle = 'rgba(245,234,221,.85)'; g.fillRect(0, 82 * k, c.width, 4 * k); g.fillRect(82 * k, 0, 4 * k, c.width);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 60 * k, c.width, 12 * k); g.fillRect(60 * k, 0, 12 * k, c.width);
    return ctx.createPattern(c, 'repeat');
  }
  function download(canvas, name, msgEl) {
    try {
      canvas.toBlob(function (blob) {
        if (!blob) { PP.toast('Could not save that picture.'); return; }
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); PP.toast('Saved ' + name); if (msgEl) msgEl.textContent = 'Saved ' + name + '.';
      }, 'image/png');
    } catch (e) { PP.toast('Saving is not supported in this browser.'); }
  }

  function poster() {
    var cv = $('#pw'); if (!cv) return;
    var ctx = cv.getContext('2d'), W = 1080, H = 1920, msg = $('#pw-msg');
    var BG = [['Cobalt', 'cobalt'], ['Tartan', 'tartan'], ['Gingham', 'gingham'], ['Burgundy', 'burg']], bg = 'cobalt';
    var items = [], sel = -1, imgs = {}, drag = null, pat = null;
    PHOTOS.forEach(function (p) { var im = new Image(); im.onload = function () { draw(); }; im.src = 'assets/images/' + p[0] + '.jpg'; imgs[p[0]] = im; });
    $('#pw-bg').innerHTML = BG.map(function (b, i) { return '<button type="button" class="chip" data-bg="' + b[1] + '" aria-pressed="' + (i === 0) + '">' + b[0] + '</button>'; }).join('');
    var T = [['crown', 'Crown'], ['bow', 'Bow'], ['heart', 'Heart'], ['star', 'Sparkle']].concat(PHOTOS.map(function (p) { return ['p:' + p[0], p[1]]; }));
    $('#pw-tray').innerHTML = T.map(function (t) { return '<button type="button" class="chip" data-add="' + t[0] + '">+ ' + t[1] + '</button>'; }).join('');
    function dims(it) { return it.k === 'photo' ? [it.s * 1, it.s * 1.2] : it.k === 'bow' ? [it.s * 1.45, it.s] : [it.s, it.s]; }
    function drawItem(it, hl) {
      var d = dims(it); ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.r); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
      if (it.k === 'photo') {
        var im = imgs[it.p], w = d[0], h = d[1]; ctx.fillStyle = '#F5EADD'; ctx.fillRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 60); ctx.shadowColor = 'transparent';
        if (im && im.complete && im.naturalWidth) { var sc = Math.max(w / im.naturalWidth, h / im.naturalHeight); ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip(); ctx.drawImage(im, -im.naturalWidth * sc / 2, -im.naturalHeight * sc / 2, im.naturalWidth * sc, im.naturalHeight * sc); ctx.restore(); }
      } else if (it.k === 'crown') { ctx.scale(d[0] / 24, d[0] / 24); ctx.translate(-12, -12); ctx.fillStyle = '#e8c36a'; ctx.strokeStyle = '#3a2a08'; ctx.lineWidth = .4; var p = new Path2D(CROWN); ctx.fill(p); ctx.stroke(p); }
      else if (it.k === 'bow') { ctx.scale(d[1] / 110, d[1] / 110); ctx.translate(-80, -55); ctx.fillStyle = '#ba3a63'; ctx.strokeStyle = '#4f1530'; ctx.lineWidth = 3; BOWP.forEach(function (s) { var q = new Path2D(s); ctx.fill(q); ctx.stroke(q); }); }
      else if (it.k === 'heart') { ctx.scale(d[0] / 24, d[0] / 24); ctx.translate(-12, -12); ctx.fillStyle = '#a8192b'; ctx.strokeStyle = '#2a0710'; ctx.lineWidth = .5; var hp = new Path2D(HEART); ctx.fill(hp); ctx.stroke(hp); }
      else { ctx.scale(d[0] / 24, d[0] / 24); ctx.translate(-12, -12); ctx.fillStyle = '#f5eadd'; ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = .4; var sp = new Path2D(STAR); ctx.fill(sp); ctx.stroke(sp); }
      ctx.restore();
      if (hl) { ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.r); ctx.setLineDash([14, 10]); ctx.lineWidth = 5; ctx.strokeStyle = '#f5eadd'; var hh = it.k === 'photo' ? d[1] + 30 : d[1]; ctx.strokeRect(-d[0] / 2 - 20, -hh / 2 - 20, d[0] + 40, hh + 40 + (it.k === 'photo' ? 30 : 0)); ctx.restore(); }
    }
    function bgDraw() {
      if (bg === 'cobalt') { var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#22408a'); g.addColorStop(1, '#12234f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      else if (bg === 'tartan') { pat = pat || tartan(ctx, 240); ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); }
      else if (bg === 'gingham') { ctx.fillStyle = '#F5EADD'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(168,25,43,.28)'; for (var y = 0; y < H; y += 120) ctx.fillRect(0, y, W, 60); for (var x = 0; x < W; x += 120) ctx.fillRect(x, 0, 60, H); }
      else { ctx.fillStyle = '#521A2E'; ctx.fillRect(0, 0, W, H); }
    }
    function draw() {
      bgDraw(); items.forEach(function (it, i) { drawItem(it, i === sel); });
      var t = ($('#pw-text').value || '').trim();
      if (t) { ctx.save(); ctx.textAlign = 'center'; ctx.font = 'italic 700 150px "Bodoni Moda", Georgia, serif'; var fs = 150; while (ctx.measureText(t).width > W - 160 && fs > 40) { fs -= 6; ctx.font = 'italic 700 ' + fs + 'px "Bodoni Moda", Georgia, serif'; } ctx.lineWidth = 16; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(20,10,30,.8)'; ctx.strokeText(t, W / 2, H - 150); ctx.fillStyle = '#F5EADD'; ctx.fillText(t, W / 2, H - 150); ctx.restore(); }
    }
    function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
    function hit(x, y) {
      for (var i = items.length - 1; i >= 0; i--) {
        var it = items[i], d = dims(it), dx = x - it.x, dy = y - it.y, c = Math.cos(-it.r), s = Math.sin(-it.r), lx = dx * c - dy * s, ly = dx * s + dy * c;
        if (Math.abs(lx) <= d[0] / 2 + 20 && Math.abs(ly) <= d[1] / 2 + 30) return i;
      } return -1;
    }
    cv.addEventListener('pointerdown', function (e) {
      var p = pt(e), i = hit(p[0], p[1]); sel = i;
      if (i >= 0) { drag = { dx: items[i].x - p[0], dy: items[i].y - p[1] }; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } e.preventDefault(); }
      draw();
    });
    cv.addEventListener('pointermove', function (e) { if (!drag || sel < 0) return; var p = pt(e); items[sel].x = p[0] + drag.dx; items[sel].y = p[1] + drag.dy; draw(); });
    var up = function () { drag = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    function add(kind) {
      var photo = kind.indexOf('p:') === 0, it = { k: photo ? 'photo' : kind, p: photo ? kind.slice(2) : null, x: W / 2 + (Math.random() - .5) * 360, y: H / 2 + (Math.random() - .5) * 600, s: photo ? 380 : 260, r: (Math.random() - .5) * .5 };
      items.push(it); sel = items.length - 1; draw(); msg.textContent = 'Drag it into place. Use the buttons to resize or turn it.';
    }
    $('#pw-tray').addEventListener('click', function (e) { var b = e.target.closest('[data-add]'); if (b) add(b.dataset.add); });
    $('#pw-bg').addEventListener('click', function (e) { var b = e.target.closest('[data-bg]'); if (!b) return; bg = b.dataset.bg; $$('[data-bg]', $('#pw-bg')).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); draw(); });
    $$('[data-pw]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (sel < 0) { msg.textContent = 'Tap an item on the wallpaper first.'; return; } var it = items[sel], a = b.dataset.pw;
        if (a === 'big') it.s = Math.min(900, it.s * 1.15); else if (a === 'small') it.s = Math.max(70, it.s / 1.15); else if (a === 'left') it.r -= .2; else if (a === 'right') it.r += .2;
        else if (a === 'front') { items.push(items.splice(sel, 1)[0]); sel = items.length - 1; } else if (a === 'del') { items.splice(sel, 1); sel = -1; }
        draw();
      });
    });
    cv.addEventListener('keydown', function (e) {
      if (sel < 0) return; var it = items[sel], st = e.shiftKey ? 60 : 20, used = true;
      if (e.key === 'ArrowLeft') it.x -= st; else if (e.key === 'ArrowRight') it.x += st; else if (e.key === 'ArrowUp') it.y -= st; else if (e.key === 'ArrowDown') it.y += st; else if (e.key === 'Delete' || e.key === 'Backspace') { items.splice(sel, 1); sel = -1; } else used = false;
      if (used) { e.preventDefault(); draw(); }
    });
    $('#pw-text').addEventListener('input', draw);
    $('#pw-clear').addEventListener('click', function () { items = []; sel = -1; draw(); msg.textContent = 'Cleared.'; });
    $('#pw-save').addEventListener('click', function () { var s = sel; sel = -1; draw(); download(cv, 'my-fancy-that-wallpaper.png', msg); sel = s; draw(); });
    var go = function () { draw(); }; if (document.fonts && document.fonts.load) document.fonts.load('italic 700 40px "Bodoni Moda"').then(go, go); else go();
    add('crown'); items[0].x = W / 2; items[0].y = 520; items[0].r = 0; items[0].s = 420; sel = -1; draw();
  }

  function ticket() {
    var cv = $('#tx'); if (!cv) return;
    var ctx = cv.getContext('2d'), W = 1400, H = 560, msg = $('#tx-msg');
    var NIGHTS = [['FANCY THAT NIGHT', '#1C3578', '#F5EADD'], ['TO HELL WITH IT NIGHT', '#BA3A63', '#F5EADD'], ['SHORT SONGS ONLY NIGHT', '#521A2E', '#E3B7C2']];
    var seat = { row: 'C', n: 12, code: [] };
    var dt = $('#tx-date'); var d = new Date(); dt.value = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    function reseat() { seat.row = 'ABCDEFGHJK'.charAt(Math.floor(Math.random() * 10)); seat.n = 1 + Math.floor(Math.random() * 40); seat.code = []; for (var i = 0; i < 46; i++) seat.code.push(1 + Math.floor(Math.random() * 3)); }
    reseat();
    function fmt() { var p = dt.value.split('-'); if (p.length < 3) return ''; var m = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']; return p[2] + ' ' + m[+p[1] - 1] + ' ' + p[0]; }
    function draw() {
      var n = NIGHTS[+$('#tx-night').value], nm = ($('#tx-name').value || 'GUEST').trim().toUpperCase();
      ctx.clearRect(0, 0, W, H);
      var stub = 360, r = 34;
      function body() { ctx.beginPath(); ctx.moveTo(r, 0); ctx.lineTo(W - r, 0); ctx.arc(W - r, r, r, -Math.PI / 2, 0); ctx.lineTo(W, H - r); ctx.arc(W - r, H - r, r, 0, Math.PI / 2); ctx.lineTo(r, H); ctx.arc(r, H - r, r, Math.PI / 2, Math.PI); ctx.lineTo(0, r); ctx.arc(r, r, r, Math.PI, Math.PI * 1.5); ctx.closePath(); }
      ctx.save(); body(); ctx.clip();
      ctx.fillStyle = n[1]; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(245,234,221,.07)'; for (var x = 0; x < W; x += 56) ctx.fillRect(x, 0, 28, H); for (var y = 0; y < H; y += 56) ctx.fillRect(0, y, W, 28);
      ctx.fillStyle = tartan(ctx, 160); ctx.fillRect(W - stub, 0, stub, H); ctx.fillStyle = 'rgba(20,10,30,.25)'; ctx.fillRect(W - stub, 0, stub, H);
      ctx.restore();
      ctx.save(); body(); ctx.lineWidth = 8; ctx.strokeStyle = '#F5EADD'; ctx.stroke(); ctx.restore();
      ctx.fillStyle = '#F5EADD'; [0, H].forEach(function (yy) { ctx.beginPath(); ctx.arc(W - stub, yy, 30, 0, Math.PI * 2); ctx.fill(); });
      ctx.strokeStyle = 'rgba(245,234,221,.8)'; ctx.setLineDash([12, 12]); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(W - stub, 40); ctx.lineTo(W - stub, H - 40); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = n[2]; ctx.textBaseline = 'alphabetic';
      ctx.font = '500 26px "DM Mono", monospace'; ctx.fillText('PP.ARCHIVE  PRESENTS', 70, 90);
      ctx.font = 'italic 700 124px "Bodoni Moda", Georgia, serif'; ctx.fillText('Admit One', 66, 220);
      ctx.font = '400 62px "Bebas Neue", Impact, sans-serif'; ctx.fillText(n[0], 70, 296);
      ctx.font = '500 30px "DM Mono", monospace'; ctx.fillText('NAME  ' + nm.slice(0, 22), 70, 380); ctx.fillText('DATE  ' + fmt(), 70, 428);
      ctx.fillText('ROW ' + seat.row + '   SEAT ' + seat.n, 70, 476);
      ctx.fillStyle = 'rgba(245,234,221,.8)'; ctx.font = '500 20px "DM Mono", monospace'; ctx.fillText('FAN-MADE · NOT A REAL TICKET · NOT VALID FOR ENTRY', 70, 524);
      /* stub with barcode */
      var sx = W - stub + 40, bx = sx; ctx.fillStyle = '#F5EADD'; ctx.fillRect(sx - 14, 70, stub - 52, 270);
      ctx.fillStyle = '#1A1418'; seat.code.forEach(function (w) { ctx.fillRect(bx, 96, w * 2.2, 190); bx += w * 2.2 + 2.4; if (bx > W - 70) return; });
      ctx.font = '500 22px "DM Mono", monospace'; ctx.fillStyle = '#1A1418'; ctx.fillText('FAN 000' + seat.n + seat.row, sx, 322);
      ctx.fillStyle = '#F5EADD'; ctx.font = 'italic 700 40px "Bodoni Moda", Georgia, serif'; ctx.fillText('Fancy That', sx - 4, 410); ctx.font = '500 22px "DM Mono", monospace'; ctx.fillText('ROW ' + seat.row + ' · SEAT ' + seat.n, sx, 452); ctx.fillText('FAN-MADE', sx, 490);
    }
    ['tx-name', 'tx-night', 'tx-date'].forEach(function (id) { $('#' + id).addEventListener('input', draw); });
    $('#tx-seat').addEventListener('click', function () { reseat(); draw(); });
    $('#tx-save').addEventListener('click', function () { download(cv, 'my-fan-made-ticket.png', msg); });
    var go = function () { draw(); }; if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('italic 700 40px "Bodoni Moda"'), document.fonts.load('400 40px "Bebas Neue"'), document.fonts.load('500 20px "DM Mono"')]).then(go, go); else go();
  }

  /* ---------- feed page: Instagram embed + brand deals ---------- */
  var DEALS = [
    { b: 'Starface', y: '2023', t: 'Campaign model for the acne-patch brand\'s launch, built around its space-alien mascot and a supernatural theme.', u: 'https://www.glossy.co/pop/starface-brings-on-gen-z-singer-songwriter-pinkpantheress-for-its-latest-campaign/', s: 'Glossy' },
    { b: 'SKIMS', y: 'see source', t: 'Her first SKIMS campaign, wearing a bodysuit from the Everyday Sculpt collection in a shoot by Vanessa Beecroft.', u: 'https://www.aol.com/pinkpantheress-doesnt-anywhere-without-her-214400202.html', s: 'Harper\'s Bazaar via AOL' },
    { b: 'Old Navy x Anna Sui', y: 'see source', t: 'The face of the Old Navy collaboration with designer Anna Sui, leaning into her playful, kitsch styling.', u: 'https://www.wmagazine.com/culture/pinkpantheress-old-navy-anna-sui-campaign-interview', s: 'W Magazine' },
    { b: 'National Album Day', y: 'see source', t: 'Ambassador for the event, chosen to point a younger audience towards albums.', u: 'https://www.musicweek.com/labels/read/warner-records-and-up-close-management-on-how-pinkpantheress-became-a-global-phenomenon/094994', s: 'Music Week' },
    { b: 'UGG', y: 'Apr 2026', t: 'Face of a social-first campaign set in a fictional pink bedroom, announced just before her Coachella debut. Shot by Moni Haworth with creative direction from Ava Nirui.', u: 'https://hypebae.com/2026/4/pinkpantheress-ugg-campaign-moni-haworth-ballet-sneaker-tazz-mule', s: 'Hypebae' },
    { b: 'Victoria\'s Secret PINK', y: 'Sep 2026', t: 'Fronted the Fall 2026 campaign for the Foldover Super Flare leggings, her first partnership with the label.', u: 'https://hypebae.com/2026/9/pinkpantheress-victorias-secret-pink-foldover-super-flare-campaign-y2k-where-to-buy', s: 'Hypebae' }
  ];
  var ARCH = [{"c": "Fancy That / project visuals", "t": "PinkPantheress Wiki – Fancy That Project Visuals", "u": "https://pinkpantheress.fandom.com/wiki/Fancy_That/Project_Visuals", "n": "Charlie Engman; campaign shoot, behind-the-scenes and media"}, {"c": "To Hell With It / project visuals", "t": "PinkPantheress Wiki – To Hell With It Project Visuals", "u": "https://pinkpantheress.fandom.com/wiki/To_Hell_with_It/Project_Visuals", "n": "Album-era photoshoots and project imagery; archive page"}, {"c": "Heaven Knows / project visuals", "t": "PinkPantheress Wiki – Heaven Knows Project Visuals", "u": "https://pinkpantheress.fandom.com/wiki/Heaven_knows/Project_Visuals", "n": "Aidan Zamiri; album-era shoot and behind-the-scenes"}, {"c": "Editorial archive", "t": "Models.com – PinkPantheress", "u": "https://models.com/people/pink-pantheress", "n": "Editorials, covers and campaigns; photographers credited where listed"}, {"c": "Fancy That era", "t": "British GQ – Nobody parties like PinkPantheress", "u": "https://www.gq-magazine.co.uk/article/pinkpantheress-interview-2025", "n": "Annie Reid; 2025 editorial with multiple photographs"}, {"c": "Fancy That era", "t": "Flaunt – PinkPantheress: Living For This", "u": "https://www.flaunt.com/post/pinkpantheress-fleeting-twilight-issue", "n": "Yana Van Nuffel; editorial feature"}, {"c": "Live photography", "t": "Pleaser Magazine – PinkPantheress in Chicago", "u": "https://www.pleasermagazine.com/galleries/pinkpantheress-chicago", "n": "Charlotte Strazis; live gallery, November 2025"}, {"c": "Editorial archive", "t": "Getty Images – PinkPantheress", "u": "https://www.gettyimages.co.uk/photos/pinkpantheress", "n": "Large editorial-photo archive; many images are licensed"}, {"c": "Editorial archive", "t": "Shutterstock Editorial – PinkPantheress", "u": "https://www.shutterstock.com/editorial/search/pinkpantheress", "n": "Editorial-photo archive; licensing may be required"}, {"c": "Fancy That / magazine", "t": "PAPER Magazine cover – PinkPantheress", "u": "https://models.com/work/paper-magazine-magazine-cover---paper-magazine---pinkpantheress", "n": "Reto Schmid; May 2025 cover credit"}];
  function feed() {
    var al = $('#arch-list'); if (al) al.innerHTML = ARCH.map(function (a) { return '<li class="arch__i"><a href="' + esc(a.u) + '" target="_blank" rel="noopener"><span class="mono arch__c">' + esc(a.c) + '</span><span class="arch__t">' + esc(a.t) + '</span><span class="arch__n">' + esc(a.n) + '</span></a></li>'; }).join('');
    var list = $('#deals-list'); if (!list) return;
    list.innerHTML = DEALS.slice().reverse().map(function (d, i) {
      return '<li class="deal"><a href="' + esc(d.u) + '" target="_blank" rel="noopener"><span class="deal__y mono">' + esc(d.y) + '</span><span class="deal__b">' + esc(d.b) + '</span><span class="deal__t">' + esc(d.t) + '</span><span class="deal__s mono">Read on ' + esc(d.s) + ' &rarr;</span></a></li>';
    }).join('');
    var load = $('#ig-load'), frame = $('#ig-frame'), msg = $('#ig-msg');
    load.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.className = 'ig__iframe'; f.title = 'PinkPantheress on Instagram'; f.loading = 'lazy'; f.setAttribute('allowtransparency', 'true'); f.setAttribute('scrolling', 'yes');
      f.src = 'https://www.instagram.com/pinkpantheress/embed';
      frame.innerHTML = ''; frame.appendChild(f);
      var note = document.createElement('p'); note.className = 'mono studio__hint';
      note.innerHTML = 'Blank or blocked? Some browsers and ad-blockers stop Instagram embeds. <a href="https://www.instagram.com/pinkpantheress/" target="_blank" rel="noopener">Open her profile</a> instead.';
      frame.appendChild(note);
    });
  }
  wrap('feed', feed);
  wrap('make', function () { poster(); ticket(); });
})();
