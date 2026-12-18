/* more4.js: mixtape maker (cassette + J-card) and poster maker (Make page) */
(function () {
  'use strict';
  var PP = window.PP; if (!PP || !PP.kit) return;
  var K = PP.kit, $ = PP.$, $$ = PP.$$, esc = PP.esc, D = PP.DATA, wrap = K.wrap;
  var INK = '#1a1418';
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function loadFonts(cb) {
    var specs = ['italic 700 40px "Fraunces"', '400 40px "Fraunces"', '700 40px "DM Sans"', '400 40px "Silkscreen"', '400 40px "Pinyon Script"', '400 40px "Reenie Beanie"', '400 40px "Bebas Neue"', '500 20px "DM Mono"'];
    if (document.fonts && document.fonts.load) Promise.all(specs.map(function (s) { return document.fonts.load(s, 'abc'); })).then(cb, cb); else cb();
  }
  function lines(g, text, maxW) {
    var words = text.split(/\s+/).filter(Boolean), out = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; });
    if (cur) out.push(cur); return out;
  }
  function fit(g, text, fontFn, maxW, maxH, lh, hi, lo) {
    for (var s = hi || 220; s >= (lo || 36); s -= 4) { g.font = fontFn(s); var ls = lines(g, text, maxW); if (ls.length * s * lh <= maxH) return { size: s, lines: ls }; }
    g.font = fontFn(lo || 36); return { size: lo || 36, lines: lines(g, text, maxW) };
  }
  var SCH = { red: { base: '#a8192b', band: '#1c3578', tile: K.PRESETS.fancy }, blue: { base: '#1c3578', band: '#a8192b', tile: K.PRESETS.cobalt }, blush: { base: '#e3b7c2', band: '#ba3a63', tile: K.PRESETS.blush } };

  /* ---------- mixtape ---------- */
  wrap('make', function () {
    var cv = $('#mt-cv'); if (!cv) return;
    var g = cv.getContext('2d'), list = [], scheme = 'red', msg = $('#mt-msg');
    var pool = $('#mt-pool');
    pool.innerHTML = D.songs.map(function (s) { return '<button type="button" class="chip" data-add="' + s.id + '">+ ' + esc(s.title) + '</button>'; }).join('');
    function listPaint() {
      var ol = $('#mt-list');
      ol.innerHTML = list.length ? list.map(function (id, i) { var s = PP.song(id); return '<li class="sl__row"><span class="sl__n mono">' + (i + 1) + '</span><span class="sl__t">' + esc(s.title) + '</span><span class="sl__b"><button type="button" data-up="' + i + '" aria-label="Move up">&uarr;</button><button type="button" data-rm="' + i + '" aria-label="Remove">&times;</button></span></li>'; }).join('') : '<li class="sl__empty mono">Nothing on the tape yet.</li>';
      msg.textContent = list.length + ' of 8 songs.';
    }
    function cassette(x, y, w, h, sc, title, side) {
      g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = INK;
      rr(g, x, y, w, h, 28); g.fillStyle = sc.base; g.fill(); g.stroke();
      var pat = g.createPattern(K.tile(120, sc.tile, 1), 'repeat'); g.save(); rr(g, x, y, w, h, 28); g.clip(); g.globalAlpha = .35; g.fillStyle = pat; g.fillRect(x, y, w, h); g.restore();
      rr(g, x + w * .07, y + h * .09, w * .86, h * .56, 16); g.fillStyle = '#f5eadd'; g.fill(); g.lineWidth = 5; g.stroke();
      g.fillStyle = sc.band; g.fillRect(x + w * .07 + 3, y + h * .09 + 3, w * .86 - 6, h * .1);
      g.fillStyle = '#f5eadd'; g.font = '500 ' + Math.round(h * .045) + 'px "DM Mono", monospace'; g.textAlign = 'left'; g.fillText('SIDE ' + side, x + w * .1, y + h * .165);
      g.textAlign = 'right'; g.fillText('PP.ARCHIVE C-60', x + w * .9, y + h * .165);
      g.strokeStyle = 'rgba(26,20,24,.35)'; g.lineWidth = 3; [.37, .5, .6].forEach(function (f) { g.beginPath(); g.moveTo(x + w * .1, y + h * f + h * .08); g.lineTo(x + w * .9, y + h * f + h * .08); g.stroke(); });
      g.fillStyle = '#1c3578'; g.textAlign = 'center'; var fs = h * .15; g.font = '400 ' + fs + 'px "Reenie Beanie", cursive'; while (g.measureText(title).width > w * .76 && fs > 20) { fs -= 3; g.font = '400 ' + fs + 'px "Reenie Beanie", cursive'; } g.fillText(title, x + w / 2, y + h * .43);
      rr(g, x + w * .3, y + h * .46, w * .4, h * .15, h * .075); g.fillStyle = '#2a1a22'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
      [.4, .6].forEach(function (f) { var cx = x + w * f, cy = y + h * .535; g.fillStyle = '#f5eadd'; g.beginPath(); g.arc(cx, cy, h * .055, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2a1a22'; for (var a = 0; a < 6; a++) { g.save(); g.translate(cx, cy); g.rotate(a * Math.PI / 3); g.fillRect(-3, -h * .05, 6, h * .03); g.restore(); } g.beginPath(); g.arc(cx, cy, h * .018, 0, 7); g.fill(); });
      g.beginPath(); g.moveTo(x + w * .16, y + h); g.lineTo(x + w * .22, y + h * .75); g.lineTo(x + w * .78, y + h * .75); g.lineTo(x + w * .84, y + h); g.closePath(); g.fillStyle = '#d9d2c8'; g.fill(); g.lineWidth = 5; g.stroke();
      [.3, .4, .6, .7].forEach(function (f) { g.fillStyle = '#6f685f'; g.beginPath(); g.arc(x + w * f, y + h * .88, h * .022, 0, 7); g.fill(); });
      [[.04, .05], [.96, .05], [.04, .95], [.96, .95]].forEach(function (p) { g.fillStyle = '#d9d2c8'; g.beginPath(); g.arc(x + w * p[0], y + h * p[1], 9, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); });
    }
    function draw() {
      var sc = SCH[scheme], title = ($('#mt-title').value || 'my mixtape').trim(), by = $('#mt-by').value.trim();
      g.clearRect(0, 0, 1400, 1000); g.fillStyle = '#ece0d2'; g.fillRect(0, 0, 1400, 1000);
      g.strokeStyle = 'rgba(168,25,43,.08)'; g.lineWidth = 28; for (var i = 0; i < 1400; i += 56) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1000); g.stroke(); } for (var j = 0; j < 1000; j += 56) { g.beginPath(); g.moveTo(0, j); g.lineTo(1400, j); g.stroke(); }
      cassette(250, 40, 900, 560, sc, title, 'A');
      K.drawBow(g, 1170, 560, 150, .25);
      /* J-card */
      var jx = 60, jy = 650, jw = 1280, jh = 310; g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = '#fbf5ea'; g.fillRect(jx, jy, jw, jh); g.strokeRect(jx, jy, jw, jh);
      g.fillStyle = g.createPattern(K.tile(120, sc.tile, 1), 'repeat'); g.fillRect(jx, jy, 120, jh); g.strokeRect(jx, jy, 120, jh);
      g.save(); g.translate(jx + 78, jy + jh / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillStyle = '#f5eadd'; g.font = 'italic 700 48px "Fraunces", serif'; var tt = title; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 6; g.fillText(tt.length > 20 ? tt.slice(0, 19) + '…' : tt, 0, 0); g.restore();
      g.textAlign = 'left'; g.fillStyle = INK; g.font = 'italic 700 52px "Fraunces", serif'; g.fillText(title, jx + 160, jy + 66);
      g.font = '500 22px "DM Mono", monospace'; g.fillStyle = '#6b5a62'; g.fillText((by ? 'MADE BY ' + by.toUpperCase() + ' · ' : '') + 'AN UNOFFICIAL FAN TAPE', jx + 160, jy + 100);
      var songs = list.map(function (id) { return PP.song(id); }), half = Math.ceil(Math.max(songs.length, 1) / 2);
      g.font = '500 20px "DM Mono", monospace'; g.fillStyle = '#a8192b'; g.fillText('SIDE A', jx + 160, jy + 142); g.fillText('SIDE B', jx + 740, jy + 142);
      g.font = '400 30px "Fraunces", serif'; g.fillStyle = INK;
      if (!songs.length) { g.fillStyle = '#9a8a92'; g.fillText('Add songs to fill the card.', jx + 160, jy + 190); }
      songs.forEach(function (s, i) { var col = i < half ? 0 : 1, row = i < half ? i : i - half; g.fillText((i + 1) + '. ' + s.title + (s.time ? '  ' + s.time : ''), jx + 160 + col * 580, jy + 184 + row * 36); });
      K.drawCrown(g, jx + jw - 70, jy + 60, 60, .1);
    }
    function redraw() { loadFonts(draw); }
    pool.addEventListener('click', function (e) { var b = e.target.closest('[data-add]'); if (!b) return; if (list.length >= 8) { msg.textContent = 'Eight is the max for one tape.'; return; } if (list.indexOf(b.dataset.add) > -1) { msg.textContent = 'Already on the tape.'; return; } list.push(b.dataset.add); listPaint(); redraw(); });
    $('#mt-list').addEventListener('click', function (e) { var u = e.target.closest('[data-up]'), r = e.target.closest('[data-rm]'); if (u) { var i = +u.dataset.up; if (i > 0) { var t = list[i - 1]; list[i - 1] = list[i]; list[i] = t; } } else if (r) list.splice(+r.dataset.rm, 1); else return; listPaint(); redraw(); });
    $('#mt-schemes').addEventListener('click', function (e) { var b = e.target.closest('[data-mts]'); if (!b) return; scheme = b.dataset.mts; $$('#mt-schemes .chip').forEach(function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); }); redraw(); });
    $('#mt-title').addEventListener('input', redraw); $('#mt-by').addEventListener('input', redraw);
    $('#mt-clear').addEventListener('click', function () { list = []; listPaint(); redraw(); });
    $('#mt-play').addEventListener('click', function () { if (!list.length) { msg.textContent = 'Add a song first.'; return; } PP.player.playQueue(list.slice(), 0, 'all'); });
    $('#mt-save').addEventListener('click', function () { if (!list.length) { msg.textContent = 'Add a song first.'; return; } loadFonts(function () { draw(); K.download(cv, 'my-mixtape.png', msg); }); });
    list = ['fancy-that-tonight', 'to-hell-with-it-pain'].filter(function (id) { return PP.song(id); }); listPaint(); redraw();
  });

  /* ---------- poster maker ---------- */
  wrap('make', function () {
    var cv = $('#ps-cv'); if (!cv) return;
    var g = cv.getContext('2d'), style = 'magazine', seed = 1, msg = $('#ps-msg');
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    function sparkle(x, y, s, col) { g.save(); g.translate(x, y); g.fillStyle = col; g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * .12, -s * .12, s, 0); g.quadraticCurveTo(s * .12, s * .12, 0, s); g.quadraticCurveTo(-s * .12, s * .12, -s, 0); g.quadraticCurveTo(-s * .12, -s * .12, 0, -s); g.fill(); g.restore(); }
    function magazine(text) {
      g.fillStyle = '#f5eadd'; g.fillRect(0, 0, 1080, 1440);
      g.fillStyle = 'rgba(227,183,194,.45)'; for (var i = 0; i < 1080; i += 90) for (var j = 0; j < 1440; j += 90) if (((i + j) / 90) % 2 === 0) g.fillRect(i, j, 90, 90);
      g.fillStyle = g.createPattern(K.tile(180, K.PRESETS.fancy, 1), 'repeat'); g.fillRect(0, 0, 1080, 150); g.fillRect(0, 1290, 1080, 150);
      g.fillStyle = INK; g.fillRect(0, 150, 1080, 8); g.fillRect(0, 1282, 1080, 8);
      g.fillStyle = '#f5eadd'; g.textAlign = 'center'; g.font = '400 50px "Fraunces", serif'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8; g.fillText('pp.archive', 540, 96); g.shadowBlur = 0;
      var f = fit(g, text, function (s) { return 'italic 700 ' + s + 'px "Fraunces", serif'; }, 880, 900, 1.02, 240, 56);
      g.fillStyle = '#a8192b'; g.font = 'italic 700 ' + f.size + 'px "Fraunces", serif'; var y0 = 720 - (f.lines.length * f.size * 1.02) / 2 + f.size * .85;
      f.lines.forEach(function (l, i) { g.fillStyle = '#1c3578'; g.fillText(l, 546, y0 + i * f.size * 1.02 + 6); g.fillStyle = '#a8192b'; g.fillText(l, 540, y0 + i * f.size * 1.02); });
      K.drawBow(g, 900, 250, 190, .25); K.drawCrown(g, 150, 250, 110, -.2);
      g.fillStyle = INK; g.font = '500 24px "DM Mono", monospace'; g.fillText('AN UNOFFICIAL FAN POSTER', 540, 1370);
    }
    function ransom(text) {
      g.fillStyle = '#efe3d4'; g.fillRect(0, 0, 1080, 1440);
      g.fillStyle = 'rgba(168,25,43,.06)'; for (var i = 0; i < 1080; i += 60) g.fillRect(i, 0, 30, 1440);
      var words = text.split(/\s+/).filter(Boolean), F = [function (s) { return 'italic 700 ' + s + 'px "Fraunces", serif'; }, function (s) { return '400 ' + s + 'px "Bebas Neue", sans-serif'; }, function (s) { return '400 ' + s * .8 + 'px "Silkscreen", monospace'; }, function (s) { return '400 ' + s * 1.25 + 'px "Reenie Beanie", cursive'; }, function (s) { return '700 ' + s * .9 + 'px "DM Sans", sans-serif'; }, function (s) { return '400 ' + s * 1.1 + 'px "Pinyon Script", cursive'; }];
      var BG = [['#f5eadd', '#a8192b'], ['#a8192b', '#fff6ee'], ['#1c3578', '#fff6ee'], ['#e3b7c2', '#521a2e'], ['#fff3a8', '#1a1418'], ['#1a1418', '#f5eadd'], ['#ba3a63', '#fff6ee']];
      var size = words.length > 6 ? 120 : words.length > 3 ? 150 : 190, items = [];
      do { items = words.map(function (w) { var fi = Math.floor(rnd() * F.length), s = size * (.8 + rnd() * .4); g.font = F[fi](s); return { w: w, fi: fi, s: s, bg: BG[Math.floor(rnd() * BG.length)], r: (rnd() - .5) * .14, tw: g.measureText(w).width + s * .5, h: s * 1.15 }; }); var total = items.reduce(function (a, b) { return a + b.tw + 26; }, 0); if (total / 900 * size * 1.5 > 1000) size -= 12; else break; } while (size > 50);
      var rows = [], cur = [], cw = 0; items.forEach(function (it) { if (cw + it.tw > 920 && cur.length) { rows.push(cur); cur = []; cw = 0; } cur.push(it); cw += it.tw + 26; }); if (cur.length) rows.push(cur);
      var rh = rows.map(function (r) { return Math.max.apply(null, r.map(function (i) { return i.h; })) + 30; }), H = rh.reduce(function (a, b) { return a + b; }, 0), y = 720 - H / 2;
      rows.forEach(function (r, ri) { var rw = r.reduce(function (a, b) { return a + b.tw + 26; }, -26), x = 540 - rw / 2; r.forEach(function (it) { g.save(); g.translate(x + it.tw / 2, y + rh[ri] / 2); g.rotate(it.r); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 10; g.shadowOffsetY = 5; g.fillStyle = it.bg[0]; g.fillRect(-it.tw / 2, -it.h / 2, it.tw, it.h); g.shadowBlur = 0; g.shadowOffsetY = 0; g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(-it.tw / 2, -it.h / 2, it.tw, it.h); g.fillStyle = it.bg[1]; g.font = F[it.fi](it.s); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(it.w, 0, 4); g.restore(); x += it.tw + 26; }); y += rh[ri]; });
      g.textBaseline = 'alphabetic'; g.fillStyle = INK; g.textAlign = 'center'; g.font = '500 24px "DM Mono", monospace'; g.fillText('AN UNOFFICIAL FAN POSTER', 540, 1380); K.drawBow(g, 140, 150, 150, -.2);
    }
    function y2k(text) {
      var gr = g.createLinearGradient(0, 0, 1080, 1440); gr.addColorStop(0, '#f9c6e4'); gr.addColorStop(.5, '#d7d8fb'); gr.addColorStop(1, '#a6d8f5'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1440);
      g.fillStyle = 'rgba(255,255,255,.35)'; for (var i = 0; i < 1080; i += 54) for (var j = 0; j < 1440; j += 54) { g.beginPath(); g.arc(i + 27, j + 27, 3, 0, 7); g.fill(); }
      g.textAlign = 'center'; g.fillStyle = '#7a3a8e'; g.font = '700 40px "Silkscreen", monospace'; g.fillText('* pp.archive *', 540, 110);
      var f = fit(g, text, function (s) { return '700 ' + s + 'px "Fraunces", serif'; }, 900, 860, 1.05, 220, 56);
      var y0 = 720 - (f.lines.length * f.size * 1.05) / 2 + f.size * .8;
      f.lines.forEach(function (l, i) { var y = y0 + i * f.size * 1.05; g.font = '700 ' + f.size + 'px "Fraunces", serif'; g.lineJoin = 'round'; g.lineWidth = f.size * .16; g.strokeStyle = '#ba3a63'; g.strokeText(l, 548, y + 8); g.lineWidth = f.size * .12; g.strokeStyle = '#fff'; g.strokeText(l, 540, y); var gl = g.createLinearGradient(0, y - f.size, 0, y); gl.addColorStop(0, '#ffe2f2'); gl.addColorStop(.5, '#f08cc0'); gl.addColorStop(1, '#ba3a63'); g.fillStyle = gl; g.fillText(l, 540, y); });
      for (var s = 0; s < 14; s++) sparkle(60 + rnd() * 960, 160 + rnd() * 1120, 14 + rnd() * 34, ['#fff', '#fff6a8', '#c9d0ff'][s % 3]);
      K.drawBow(g, 930, 230, 160, .3); K.drawCrown(g, 150, 230, 100, -.2); g.fillStyle = '#7a3a8e'; g.font = '700 28px "Silkscreen", monospace'; g.fillText('UNOFFICIAL FAN POSTER', 540, 1380);
    }
    function tartan(text) {
      g.fillStyle = g.createPattern(K.tile(240, K.PRESETS.fancy, 1), 'repeat'); g.fillRect(0, 0, 1080, 1440); g.fillStyle = 'rgba(20,6,12,.25)'; g.fillRect(0, 0, 1080, 1440);
      var f = fit(g, text, function (s) { return 'italic 700 ' + s + 'px "Fraunces", serif'; }, 700, 640, 1.05, 170, 50), h = f.lines.length * f.size * 1.05 + 190;
      g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowOffsetY = 14; g.shadowBlur = 20; rr(g, 120, 720 - h / 2, 840, h, 18); g.fillStyle = '#f5eadd'; g.fill(); g.restore(); rr(g, 120, 720 - h / 2, 840, h, 18); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); rr(g, 146, 746 - h / 2, 788, h - 52, 10); g.lineWidth = 3; g.setLineDash([12, 10]); g.strokeStyle = '#a8192b'; g.stroke(); g.setLineDash([]);
      g.textAlign = 'center'; g.fillStyle = '#a8192b'; g.font = 'italic 700 ' + f.size + 'px "Fraunces", serif'; var y0 = 720 - (f.lines.length * f.size * 1.05) / 2 + f.size * .85 + 14; f.lines.forEach(function (l, i) { g.fillText(l, 540, y0 + i * f.size * 1.05); });
      g.fillStyle = '#1c3578'; g.font = '400 56px "Pinyon Script", cursive'; g.fillText('with love', 540, 720 + h / 2 - 40);
      K.drawCrown(g, 540, 720 - h / 2 - 40, 130, 0); K.drawBow(g, 960, 1230, 170, .3); g.fillStyle = '#f5eadd'; g.font = '500 24px "DM Mono", monospace'; g.fillText('AN UNOFFICIAL FAN POSTER', 540, 1380);
    }
    function draw() { var t = ($('#ps-text').value || 'write something').trim(); seed = 7 + sd * 131; g.setTransform(1, 0, 0, 1, 0, 0); g.shadowBlur = 0; g.textBaseline = 'alphabetic'; g.setLineDash([]); ({ magazine: magazine, ransom: ransom, y2k: y2k, tartan: tartan })[style](t); }
    var sd = 1; function redraw() { loadFonts(draw); }
    $('#ps-styles').addEventListener('click', function (e) { var b = e.target.closest('[data-ps]'); if (!b) return; style = b.dataset.ps; $$('#ps-styles .chip').forEach(function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); }); redraw(); });
    $('#ps-text').addEventListener('input', redraw); $('#ps-shuffle').addEventListener('click', function () { sd++; redraw(); });
    $('#ps-save').addEventListener('click', function () { loadFonts(function () { draw(); K.download(cv, 'my-poster.png', msg); }); });
    redraw();
  });

  /* ---------- dear diary ---------- */
  wrap('make', function () {
    var form = $('#dy-form'); if (!form) return;
    var MOODS = [['dreamy', '\u2601'], ['sparkly', '\u2726'], ['sad girl', '\u2661'], ['hyper', '\u273F'], ['tired', '\u263E'], ['in love', '\u2665']];
    var list = []; try { list = JSON.parse(localStorage.getItem('pp.diary') || '[]'); } catch (e) { list = []; }
    var cur = null, mood = MOODS[0][0];
    function persist() { try { localStorage.setItem('pp.diary', JSON.stringify(list)); } catch (e) {} }
    function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function nice(iso) { var p = iso.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]); return d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
    var mw = $('#dy-moods'), sel = $('#dy-song'), dt = $('#dy-date'), tx = $('#dy-text');
    mw.innerHTML = MOODS.map(function (m) { return '<button type="button" class="chip" data-m="' + m[0] + '" aria-pressed="false">' + m[1] + ' ' + m[0] + '</button>'; }).join('');
    sel.innerHTML = '<option value="">no song today</option>' + D.songs.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.title) + '</option>'; }).join('');
    function setMood(m) { mood = m; $$('#dy-moods .chip').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.m === m)); }); }
    mw.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (b) setMood(b.dataset.m); });
    function blank() { cur = null; dt.value = today(); tx.value = ''; sel.value = ''; setMood(MOODS[0][0]); $('#dy-no').textContent = 'new page'; }
    function load(id) { var e = list.filter(function (z) { return z.id === id; })[0]; if (!e) return; cur = id; dt.value = e.d; tx.value = e.text; sel.value = e.song || ''; setMood(e.mood); $('#dy-no').textContent = 'editing'; form.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    function paint() {
      list.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : b.id - a.id; });
      $('#dy-count').textContent = list.length ? list.length + (list.length === 1 ? ' page kept' : ' pages kept') : 'No pages yet. Your first one goes here.';
      $('#dy-list').innerHTML = list.map(function (e) {
        var sg = e.song ? PP.song(e.song) : null;
        return '<li class="dy__item" data-id="' + e.id + '"><div><b>' + esc(nice(e.d)) + '</b><span class="mono">' + esc(e.mood) + (sg ? ' &middot; ' + esc(sg.title) : '') + '</span><p>' + esc(e.text.length > 140 ? e.text.slice(0, 140) + '\u2026' : e.text) + '</p></div>'
          + '<div class="dy__acts">' + (sg ? '<button type="button" class="chip" data-play="' + esc(sg.id) + '">play</button>' : '') + '<button type="button" class="chip" data-edit="1">edit</button><button type="button" class="chip" data-del="1" aria-label="Delete this page">delete</button></div></li>';
      }).join('');
    }
    $('#dy-list').addEventListener('click', function (e) {
      var li = e.target.closest('.dy__item'); if (!li) return; var id = +li.dataset.id;
      if (e.target.closest('[data-play]')) { try { PP.player.playSong(e.target.closest('[data-play]').dataset.play); } catch (x) {} }
      else if (e.target.closest('[data-edit]')) load(id);
      else if (e.target.closest('[data-del]')) { list = list.filter(function (z) { return z.id !== id; }); persist(); if (cur === id) blank(); paint(); PP.toast('Page removed'); }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var t = tx.value.trim(); if (!t) return;
      if (cur) { var x = list.filter(function (z) { return z.id === cur; })[0]; if (x) { x.d = dt.value || today(); x.text = t; x.mood = mood; x.song = sel.value; } }
      else { var id = Date.now(); list.push({ id: id, d: dt.value || today(), text: t, mood: mood, song: sel.value }); cur = id; $('#dy-no').textContent = 'editing'; }
      persist(); paint(); PP.toast('Page kept'); try { PP.burst && PP.burst(window.innerWidth / 2, window.innerHeight / 2); } catch (x2) {}
    });
    $('#dy-new').addEventListener('click', blank);
    $('#dy-pic').addEventListener('click', function () {
      var t = tx.value.trim(); if (!t) { $('#dy-msg').textContent = 'Write something first.'; return; }
      loadFonts(function () {
        var W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d');
        g.fillStyle = '#f3e6d6'; g.fillRect(0, 0, W, H);
        g.fillStyle = '#e3b7c2'; g.fillRect(0, 0, 70, H);
        for (var y = 260; y < H - 80; y += 56) { g.fillStyle = 'rgba(168,25,43,.18)'; g.fillRect(110, y, W - 170, 2); }
        g.fillStyle = '#1a1418'; g.textBaseline = 'alphabetic';
        g.font = '400 64px "Pinyon Script", cursive'; g.fillText('Dear diary,', 110, 130);
        g.font = '500 24px "DM Mono", monospace'; g.fillStyle = '#a8192b'; g.fillText((nice(dt.value || today()) + '  /  ' + mood).toUpperCase(), 110, 190);
        var sg = sel.value ? PP.song(sel.value) : null; if (sg) { g.fillStyle = '#1c3578'; g.fillText('SONG OF THE DAY: ' + sg.title.toUpperCase(), 110, 228); }
        g.fillStyle = '#1a1418'; g.font = '400 38px "Reenie Beanie", "Fraunces", cursive';
        var ls = []; t.split(/\n/).forEach(function (p) { ls = ls.concat(lines(g, p, W - 220).length ? lines(g, p, W - 220) : ['']); });
        ls.slice(0, 19).forEach(function (l, i) { g.fillText(l, 118, 296 + i * 56 - 8); });
        g.fillStyle = '#a8192b'; g.font = '500 22px "DM Mono", monospace'; g.fillText('PP.ARCHIVE \u00B7 UNOFFICIAL FAN SITE', 110, H - 40);
        K.drawBow(g, W - 130, 120, 70);
        K.download(c, 'my-diary-page.png');
      });
    });
    blank(); paint();
  });
})();
