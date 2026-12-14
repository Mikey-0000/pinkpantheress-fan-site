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
  var COLORS = [['Hot pink', '#F02B87'], ['Red', '#C9182C'], ['Cobalt', '#1D3FA6'], ['Cream', '#FFF5F0'], ['Baby pink', '#F5B6D2'], ['Black', '#171319']];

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

  PP.pages.play = function () { studio(); memory(); };
})();
