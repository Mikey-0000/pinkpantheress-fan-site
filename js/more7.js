/* more7 — sound, flip-phone texts, fan passport, karaoke bows, guestbook, printable sticker sheet */
(function () {
  'use strict';
  var PP = window.PP; if (!PP || !PP.kit) return;
  var embedded = document.documentElement.classList.contains('is-embed');
  var $ = PP.$, $$ = PP.$$, esc = PP.esc, D = PP.DATA, K = PP.kit, store = K.store, wrap = K.wrap;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- sound engine ---------- */
  var ac = null, on = store('pp.snd') !== 0;
  function ctx() { if (!ac) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { ac = new C(); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; }
  function tone(f0, f1, dur, vol, type) {
    if (!on || embedded) return; var c = ctx(); if (!c) return; var o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function crackle() {
    if (!on || embedded) return; var c = ctx(); if (!c) return; var n = c.sampleRate * 0.02, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 6);
    var s = c.createBufferSource(), g = c.createGain(); g.gain.value = 0.05; s.buffer = b; s.connect(g); g.connect(c.destination); s.start();
  }
  var SND = { click: function () { tone(1100, 1500, 0.05, 0.035, 'triangle'); }, pop: function () { tone(500, 900, 0.09, 0.05, 'sine'); }, stop: function () { tone(700, 50, 0.38, 0.06, 'sawtooth'); },
    beep: function () { tone(1480, 1480, 0.09, 0.05, 'square'); setTimeout(function () { tone(1980, 1980, 0.11, 0.05, 'square'); }, 110); } };
  PP.snd = SND;
  if (!embedded) {
    document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('button,a,.dock__nav a,[role=button]'); if (!t) return; if (t.closest('.dock__nav') || (t.tagName === 'A' && /\.html/.test(t.getAttribute('href') || ''))) SND.stop(); else SND.click(); }, true);
    document.addEventListener('pp:page', function () { SND.pop(); });
    var cr = null; document.addEventListener('pp:player', function () { var pl = PP.player && PP.player.isPlaying && PP.player.isPlaying(); if (pl && !cr) cr = setInterval(function () { if (Math.random() < .45) crackle(); }, 380); if (!pl && cr) { clearInterval(cr); cr = null; } });
  }

  /* ---------- little dock: sound + desktop mode ---------- */
  function mini() {
    if (embedded || $('#x7-dock')) return;
    var d = document.createElement('div'); d.id = 'x7-dock'; d.className = 'x7dock';
    d.innerHTML = '<button type="button" id="x7-snd" aria-pressed="' + on + '"></button><button type="button" id="x7-desk">desktop &#10022;</button>';
    document.body.appendChild(d);
    var b = $('#x7-snd'); function lab() { b.textContent = on ? 'sound \u2726 on' : 'sound \u2726 off'; b.setAttribute('aria-pressed', on); } lab();
    b.addEventListener('click', function () { on = !on; store('pp.snd', on ? 1 : 0); lab(); if (on) SND.beep(); });
    $('#x7-desk').addEventListener('click', function () { var x = $('#desk-btn'); if (x) x.click(); else PP.toast('Desktop mode is in the footer.'); });
  }

  /* ---------- section helper ---------- */
  function section(host, id, title, em, lede, body) {
    if ($('#' + id)) return null; var s = document.createElement('section'); s.className = 'x7'; s.id = id; s.setAttribute('aria-labelledby', id + '-h');
    s.innerHTML = '<h2 id="' + id + '-h">' + title + ' <em>' + em + '</em></h2><p class="play__lede">' + lede + '</p>' + body; host.appendChild(s); return s;
  }
  function dl(canvas, name) { K.download(canvas, name); }

  /* ---------- Make page ---------- */
  wrap('make', function () {
    var host = $('.play.make'); if (!host) return;

    /* flip-phone texts */
    var s = section(host, 'x7-ph', 'Flip-phone', 'texts', 'Tap the phone and facts about her arrive as texts, 2005 style. Sound on for the beep.',
      '<div class="x7ph"><div class="x7ph__top"><i></i><b>PP &#9825; fan line</b><span class="mono" id="x7-clk"></span></div><div class="x7ph__scr" id="x7-scr" aria-live="polite"></div><div class="x7ph__keys"><button type="button" class="btn btn--small" id="x7-more">&#9993; Text me another</button></div></div>');
    if (s) {
      var scr = $('#x7-scr'), facts = D.facts.slice().sort(function () { return Math.random() - .5; }), fi = 0, busy = false;
      var clk = function () { var d = new Date(); $('#x7-clk').textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }; clk();
      function bub(t, me) { var b = document.createElement('div'); b.className = 'x7b ' + (me ? 'x7b--me' : ''); b.textContent = t; scr.appendChild(b); scr.scrollTop = scr.scrollHeight; return b; }
      function nxt() {
        if (busy) return; busy = true; bub('tell me something', true);
        var ty = document.createElement('div'); ty.className = 'x7b x7typ'; ty.innerHTML = '<i></i><i></i><i></i>'; scr.appendChild(ty); scr.scrollTop = scr.scrollHeight;
        setTimeout(function () { ty.remove(); bub(facts[fi++ % facts.length]); SND.beep(); busy = false; }, 1100);
      }
      $('#x7-more').addEventListener('click', nxt); nxt();
    }

    /* fan passport */
    s = section(host, 'x7-pp', 'Fan', 'passport', 'Add your name and favourite song for a tartan fan passport. It stamps the pages of this site you have visited. Drawn here, saved as a picture, nothing uploaded.',
      '<div class="x7row"><div class="x7form"><label class="cover__field mono">Your name<input id="x7-nm" maxlength="22" placeholder="e.g. Victoria F." autocomplete="off"></label><label class="cover__field mono">Favourite song<select id="x7-fs"></select></label><div class="cover__btns"><button class="btn" type="button" id="x7-pmk">Stamp my passport</button><button class="btn btn--ghost" type="button" id="x7-psv">Save picture</button></div><p class="mono studio__hint" id="x7-pmsg" role="status">Visit more pages for more stamps.</p></div><canvas id="x7-pc" width="1000" height="660" aria-label="Your fan passport"></canvas></div>');
    if (s) {
      var fs = $('#x7-fs'); fs.innerHTML = D.songs.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.title) + '</option>'; }).join('');
      var PG = ['home', 'discography', 'songs', 'gallery', 'about', 'lore', 'play', 'make', 'feed'];
      var pc = $('#x7-pc'), g = pc.getContext('2d');
      function draw() {
        var seen = store('pp.visited') || [], nm = ($('#x7-nm').value || 'Fan #1').trim(), sg = PP.song(fs.value), W = 1000, H = 660;
        g.clearRect(0, 0, W, H); g.fillStyle = '#7d1226'; g.fillRect(0, 0, W, H);
        for (var i = 0; i < W; i += 40) { g.fillStyle = (i / 40) % 2 ? 'rgba(28,53,120,.45)' : 'rgba(0,0,0,.15)'; g.fillRect(i, 0, 18, H); g.fillRect(0, i % H, W, 18); }
        g.fillStyle = '#f6ecdc'; g.fillRect(34, 34, W - 68, H - 68); g.strokeStyle = '#1a1016'; g.lineWidth = 5; g.strokeRect(34, 34, W - 68, H - 68);
        g.fillStyle = '#A8192B'; g.fillRect(34, 34, W - 68, 92); g.fillStyle = '#f6ecdc'; g.font = 'italic 700 46px "Fraunces",Georgia,serif'; g.textBaseline = 'middle'; g.fillText('Fan Passport', 62, 82);
        g.font = '500 20px "DM Mono",monospace'; g.textAlign = 'right'; g.fillText('PINKPANTHERESS \u00b7 UNOFFICIAL', W - 62, 82); g.textAlign = 'left';
        try { K.drawBow(g, W - 120, 190, 90, -.12); } catch (e) {}
        g.fillStyle = '#1a1016'; g.font = '500 17px "DM Mono",monospace'; g.fillText('NAME', 62, 170); g.font = 'italic 700 54px "Fraunces",Georgia,serif'; g.fillText(nm, 62, 218);
        g.font = '500 17px "DM Mono",monospace'; g.fillText('FAVOURITE SONG', 62, 282); g.font = 'italic 700 34px "Fraunces",Georgia,serif'; g.fillText(sg ? sg.title : '', 62, 322);
        var h = 0; for (var k = 0; k < nm.length; k++) h = (h * 31 + nm.charCodeAt(k)) % 99999;
        g.font = '500 17px "DM Mono",monospace'; g.fillText('No. PP-' + ('00000' + h).slice(-5) + '   ISSUED ' + new Date().toISOString().slice(0, 10), 62, 372);
        PG.forEach(function (n, j) {
          var cx = 110 + (j % 9) * 98, cy = 480, got = seen.indexOf(n) > -1; g.save(); g.translate(cx, cy); g.rotate(((j * 37) % 20 - 10) * Math.PI / 180);
          g.strokeStyle = got ? (j % 2 ? '#1C3578' : '#A8192B') : 'rgba(26,16,22,.25)'; g.lineWidth = got ? 5 : 2; g.setLineDash(got ? [] : [6, 6]); g.beginPath(); g.arc(0, 0, 40, 0, 7); g.stroke();
          g.fillStyle = g.strokeStyle; g.font = '700 14px "DM Mono",monospace'; g.textAlign = 'center'; g.fillText(n.toUpperCase().slice(0, 7), 0, got ? -4 : 0); if (got) { g.font = '700 18px sans-serif'; g.fillText('\u2726', 0, 17); }
          g.restore();
        });
        g.textAlign = 'left'; g.fillStyle = 'rgba(26,16,22,.6)'; g.font = '500 15px "DM Mono",monospace'; g.fillText(seen.filter(function (x) { return PG.indexOf(x) > -1; }).length + ' / 9 stamps', 62, 566);
        g.fillText('P<PNK<<FANCY<THAT<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<', 62, 600);
      }
      K.fontsThen(draw); $('#x7-pmk').addEventListener('click', function () { draw(); $('#x7-pmsg').textContent = 'Stamped. Save it below.'; if (PP.burst) PP.burst(innerWidth / 2, innerHeight / 2); });
      fs.addEventListener('change', draw); $('#x7-nm').addEventListener('input', draw);
      $('#x7-psv').addEventListener('click', function () { draw(); dl(pc, 'fan-passport.png'); });
    }

    /* guestbook */
    s = section(host, 'x7-gb', 'Guest', 'book', 'Leave a sticky note on the wall. Notes live only on this device, so it is your own private wall.',
      '<form class="x7gbf" id="x7-gbf"><input id="x7-gn" maxlength="20" placeholder="Name" aria-label="Name" autocomplete="off"><input id="x7-gm" maxlength="110" placeholder="Your note (110 chars)" aria-label="Note" autocomplete="off" required><button class="btn btn--small" type="submit">&#10084; Stick it</button></form><div class="x7wall" id="x7-wall"></div>');
    if (s) {
      var COL = ['#fff2a8', '#ffd1df', '#cfe6ff', '#d9f2d0', '#ffe0c2'], notes = store('pp.gb') || [{ n: 'pp.archive', m: 'Welcome! Leave a note \u2661', c: 1, r: -2 }];
      function rend() { $('#x7-wall').innerHTML = notes.map(function (n, i) { return '<div class="x7n" style="background:' + COL[n.c % 5] + ';rotate:' + n.r + 'deg"><i class="wt wt--p"></i><p>' + esc(n.m) + '</p><b class="hand">' + esc(n.n || 'anon') + '</b><button type="button" data-d="' + i + '" aria-label="Remove note">&times;</button></div>'; }).join(''); }
      rend();
      $('#x7-gbf').addEventListener('submit', function (e) { e.preventDefault(); var m = $('#x7-gm').value.trim(); if (!m) return; notes.unshift({ n: $('#x7-gn').value.trim(), m: m, c: Math.floor(Math.random() * 5), r: Math.round((Math.random() * 8 - 4) * 10) / 10 }); notes = notes.slice(0, 40); store('pp.gb', notes); $('#x7-gm').value = ''; rend(); SND.pop(); });
      $('#x7-wall').addEventListener('click', function (e) { var b = e.target.closest('[data-d]'); if (!b) return; notes.splice(+b.dataset.d, 1); store('pp.gb', notes); rend(); });
    }

    /* printable sticker sheet */
    s = section(host, 'x7-sh', 'Sticker sheet', 'printable', 'A page of bows, hearts, butterflies and flip phones to download and print on sticker paper (A4).',
      '<div class="x7row"><canvas id="x7-shc" width="620" height="877" aria-label="Sticker sheet preview"></canvas><div class="x7form"><div class="cover__btns"><button class="btn" type="button" id="x7-shs">Save sheet</button><button class="btn btn--ghost" type="button" id="x7-shp">Print</button></div><p class="mono studio__hint" id="x7-shm" role="status">Prints best at 100 percent scale.</p></div></div>');
    if (s) {
      var sc = $('#x7-shc'), sx = sc.getContext('2d'), keys = Object.keys(PP.fx6svg || {}), ims = [], ready = 0;
      keys.forEach(function (k, i) { var im = new Image(); im.onload = function () { if (++ready === keys.length) paint(sc, 1); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(PP.fx6svg[k].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); ims.push(im); });
      function paint(cv, sc1) {
        var x = cv.getContext('2d'), W = cv.width, H = cv.height; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); var cols = 3, rows = 4, cw = W / cols, ch = H / rows;
        for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) { var im = ims[(r * cols + c) % ims.length], sz = Math.min(cw, ch) * .72, cx = c * cw + cw / 2, cy = r * ch + ch / 2;
          x.save(); x.translate(cx, cy); x.rotate(((r * 3 + c) % 5 - 2) * .06); x.shadowColor = '#fff'; x.shadowBlur = 0; x.drawImage(im, -sz / 2, -sz / 2, sz, sz); x.restore();
          x.setLineDash([8, 8]); x.strokeStyle = 'rgba(0,0,0,.15)'; x.lineWidth = 1; x.beginPath(); x.arc(cx, cy, sz * .56, 0, 7); x.stroke(); }
        x.fillStyle = 'rgba(0,0,0,.4)'; x.font = '12px monospace'; x.fillText('pp.archive \u00b7 unofficial fan stickers \u00b7 cut along the dotted line', 20, H - 14);
      }
      function big() { var c = document.createElement('canvas'); c.width = 1240; c.height = 1754; paint(c, 2); return c; }
      $('#x7-shs').addEventListener('click', function () { if (ready < keys.length) return; dl(big(), 'sticker-sheet.png'); });
      $('#x7-shp').addEventListener('click', function () { if (ready < keys.length) return; var u = big().toDataURL('image/png'), w = window.open('', '_blank'); if (!w) { PP.toast('Allow pop-ups to print, or use Save sheet.'); return; } w.document.write('<title>Sticker sheet</title><body style="margin:0"><img src="' + u + '" style="width:100%" onload="setTimeout(function(){print()},200)">'); w.document.close(); });
    }
  });

  /* ---------- Play page: karaoke bows ---------- */
  wrap('play', function () {
    var host = $('.play:not(.make)') || $('.play'); if (!host) return;
    var s = section(host, 'x7-ka', 'Sing-along', 'bows', 'No lyrics here, just the vibe. Set the tempo, hit start and bows bounce on the beat with little sing-along cues. Match it to whatever is playing.',
      '<div class="x7ka"><canvas id="x7-kc" width="900" height="300" aria-label="Beat-bouncing bows"></canvas><div class="x7ka__ctl"><button class="btn" type="button" id="x7-kgo">&#9654; Start</button><label class="mono">Tempo <input type="range" id="x7-kb" min="60" max="180" value="120"> <b id="x7-kv">120</b> BPM</label><button class="btn btn--ghost btn--small" type="button" id="x7-kt">Tap tempo</button></div></div>');
    if (!s) return;
    var cv = $('#x7-kc'), g = cv.getContext('2d'), run = false, raf = 0, t0 = 0, bpm = 120, bows = [], taps = [];
    var CUES = ['la la la', 'ooh', 'yeah', 'hey!', 'mmm', 'woah'];
    for (var i = 0; i < 7; i++) bows.push({ x: 70 + i * 126, ph: i * .5, c: ['#A8192B', '#BA3A63', '#1C3578'][i % 3] });
    function frame(ts) {
      if (!t0) t0 = ts; var beat = (ts - t0) / 1000 * bpm / 60, f = beat % 1, bi = Math.floor(beat);
      g.fillStyle = '#211219'; g.fillRect(0, 0, 900, 300);
      for (var x = 0; x < 900; x += 60) { g.fillStyle = (x / 60 + bi) % 2 ? 'rgba(168,25,43,.18)' : 'rgba(28,53,120,.2)'; g.fillRect(x, 0, 30, 300); }
      g.fillStyle = 'rgba(255,255,255,' + (0.28 * Math.pow(1 - f, 3)) + ')'; g.fillRect(0, 0, 900, 300);
      bows.forEach(function (b, k) {
        var p = (beat + b.ph) % 1, y = 210 - Math.abs(Math.sin(p * Math.PI)) * 130, sq = p < .08 ? 1 - p * 2 : 1; g.save(); g.translate(b.x, y); g.scale(1 + (1 - sq) * .4, sq);
        try { K.drawBow(g, 0, 0, 80, Math.sin(p * 6.28) * .2); } catch (e) { g.fillStyle = b.c; g.fillRect(-30, -15, 60, 30); } g.restore();
      });
      g.fillStyle = '#ee7aa0'; g.font = 'italic 700 ' + (34 + 14 * Math.pow(1 - f, 2)) + 'px Georgia,serif'; g.textAlign = 'center'; g.fillText(CUES[bi % CUES.length], 450, 54); g.textAlign = 'left';
      if (f < .06 && bi !== frame.last) { frame.last = bi; SND.click(); }
      if (run) raf = requestAnimationFrame(frame);
    }
    function go() { run = !run; $('#x7-kgo').innerHTML = run ? '&#10074;&#10074; Stop' : '&#9654; Start'; if (run) { t0 = 0; raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf); }
    frame(performance.now()); run = false;
    $('#x7-kgo').addEventListener('click', go);
    $('#x7-kb').addEventListener('input', function (e) { bpm = +e.target.value; $('#x7-kv').textContent = bpm; });
    $('#x7-kt').addEventListener('click', function () { var n = Date.now(); taps = taps.filter(function (t) { return n - t < 2500; }); taps.push(n); if (taps.length > 2) { var d = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); bpm = Math.max(60, Math.min(180, Math.round(60000 / d))); $('#x7-kb').value = bpm; $('#x7-kv').textContent = bpm; } });
    if (PP.onLeave) PP.onLeave(function () { run = false; cancelAnimationFrame(raf); });
    if (reduced) $('#x7-kgo').title = 'Motion is reduced on your device';
  });

  if (document.readyState !== 'loading') setTimeout(mini, 500); else document.addEventListener('DOMContentLoaded', function () { setTimeout(mini, 500); });
})();
