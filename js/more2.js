/* more2.js: boarding-pass scrub, vinyl crate, vibe visualizer, daily challenge, sound pad, video bingo, paper doll, gig diary, night mode */
(function () {
  'use strict';
  var PP = window.PP; if (!PP || !PP.kit) return;
  var K = PP.kit, $ = PP.$, $$ = PP.$$, esc = PP.esc, D = PP.DATA, store = K.store, wrap = K.wrap;
  var embedded = document.documentElement.classList.contains('is-embed');
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cleanups = [];
  PP.onLeave && PP.onLeave(function () { while (cleanups.length) try { cleanups.pop()(); } catch (e) { /* ignore */ } });
  function later(fn) { cleanups.push(fn); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function yest() { var d = new Date(); d.setDate(d.getDate() - 1); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor((r || Math.random)() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function secs(t) { var p = String(t || '0:0').split(':'); return (+p[0]) * 60 + (+p[1] || 0); }

  /* ---------- night mode ---------- */
  function syncNight() { var on = document.documentElement.getAttribute('data-mode') === 'night'; $$('#night-btn').forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? 'Day mode' : 'Night mode'; }); }
  if (!embedded) {
    document.addEventListener('click', function (e) {
      if (!e.target.closest || !e.target.closest('#night-btn')) return;
      var on = document.documentElement.getAttribute('data-mode') !== 'night';
      if (on) document.documentElement.setAttribute('data-mode', 'night'); else document.documentElement.removeAttribute('data-mode');
      try { localStorage.setItem('pp.night', on ? '1' : '0'); } catch (x) { /* ignore */ }
      syncNight(); PP.toast(on ? 'Night mode on.' : 'Day mode on.');
    });
    syncNight(); setTimeout(syncNight, 400);
  }

  /* ---------- boarding-pass scrub (About) ---------- */
  wrap('about', function () {
    var r = $('#evo-range'); if (!r) return;
    var ps = $$('.bp'), out = $('#evo-out'); r.max = ps.length - 1;
    function mark(i) { ps.forEach(function (p, k) { p.classList.toggle('is-hot', k === i); }); out.textContent = ps[i].dataset.year; r.setAttribute('aria-valuetext', ps[i].dataset.year); }
    var lock = 0;
    r.addEventListener('input', function () { var i = +r.value; mark(i); lock = Date.now() + 700; ps[i].scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && Date.now() > lock) { var i = ps.indexOf(e.target); r.value = i; mark(i); } }); }, { rootMargin: '-45% 0px -45% 0px' });
      ps.forEach(function (p) { io.observe(p); }); later(function () { io.disconnect(); });
    }
    mark(0);
  });

  /* ---------- vinyl crate (Home) ---------- */
  wrap('home', function () {
    var track = $('#cr-track'); if (!track) return;
    var rels = D.releases.filter(function (r) { return r.trackIds && r.trackIds.length; });
    var singles = D.songs.filter(function (x) { return x.release === 'singles'; }).sort(function (x, y) { return x.year - y.year; });
    rels = rels.concat(singles.map(function (x, k) { return { id: x.id, display: x.title, year: x.year, art: x.art, trackIds: [x.id], single: true, at: k }; }));
    var idx = Math.max(0, rels.findIndex(function (r) { return r.id === 'fancy-that'; }));
    track.innerHTML = rels.map(function (r, i) {
      return '<button type="button" class="crate__rec" role="option" data-i="' + i + '" aria-label="' + esc(r.display + ' (' + r.year + ')') + '"><img src="' + esc(r.art) + '" alt="" width="260" height="260" loading="lazy" draggable="false"><i class="crate__disc"></i></button>';
    }).join('');
    var items = $$('.crate__rec', track);
    function layout() {
      items.forEach(function (el, i) {
        var o = i - idx, a = Math.abs(o), vis = a <= 3;
        el.style.transform = 'translateX(' + (o * 46) + '%) translateZ(' + (-a * 90) + 'px) rotateY(' + (-Math.max(-1, Math.min(1, o)) * (a ? 38 : 0)) + 'deg) scale(' + (a ? .86 : 1) + ')';
        el.style.zIndex = String(20 - a); el.style.opacity = vis ? String(1 - a * .22) : '0'; el.style.pointerEvents = vis ? 'auto' : 'none';
        el.classList.toggle('is-front', !o); el.setAttribute('aria-selected', !o ? 'true' : 'false'); el.tabIndex = !o ? 0 : -1;
      });
      var r = rels[idx]; $('#cr-title').textContent = r.display; $('#cr-meta').textContent = r.single ? 'Single · ' + r.year : r.year + ' · ' + r.trackIds.length + ' track' + (r.trackIds.length === 1 ? '' : 's');
    }
    function go(n) { idx = (n + rels.length) % rels.length; layout(); }
    function drop() {
      var r = rels[idx], b = document.querySelector('[data-deck-rel="' + r.id + '"]');
      if (b) b.click(); else { var l = $('#deck-label'); if (l) l.src = r.art; var rd = $('#deck-read'); if (rd) rd.textContent = r.display + ' on the deck'; }
      if (PP.player) { if (r.single) PP.player.playQueue(singles.map(function (x) { return x.id; }), r.at, 'singles'); else PP.player.playQueue(r.trackIds.slice(), 0, r.id); }
      var d = $('.deck'); if (d) d.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      PP.toast(r.display + ' is on the turntable.');
    }
    items.forEach(function (el, i) { el.addEventListener('click', function () { if (moved) return; if (i === idx) drop(); else go(i); }); });
    $('#cr-prev').addEventListener('click', function () { go(idx - 1); }); $('#cr-next').addEventListener('click', function () { go(idx + 1); });
    $('#cr-drop').addEventListener('click', drop);
    track.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { go(idx + 1); e.preventDefault(); var f = $('.is-front', track); if (f) f.focus(); } else if (e.key === 'ArrowLeft') { go(idx - 1); e.preventDefault(); var g = $('.is-front', track); if (g) g.focus(); } else if (e.key === 'Enter') { /* button click handles it */ } });
    var sx = 0, moved = false, down = false;
    track.addEventListener('pointerdown', function (e) { down = true; moved = false; sx = e.clientX; });
    track.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 50) { moved = true; go(idx + (dx < 0 ? 1 : -1)); sx = e.clientX; } });
    var up = function () { down = false; setTimeout(function () { moved = false; }, 30); };
    track.addEventListener('pointerup', up); track.addEventListener('pointercancel', up); track.addEventListener('pointerleave', up);
    layout();
  });

  /* ---------- vibe visualizer ---------- */
  var vizOn = null;
  function startViz(bpm) {
    if (vizOn) return;
    var o = document.createElement('div'); o.id = 'viz'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Vibe visualizer');
    o.innerHTML = '<canvas></canvas><button class="viz__x btn btn--small" type="button">Exit &times;</button><p class="viz__tip mono">Esc to leave</p>';
    document.body.appendChild(o); document.documentElement.classList.add('viz-on');
    var cv = $('canvas', o), g = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(1.5, window.devicePixelRatio || 1);
    function size() { W = window.innerWidth; H = window.innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; g.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); window.addEventListener('resize', size);
    var tilec = K.tile(300, K.PRESETS.fancy, 1), pat = g.createPattern(tilec, 'repeat'), t0 = performance.now(), bows = [], rings = [], lastBeat = -1, raf = 0, art = null, artSrc = '';
    var gain = reduced ? .3 : 1;
    function songArt() { var id = PP.player && PP.player.current && PP.player.current(); var s = id ? PP.song(id) : null; return { src: s ? (s.art || (PP.release(s.release) || {}).art) : 'assets/images/collage-red-crown.jpg', title: s ? s.title : 'Fancy That' }; }
    function frame(now) {
      var t = (now - t0) / 1000, beat = t * bpm / 60, bi = Math.floor(beat), ph = beat - bi, pulse = Math.exp(-ph * 5) * gain;
      if (bi !== lastBeat) { lastBeat = bi; for (var n = 0; n < 2 + (bi % 4 === 0 ? 3 : 0); n++) bows.push({ x: Math.random() * W, y: -40, v: 90 + Math.random() * 160, w: 40 + Math.random() * 60, r: Math.random() * 6, rv: (Math.random() - .5) * 2 }); rings.push({ t: now }); if (rings.length > 6) rings.shift(); }
      g.save(); g.fillStyle = pat; var sc = 1 + .05 * pulse; g.translate(W / 2, H / 2); g.scale(sc, sc); g.translate(-W / 2 - t * 18 % 300, -H / 2 - t * 12 % 300); g.fillRect(-300, -300, W + 900, H + 900); g.restore();
      var gr = g.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, Math.max(W, H) * .7); gr.addColorStop(0, 'rgba(186,58,99,' + (.15 + .3 * pulse) + ')'); gr.addColorStop(1, 'rgba(20,6,12,.78)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      var R = Math.min(W, H) * .2;
      rings.forEach(function (rg) { var a = (now - rg.t) / 1400; if (a > 1) return; g.strokeStyle = 'rgba(245,234,221,' + (.7 * (1 - a) * (gain > .5 ? 1 : .4)) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(W / 2, H / 2, R * (1 + a * 2.4), 0, 7); g.stroke(); });
      var sa = songArt(); if (sa.src !== artSrc) { artSrc = sa.src; art = null; K.loadImg(sa.src, function (im) { art = im; }); }
      g.save(); g.translate(W / 2, H / 2); g.rotate(t * .3 * (gain > .5 ? 1 : .2)); var rr = R * (1 + .06 * pulse);
      g.fillStyle = '#0c090c'; g.beginPath(); g.arc(0, 0, rr * 1.18, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; for (var q = 1.02; q < 1.18; q += .04) { g.beginPath(); g.arc(0, 0, rr * q, 0, 7); g.stroke(); }
      g.beginPath(); g.arc(0, 0, rr * .98, 0, 7); g.closePath(); g.save(); g.clip(); if (art) K.cover(g, art, -rr, -rr, rr * 2, rr * 2, 1); else { g.fillStyle = '#a8192b'; g.fillRect(-rr, -rr, rr * 2, rr * 2); } g.restore();
      g.fillStyle = '#f5eadd'; g.beginPath(); g.arc(0, 0, rr * .08, 0, 7); g.fill(); g.restore();
      bows.forEach(function (b) { b.y += b.v / 60 * (1 + pulse * .6); b.r += b.rv / 60; K.drawBow(g, b.x, b.y, b.w, Math.sin(b.r) * .5); }); bows = bows.filter(function (b) { return b.y < H + 80; });
      g.fillStyle = '#f5eadd'; g.textAlign = 'center'; g.font = 'italic 700 ' + Math.round(Math.min(W, H) * .07) + 'px "Bodoni Moda", serif'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 12; g.fillText(sa.title, W / 2, H / 2 + R * 1.18 + Math.min(W, H) * .1); g.shadowBlur = 0;
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    function stop() { cancelAnimationFrame(raf); window.removeEventListener('resize', size); document.removeEventListener('keydown', key, true); o.remove(); document.documentElement.classList.remove('viz-on'); vizOn = null; }
    function key(e) { if (e.key === 'Escape') { e.stopPropagation(); stop(); } }
    document.addEventListener('keydown', key, true); $('.viz__x', o).addEventListener('click', stop); $('.viz__x', o).focus(); vizOn = stop;
    if (PP.player && !PP.player.isPlaying() && !embedded) PP.toast('Press play in the player for music.');
  }
  wrap('play', function () {
    var go = $('#vz-go'); if (!go) return; var bpm = 140, b = $('#vz-bpm');
    b.addEventListener('click', function () { bpm = bpm === 140 ? 170 : 140; b.textContent = bpm + ' bpm'; b.setAttribute('aria-pressed', bpm === 170 ? 'true' : 'false'); });
    go.addEventListener('click', function () { K.fontsThen(function () { startViz(bpm); }); });
    later(function () { if (vizOn) vizOn(); });
  });

  /* ---------- daily challenge + higher/lower (Play) ---------- */
  wrap('play', function () {
    var box = $('#dly'); if (!box) return;
    var pool = D.songs.filter(function (s) { return s.sample && s.sample[0]; });
    function render() {
      var st = store('pp.daily') || { last: '', streak: 0, best: 0, res: null }, t = today();
      var alive = st.last === t || st.last === yest() ? st.streak : 0;
      var r = rng(hash('pp' + t)), ans = pool[Math.floor(r() * pool.length)];
      var opts = shuffle([ans].concat(shuffle(pool.filter(function (s) { return s.id !== ans.id; }), r).slice(0, 3)), r);
      var head = '<p class="mono dly__meta">Daily sample guess · ' + t + ' · streak <b>' + alive + '</b> · best <b>' + (st.best || 0) + '</b></p>';
      var q = '<p class="dly__q">Which song borrows from <em>&ldquo;' + esc(ans.sample[1] || 'a track') + '&rdquo;</em> by ' + esc(ans.sample[0]) + '?</p>';
      if (st.last === t && st.res) {
        box.innerHTML = head + q + '<p class="dly__res ' + (st.res.ok ? 'is-ok' : 'is-no') + '">' + (st.res.ok ? 'Yes! It was ' : 'Not today. It was ') + '<b>' + esc(ans.title) + '</b>. Come back tomorrow for a new one.</p><div class="tools"><button class="btn btn--small" type="button" id="dly-play">Play ' + esc(ans.title) + '</button></div>';
        $('#dly-play').addEventListener('click', function () { PP.player.playSong(ans.id, 'all'); }); return;
      }
      box.innerHTML = head + q + '<div class="dly__opts">' + opts.map(function (o) { return '<button type="button" class="eq__opt" data-id="' + o.id + '">' + esc(o.title) + '</button>'; }).join('') + '</div>';
      $$('.eq__opt', box).forEach(function (bt) {
        bt.addEventListener('click', function () {
          var ok = bt.dataset.id === ans.id, s2 = store('pp.daily') || { streak: 0, best: 0 };
          var ns = ok ? ((s2.last === yest() || s2.last === t ? s2.streak : 0) + 1) : 0;
          store('pp.daily', { last: t, streak: ns, best: Math.max(s2.best || 0, ns), res: { ok: ok } }); render();
        });
      });
    }
    render();
    /* higher or lower on song length */
    var hl = $('#hl'); if (!hl) return;
    var songs = D.songs.filter(function (s) { return s.time; }), A, B, score = 0, over = false;
    function pick(not) { var c; do { c = songs[Math.floor(Math.random() * songs.length)]; } while (c === not || (A && secs(c.time) === secs(A.time))); return c; }
    function hlRender(msg) {
      var best = store('pp.hlBest') || 0;
      hl.innerHTML = '<p class="mono dly__meta">Longer or shorter · streak <b>' + score + '</b> · best <b>' + best + '</b></p>' +
        '<p class="dly__q"><em>' + esc(A.title) + '</em> runs <b>' + esc(A.time) + '</b>. Is <em>' + esc(B.title) + '</em> longer or shorter?</p>' +
        (over ? '' : '<div class="tools"><button class="btn" type="button" data-hl="longer">Longer</button><button class="btn btn--ghost" type="button" data-hl="shorter">Shorter</button></div>') +
        (msg ? '<p class="dly__res ' + (over ? 'is-no' : 'is-ok') + '">' + msg + '</p>' : '') + (over ? '<div class="tools"><button class="btn btn--small" type="button" data-hl="again">Play again</button></div>' : '');
      $$('[data-hl]', hl).forEach(function (bt) { bt.addEventListener('click', function () { answer(bt.dataset.hl); }); });
    }
    function answer(c) {
      if (c === 'again') { score = 0; over = false; A = pick(); B = pick(A); hlRender(''); return; }
      var longer = secs(B.time) > secs(A.time), ok = (c === 'longer') === longer;
      if (ok) { score++; if (score > (store('pp.hlBest') || 0)) store('pp.hlBest', score); var prev = B; A = prev; B = pick(prev); hlRender('Correct, it was ' + esc(prev.time) + '.'); }
      else { over = true; hlRender('Nope: ' + esc(B.title) + ' is ' + esc(B.time) + '. Final streak ' + score + '.'); }
    }
    A = pick(); B = pick(A); hlRender('');
  });

  /* ---------- sound pad (Play) ---------- */
  wrap('play', function () {
    var grid = $('#pad-grid'); if (!grid) return;
    var ROWS = [['Bell', 3], ['Hat', 0], ['Snare', 1], ['Kick', 2]], N = 16, st = ROWS.map(function () { return new Array(N).fill(false); });
    var NOTES = [523.25, 622.25, 698.46, 783.99, 932.33];
    grid.innerHTML = ROWS.map(function (r, ri) {
      return '<div class="pad__row"><span class="mono pad__lab">' + r[0] + '</span>' + st[ri].map(function (_, c) { return '<button type="button" class="pad__step' + (c % 4 === 0 ? ' is-beat' : '') + '" data-r="' + ri + '" data-c="' + c + '" aria-pressed="false" aria-label="' + r[0] + ' step ' + (c + 1) + '"></button>'; }).join('') + '</div>';
    }).join('');
    function paint() { $$('.pad__step', grid).forEach(function (b) { var on = st[+b.dataset.r][+b.dataset.c]; b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    var ctx = null, noise = null;
    function ac() { if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); var b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noise = b; } if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    function env(node, t, a, dur, peak) { var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); node.connect(g); g.connect(ctx.destination); return g; }
    function voice(row, t, step) {
      if (row === 2) { var o = ctx.createOscillator(); o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); env(o, t, .005, .34, .95); o.start(t); o.stop(t + .36); }
      else if (row === 1) { var n = ctx.createBufferSource(); n.buffer = noise; var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1900; n.connect(f); env(f, t, .002, .2, .6); n.start(t, Math.random() * .5); n.stop(t + .22); var o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = 190; env(o2, t, .002, .12, .4); o2.start(t); o2.stop(t + .14); }
      else if (row === 3) { var o3 = ctx.createOscillator(), fr = NOTES[(step * 3) % NOTES.length]; o3.frequency.value = fr; env(o3, t, .004, .7, .22); o3.start(t); o3.stop(t + .72); var o4 = ctx.createOscillator(); o4.frequency.value = fr * 2.01; env(o4, t, .004, .35, .08); o4.start(t); o4.stop(t + .4); }
      else { var h = ctx.createBufferSource(); h.buffer = noise; var hf = ctx.createBiquadFilter(); hf.type = 'highpass'; hf.frequency.value = 7500; h.connect(hf); env(hf, t, .001, .06, .35); h.start(t, Math.random() * .5); h.stop(t + .08); }
    }
    function voiceRow(ri) { return ROWS[ri][1]; }
    var playing = false, step = 0, next = 0, timer = 0, raf = 0, queue = [], bpm = 140;
    function sched() {
      while (next < ctx.currentTime + .12) {
        var sw = (step % 2) ? (60 / bpm / 4) * .14 : 0, t = next + sw;
        st.forEach(function (row, ri) { if (row[step]) voice(voiceRow(ri), t, step); });
        queue.push({ s: step, t: t }); step = (step + 1) % N; next += 60 / bpm / 4;
      }
    }
    function draw() {
      if (!playing) return; var now = ctx.currentTime, cur = -1;
      while (queue.length && queue[0].t <= now) cur = queue.shift().s;
      if (cur >= 0) $$('.pad__step', grid).forEach(function (b) { b.classList.toggle('is-now', +b.dataset.c === cur); });
      raf = requestAnimationFrame(draw);
    }
    var pb = $('#pad-play');
    function start() { if (!ac()) { PP.toast('This browser has no audio.'); return; } if (PP.player && PP.player.isPlaying()) PP.player.toggle(); playing = true; step = 0; next = ctx.currentTime + .06; queue = []; timer = setInterval(sched, 25); raf = requestAnimationFrame(draw); pb.textContent = 'Stop'; pb.setAttribute('aria-pressed', 'true'); }
    function stop() { playing = false; clearInterval(timer); cancelAnimationFrame(raf); $$('.pad__step', grid).forEach(function (b) { b.classList.remove('is-now'); }); pb.textContent = 'Play'; pb.setAttribute('aria-pressed', 'false'); }
    pb.addEventListener('click', function () { if (playing) stop(); else start(); });
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('.pad__step'); if (!b) return; var r = +b.dataset.r, c = +b.dataset.c; st[r][c] = !st[r][c]; paint();
      if (st[r][c] && ac()) voice(voiceRow(r), ctx.currentTime + .01, c);
    });
    $('#pad-bpm').addEventListener('input', function (e) { bpm = +e.target.value; $('#pad-bpmo').textContent = bpm; });
    function setRows(a) { st = a.map(function (row) { var r = new Array(N).fill(false); row.forEach(function (i) { r[i] = true; }); return r; }); paint(); }
    $('#pad-pre').addEventListener('click', function () { setRows([[3, 7, 11, 14], [0, 2, 4, 6, 8, 10, 12, 14], [4, 12, 7, 15], [0, 6, 10]]); });
    $('#pad-rand').addEventListener('click', function () { st = st.map(function (_, ri) { return new Array(N).fill(false).map(function (__, c) { var p = [.18, .45, .2, .22][ri]; if (ri === 2) return c % 4 === 0 && Math.random() < .8 || Math.random() < .08; return Math.random() < p; }); }); paint(); });
    $('#pad-clear').addEventListener('click', function () { st = ROWS.map(function () { return new Array(N).fill(false); }); paint(); });
    later(function () { stop(); if (ctx) { try { ctx.close(); } catch (e) { /* ignore */ } ctx = null; } });
    setRows([[3, 7, 11, 14], [0, 2, 4, 6, 8, 10, 12, 14], [4, 12, 7, 15], [0, 6, 10]]);
  });

  /* ---------- video bingo (Play) ---------- */
  wrap('play', function () {
    var grid = $('#bng-grid'); if (!grid) return;
    var ITEMS = ['Tartan', 'A big bow', 'A crown', 'Gingham', 'Checkerboard', 'A phone box', 'Big Ben', 'Lace', 'A teacup', 'Red lipstick', 'Handwritten text', 'Fisheye lens', 'Cherries', 'Pearls', 'Cursive title', 'Black and white', 'Film grain', 'Pink light', 'Mirror selfie', 'Rain', 'A red bus', 'Stairs', 'Flowers', 'Y2K lettering', 'Cream gloves', 'Heart shapes', 'Pleated skirt', 'Sunglasses', 'Bedroom shot', 'Ribbon'];
    var sv = store('pp.bingo'), cards = sv && sv.cards && sv.cards.length === 24 ? sv.cards : shuffle(ITEMS).slice(0, 24), marks = sv && sv.marks ? sv.marks : [];
    var msg = $('#bng-msg');
    var LINES = []; for (var i = 0; i < 5; i++) { LINES.push([0, 1, 2, 3, 4].map(function (k) { return i * 5 + k; })); LINES.push([0, 1, 2, 3, 4].map(function (k) { return k * 5 + i; })); }
    LINES.push([0, 6, 12, 18, 24]); LINES.push([4, 8, 12, 16, 20]);
    function cell(i) { return i === 12 ? 'Free: you are here' : cards[i > 12 ? i - 1 : i]; }
    function lines() { return LINES.filter(function (l) { return l.every(function (c) { return c === 12 || marks.indexOf(c) > -1; }); }); }
    function paint() {
      var w = lines(), win = {}; w.forEach(function (l) { l.forEach(function (c) { win[c] = 1; }); });
      grid.innerHTML = Array.apply(null, Array(25)).map(function (_, i) { var on = i === 12 || marks.indexOf(i) > -1; return '<button type="button" class="bng__c' + (i === 12 ? ' is-free' : '') + (win[i] ? ' is-win' : '') + '" data-i="' + i + '" aria-pressed="' + on + '"' + (i === 12 ? ' disabled' : '') + '>' + esc(cell(i)) + '</button>'; }).join('');
      msg.textContent = w.length ? 'BINGO! ' + w.length + ' line' + (w.length > 1 ? 's' : '') + '.' : 'Tap to mark.'; store('pp.bingo', { cards: cards, marks: marks });
    }
    grid.addEventListener('click', function (e) { var b = e.target.closest('.bng__c'); if (!b || b.disabled) return; var i = +b.dataset.i, k = marks.indexOf(i), had = lines().length; if (k > -1) marks.splice(k, 1); else marks.push(i); paint(); if (lines().length > had) PP.toast('Bingo!'); });
    $('#bng-new').addEventListener('click', function () { cards = shuffle(ITEMS).slice(0, 24); marks = []; paint(); });
    $('#bng-clear').addEventListener('click', function () { marks = []; paint(); });
    paint();
  });

  /* ---------- paper doll (Make) ---------- */
  var DD = {
    top: [['tartan', 'Tartan crop'], ['cami', 'Lace cami'], ['knit', 'Rose knit'], ['blue', 'Cobalt bow top']],
    skirt: [['tartan', 'Tartan'], ['gingham', 'Gingham'], ['white', 'White pleats'], ['burg', 'Burgundy']],
    legs: [['bare', 'Bare'], ['red', 'Red tights'], ['socks', 'White socks'], ['black', 'Black stockings']],
    hair: [['bow', 'Bow'], ['crown', 'Crown'], ['clips', 'Clips'], ['none', 'None']],
    bg: [['gingham', 'Gingham'], ['tartan', 'Tartan'], ['checker', 'Checkers'], ['sky', 'Sky']],
    skin: [['#f6d3bd', 'Light'], ['#e9b896', 'Peach'], ['#c68a62', 'Tan'], ['#8a5a3c', 'Deep']]
  };
  wrap('make', function () {
    var cv = $('#dd-cv'); if (!cv) return;
    var g = cv.getContext('2d'), sel = store('pp.doll') || { top: 'tartan', skirt: 'white', legs: 'socks', hair: 'bow', bg: 'gingham', skin: '#f6d3bd' };
    $$('[data-dd]').forEach(function (box) {
      var k = box.dataset.dd; box.innerHTML = DD[k].map(function (o) { return '<button type="button" class="chip" data-v="' + o[0] + '" aria-pressed="false"' + (k === 'skin' ? ' style="--sw:' + o[0] + '"' : '') + '>' + (k === 'skin' ? '<i class="dd__sw"></i>' : '') + esc(o[1]) + '</button>'; }).join('');
      box.addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; sel[k] = b.dataset.v; draw(); });
    });
    var tart = K.tile(140, K.PRESETS.fancy, 1), tartP = g.createPattern(tart, 'repeat');
    function ging(c1, c2, s) { var c = document.createElement('canvas'); c.width = c.height = s * 2; var x = c.getContext('2d'); x.fillStyle = c1; x.fillRect(0, 0, s * 2, s * 2); x.fillStyle = c2; x.globalAlpha = .55; x.fillRect(0, 0, s, s * 2); x.fillRect(0, 0, s * 2, s); x.globalAlpha = 1; return g.createPattern(c, 'repeat'); }
    var gingBg = ging('#f5eadd', '#e3b7c2', 30), gingSk = ging('#f5eadd', '#ba3a63', 14);
    var INK = '#2a1018';
    function shape(fill, fn, lw) { g.beginPath(); fn(); if (fill) { g.fillStyle = fill; g.fill(); } g.lineWidth = lw || 6; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
    function rr(x, y, w, h, r) { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function bg() {
      var b = sel.bg; if (b === 'gingham') { g.fillStyle = gingBg; g.fillRect(0, 0, 600, 900); }
      else if (b === 'tartan') { g.fillStyle = tartP; g.fillRect(0, 0, 600, 900); g.fillStyle = 'rgba(245,234,221,.25)'; g.fillRect(0, 0, 600, 900); }
      else if (b === 'checker') { for (var y = 0; y < 9; y++) for (var x = 0; x < 6; x++) { g.fillStyle = (x + y) % 2 ? '#1c3578' : '#f5eadd'; g.fillRect(x * 100, y * 100, 100, 100); } g.fillStyle = 'rgba(245,234,221,.3)'; g.fillRect(0, 0, 600, 900); }
      else { var gr = g.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, '#6aa7e6'); gr.addColorStop(1, '#f2d8e4'); g.fillStyle = gr; g.fillRect(0, 0, 600, 900); g.fillStyle = 'rgba(255,255,255,.85)'; [[110, 150, 70], [470, 250, 60], [330, 90, 50]].forEach(function (c) { g.beginPath(); g.arc(c[0], c[1], c[2], 0, 7); g.arc(c[0] + c[2] * .9, c[1] + 10, c[2] * .75, 0, 7); g.arc(c[0] - c[2] * .8, c[1] + 14, c[2] * .65, 0, 7); g.fill(); }); }
    }
    function bowAt(x, y, w, col) { g.save(); g.translate(x, y); var k = w / 100; g.scale(k, k); [[-8, 0, -62, -34, -62, 34], [8, 0, 62, -34, 62, 34]].forEach(function (p) { shape(col || '#ba3a63', function () { g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.quadraticCurveTo(p[2] + (p[2] > 0 ? 14 : -14), 0, p[4], p[5]); g.closePath(); }, 5 / k); }); shape(col || '#ba3a63', function () { rr(-14, -14, 28, 28, 9); }, 5 / k); g.restore(); }
    function draw() {
      g.clearRect(0, 0, 600, 900); bg();
      $$('[data-dd]').forEach(function (box) { var k = box.dataset.dd; $$('.chip', box).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === sel[k] ? 'true' : 'false'); }); });
      var skin = sel.skin, hairC = '#2b1a20';
      g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(300, 872, 150, 16, 0, 0, 7); g.fill();
      /* back hair */
      shape(hairC, function () { rr(190, 140, 220, 390, 80); });
      /* legs */
      var lc = sel.legs === 'red' ? '#b11e33' : sel.legs === 'black' ? '#251a20' : skin;
      [[244, 'L'], [316, 'R']].forEach(function (l) { shape(lc, function () { rr(l[0], 690, 42, 150, 14); }); });
      if (sel.legs === 'socks') [244, 316].forEach(function (x) { shape('#fbf6ee', function () { rr(x - 2, 760, 46, 82, 12); }); shape('#e3b7c2', function () { rr(x - 2, 760, 46, 14, 5); }, 4); });
      if (sel.legs === 'black') { g.save(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; for (var q = 700; q < 840; q += 12) { g.beginPath(); g.moveTo(246, q); g.lineTo(284, q + 6); g.moveTo(318, q); g.lineTo(356, q + 6); g.stroke(); } g.restore(); }
      /* shoes: mary janes */
      [[236, 'L'], [308, 'R']].forEach(function (l) { shape('#1c1418', function () { rr(l[0], 826, 58, 30, 14); }); g.strokeStyle = '#f5eadd'; g.lineWidth = 4; g.beginPath(); g.moveTo(l[0] + 12, 832); g.lineTo(l[0] + 46, 832); g.stroke(); });
      /* arms */
      [[198, -.2], [402, .2]].forEach(function (a) { g.save(); g.translate(a[0] + 0, 350); g.rotate(a[1]); shape(skin, function () { rr(-17, 0, 34, 190, 17); }); g.restore(); });
      /* torso */
      var tp = null; if (sel.top === 'tartan') tp = tartP; else if (sel.top === 'cami') tp = '#f5eadd'; else if (sel.top === 'knit') tp = '#d58aa0'; else tp = '#1c3578';
      shape(skin, function () { rr(272, 300, 56, 60, 14); }); /* neck */
      shape(tp, function () { g.moveTo(222, 350); g.quadraticCurveTo(300, 330, 378, 350); g.lineTo(366, 560); g.quadraticCurveTo(300, 580, 234, 560); g.closePath(); });
      if (sel.top === 'cami') { g.strokeStyle = INK; g.lineWidth = 3; for (var i2 = 0; i2 < 9; i2++) { g.beginPath(); g.arc(240 + i2 * 15, 556, 8, 0, Math.PI); g.stroke(); } shape('#f5eadd', function () { g.moveTo(256, 352); g.lineTo(250, 300); g.moveTo(344, 352); g.lineTo(350, 300); }, 5); }
      if (sel.top === 'knit') { g.strokeStyle = 'rgba(80,20,40,.35)'; g.lineWidth = 3; for (var y2 = 370; y2 < 560; y2 += 14) { g.beginPath(); g.moveTo(238, y2); g.lineTo(364, y2); g.stroke(); } shape('#f5eadd', function () { g.moveTo(262, 346); g.lineTo(300, 384); g.lineTo(338, 346); g.lineTo(326, 336); g.lineTo(300, 358); g.lineTo(274, 336); g.closePath(); }, 5); }
      if (sel.top === 'blue') bowAt(300, 392, 90, '#f5eadd');
      if (sel.top === 'tartan') { g.fillStyle = 'rgba(245,234,221,.0)'; }
      /* skirt */
      var sk = sel.skirt === 'tartan' ? tartP : sel.skirt === 'gingham' ? gingSk : sel.skirt === 'white' ? '#f8f1e8' : '#521a2e';
      shape(sk, function () { g.moveTo(236, 550); g.lineTo(364, 550); g.lineTo(420, 716); g.quadraticCurveTo(300, 736, 180, 716); g.closePath(); });
      g.strokeStyle = 'rgba(42,16,24,.4)'; g.lineWidth = 3; for (var p = 0; p < 7; p++) { g.beginPath(); g.moveTo(244 + p * 18.5, 556); g.lineTo(196 + p * 34.5, 724); g.stroke(); }
      shape('#e3b7c2', function () { rr(232, 542, 136, 18, 6); }, 5);
      /* head */
      shape(skin, function () { g.ellipse(300, 232, 96, 104, 0, 0, 7); });
      /* cheeks, eyes, mouth */
      g.fillStyle = 'rgba(214,92,120,.45)'; [[236, 262], [364, 262]].forEach(function (c) { g.beginPath(); g.ellipse(c[0], c[1], 20, 12, 0, 0, 7); g.fill(); });
      g.fillStyle = INK; [[262, 244], [338, 244]].forEach(function (c) { g.beginPath(); g.ellipse(c[0], c[1], 8, 12, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(c[0] - 2, c[1] - 4, 3, 0, 7); g.fill(); g.fillStyle = INK; });
      g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round'; [[250, 226, 272, 224], [328, 224, 350, 226]].forEach(function (b) { g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[2], b[3]); g.stroke(); });
      shape('#c2294a', function () { g.moveTo(284, 284); g.quadraticCurveTo(300, 296, 316, 284); g.quadraticCurveTo(300, 280, 284, 284); }, 3);
      /* fringe */
      shape(hairC, function () { g.moveTo(204, 232); g.quadraticCurveTo(196, 130, 300, 124); g.quadraticCurveTo(404, 130, 396, 232); g.quadraticCurveTo(380, 178, 340, 176); g.quadraticCurveTo(300, 200, 262, 176); g.quadraticCurveTo(222, 180, 204, 232); g.closePath(); });
      g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.ellipse(270, 150, 40, 10, -.3, 0, 7); g.fill();
      /* hair bits */
      if (sel.hair === 'bow') bowAt(366, 150, 110);
      else if (sel.hair === 'crown') { shape('#e8c36a', function () { g.moveTo(246, 140); g.lineTo(254, 90); g.lineTo(278, 116); g.lineTo(300, 76); g.lineTo(322, 116); g.lineTo(346, 90); g.lineTo(354, 140); g.closePath(); }, 5); g.fillStyle = '#ba3a63'; [[300, 118], [266, 128], [334, 128]].forEach(function (c) { g.beginPath(); g.arc(c[0], c[1], 6, 0, 7); g.fill(); }); }
      else if (sel.hair === 'clips') [[246, 146], [270, 138]].forEach(function (c) { shape('#e3b7c2', function () { rr(c[0] - 4, c[1], 30, 10, 5); }, 4); });
      g.restore && 0;
    }
    $('#dd-rand').addEventListener('click', function () { Object.keys(DD).forEach(function (k) { if (k !== 'skin') sel[k] = DD[k][Math.floor(Math.random() * DD[k].length)][0]; }); draw(); });
    $('#dd-save').addEventListener('click', function () { store('pp.doll', sel); K.download(cv, 'my-paper-doll.png', $('#dd-msg')); });
    cv.addEventListener('click', function () { store('pp.doll', sel); });
    draw();
  });

  /* ---------- gig diary (Make) ---------- */
  wrap('make', function () {
    var form = $('#gd-form'); if (!form) return;
    var list = $('#gd-list'), msg = $('#gd-msg'), gigs = store('pp.gigs') || [];
    $('#gd-date').value = today();
    function fmt(d) { try { return new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return d; } }
    function paint() {
      gigs.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      list.innerHTML = gigs.length ? gigs.map(function (x) {
        return '<li class="gd__item"><div><b>' + esc(x.what) + '</b><span>' + esc(x.venue) + ' · ' + esc(fmt(x.date)) + '</span>' + (x.note ? '<em>' + esc(x.note) + '</em>' : '') + '</div><div class="tools"><button class="btn btn--small" type="button" data-t="' + x.id + '">Ticket</button><button class="btn btn--small btn--ghost" type="button" data-x="' + x.id + '" aria-label="Remove ' + esc(x.what) + '">Remove</button></div></li>';
      }).join('') : '<li class="gd__empty mono">No gigs yet. Add your first one above.</li>';
      msg.textContent = gigs.length ? gigs.length + ' gig' + (gigs.length > 1 ? 's' : '') + ' saved in this browser.' : '';
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault(); gigs.push({ id: String(Date.now()), what: $('#gd-what').value.trim(), venue: $('#gd-venue').value.trim(), date: $('#gd-date').value, note: $('#gd-note').value.trim() });
      store('pp.gigs', gigs); $('#gd-venue').value = ''; $('#gd-note').value = ''; paint(); PP.toast('Added to your diary.');
    });
    function ticket(x) {
      K.fontsThen(function () {
        var c = document.createElement('canvas'); c.width = 1400; c.height = 560; var t = c.getContext('2d');
        t.fillStyle = '#f5eadd'; t.fillRect(0, 0, 1400, 560);
        t.fillStyle = t.createPattern(K.tile(200, K.PRESETS.fancy, 1), 'repeat'); t.fillRect(0, 0, 360, 560);
        t.fillStyle = 'rgba(26,20,24,.35)'; t.fillRect(0, 0, 360, 560);
        t.fillStyle = '#f5eadd'; t.textAlign = 'left'; t.font = '400 44px "Bebas Neue", sans-serif'; t.fillText('ADMIT ONE', 40, 90); t.font = '500 22px "DM Mono", monospace'; t.fillText('FAN DIARY', 40, 130);
        K.drawBow(t, 180, 330, 190, -.1); K.drawCrown(t, 180, 200, 90, 0);
        t.fillStyle = '#1a1418'; t.fillRect(360, 0, 6, 560);
        t.fillStyle = '#a8192b'; t.font = 'italic 700 100px "Bodoni Moda", serif'; var w = x.what, fs = 100; while (t.measureText(w).width > 700 && fs > 40) { fs -= 6; t.font = 'italic 700 ' + fs + 'px "Bodoni Moda", serif'; } t.fillText(w, 410, 190);
        t.fillStyle = '#1a1418'; t.font = 'italic 400 44px "Bodoni Moda", serif'; t.fillText(x.venue, 410, 270);
        t.font = '500 28px "DM Mono", monospace'; t.fillStyle = '#521a2e'; t.fillText(fmt(x.date).toUpperCase(), 410, 330);
        if (x.note) { t.font = '400 40px "Reenie Beanie", cursive'; t.fillStyle = '#1c3578'; t.fillText('\u201c' + x.note + '\u201d', 410, 420); }
        t.setLineDash([10, 10]); t.strokeStyle = '#1a1418'; t.lineWidth = 3; t.beginPath(); t.moveTo(1130, 0); t.lineTo(1130, 560); t.stroke(); t.setLineDash([]);
        for (var i = 0; i < 28; i++) { t.fillStyle = '#1a1418'; t.fillRect(1160 + i * 8 + (i % 3) * 2, 120, 2 + (i % 4), 320); }
        t.fillStyle = '#1a1418'; t.font = '500 20px "DM Mono", monospace'; t.fillText('NO. ' + x.id.slice(-6), 1160, 480); t.fillText('unofficial fan ticket', 1160, 520);
        t.globalCompositeOperation = 'destination-out'; [0, 560].forEach(function (y) { t.beginPath(); t.arc(1130, y, 22, 0, 7); t.fill(); }); t.globalCompositeOperation = 'source-over';
        t.strokeStyle = '#1a1418'; t.lineWidth = 8; t.strokeRect(4, 4, 1392, 552);
        K.download(c, 'my-gig-ticket.png', msg);
      });
    }
    list.addEventListener('click', function (e) {
      var tb = e.target.closest('[data-t]'), xb = e.target.closest('[data-x]');
      if (tb) { var g1 = gigs.filter(function (z) { return z.id === tb.dataset.t; })[0]; if (g1) ticket(g1); }
      if (xb) { gigs = gigs.filter(function (z) { return z.id !== xb.dataset.x; }); store('pp.gigs', gigs); paint(); }
    });
    paint();
  });
})();
