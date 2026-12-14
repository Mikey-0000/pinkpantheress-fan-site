/* ==========================================================================
   play.js — sticker studio (drag, resize, rotate, recolour, save PNG)
   and the checkerboard memory game.
   ========================================================================== */
(function () {
  'use strict';
  var PP = window.PP, $ = PP.$, $$ = PP.$$;

  var BOW = '<path d="M80 58C62 22 14 4 6 36c-7 30 38 40 74 22zM80 58C98 22 146 4 154 36c7 30-38 40-74 22zM72 60C70 70 52 88 30 104c-6 3-13-1-11-8 4-14 18-28 40-38zM88 60c2 10 20 28 42 44 6 3 13-1 11-8-4-14-18-28-40-38z"/><rect x="66" y="42" width="28" height="32" rx="9"/>';
  var ST = {
    bow:     { vb: '0 0 160 110', r: 110 / 160, w: 24, inner: BOW, label: 'Bow' },
    heart:   { vb: '0 0 24 24', r: 1, w: 14, inner: '<path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z"/>', label: 'Heart' },
    star:    { vb: '0 0 24 24', r: 1, w: 14, inner: '<path d="M12 1.5l3 6.9 7.5.7-5.7 5 1.7 7.4L12 17.6 5.5 21.5l1.7-7.4-5.7-5 7.5-.7z"/>', label: 'Star' },
    sparkle: { vb: '0 0 24 24', r: 1, w: 14, inner: '<path d="M12 0C13 8 16 11 24 12 16 13 13 16 12 24 11 16 8 13 0 12 8 11 11 8 12 0Z"/>', label: 'Sparkle' },
    crown:   { vb: '0 0 24 24', r: 1, w: 18, inner: '<path d="M3 18h18l1-11-5 4-5-7-5 7-5-4zM4 20h16v2.5H4z"/>', label: 'Crown' },
    cherry:  { vb: '0 0 24 24', r: 1, w: 14, inner: '<circle cx="7" cy="17" r="4.6"/><circle cx="16.5" cy="16" r="4.6"/><path d="M7 12.5C8 8 11 4 15 2l.8 1.6C13 5.5 11 8.5 10.4 12M16.5 11.5C15 8 14 5.5 15 2" fill="none" stroke="currentColor" stroke-width="1.6"/>', label: 'Cherry' }
  };
  var COLORS = [['Raspberry', '#BA3A63'], ['Red', '#A8192B'], ['Cobalt', '#1C3578'], ['Cream', '#F5EADD'], ['Dusty rose', '#E3B7C2'], ['Black', '#1A1418']];

  function svgFor(type, color) {
    var s = ST[type];
    return '<svg viewBox="' + s.vb + '" fill="' + color + '" style="color:' + color + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + s.inner + '</svg>';
  }

  function studio() {
    var stage = $('#stage'), layer = $('#layer'), tray = $('#tray'), sw = $('#swatches');
    if (!stage) return;
    var list = [], sel = null, color = COLORS[0][1], z = 1;
    layer.style.cssText = 'position:absolute;inset:0';

    tray.innerHTML = Object.keys(ST).map(function (k) {
      return '<button type="button" data-add="' + k + '" aria-label="Add ' + ST[k].label + '"><svg viewBox="' + ST[k].vb + '" aria-hidden="true">' + ST[k].inner + '</svg></button>';
    }).join('');
    sw.innerHTML = COLORS.map(function (c, i) {
      return '<button type="button" data-color="' + c[1] + '" aria-label="' + c[0] + '" aria-pressed="' + (i === 0) + '" style="background:' + c[1] + '"></button>';
    }).join('');

    function apply(s) {
      s.el.style.left = s.x + '%'; s.el.style.top = s.y + '%';
      s.el.style.width = s.w + '%'; s.el.style.setProperty('--rot', s.rot + 'deg');
      s.el.style.zIndex = s.z;
    }
    function select(s) {
      sel = s;
      list.forEach(function (o) { o.el.classList.toggle('is-sel', o === s); });
    }
    function add(type, x, y) {
      var s = { type: type, color: color, x: x == null ? 50 : x, y: y == null ? 50 : y, w: ST[type].w, rot: Math.round(Math.random() * 30 - 15), z: ++z };
      var el = document.createElement('button');
      el.type = 'button'; el.className = 'stk'; el.setAttribute('aria-label', ST[type].label + ' sticker');
      el.innerHTML = svgFor(type, s.color);
      s.el = el; layer.appendChild(el); list.push(s); apply(s); select(s); el.focus({ preventScroll: true });
      el.addEventListener('pointerdown', function (e) {
        select(s); s.z = ++z; apply(s);
        var r = stage.getBoundingClientRect(), ox = e.clientX, oy = e.clientY, sx = s.x, sy = s.y;
        el.setPointerCapture(e.pointerId);
        var move = function (ev) {
          s.x = Math.max(0, Math.min(100, sx + (ev.clientX - ox) / r.width * 100));
          s.y = Math.max(0, Math.min(100, sy + (ev.clientY - oy) / r.height * 100));
          apply(s);
        };
        var up = function () { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); };
        el.addEventListener('pointermove', move); el.addEventListener('pointerup', up);
      });
      el.addEventListener('focus', function () { select(s); });
      el.addEventListener('keydown', function (e) {
        var k = e.key, used = true;
        if (k === 'ArrowLeft') s.x -= 1; else if (k === 'ArrowRight') s.x += 1;
        else if (k === 'ArrowUp') s.y -= 1; else if (k === 'ArrowDown') s.y += 1;
        else if (k === '+' || k === '=') s.w *= 1.08; else if (k === '-') s.w /= 1.08;
        else if (k === '[') s.rot -= 10; else if (k === ']') s.rot += 10;
        else if (k === 'Delete' || k === 'Backspace') remove(s);
        else used = false;
        if (used) { e.preventDefault(); if (list.indexOf(s) > -1) apply(s); }
      });
      return s;
    }
    function remove(s) {
      var i = list.indexOf(s); if (i < 0) return;
      list.splice(i, 1); s.el.remove();
      if (sel === s) sel = null;
    }

    tray.addEventListener('click', function (e) {
      var b = e.target.closest('[data-add]'); if (!b) return;
      var s = add(b.dataset.add, 30 + Math.random() * 40, 25 + Math.random() * 45);
      var r = b.getBoundingClientRect(); PP.burst(r.left + r.width / 2, r.top + r.height / 2, 5);
    });
    sw.addEventListener('click', function (e) {
      var b = e.target.closest('[data-color]'); if (!b) return;
      color = b.dataset.color;
      $$('[data-color]', sw).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      if (sel) { sel.color = color; sel.el.innerHTML = svgFor(sel.type, color); }
    });
    stage.addEventListener('pointerdown', function (e) { if (e.target === stage || e.target === layer || e.target.tagName === 'IMG') select(null); });

    function save() {
      var N = 1100, c = document.createElement('canvas'); c.width = c.height = N;
      var ctx = c.getContext('2d'), img = $('img', stage);
      var done = function () { c.toBlob(function (blob) {
        if (!blob) { PP.toast('Could not save the picture'); return; }
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'my-fancy-that-collage.png';
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
        PP.toast('Saved your collage');
      }, 'image/png'); };
      ctx.drawImage(img, 0, 0, N, N);
      var sorted = list.slice().sort(function (a, b) { return a.z - b.z; }), pending = sorted.length;
      if (!pending) { done(); return; }
      sorted.forEach(function (s) {
        var im = new Image();
        im.onload = function () { s.__img = im; if (!--pending) draw(); };
        im.onerror = function () { if (!--pending) draw(); };
        im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgFor(s.type, s.color).replace('<svg ', '<svg width="200" height="' + Math.round(200 * ST[s.type].r) + '" '));
      });
      function draw() {
        sorted.forEach(function (s) {
          if (!s.__img) return;
          var w = s.w / 100 * N, h = w * ST[s.type].r;
          ctx.save(); ctx.translate(s.x / 100 * N, s.y / 100 * N); ctx.rotate(s.rot * Math.PI / 180);
          ctx.shadowColor = 'rgba(23,19,25,.35)'; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 4;
          ctx.drawImage(s.__img, -w / 2, -h / 2, w, h); ctx.restore();
        });
        done();
      }
    }

    $('.studio__side').addEventListener('click', function (e) {
      var t = e.target.closest('[data-tool]'); if (!t) return;
      var a = t.dataset.tool;
      if (a === 'save') { save(); return; }
      if (a === 'clear') { list.slice().forEach(remove); return; }
      if (!sel) { PP.toast('Tap a sticker first to select it'); return; }
      if (a === 'big') sel.w *= 1.15; else if (a === 'small') sel.w /= 1.15;
      else if (a === 'left') sel.rot -= 15; else if (a === 'right') sel.rot += 15;
      else if (a === 'front') sel.z = ++z;
      else if (a === 'del') { remove(sel); return; }
      apply(sel);
    });
    /* start with a bow so the studio never looks empty */
    add('bow', 22, 16); select(null);
  }

  /* ---------- memory match ---------- */
  var IMGS = ['box-frame-tl', 'box-frame-tr', 'box-frame-bl', 'box-frame-br', 'detail-crown', 'detail-phone-box', 'detail-roses', 'detail-big-ben'];
  function memory() {
    var grid = $('#mgrid'); if (!grid) return;
    var mm = $('#mm'), mt = $('#mt'), mb = $('#mb'), msg = $('#mmsg');
    var first = null, lock = false, moves = 0, found = 0, t0 = 0, timer = null;
    var best = PP.store.get('pp.memoryBest', null);
    mb.textContent = best ? best : '-';

    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function fresh() {
      clearInterval(timer); timer = null; first = null; lock = false; moves = 0; found = 0; t0 = 0;
      mm.textContent = '0'; mt.textContent = '0s'; msg.textContent = '';
      var deck = shuffle(IMGS.concat(IMGS));
      grid.innerHTML = deck.map(function (n, i) {
        return '<button type="button" class="mcard" data-k="' + n + '" aria-label="Card ' + (i + 1) + ', face down">' +
          '<span class="mcard__in"><span class="mcard__b"><img src="assets/icons/bow.svg" alt=""></span>' +
          '<span class="mcard__f"><img src="assets/images/' + n + '.jpg" alt=""></span></span></button>';
      }).join('');
    }
    function tick() { mt.textContent = Math.round((Date.now() - t0) / 1000) + 's'; }
    grid.addEventListener('click', function (e) {
      var c = e.target.closest('.mcard');
      if (!c || lock || c.classList.contains('is-up') || c.classList.contains('is-done')) return;
      if (!t0) { t0 = Date.now(); timer = setInterval(tick, 500); }
      c.classList.add('is-up'); c.setAttribute('aria-label', 'Card flipped');
      if (!first) { first = c; return; }
      moves++; mm.textContent = moves;
      var a = first; first = null;
      if (a.dataset.k === c.dataset.k) {
        a.classList.replace('is-up', 'is-done'); c.classList.replace('is-up', 'is-done'); found++;
        var r = c.getBoundingClientRect(); PP.burst(r.left + r.width / 2, r.top + r.height / 2, 8);
        if (found === IMGS.length) {
          clearInterval(timer); tick();
          msg.textContent = 'all matched in ' + moves + ' moves, ' + mt.textContent + '! ♡';
          if (!best || moves < best) { best = moves; PP.store.set('pp.memoryBest', best); mb.textContent = best; msg.textContent += ' new best!'; }
          var g = grid.getBoundingClientRect(); for (var i = 0; i < 4; i++) PP.burst(g.left + g.width * (i + 1) / 5, g.top + g.height / 2, 10);
        }
      } else {
        lock = true;
        setTimeout(function () { a.classList.remove('is-up'); c.classList.remove('is-up'); lock = false; }, 800);
      }
    });
    $('#mnew').addEventListener('click', fresh);
    PP.onLeave(function () { clearInterval(timer); });
    fresh();
  }


  /* ---------- sample detective ---------- */
  function quiz() {
    var host = $('#quiz'); if (!host) return;
    var D = PP.DATA, esc = PP.esc;
    var pool = D.songs.filter(function (s) { return s.sample; });
    var label = function (s) { return s.sample[0] + ' — ' + s.sample[1]; };
    var best = +PP.store.get('pp.quizBest', 0) || 0;
    var rounds, n, score, streak, locked;
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function start() {
      rounds = shuffle(pool).slice(0, 8); n = 0; score = 0; streak = 0; ask();
    }
    function ask() {
      locked = false;
      var s = rounds[n];
      var wrong = shuffle(pool.filter(function (x) { return label(x) !== label(s); }));
      var seen = {}, opts = [label(s)]; seen[label(s)] = 1;
      wrong.forEach(function (x) { if (opts.length < 4 && !seen[label(x)]) { seen[label(x)] = 1; opts.push(label(x)); } });
      opts = shuffle(opts);
      host.innerHTML =
        '<div class="quiz__top mono"><span>Round <b>' + (n + 1) + '</b> / ' + rounds.length + '</span><span>Score <b id="quiz-score">' + score + '</b></span><span>Streak <b id="quiz-streak">' + streak + '</b></span><span>Best <b>' + (best || '-') + '</b></span></div>' +
        '<p class="quiz__q">Which song does <em>' + esc(s.title) + '</em> <small class="mono">(' + esc(s.releaseTitle) + ')</small> borrow from?</p>' +
        '<div class="quiz__opts">' + opts.map(function (o) { return '<button type="button" class="quiz__opt" data-a="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div>' +
        '<div class="quiz__fb" id="quiz-fb" role="status"></div>';
      $$('.quiz__opt', host).forEach(function (b) {
        b.addEventListener('click', function (e) { answer(b, s, e); });
      });
    }
    function answer(b, s, e) {
      if (locked) return; locked = true;
      var ok = b.dataset.a === label(s);
      $$('.quiz__opt', host).forEach(function (x) {
        x.disabled = true;
        if (x.dataset.a === label(s)) x.classList.add('is-right');
      });
      if (ok) { score++; streak++; if (PP.burst) PP.burst(e.clientX, e.clientY, 8); } else { b.classList.add('is-wrong'); streak = 0; }
      $('#quiz-score').textContent = score; $('#quiz-streak').textContent = streak;
      var fb = $('#quiz-fb');
      fb.innerHTML = (ok ? '<b>Yes!</b> ' : '<b>Not quite.</b> ') + esc(s.title) + ' samples ' + esc(s.sample[1]) + ' by ' + esc(s.sample[0]) + '. ' +
        '<button type="button" class="btn btn--small btn--ghost" id="quiz-hear">' + PP.icon('play') + ' Hear it</button> ' +
        '<button type="button" class="btn btn--small" id="quiz-next">' + (n + 1 < rounds.length ? 'Next' : 'See score') + '</button>';
      $('#quiz-hear').addEventListener('click', function () { PP.player.playSong(s.id, 'all'); });
      $('#quiz-next').addEventListener('click', function () { n++; if (n < rounds.length) ask(); else finish(); });
      $('#quiz-next').focus();
    }
    function finish() {
      var nb = score > best; if (nb) { best = score; PP.store.set('pp.quizBest', score); }
      var line = score >= 7 ? 'Certified sample detective.' : score >= 4 ? 'Not bad at all. A few more listens.' : 'Time to put the headphones on.';
      host.innerHTML = '<div class="quiz__end"><p class="quiz__big">' + score + ' <small>/ ' + rounds.length + '</small></p><p class="hand">' + line + (nb ? ' New best!' : '') + '</p>' +
        '<button type="button" class="btn" id="quiz-again">Play again</button></div>';
      $('#quiz-again').addEventListener('click', start);
      if (PP.burst && score >= 5) { var r = host.getBoundingClientRect(); PP.burst(r.left + r.width / 2, r.top + r.height / 2, 14); }
    }
    start();
  }

  /* ---------- spin the record ---------- */
  function spin() {
    var disc = $('#spin-disc'), out = $('#spin-out'); if (!disc) return;
    var history = [], busy = false;
    disc.addEventListener('click', function (e) {
      if (busy) return; busy = true;
      disc.classList.add('is-spun');
      var id = PP.player.playRandom('all');
      var s = id ? PP.song(id) : null;
      setTimeout(function () {
        disc.classList.remove('is-spun'); busy = false;
        if (!s) return;
        history.unshift(s.title); history = history.slice(0, 5);
        out.innerHTML = '<p class="spin__pick">' + PP.esc(s.title) + '</p><p class="mono">' + PP.esc(s.releaseTitle) + ' &middot; ' + s.year + ' &middot; ' + (s.time || '') + '</p><p>' + PP.esc(s.desc) + '</p>' +
          (history.length > 1 ? '<p class="mono spin__hist">earlier: ' + history.slice(1).map(PP.esc).join(' / ') + '</p>' : '');
        if (PP.burst) PP.burst(e.clientX, e.clientY, 8);
      }, 900);
    });
  }


  /* ---------- make your own cover ---------- */
  function cover() {
    var cv = $('#cv'); if (!cv) return;
    var ctx = cv.getContext('2d'), W = 1000;
    var D = PP.DATA;
    var img = new Image(), url = null;
    var opts = { crown: true, bow: true, tartan: true };
    var seed = 1;
    var rnd = function (n) { var x = Math.sin(seed * 9301 + n * 49297) * 233280; return x - Math.floor(x); };
    var title = $('#cv-title'), nm = $('#cv-name'), msg = $('#cv-msg');
    var BOWD = (ST.bow.inner.match(/d="([^"]+)"/g) || []).map(function (m) { return m.slice(3, -1); });
    var CROWN = 'M3 18h18l1-11-5 4-5-7-5 7-5-4zM4 20h16v2.5H4z';

    function tartanPattern() {
      var c = document.createElement('canvas'); c.width = c.height = 120;
      var g = c.getContext('2d');
      g.fillStyle = '#8f1626'; g.fillRect(0, 0, 120, 120);
      g.fillStyle = 'rgba(14,20,60,.8)'; g.fillRect(0, 30, 120, 22); g.fillRect(30, 0, 22, 120);
      g.fillStyle = 'rgba(245,234,221,.85)'; g.fillRect(0, 82, 120, 4); g.fillRect(82, 0, 4, 120);
      g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 60, 120, 12); g.fillRect(60, 0, 12, 120);
      return ctx.createPattern(c, 'repeat');
    }
    function drawCover(im, x, y, w, h, zoom, ox, oy, rot) {
      var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
      var sc = Math.max(w / iw, h / ih) * zoom;
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
      ctx.translate(x + w / 2 + ox, y + h / 2 + oy); ctx.rotate(rot);
      ctx.drawImage(im, -iw * sc / 2, -ih * sc / 2, iw * sc, ih * sc);
      ctx.restore();
    }
    function render() {
      ctx.clearRect(0, 0, W, W);
      /* cobalt wall */
      var g = ctx.createLinearGradient(0, 0, W, W); g.addColorStop(0, '#22408a'); g.addColorStop(1, '#14275f');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, W);
      /* four cubby boxes */
      var m = 70, gap = 34, cell = (W - m * 2 - gap) / 2;
      for (var i = 0; i < 4; i++) {
        var x = m + (i % 2) * (cell + gap), y = m + Math.floor(i / 2) * (cell + gap) - 8;
        ctx.fillStyle = '#0f1d4a'; ctx.fillRect(x - 8, y - 8, cell + 16, cell + 16);
        var zoom = 1 + rnd(i * 3 + 1) * 0.6, ox = (rnd(i * 3 + 2) - 0.5) * 120, oy = (rnd(i * 3 + 3) - 0.5) * 120, rot = (rnd(i * 5 + 9) - 0.5) * 0.18;
        drawCover(img, x, y, cell, cell, zoom, ox, oy, rot);
        /* each frame gets its own tint so it feels like four takes */
        ctx.save(); ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = ['rgba(255,214,214,.55)', 'rgba(214,224,255,.5)', 'rgba(255,240,226,.5)', 'rgba(255,205,215,.55)'][i];
        ctx.fillRect(x, y, cell, cell); ctx.restore();
        var sh = ctx.createLinearGradient(x, y, x, y + cell);
        sh.addColorStop(0, 'rgba(0,0,0,.45)'); sh.addColorStop(.18, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.25)');
        ctx.fillStyle = sh; ctx.fillRect(x, y, cell, cell);
      }
      /* tartan frame */
      if (opts.tartan) {
        ctx.save(); ctx.fillStyle = tartanPattern();
        ctx.beginPath(); ctx.rect(0, 0, W, W); ctx.rect(34, 34, W - 68, W - 68);
        ctx.fill('evenodd'); ctx.restore();
        ctx.strokeStyle = '#f5eadd'; ctx.lineWidth = 6; ctx.strokeRect(34, 34, W - 68, W - 68);
      }
      /* title plate */
      var t = (title.value || 'Fancy That').trim(), n = (nm.value || '').trim();
      ctx.save();
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      var fs = 118; ctx.font = 'italic 700 ' + fs + 'px "Bodoni Moda", Georgia, serif';
      while (ctx.measureText(t).width > W - 200 && fs > 40) { fs -= 4; ctx.font = 'italic 700 ' + fs + 'px "Bodoni Moda", Georgia, serif'; }
      ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(20,10,30,.85)'; ctx.lineJoin = 'round';
      ctx.strokeText(t, W / 2, W - 120); ctx.fillStyle = '#f5eadd'; ctx.fillText(t, W / 2, W - 120);
      if (n) { ctx.font = '500 34px "DM Mono", monospace'; ctx.fillStyle = '#f5eadd'; ctx.strokeStyle = 'rgba(20,10,30,.8)'; ctx.lineWidth = 8; var nn = n.toUpperCase().split('').join(' '); ctx.strokeText(nn, W / 2, W - 70); ctx.fillText(nn, W / 2, W - 70); }
      ctx.restore();
      /* stickers */
      if (opts.crown) { ctx.save(); ctx.translate(W / 2 - 78, 6); ctx.scale(7, 7); ctx.rotate(-.04); ctx.fillStyle = '#e8c36a'; ctx.strokeStyle = '#3a2a08'; ctx.lineWidth = .35; var cp = new Path2D(CROWN); ctx.fill(cp); ctx.stroke(cp); ctx.restore(); }
      if (opts.bow) { ctx.save(); ctx.translate(W - 250, 30); ctx.rotate(.22); ctx.scale(1.15, 1.15); ctx.fillStyle = '#ba3a63'; ctx.strokeStyle = '#4f1530'; ctx.lineWidth = 3; BOWD.forEach(function (d) { var pth = new Path2D(d); ctx.fill(pth); ctx.stroke(pth); }); ctx.restore(); }
    }
    function load(src, note) {
      img = new Image();
      img.onload = function () { render(); if (note) msg.textContent = note; };
      img.onerror = function () { msg.textContent = 'That file could not be read as a picture.'; };
      img.src = src;
    }
    $('#cv-file').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      if (!/^image\//.test(f.type)) { msg.textContent = 'Please choose an image file.'; return; }
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(f);
      load(url, 'Looking good. Shuffle the frames until you like the crops, then save.');
    });
    [title, nm].forEach(function (el) { el.addEventListener('input', render); });
    $$('[data-cv]').forEach(function (b) {
      b.addEventListener('click', function () { var k = b.dataset.cv; opts[k] = !opts[k]; b.setAttribute('aria-pressed', opts[k] ? 'true' : 'false'); render(); });
    });
    $('#cv-shuffle').addEventListener('click', function () { seed = Math.floor(Math.random() * 1e6); render(); });
    $('#cv-save').addEventListener('click', function () {
      try {
        cv.toBlob(function (blob) {
          if (!blob) { PP.toast('Could not save that picture.'); return; }
          var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'my-fancy-that-cover.png';
          document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
          PP.toast('Saved my-fancy-that-cover.png');
        }, 'image/png');
      } catch (e) { PP.toast('Saving is not supported in this browser.'); }
    });
    PP.onLeave(function () { if (url) URL.revokeObjectURL(url); });
    var go = function () { load('assets/images/collage-red-crown.jpg'); };
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('italic 700 40px "Bodoni Moda"'), document.fonts.load('500 20px "DM Mono"')]).then(go, go); else go();
  }

  /* ---------- song for your mood ---------- */
  function mood() {
    var host = $('#mood-chips'), out = $('#mood-out'); if (!host) return;
    var M = [
      ['Getting ready to go out', 'fancy-that-tonight', 'Club-ready from the first beat. Good for doing your eyeliner to.'],
      ['Main character energy', 'fancy-that-illegal', 'The opener, swaggering and bright.'],
      ['Late bus home', 'to-hell-with-it-noticed-i-cried', 'Hushed, short and made for headphones.'],
      ['Heartbreak, but make it a banger', 'to-hell-with-it-pain', 'Sad lyrics over breakbeats. The classic combination.'],
      ['Texting someone far away', 'fancy-that-stateside', 'A transatlantic crush in under three minutes.'],
      ['Need 24 seconds of calm', 'fancy-that-intermission', 'The shortest song in the archive. Breathe.'],
      ['Missing being nineteen', 'to-hell-with-it-nineteen', 'The longest song on the first tape, and the most wistful.'],
      ['Dancing in the kitchen', 'fancy-that-stars', 'Glittery and light on its feet.']
    ];
    host.innerHTML = M.map(function (m, i) { return '<button type="button" class="chip" data-m="' + i + '" aria-pressed="false">' + PP.esc(m[0]) + '</button>'; }).join('');
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-m]'); if (!b) return;
      var m = M[+b.dataset.m], s = PP.song(m[1]);
      $$('[data-m]', host).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      out.innerHTML = '<p class="mood__pick">' + PP.esc(s.title) + '</p><p class="mono">' + PP.esc(s.releaseTitle) + ' &middot; ' + s.year + '</p><p>' + PP.esc(m[2]) + '</p>';
      out.classList.remove('is-in'); void out.offsetWidth; out.classList.add('is-in');
      PP.player.playSong(s.id, 'all');
      if (PP.burst) PP.burst(e.clientX, e.clientY, 8);
    });
  }

  PP.pages.play = function () { studio(); memory(); mood(); quiz(); spin(); };
  PP.pages.make = function () { cover(); };
})();
