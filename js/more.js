/* more.js: tartan maker, photobooth, zine maker, setlist, era quiz, 24s radio, recap, sample tree, desktop mode, bow cursor, easter eggs */
(function () {
  'use strict';
  var PP = window.PP; if (!PP) return;
  var $ = PP.$, $$ = PP.$$, esc = PP.esc, D = PP.DATA;
  var embedded = document.documentElement.classList.contains('is-embed');
  var store = function (k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } return null; };
  var wrap = function (name, fn) { var old = PP.pages[name]; PP.pages[name] = function () { if (old) old(); fn(); }; };
  function download(canvas, name, msgEl) {
    try {
      canvas.toBlob(function (blob) {
        if (!blob) { PP.toast('Could not save that picture.'); return; }
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); PP.toast('Saved ' + name); document.dispatchEvent(new CustomEvent('pp:saved', { detail: name })); if (msgEl) msgEl.textContent = 'Saved ' + name + '.';
      }, 'image/png');
    } catch (e) { PP.toast('Saving is not supported in this browser.'); }
  }
  function cover(ctx, im, x, y, w, h, zoom, ox, oy, rot) {
    var iw = im.naturalWidth || im.videoWidth || im.width, ih = im.naturalHeight || im.videoHeight || im.height; if (!iw || !ih) return;
    var sc = Math.max(w / iw, h / ih) * (zoom || 1);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x + w / 2 + (ox || 0), y + h / 2 + (oy || 0)); ctx.rotate(rot || 0);
    ctx.drawImage(im, -iw * sc / 2, -ih * sc / 2, iw * sc, ih * sc); ctx.restore();
  }
  function loadImg(src, cb, err) { var im = new Image(); im.onload = function () { cb(im); }; im.onerror = err || function () { /* ignore */ }; im.src = src; return im; }
  function fontsThen(fn) { var go = function () { fn(); }; if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('italic 700 40px "Bodoni Moda"'), document.fonts.load('400 40px "Bebas Neue"'), document.fonts.load('500 20px "DM Mono"')]).then(go, go); else go(); }
  var BOWP = ['M80 58C62 22 14 4 6 36c-7 30 38 40 74 22z', 'M80 58C98 22 146 4 154 36c7 30-38 40-74 22z', 'M72 60C70 70 52 88 30 104c-6 3-13-1-11-8 4-14 18-28 40-38z', 'M88 60c2 10 20 28 42 44 6 3 13-1 11-8-4-14-18-28-40-38z', 'M71 46h18a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8H71a8 8 0 0 1-8-8v-8a8 8 0 0 1 8-8z'];
  var BOWPATHS = BOWP.map(function (d) { return new Path2D(d); });
  var CROWN = new Path2D('M3 18h18l1-11-5 4-5-7-5 7-5-4zM4 20h16v2.5H4z');
  function drawBow(ctx, x, y, w, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); var k = w / 160; ctx.scale(k, k); ctx.translate(-80, -56);
    ctx.fillStyle = '#ba3a63'; ctx.strokeStyle = '#4f1530'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    BOWPATHS.forEach(function (p) { ctx.fill(p); ctx.stroke(p); }); ctx.restore();
  }
  function drawCrown(ctx, x, y, w, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); var k = w / 24; ctx.scale(k, k); ctx.translate(-12, -12);
    ctx.fillStyle = '#e8c36a'; ctx.strokeStyle = '#3a2a08'; ctx.lineWidth = .45; ctx.fill(CROWN); ctx.stroke(CROWN); ctx.restore();
  }
  /* seamless tartan tile */
  function tile(sz, c, w) {
    var cv = document.createElement('canvas'); cv.width = cv.height = sz; var g = cv.getContext('2d'), k = sz / 240; w = w || 1;
    g.fillStyle = c.base; g.fillRect(0, 0, sz, sz);
    [[20, 60 * w, c.a, .8], [110, 14 * w, c.b, .92], [150, 34 * w, c.c, .72], [200, 8 * w, c.b, .92]].forEach(function (b) {
      g.globalAlpha = b[3]; g.fillStyle = b[2]; g.fillRect(0, b[0] * k, sz, b[1] * k); g.fillRect(b[0] * k, 0, b[1] * k, sz);
    });
    g.globalAlpha = .1; g.strokeStyle = '#000'; g.lineWidth = k;
    for (var i = -sz; i < sz * 2; i += 4 * k) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + sz, sz); g.stroke(); }
    g.globalAlpha = 1; return cv;
  }
  var PRESETS = {
    fancy: { base: '#a8192b', a: '#1c3578', b: '#f5eadd', c: '#521a2e' }, cobalt: { base: '#1c3578', a: '#0e1a44', b: '#e3b7c2', c: '#4c9bdb' },
    london: { base: '#d8212b', a: '#969aa6', b: '#ffffff', c: '#19235a' }, blush: { base: '#e3b7c2', a: '#ba3a63', b: '#f5eadd', c: '#521a2e' }
  };
  var SCHEME = { blue: { base: '#1c3578', a: '#0e1a44', b: '#4c9bdb', c: '#2a58b8' }, red: PRESETS.fancy, blush: PRESETS.blush };
  PP.kit = { store: store, wrap: wrap, download: download, cover: cover, loadImg: loadImg, fontsThen: fontsThen, drawBow: drawBow, drawCrown: drawCrown, tile: tile, PRESETS: PRESETS, SCHEME: SCHEME };

  /* ---------- site background from your tartan ---------- */
  function applyTartanBg(data) {
    var r = document.documentElement;
    if (data) { r.style.setProperty('--pp-tartan', 'url("' + data + '")'); r.classList.add('has-tbg'); } else { r.style.removeProperty('--pp-tartan'); r.classList.remove('has-tbg'); }
  }
  applyTartanBg(store('pp.tartanBg'));

  /* ================= MAKE PAGE ================= */
  function jump() {
    $$('.jump a').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); var t = $(a.getAttribute('href')); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); });
  }
  function tartanMaker() {
    var cv = $('#tm-cv'); if (!cv) return;
    var ctx = cv.getContext('2d'), msg = $('#tm-msg'), ids = ['base', 'a', 'b', 'c'];
    function cols() { var o = {}; ids.forEach(function (k) { o[k] = $('#tm-' + k).value; }); return o; }
    function draw() { ctx.fillStyle = ctx.createPattern(tile(240, cols(), +$('#tm-w').value), 'repeat'); ctx.fillRect(0, 0, cv.width, cv.height); }
    function set(p) { ids.forEach(function (k) { $('#tm-' + k).value = p[k]; }); draw(); }
    ids.forEach(function (k) { $('#tm-' + k).addEventListener('input', draw); }); $('#tm-w').addEventListener('input', draw);
    $('#tm-presets').addEventListener('click', function (e) { var b = e.target.closest('[data-tmp]'); if (b) { set(PRESETS[b.dataset.tmp]); msg.textContent = 'Loaded ' + b.textContent + '.'; } });
    $('#tm-rand').addEventListener('click', function () {
      var h = Math.random() * 360, hs = function (hh, s, l) { return 'hsl(' + Math.round(hh % 360) + ',' + s + '%,' + l + '%)'; };
      var tmp = document.createElement('canvas').getContext('2d'), hex = function (c) { tmp.fillStyle = c; return tmp.fillStyle; };
      set({ base: hex(hs(h, 60, 38)), a: hex(hs(h + 180, 55, 28)), b: hex(hs(h + 40, 40, 90)), c: hex(hs(h + 300, 50, 20)) });
      $('#tm-w').value = (0.7 + Math.random() * .8).toFixed(1); draw(); msg.textContent = 'A new weave. Hit it again for another.';
    });
    $('#tm-save').addEventListener('click', function () {
      var w = document.createElement('canvas'); w.width = 1080; w.height = 1920; var g = w.getContext('2d'); g.fillStyle = g.createPattern(tile(360, cols(), +$('#tm-w').value), 'repeat'); g.fillRect(0, 0, 1080, 1920);
      download(w, 'my-tartan-wallpaper.png', msg);
    });
    $('#tm-use').addEventListener('click', function () {
      var t = tile(240, cols(), +$('#tm-w').value), data = t.toDataURL('image/jpeg', .85);
      store('pp.tartanBg', data); applyTartanBg(data); msg.textContent = 'This site now wears your tartan. Reset any time.'; PP.toast('Your tartan is on the site.');
    });
    $('#tm-reset').addEventListener('click', function () { store('pp.tartanBg', null); applyTartanBg(null); msg.textContent = 'Back to the normal background.'; });
    draw();
  }

  function photobooth() {
    var cv = $('#pb-strip'); if (!cv) return;
    var ctx = cv.getContext('2d'), vid = $('#pb-video'), msg = $('#pb-msg'), count = $('#pb-count'), startB = $('#pb-start'), shootB = $('#pb-shoot');
    var W = 600, H = 1800, frames = [null, null, null, null], style = 'cobalt', stream = null, busy = false, tart = null;
    function bg() {
      if (style === 'cobalt') { var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#22408a'); g.addColorStop(1, '#12234f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      else if (style === 'tartan') { tart = tart || ctx.createPattern(tile(240, PRESETS.fancy, 1), 'repeat'); ctx.fillStyle = tart; ctx.fillRect(0, 0, W, H); }
      else { ctx.fillStyle = '#f5eadd'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(168,25,43,.3)'; for (var y = 0; y < H; y += 60) ctx.fillRect(0, y, W, 30); for (var x = 0; x < W; x += 60) ctx.fillRect(x, 0, 30, H); }
    }
    function draw() {
      bg();
      for (var i = 0; i < 4; i++) {
        var x = 60, y = 70 + i * 396, w = 480, h = 360;
        ctx.fillStyle = style === 'cobalt' ? '#0f1d4a' : '#f5eadd'; ctx.fillRect(x - 12, y - 12, w + 24, h + 24);
        if (frames[i]) cover(ctx, frames[i], x, y, w, h, 1, 0, 0, 0); else { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#f5eadd'; ctx.font = '400 90px "Bebas Neue", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), x + w / 2, y + h / 2 + 30); }
        var s = ctx.createLinearGradient(x, y, x, y + h); s.addColorStop(0, 'rgba(0,0,0,.3)'); s.addColorStop(.2, 'rgba(0,0,0,0)'); ctx.fillStyle = s; ctx.fillRect(x, y, w, h);
      }
      drawCrown(ctx, 300, 50, 150, -.05); drawBow(ctx, 520, 1110, 150, .25);
      var cap = ($('#pb-cap').value || '').trim();
      if (cap) { ctx.save(); ctx.textAlign = 'center'; ctx.font = 'italic 700 78px "Bodoni Moda", Georgia, serif'; var fs = 78; while (ctx.measureText(cap).width > 520 && fs > 30) { fs -= 4; ctx.font = 'italic 700 ' + fs + 'px "Bodoni Moda", Georgia, serif'; } ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(20,10,30,.85)'; ctx.strokeText(cap, 300, 1740); ctx.fillStyle = '#f5eadd'; ctx.fillText(cap, 300, 1740); ctx.restore(); }
    }
    function snap() { var c = document.createElement('canvas'); c.width = 640; c.height = 480; var g = c.getContext('2d'); g.translate(640, 0); g.scale(-1, 1); cover(g, vid, 0, 0, 640, 480, 1, 0, 0, 0); return c; }
    function stop() { if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; } vid.hidden = true; $('#pb-idle').hidden = false; shootB.disabled = true; startB.textContent = 'Start camera'; }
    startB.addEventListener('click', function () {
      if (stream) { stop(); msg.textContent = 'Camera off.'; return; }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg.textContent = 'This browser has no camera access here. Choose photos instead.'; return; }
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 } }, audio: false }).then(function (s) {
        stream = s; vid.srcObject = s; vid.hidden = false; $('#pb-idle').hidden = true; vid.play().catch(function () { /* ignore */ });
        shootB.disabled = false; startB.textContent = 'Stop camera'; msg.textContent = 'Strike a pose, then take four photos.';
      }, function () { msg.textContent = 'Camera was blocked. Allow it in your browser, or choose photos instead.'; });
    });
    shootB.addEventListener('click', function () {
      if (!stream || busy) return; busy = true; shootB.disabled = true; frames = [null, null, null, null]; draw();
      var i = 0;
      (function next() {
        var n = 3; count.textContent = n; count.classList.add('is-on');
        var t = setInterval(function () {
          n--; if (n > 0) { count.textContent = n; return; }
          clearInterval(t); count.textContent = ''; count.classList.remove('is-on'); frames[i] = snap(); draw(); i++;
          vid.classList.add('is-flash'); setTimeout(function () { vid.classList.remove('is-flash'); }, 160);
          if (i < 4) setTimeout(next, 600); else { busy = false; stop(); msg.textContent = 'Four down. Save the strip or retake.'; }
        }, 1000);
      })();
    });
    $('#pb-files').addEventListener('change', function (e) {
      var fs = Array.prototype.slice.call(e.target.files || []).filter(function (f) { return /^image\//.test(f.type); }).slice(0, 4); if (!fs.length) return;
      var out = [], n = 0;
      fs.forEach(function (f, idx) { var u = URL.createObjectURL(f); loadImg(u, function (im) { out[idx] = im; if (++n === fs.length) { for (var i = 0; i < 4; i++) frames[i] = out[i % fs.length]; draw(); msg.textContent = 'Photos placed. Save your strip.'; } }); });
    });
    $('#pb-styles').addEventListener('click', function (e) { var b = e.target.closest('[data-pbf]'); if (!b) return; style = b.dataset.pbf; $$('[data-pbf]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); draw(); });
    $('#pb-cap').addEventListener('input', draw);
    $('#pb-save').addEventListener('click', function () { if (!frames.some(Boolean)) { msg.textContent = 'Take or choose some photos first.'; return; } download(cv, 'my-photo-strip.png', msg); });
    PP.onLeave(stop);
    fontsThen(draw);
  }

  function zine() {
    var cv = $('#zn-cv'); if (!cv) return;
    var ctx = cv.getContext('2d'), W = 1000, H = 1400, msg = $('#zn-msg'), im = null, scheme = 'blue', seed = 3, url = null, pat = {};
    var rnd = function (n) { var x = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
    function poly(pts) { ctx.beginPath(); pts.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); }
    function draw() {
      var sc = SCHEME[scheme]; pat[scheme] = pat[scheme] || ctx.createPattern(tile(300, sc, scheme === 'blush' ? .7 : 1), 'repeat');
      ctx.fillStyle = pat[scheme]; ctx.fillRect(0, 0, W, H);
      /* white paper cut-out */
      var paper = [[90 + rnd(1) * 60, 380 + rnd(2) * 40], [520, 300 + rnd(3) * 60], [940 - rnd(4) * 40, 430 + rnd(5) * 40], [880 + rnd(6) * 50, 1050 + rnd(7) * 60], [600, 1250 - rnd(8) * 40], [130 + rnd(9) * 60, 1120 + rnd(10) * 70]];
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12; ctx.fillStyle = '#fff'; poly(paper); ctx.fill(); ctx.restore();
      /* photo inside a second jagged shape */
      var ph = [[250 + rnd(11) * 40, 470 + rnd(12) * 30], [800 - rnd(13) * 30, 450 + rnd(14) * 40], [820 - rnd(15) * 40, 1000 + rnd(16) * 40], [270 + rnd(17) * 50, 1060 - rnd(18) * 30]];
      ctx.save(); poly(ph); ctx.clip();
      if (im) cover(ctx, im, 200, 430, 650, 680, 1, 0, 0, 0); else { ctx.fillStyle = '#e9e1d8'; ctx.fillRect(200, 430, 650, 680); ctx.fillStyle = '#8b8280'; ctx.font = '500 34px "DM Mono", monospace'; ctx.textAlign = 'center'; ctx.fillText('your photo here', 525, 780); }
      ctx.restore();
      /* ribbon across with a bow */
      ctx.save(); ctx.translate(500, 760); ctx.rotate(-.5 + rnd(20) * .2); var rg = ctx.createLinearGradient(0, -24, 0, 24); rg.addColorStop(0, '#4c9bdb'); rg.addColorStop(1, '#1c5fa0');
      ctx.fillStyle = rg; ctx.fillRect(-900, -24, 1800, 48); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(-900, -3, 1800, 6); ctx.restore();
      drawBow(ctx, 470 + rnd(21) * 60, 745, 230, -.1);
      /* title banner */
      var t = ($('#zn-title').value || 'my zine').trim(), sub = ($('#zn-sub').value || '').trim();
      ctx.save(); ctx.translate(60, 100); ctx.rotate(-.03);
      ctx.fillStyle = scheme === 'red' ? '#521a2e' : scheme === 'blush' ? '#ba3a63' : '#3b3d93'; ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8; ctx.fillRect(0, 0, 880, 190); ctx.shadowColor = 'transparent';
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.strokeRect(-8, -8, 896, 206);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; var fs = 120; ctx.font = 'italic 700 ' + fs + 'px "Bodoni Moda", Georgia, serif'; while (ctx.measureText(t).width > 800 && fs > 40) { fs -= 4; ctx.font = 'italic 700 ' + fs + 'px "Bodoni Moda", Georgia, serif'; }
      ctx.fillText(t, 440, 135); ctx.restore();
      if (sub) { ctx.save(); ctx.translate(120, 340); ctx.rotate(-.02); ctx.fillStyle = '#fff'; ctx.font = '400 74px "Bebas Neue", Impact, sans-serif'; ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(20,20,60,.8)'; ctx.strokeText(sub.toUpperCase(), 0, 0); ctx.fillText(sub.toUpperCase(), 0, 0); ctx.restore(); }
      drawCrown(ctx, 820, 1280, 150, .12);
    }
    $('#zn-file').addEventListener('change', function (e) { var f = e.target.files && e.target.files[0]; if (!f || !/^image\//.test(f.type)) return; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(f); loadImg(url, function (i) { im = i; draw(); msg.textContent = 'Nice. Re-cut the paper for a new shape.'; }, function () { msg.textContent = 'That file could not be read.'; }); });
    ['zn-title', 'zn-sub'].forEach(function (id) { $('#' + id).addEventListener('input', draw); });
    $('#zn-schemes').addEventListener('click', function (e) { var b = e.target.closest('[data-zs]'); if (!b) return; scheme = b.dataset.zs; $$('[data-zs]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); draw(); });
    $('#zn-shuffle').addEventListener('click', function () { seed = Math.floor(Math.random() * 1e5); draw(); });
    $('#zn-save').addEventListener('click', function () { download(cv, 'my-zine-cover.png', msg); });
    PP.onLeave(function () { if (url) URL.revokeObjectURL(url); });
    fontsThen(draw);
  }

  function setlist() {
    var pool = $('#sl-pool'); if (!pool) return;
    var cv = $('#sl-cv'), ctx = cv.getContext('2d'), list = [], msg = $('#sl-msg');
    pool.innerHTML = D.songs.map(function (s) { return '<button type="button" class="chip" data-add="' + esc(s.id) + '">+ ' + esc(s.title) + '</button>'; }).join('');
    function render() {
      $('#sl-list').innerHTML = list.length ? list.map(function (id, i) {
        var s = PP.song(id);
        return '<li class="sl__row"><span class="sl__n mono">' + (i + 1) + '</span><span class="sl__t">' + esc(s.title) + '</span><span class="sl__b"><button type="button" data-up="' + i + '" aria-label="Move up">&uarr;</button><button type="button" data-dn="' + i + '" aria-label="Move down">&darr;</button><button type="button" data-rm="' + i + '" aria-label="Remove">&times;</button></span></li>';
      }).join('') : '<li class="mono sl__empty">Nothing yet.</li>';
      $$('#sl-pool [data-add]').forEach(function (b) { b.setAttribute('aria-pressed', list.indexOf(b.dataset.add) >= 0 ? 'true' : 'false'); });
      draw();
    }
    function draw() {
      var W = 1080, H = 1440; ctx.fillStyle = ctx.createPattern(tile(300, PRESETS.fancy, 1), 'repeat'); ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#f5eadd'; ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 14; ctx.fillRect(110, 110, 860, 1220); ctx.restore();
      ctx.fillStyle = '#521a2e'; ctx.textAlign = 'center'; ctx.font = '500 26px "DM Mono", monospace'; ctx.fillText('PP.ARCHIVE PRESENTS', 540, 190);
      var t = ($('#sl-title').value || 'my dream night').trim(), fs = 100; ctx.font = 'italic 700 ' + fs + 'px "Bodoni Moda", Georgia, serif'; while (ctx.measureText(t).width > 760 && fs > 36) { fs -= 4; ctx.font = 'italic 700 ' + fs + 'px "Bodoni Moda", Georgia, serif'; }
      ctx.fillStyle = '#a8192b'; ctx.fillText(t, 540, 310);
      ctx.fillStyle = '#1c3578'; ctx.font = '500 28px "DM Mono", monospace'; ctx.fillText(($('#sl-venue').value || '').toUpperCase(), 540, 365);
      ctx.strokeStyle = '#a8192b'; ctx.lineWidth = 4; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(170, 400); ctx.lineTo(910, 400); ctx.stroke(); ctx.setLineDash([]);
      ctx.textAlign = 'left'; var max = 12, shown = list.slice(0, max), step = Math.min(70, 860 / Math.max(shown.length, 1));
      shown.forEach(function (id, i) { var y = 480 + i * step; ctx.fillStyle = '#ba3a63'; ctx.font = '400 40px "Bebas Neue", Impact, sans-serif'; ctx.fillText(String(i + 1).padStart(2, '0'), 170, y); ctx.fillStyle = '#1a1418'; ctx.font = 'italic 700 44px "Bodoni Moda", Georgia, serif'; ctx.fillText(PP.song(id).title, 250, y); });
      if (!list.length) { ctx.fillStyle = '#8b7f86'; ctx.font = '500 30px "DM Mono", monospace'; ctx.textAlign = 'center'; ctx.fillText('add songs to fill the set', 540, 640); }
      if (list.length > max) { ctx.fillStyle = '#521a2e'; ctx.font = '500 26px "DM Mono", monospace'; ctx.textAlign = 'left'; ctx.fillText('+ ' + (list.length - max) + ' more', 250, 480 + max * step); }
      drawBow(ctx, 540, 1255, 150, 0);
    }
    pool.addEventListener('click', function (e) { var b = e.target.closest('[data-add]'); if (!b) return; var i = list.indexOf(b.dataset.add); if (i >= 0) list.splice(i, 1); else list.push(b.dataset.add); msg.textContent = list.length + ' song' + (list.length === 1 ? '' : 's') + ' in the set.'; render(); });
    $('#sl-list').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var i;
      if (b.dataset.up != null) { i = +b.dataset.up; if (i > 0) { var t = list[i]; list[i] = list[i - 1]; list[i - 1] = t; } } else if (b.dataset.dn != null) { i = +b.dataset.dn; if (i < list.length - 1) { var t2 = list[i]; list[i] = list[i + 1]; list[i + 1] = t2; } } else if (b.dataset.rm != null) list.splice(+b.dataset.rm, 1);
      render();
    });
    ['sl-title', 'sl-venue'].forEach(function (id) { $('#' + id).addEventListener('input', draw); });
    $('#sl-clear').addEventListener('click', function () { list = []; msg.textContent = 'Cleared.'; render(); });
    $('#sl-play').addEventListener('click', function () { if (!list.length) { msg.textContent = 'Add some songs first.'; return; } PP.player.playQueue(list.slice(), 0, 'all'); msg.textContent = 'Playing your set in order.'; });
    $('#sl-save').addEventListener('click', function () { if (!list.length) { msg.textContent = 'Add some songs first.'; return; } download(cv, 'my-setlist-poster.png', msg); });
    render(); fontsThen(draw);
  }
  wrap('make', function () { jump(); tartanMaker(); photobooth(); zine(); setlist(); });

  /* ================= PLAY PAGE ================= */
  var ERAS = {
    tonight: { t: 'Tonight', rel: 'fancy-that', song: 'fancy-that-tonight', line: 'The pre-party glow. You dress for the night before it starts and you are never the first to leave.', c: ['#a8192b', '#1c3578', '#f5eadd'] },
    noticed: { t: 'Noticed I Cried', rel: 'to-hell-with-it', song: 'to-hell-with-it-noticed-i-cried', line: 'A late-bus daydreamer. Quiet on the outside, a whole film in your head.', c: ['#1c3578', '#e3b7c2', '#f5eadd'] },
    pain: { t: 'Pain', rel: 'to-hell-with-it', song: 'to-hell-with-it-pain', line: 'Heartbroken but still dancing. You turn the sad thing into the best thing in the room.', c: ['#ba3a63', '#521a2e', '#f5eadd'] },
    illegal: { t: 'Illegal', rel: 'fancy-that', song: 'fancy-that-illegal', line: 'Main character, no apology. You walk in like the room was waiting.', c: ['#a8192b', '#521a2e', '#e8c36a'] },
    stateside: { t: 'Stateside', rel: 'fancy-that', song: 'fancy-that-stateside', line: 'A romantic across any ocean. Your best conversations happen at odd hours.', c: ['#e3b7c2', '#1c3578', '#f5eadd'] },
    intermission: { t: 'Intermission', rel: 'fancy-that', song: 'fancy-that-intermission', line: 'A small, perfect pause. You say less and mean more.', c: ['#c9d0e4', '#521a2e', '#f5eadd'] }
  };
  var QS = [
    ['Pick a Friday night', [['Hours getting ready with friends', 'tonight'], ['Headphones on, the long way home', 'noticed'], ['Texting someone in another timezone', 'stateside'], ['Walking in like the room is yours', 'illegal']]],
    ['Your phone wallpaper is', [['Tartan, obviously', 'tonight'], ['Sky through a bus window', 'noticed'], ['A screenshot of a text', 'stateside'], ['Plain black', 'intermission']]],
    ['Choose a snack', [['Strawberries and cream', 'stateside'], ['Chips from the corner shop', 'noticed'], ['Something far too expensive', 'illegal'], ['Nothing, I am fine', 'intermission']]],
    ['After a breakup you', [['Cry, then clean the flat', 'pain'], ['Post a mirror selfie', 'illegal'], ['Write a song in twenty minutes', 'noticed'], ['Dance it off', 'tonight']]],
    ['The perfect length for a song', [['One minute', 'intermission'], ['Two minutes', 'pain'], ['Three, with a big drop', 'tonight'], ['Long enough to fall in love', 'stateside']]],
    ['Pick a colour', [['Red', 'illegal'], ['Cobalt blue', 'tonight'], ['Dusty rose', 'stateside'], ['Rainy grey', 'noticed']]],
    ['Weather', [['A proper storm', 'pain'], ['Crisp and sunny', 'tonight'], ['Drizzle', 'noticed'], ['Fog', 'intermission']]],
    ['An accessory', [['A crown', 'illegal'], ['A bow', 'stateside'], ['A silver star', 'tonight'], ['Pearls', 'pain']]]
  ];
  function eraQuiz() {
    var root = $('#eq'); if (!root) return;
    var q = 0, score = {}, result = null, cardCv = null;
    function start() { q = 0; score = {}; result = null; ask(); }
    function ask() {
      var Q = QS[q];
      root.innerHTML = '<p class="mono eq__n">Question ' + (q + 1) + ' of ' + QS.length + '</p><div class="eq__bar"><i style="width:' + (q / QS.length * 100).toFixed(0) + '%"></i></div><h3 class="eq__q">' + esc(Q[0]) + '</h3><div class="eq__a">' + Q[1].map(function (a, i) { return '<button type="button" class="eq__opt" data-i="' + i + '">' + esc(a[0]) + '</button>'; }).join('') + '</div>';
    }
    function finish() {
      var best = 0, keys = Object.keys(ERAS); keys.forEach(function (k) { best = Math.max(best, score[k] || 0); });
      var top = keys.filter(function (k) { return (score[k] || 0) === best; }); result = top[Math.floor(Math.random() * top.length)];
      var E = ERAS[result], r = PP.release(E.rel);
      root.innerHTML = '<p class="mono eq__n">Your result</p><div class="eq__res"><div class="eq__cv"><canvas id="eq-cv" width="1080" height="1350" aria-label="Your result card"></canvas></div><div class="eq__txt"><h3 class="eq__q">You are <em>' + esc(E.t) + '</em></h3><p>' + esc(E.line) + '</p><div class="tools"><button class="btn" type="button" id="eq-play">Play ' + esc(E.t) + '</button><button class="btn btn--small" type="button" id="eq-save">Save card</button><button class="btn btn--small btn--ghost" type="button" id="eq-again">Retake</button></div><p class="mono studio__hint" id="eq-msg" role="status"></p></div></div>';
      var cv = $('#eq-cv'), g = cv.getContext('2d');
      function paint(art) {
        g.fillStyle = g.createPattern(tile(300, { base: E.c[0], a: E.c[1], b: E.c[2], c: E.c[1] }, 1), 'repeat'); g.fillRect(0, 0, 1080, 1350);
        g.fillStyle = 'rgba(245,234,221,.94)'; g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 30; g.shadowOffsetY = 14; g.fillRect(90, 90, 900, 1170); g.restore();
        if (art) { g.fillStyle = '#1a1418'; g.fillRect(190, 170, 700, 700); g.drawImage(art, 200, 180, 680, 680); }
        g.textAlign = 'center'; g.fillStyle = '#521a2e'; g.font = '500 28px "DM Mono", monospace'; g.fillText('WHICH SONG ARE YOU?', 540, 940);
        var t = E.t, fs = 120; g.font = 'italic 700 ' + fs + 'px "Bodoni Moda", Georgia, serif'; while (g.measureText(t).width > 800 && fs > 40) { fs -= 4; g.font = 'italic 700 ' + fs + 'px "Bodoni Moda", Georgia, serif'; }
        g.fillStyle = E.c[0] === '#e3b7c2' || E.c[0] === '#c9d0e4' ? '#521a2e' : E.c[0]; g.fillText(t, 540, 1060);
        g.fillStyle = '#1a1418'; g.font = '500 26px "DM Mono", monospace'; g.fillText(r.display.toUpperCase() + ' · ' + r.year, 540, 1115);
        g.fillStyle = '#521a2e'; g.font = '500 22px "DM Mono", monospace'; g.fillText('PP.ARCHIVE · FAN-MADE QUIZ', 540, 1215);
        drawBow(g, 880, 190, 140, .3);
      }
      fontsThen(function () { loadImg(r.art, paint, function () { paint(null); }); });
    }
    root.addEventListener('click', function (e) {
      var o = e.target.closest('.eq__opt');
      if (o) { var a = QS[q][1][+o.dataset.i]; score[a[1]] = (score[a[1]] || 0) + 1; q++; if (q < QS.length) ask(); else finish(); return; }
      if (e.target.id === 'eq-play') PP.player.playSong(ERAS[result].song, 'all');
      else if (e.target.id === 'eq-save') download($('#eq-cv'), 'which-song-are-you.png', $('#eq-msg'));
      else if (e.target.id === 'eq-again') start();
    });
    start();
  }

  function radio() {
    var go = $('#rd-go'); if (!go) return;
    var now = $('#rd-now'), bar = $('#rd-bar'), meta = $('#rd-meta'), on = false, t0 = 0, raf = 0, count = 0, last = null;
    function hop() {
      var id = null, tries = 0; do { id = PP.player.playRandom('all'); tries++; } while (id === last && tries < 4);
      last = id; count++; t0 = performance.now(); var s = PP.song(id); now.textContent = s ? s.title : '...'; meta.textContent = count + ' song' + (count === 1 ? '' : 's') + ' sampled';
    }
    function loop() { var p = (performance.now() - t0) / 24000; bar.style.width = Math.min(100, p * 100) + '%'; if (p >= 1) hop(); raf = on ? requestAnimationFrame(loop) : 0; }
    function stop() { on = false; cancelAnimationFrame(raf); raf = 0; go.textContent = 'Start the radio'; go.setAttribute('aria-pressed', 'false'); bar.style.width = '0'; }
    go.addEventListener('click', function () { if (on) { stop(); PP.player.toggle(); return; } on = true; count = 0; go.textContent = 'Stop'; go.setAttribute('aria-pressed', 'true'); hop(); raf = requestAnimationFrame(loop); });
    $('#rd-skip').addEventListener('click', function () { if (on) hop(); });
    PP.onLeave(function () { on = false; cancelAnimationFrame(raf); });
  }

  /* ---- plays are counted in this browser only ---- */
  (function () {
    var lastId = null;
    document.addEventListener('pp:player', function (e) {
      var d = e.detail || {}; if (!d.playing || !d.id || d.id === lastId) return; lastId = d.id;
      var p = store('pp.plays') || {}; p[d.id] = (p[d.id] || 0) + 1; store('pp.plays', p);
    });
  })();
  function recap() {
    var cv = $('#rc-cv'); if (!cv) return;
    var g = cv.getContext('2d'), txt = $('#rc-txt');
    function draw() {
      var p = store('pp.plays') || {}, ids = Object.keys(p).filter(function (k) { return PP.song(k); }).sort(function (a, b) { return p[b] - p[a]; });
      var total = ids.reduce(function (n, k) { return n + p[k]; }, 0), rel = {}; ids.forEach(function (k) { var r = PP.song(k).release; rel[r] = (rel[r] || 0) + p[k]; });
      var fav = Object.keys(rel).sort(function (a, b) { return rel[b] - rel[a]; })[0];
      g.fillStyle = g.createPattern(tile(300, PRESETS.fancy, 1), 'repeat'); g.fillRect(0, 0, 1080, 1350);
      g.fillStyle = '#f5eadd'; g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 30; g.shadowOffsetY = 14; g.fillRect(90, 90, 900, 1170); g.restore();
      g.textAlign = 'center'; g.fillStyle = '#521a2e'; g.font = '500 28px "DM Mono", monospace'; g.fillText('YOUR PP.ARCHIVE RECAP', 540, 180);
      g.fillStyle = '#a8192b'; g.font = 'italic 700 110px "Bodoni Moda", Georgia, serif';
      if (!total) { g.fillText('no plays yet', 540, 420); g.fillStyle = '#1a1418'; g.font = '500 30px "DM Mono", monospace'; g.fillText('press play on some songs', 540, 500); txt.textContent = 'Play a few songs and come back.'; drawBow(g, 540, 1130, 180, 0); return; }
      g.fillText(total + (total === 1 ? ' play' : ' plays'), 540, 330);
      g.fillStyle = '#1c3578'; g.font = '500 30px "DM Mono", monospace'; g.fillText(('mostly ' + PP.release(fav).display).toUpperCase(), 540, 395);
      g.textAlign = 'left'; ids.slice(0, 5).forEach(function (k, i) { var y = 560 + i * 120; g.fillStyle = '#ba3a63'; g.font = '400 64px "Bebas Neue", Impact, sans-serif'; g.fillText(String(i + 1), 170, y); g.fillStyle = '#1a1418'; g.font = 'italic 700 52px "Bodoni Moda", Georgia, serif'; var t = PP.song(k).title; while (g.measureText(t).width > 560 && t.length > 6) t = t.slice(0, -2); g.fillText(t, 250, y); g.textAlign = 'right'; g.fillStyle = '#521a2e'; g.font = '500 30px "DM Mono", monospace'; g.fillText(p[k] + 'x', 910, y); g.textAlign = 'left'; });
      g.textAlign = 'center'; drawBow(g, 540, 1170, 150, 0);
      txt.textContent = 'Top song: ' + PP.song(ids[0]).title + '. ' + total + ' play' + (total === 1 ? '' : 's') + ' counted in this browser.';
    }
    $('#rc-save').addEventListener('click', function () { download(cv, 'my-pp-recap.png', txt); });
    $('#rc-reset').addEventListener('click', function () { store('pp.plays', null); draw(); PP.toast('Counts reset.'); });
    document.addEventListener('pp:player', draw);
    PP.onLeave(function () { document.removeEventListener('pp:player', draw); });
    fontsThen(draw);
  }
  wrap('play', function () { eraQuiz(); radio(); recap(); });

  /* ================= LORE: sample family tree ================= */
  function sampleTree() {
    var box = $('#st-box'); if (!box) return;
    var svg = $('#st-svg'), srcEl = $('#st-src'), songEl = $('#st-songs'), filter = 'all';
    var rows = D.songs.filter(function (s) { return s.sample; });
    function build() {
      var shown = rows.filter(function (s) { return filter === 'all' || s.release === filter; }), artists = [];
      shown.forEach(function (s) { if (artists.indexOf(s.sample[0]) < 0) artists.push(s.sample[0]); });
      srcEl.innerHTML = artists.map(function (a, i) { return '<button type="button" class="stree__n stree__n--a" data-a="' + i + '">' + esc(a) + '</button>'; }).join('');
      songEl.innerHTML = shown.map(function (s, i) { return '<button type="button" class="stree__n stree__n--s" data-s="' + i + '" data-id="' + esc(s.id) + '"><b>' + esc(s.title) + '</b><span class="mono">samples &ldquo;' + esc(s.sample[1]) + '&rdquo;</span></button>'; }).join('');
      box._shown = shown; box._artists = artists; lines();
    }
    function lines() {
      var shown = box._shown || [], artists = box._artists || [], br = box.getBoundingClientRect(), A = $$('.stree__n--a', srcEl), S = $$('.stree__n--s', songEl), out = '';
      svg.setAttribute('width', br.width); svg.setAttribute('height', br.height); svg.setAttribute('viewBox', '0 0 ' + br.width + ' ' + br.height);
      shown.forEach(function (s, i) {
        var a = A[artists.indexOf(s.sample[0])], sn = S[i]; if (!a || !sn) return;
        var ar = a.getBoundingClientRect(), sr = sn.getBoundingClientRect(), x1 = ar.right - br.left, y1 = ar.top + ar.height / 2 - br.top, x2 = sr.left - br.left, y2 = sr.top + sr.height / 2 - br.top, mx = (x1 + x2) / 2;
        out += '<path data-a="' + artists.indexOf(s.sample[0]) + '" data-s="' + i + '" d="M' + x1 + ' ' + y1 + 'C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + x2 + ' ' + y2 + '"/>';
      });
      svg.innerHTML = out;
    }
    function hl(kind, i) {
      $$('#st-svg path').forEach(function (p) { p.classList.toggle('is-on', i != null && p.getAttribute('data-' + kind) === String(i)); });
      svg.classList.toggle('has-hl', i != null);
      $$('.stree__n', box).forEach(function (n) { n.classList.remove('is-on'); });
      if (i != null) $$('#st-svg path.is-on').forEach(function (p) { var a = $('.stree__n--a[data-a="' + p.getAttribute('data-a') + '"]', box), s = $('.stree__n--s[data-s="' + p.getAttribute('data-s') + '"]', box); if (a) a.classList.add('is-on'); if (s) s.classList.add('is-on'); });
    }
    var chips = $('#st-chips');
    chips.innerHTML = [['all', 'Both tapes'], ['to-hell-with-it', 'to hell with it'], ['fancy-that', 'Fancy That']].map(function (c, i) { return '<button type="button" class="chip" data-f="' + c[0] + '" aria-pressed="' + (i === 0) + '">' + c[1] + '</button>'; }).join('');
    chips.addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (!b) return; filter = b.dataset.f; $$('[data-f]', chips).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); build(); });
    box.addEventListener('mouseover', function (e) { var n = e.target.closest('.stree__n'); if (!n) return; if (n.dataset.a != null) hl('a', n.dataset.a); else hl('s', n.dataset.s); });
    box.addEventListener('mouseleave', function () { hl('a', null); });
    box.addEventListener('focusin', function (e) { var n = e.target.closest('.stree__n'); if (n) { if (n.dataset.a != null) hl('a', n.dataset.a); else hl('s', n.dataset.s); } });
    box.addEventListener('click', function (e) {
      var n = e.target.closest('.stree__n'); if (!n) return;
      if (n.dataset.a != null) { hl('a', n.dataset.a); var names = (box._shown || []).filter(function (s) { return s.sample[0] === box._artists[+n.dataset.a]; }).map(function (s) { return s.title; }); PP.toast(box._artists[+n.dataset.a] + ' is sampled in ' + names.join(' and ') + '.'); }
      else { hl('s', n.dataset.s); PP.player.playSong(n.dataset.id, 'all'); }
    });
    var rz = function () { lines(); }; window.addEventListener('resize', rz); PP.onLeave(function () { window.removeEventListener('resize', rz); });
    build(); setTimeout(lines, 400); if (document.fonts && document.fonts.ready) document.fonts.ready.then(lines);
  }
  wrap('lore', sampleTree);

  /* ================= bow cursor ================= */
  (function () {
    var btn = $('#cursor-btn'); if (!btn || embedded) return;
    var svg = "data:image/svg+xml;utf8," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='34' height='24' viewBox='0 0 160 112'><g fill='#ba3a63' stroke='#4f1530' stroke-width='5' stroke-linejoin='round'><path d='" + BOWP.join("'/><path d='") + "'/></g></svg>");
    document.documentElement.style.setProperty('--bow-cursor', 'url("' + svg + '") 17 12');
    function set(on, quiet) { document.documentElement.classList.toggle('bow-cursor', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); store('pp.bowcursor', on ? 1 : 0); if (!quiet) PP.toast(on ? 'Bow cursor on.' : 'Normal cursor.'); }
    set(!!store('pp.bowcursor'), true);
    btn.addEventListener('click', function () { set(!document.documentElement.classList.contains('bow-cursor')); });
  })();

  /* ================= easter eggs ================= */
  (function () {
    if (embedded) return;
    var buf = '', kon = [], KON = 'ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a';
    function rain() {
      PP.toast('fancy that.');
      for (var i = 0; i < 26; i++) {
        var im = document.createElement('img'); im.src = 'assets/icons/bow.svg'; im.alt = ''; im.className = 'rainbow'; im.setAttribute('aria-hidden', 'true');
        im.style.cssText = 'left:' + (Math.random() * 100) + 'vw;width:' + (28 + Math.random() * 40) + 'px;animation-delay:' + (Math.random() * 1.4).toFixed(2) + 's;animation-duration:' + (2.4 + Math.random() * 1.8).toFixed(2) + 's';
        document.body.appendChild(im); setTimeout((function (n) { return function () { n.remove(); }; })(im), 5200);
      }
    }
    function storm() {
      var f = document.createElement('div'); f.className = 'storm'; f.setAttribute('aria-hidden', 'true'); document.body.appendChild(f); PP.toast('to hell with it.'); setTimeout(function () { f.remove(); }, 3200);
    }
    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || ''; if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      kon.push(e.key.length === 1 ? e.key.toLowerCase() : e.key); kon = kon.slice(-10); if (kon.join(',') === KON) { storm(); kon = []; }
      if (e.key.length === 1) { buf = (buf + e.key.toLowerCase()).slice(-5); if (buf === 'fancy') { rain(); buf = ''; } }
    });
  })();

  /* ================= desktop mode ================= */
  var PAGES = [['index.html', 'Home', 'bow'], ['discography.html', 'Discography', 'disc'], ['songs.html', 'Songs', 'note'], ['gallery.html', 'Gallery', 'pic'], ['about.html', 'About', 'info'], ['lore.html', 'Lore', 'book'], ['play.html', 'Play', 'game'], ['make.html', 'Make', 'tool'], ['feed.html', 'Feed', 'web']];
  var GLYPH = { bow: '&#10084;', disc: '&#9673;', note: '&#9835;', pic: '&#9635;', info: '&#9432;', book: '&#9776;', game: '&#9733;', tool: '&#9998;', web: '&#9741;' };
  function desktop() {
    if ($('#os')) return;
    var os = document.createElement('div'); os.id = 'os'; os.setAttribute('role', 'dialog'); os.setAttribute('aria-label', 'Desktop mode');
    os.innerHTML = '<div class="os__icons">' + PAGES.map(function (p) { return '<button type="button" class="os__ic" data-open="' + p[0] + '" data-title="' + p[1] + '"><span class="os__g" aria-hidden="true">' + GLYPH[p[2]] + '</span><span class="os__l">' + p[1] + '</span></button>'; }).join('') + '</div><div class="os__wins" id="os-wins"></div>' +
      '<div class="os__bar"><button type="button" class="os__start" id="os-exit">&#10084; pp.archive &middot; Exit</button><div class="os__tasks" id="os-tasks"></div><div class="os__np"><button type="button" id="os-prev" aria-label="Previous song">&#9664;&#9664;</button><button type="button" id="os-pp" aria-label="Play or pause">&#9654;</button><button type="button" id="os-next" aria-label="Next song">&#9654;&#9654;</button><span class="os__song mono" id="os-song">nothing playing</span></div><span class="os__clock mono" id="os-clock"></span></div>';
    document.body.appendChild(os); document.documentElement.classList.add('os-on');
    var wins = {}, z = 10, n = 0, small = function () { return window.innerWidth < 760; };
    function focusWin(w) { z++; w.el.style.zIndex = z; $$('.os__win', os).forEach(function (x) { x.classList.remove('is-top'); }); w.el.classList.add('is-top'); w.el.hidden = false; w.min = false; tasks(); }
    function tasks() { $('#os-tasks').innerHTML = Object.keys(wins).map(function (k) { var w = wins[k]; return '<button type="button" class="os__task' + (w.el.classList.contains('is-top') && !w.min ? ' is-top' : '') + '" data-task="' + k + '">' + esc(w.title) + '</button>'; }).join(''); }
    function open(file, title) {
      if (wins[file]) { focusWin(wins[file]); return; }
      var el = document.createElement('div'); el.className = 'os__win' + (small() ? ' is-max' : ''); n++;
      el.style.left = (60 + (n % 6) * 34) + 'px'; el.style.top = (30 + (n % 6) * 30) + 'px';
      el.innerHTML = '<div class="os__title"><span>' + esc(title) + '</span><span class="os__tb"><button type="button" data-w="min" aria-label="Minimise">_</button><button type="button" data-w="max" aria-label="Maximise">&#9633;</button><button type="button" data-w="x" aria-label="Close">&times;</button></span></div><iframe title="' + esc(title) + '" src="' + file + '"></iframe>';
      $('#os-wins').appendChild(el); var w = { el: el, title: title, file: file, min: false }; wins[file] = w; focusWin(w);
      el.addEventListener('pointerdown', function () { if (!el.classList.contains('is-top')) focusWin(w); }, true);
      var bar = $('.os__title', el), drag = null;
      bar.addEventListener('pointerdown', function (e) { if (e.target.closest('button') || el.classList.contains('is-max')) return; drag = { x: e.clientX - el.offsetLeft, y: e.clientY - el.offsetTop }; os.classList.add('is-drag'); try { bar.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } });
      bar.addEventListener('pointermove', function (e) { if (!drag) return; el.style.left = Math.max(-200, Math.min(window.innerWidth - 120, e.clientX - drag.x)) + 'px'; el.style.top = Math.max(0, Math.min(window.innerHeight - 90, e.clientY - drag.y)) + 'px'; });
      var up = function () { drag = null; os.classList.remove('is-drag'); }; bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
      bar.addEventListener('dblclick', function (e) { if (!e.target.closest('button')) el.classList.toggle('is-max'); });
      el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-w]'); if (!b) return;
        if (b.dataset.w === 'x') { el.remove(); delete wins[file]; tasks(); } else if (b.dataset.w === 'max') el.classList.toggle('is-max'); else { el.hidden = true; w.min = true; el.classList.remove('is-top'); tasks(); }
      });
    }
    os.addEventListener('click', function (e) {
      var ic = e.target.closest('[data-open]'); if (ic) { open(ic.dataset.open, ic.dataset.title); return; }
      var tk = e.target.closest('[data-task]'); if (tk) { var w = wins[tk.dataset.task]; if (w.min || !w.el.classList.contains('is-top')) focusWin(w); else { w.el.hidden = true; w.min = true; w.el.classList.remove('is-top'); tasks(); } return; }
    });
    function exit() { document.removeEventListener('keydown', esc2); document.removeEventListener('pp:player', np); clearInterval(clk); os.remove(); document.documentElement.classList.remove('os-on'); }
    function esc2(e) { if (e.key === 'Escape') exit(); }
    document.addEventListener('keydown', esc2); $('#os-exit').addEventListener('click', exit);
    $('#os-prev').addEventListener('click', function () { PP.player.prev(); }); $('#os-next').addEventListener('click', function () { PP.player.next(); });
    $('#os-pp').addEventListener('click', function () { var s = PP.player.current(); if (s) PP.player.toggle(); else PP.player.playRandom('all'); });
    function np() { var id = PP.player.current(), s = id ? PP.song(id) : null; $('#os-song').textContent = s ? s.title : 'nothing playing'; $('#os-pp').innerHTML = PP.player.isPlaying() ? '&#10074;&#10074;' : '&#9654;'; }
    document.addEventListener('pp:player', np); np();
    function tick() { var d = new Date(); $('#os-clock').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); } tick(); var clk = setInterval(tick, 20000);
    open('index.html', 'Home');
  }
  if (!embedded) document.addEventListener('click', function (e) { if (e.target.closest('#desk-btn')) desktop(); });
  PP.desktop = desktop;
})();
