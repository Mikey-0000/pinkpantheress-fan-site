/* more3.js: type picker, living tartan, lace dividers, stage lights, sticker book, scrapbook, polaroid wall, film strip, flip-through zine */
(function () {
  'use strict';
  var PP = window.PP; if (!PP || !PP.kit) return;
  var K = PP.kit, $ = PP.$, $$ = PP.$$, esc = PP.esc, D = PP.DATA, store = K.store, wrap = K.wrap;
  var embedded = document.documentElement.classList.contains('is-embed');
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cleanups = [];
  PP.onLeave && PP.onLeave(function () { while (cleanups.length) try { cleanups.pop()(); } catch (e) { /* ignore */ } });
  function later(fn) { cleanups.push(fn); }
  var root = document.documentElement;

  /* ---------- type picker ---------- */
  var TYPES = [['sweet', 'Sweet'], ['classic', 'Classic'], ['y2k', 'Y2K']];
  function curType() { return root.getAttribute('data-type') || 'sweet'; }
  function syncType() { var t = TYPES.filter(function (x) { return x[0] === curType(); })[0] || TYPES[0]; $$('#type-btn').forEach(function (b) { b.textContent = 'Type: ' + t[1]; }); }
  if (!embedded) {
    document.addEventListener('click', function (e) {
      if (!e.target.closest || !e.target.closest('#type-btn')) return;
      var i = 0; TYPES.forEach(function (x, k) { if (x[0] === curType()) i = k; }); var n = TYPES[(i + 1) % TYPES.length];
      root.setAttribute('data-type', n[0]); try { localStorage.setItem('pp.type', n[0]); } catch (x) { /* ignore */ } syncType(); PP.toast('Type: ' + n[1]);
    });
    syncType(); setTimeout(syncType, 400);
  }

  /* ---------- living tartan ---------- */
  var live = { on: false, cv: null, raf: 0, pulse: 0 };
  function startLive() {
    if (live.on || embedded) return; live.on = true; root.classList.add('has-live');
    var cv = document.createElement('canvas'); cv.id = 'live-bg'; cv.setAttribute('aria-hidden', 'true'); document.body.insertBefore(cv, document.body.firstChild); live.cv = cv;
    var g = cv.getContext('2d'), pat = g.createPattern(K.tile(220, K.PRESETS.fancy, 1), 'repeat'), t0 = performance.now(), last = 0, w = 0, h = 0;
    function size() { w = Math.ceil(window.innerWidth / 2); h = Math.ceil(window.innerHeight / 2); cv.width = w; cv.height = h; pat = g.createPattern(K.tile(110, K.PRESETS.fancy, 1), 'repeat'); }
    size(); window.addEventListener('resize', size); live.size = size;
    function frame(now) {
      live.raf = requestAnimationFrame(frame); if (now - last < 33 || document.hidden) return; last = now;
      var t = (now - t0) / 1000, pl = PP.player && PP.player.isPlaying && PP.player.isPlaying(); live.pulse += ((pl ? 1 : 0) - live.pulse) * .05;
      var amp = reduced ? 0 : 1, sc = 1 + (pl ? .04 * Math.sin(t * 4.4) * live.pulse : 0) * amp;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
      g.save(); g.translate(w / 2, h / 2); g.scale(sc, sc); g.translate(-w / 2 - (t * 6 * amp) % 110, -h / 2 - (t * 4 * amp) % 110); g.fillStyle = pat; g.fillRect(-110, -110, w + 330, h + 330); g.restore();
      var gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, Math.max(w, h) * .7); gr.addColorStop(0, 'rgba(245,234,221,0)'); gr.addColorStop(1, 'rgba(245,234,221,.55)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
    live.raf = requestAnimationFrame(frame);
  }
  function stopLive() { if (!live.on) return; live.on = false; cancelAnimationFrame(live.raf); window.removeEventListener('resize', live.size); if (live.cv) live.cv.remove(); live.cv = null; root.classList.remove('has-live'); }
  function syncLive() { $$('#live-btn').forEach(function (b) { b.setAttribute('aria-pressed', live.on ? 'true' : 'false'); b.textContent = live.on ? 'Living tartan: on' : 'Living tartan'; }); }
  if (!embedded) {
    document.addEventListener('click', function (e) {
      if (!e.target.closest || !e.target.closest('#live-btn')) return;
      if (live.on) stopLive(); else startLive(); try { localStorage.setItem('pp.live', live.on ? '1' : '0'); } catch (x) { /* ignore */ } syncLive(); PP.toast(live.on ? 'Living tartan on.' : 'Living tartan off.');
    });
    try { if (localStorage.getItem('pp.live') === '1') startLive(); } catch (e) { /* ignore */ }
    syncLive(); setTimeout(syncLive, 400);
  }

  /* ---------- lace dividers + stage lights, on every page ---------- */
  function decorate() {
    var page = $('#page'); if (!page) return;
    $$('.lace', page).forEach(function (l) { l.remove(); });
    var secs = $$(':scope > section, :scope > div > section', page).filter(function (s) { return !s.classList.contains('hero') && !s.classList.contains('pagehead'); });
    secs.forEach(function (s, i) { if (i === 0 && !s.previousElementSibling) return; var d = document.createElement('div'); d.className = 'lace'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<i></i>'; s.parentNode.insertBefore(d, s); });
    var hb = $('.hero__bg', page); if (hb && !$('.stage', hb)) { var st = document.createElement('div'); st.className = 'stage'; st.setAttribute('aria-hidden', 'true'); st.innerHTML = '<i></i><i></i><i></i>'; hb.appendChild(st); }
  }
  /* ---------- stickers ---------- */
  var INK = '#2a1018', ST = function (inner) { return '<svg viewBox="0 0 100 100" aria-hidden="true" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">' + inner + '</svg>'; };
  var SHAPES = {
    bow: ST('<path fill="#ba3a63" d="M50 52C34 22 6 24 8 50c2 27 28 28 42 2zM50 52c16-30 44-28 42-2-2 27-28 28-42 2z"/><rect x="42" y="42" width="16" height="20" rx="6" fill="#e3b7c2"/>'),
    heart: ST('<path fill="#d8344f" d="M50 86C8 56 10 20 32 18c10-1 16 6 18 12 2-6 8-13 18-12 22 2 24 38-18 68z"/><path fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4" d="M26 32c2-5 6-7 10-6"/>'),
    star: ST('<path fill="#f2c94c" d="M50 8l12 28 30 3-23 20 7 30-26-16-26 16 7-30L8 39l30-3z"/>'),
    sparkle: ST('<path fill="#9bb7ff" d="M50 4C55 36 64 46 96 50 64 54 55 64 50 96 45 64 36 54 4 50 36 46 45 36 50 4z"/>'),
    crown: ST('<path fill="#f2c94c" d="M14 78L8 30l26 20 16-30 16 30 26-20-6 48z"/><circle cx="50" cy="58" r="5" fill="#ba3a63"/><circle cx="28" cy="62" r="4" fill="#ba3a63"/><circle cx="72" cy="62" r="4" fill="#ba3a63"/>'),
    cherry: ST('<path fill="none" d="M34 64C36 40 46 22 62 12M68 66C64 44 62 28 62 12"/><path fill="#5aa05a" d="M62 12c10-4 22-2 28 6-10 4-22 4-28-6z"/><circle cx="32" cy="72" r="18" fill="#c8203c"/><circle cx="68" cy="74" r="18" fill="#c8203c"/>'),
    flower: ST('<g fill="#f5b6cc"><circle cx="50" cy="24" r="16"/><circle cx="76" cy="44" r="16"/><circle cx="66" cy="74" r="16"/><circle cx="34" cy="74" r="16"/><circle cx="24" cy="44" r="16"/></g><circle cx="50" cy="50" r="12" fill="#f2c94c"/>'),
    kiss: ST('<path fill="#c2294a" d="M8 52C24 30 40 34 50 42c10-8 26-12 42 10-16 26-68 26-84 0z"/><path fill="none" stroke="#fff" stroke-opacity=".55" d="M22 50c8-6 16-6 24 0"/>'),
    vinyl: ST('<circle cx="50" cy="50" r="42" fill="#17121a"/><circle cx="50" cy="50" r="28" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2"/><circle cx="50" cy="50" r="15" fill="#ba3a63"/><circle cx="50" cy="50" r="3" fill="#f5eadd"/>'),
    cup: ST('<path fill="#f5eadd" d="M16 36h58v20c0 16-12 28-29 28S16 72 16 56z"/><path fill="none" d="M74 42h8c8 0 8 18-4 18h-6"/><path fill="#ba3a63" stroke="none" d="M16 44h58v6H16z"/><path fill="none" d="M30 18c-4 6 4 8 0 14M46 16c-4 6 4 8 0 14"/>'),
    butterfly: ST('<path fill="#8fb4f2" d="M50 50C34 14 6 20 12 46c4 14 20 12 38 4zM50 50c16-36 44-30 38-4-4 14-20 12-38 4z"/><path fill="#f5b6cc" d="M50 52C36 82 18 84 22 70c2-10 14-16 28-18zM50 52c14 30 32 32 28 18-2-10-14-16-28-18z"/><path d="M50 30v44"/>'),
    tape: ST('<rect x="8" y="22" width="84" height="56" rx="8" fill="#f5eadd"/><rect x="18" y="30" width="64" height="22" rx="3" fill="#ba3a63"/><circle cx="34" cy="64" r="8" fill="#17121a"/><circle cx="66" cy="64" r="8" fill="#17121a"/>'),
    moon: ST('<path fill="#f2d88a" d="M70 10C40 12 20 34 24 62c4 26 34 36 58 22C54 80 44 50 70 10z"/>'),
    cloud: ST('<path fill="#fff" d="M26 72c-14 0-18-20-4-24 0-16 22-22 30-8 10-8 28 2 24 16 14 0 14 16 0 16z"/>'),
    phone: ST('<rect x="26" y="8" width="48" height="84" rx="4" fill="#d8212b"/><rect x="34" y="18" width="32" height="26" fill="#cfe4f5"/><rect x="34" y="50" width="32" height="26" fill="#cfe4f5"/><path d="M50 18v58M34 31h32M34 63h32" stroke-width="2.5"/>'),
    tower: ST('<path fill="#d8c08a" d="M38 92V40l12-30 12 30v52z"/><circle cx="50" cy="50" r="10" fill="#fff"/><path fill="none" d="M50 44v7l5 3"/><path fill="#8a6a40" d="M44 20h12l-6-14z"/>')
  };
  var FREE = ['bow', 'heart', 'star', 'sparkle'];
  var STK = [
    { id: 'crown', name: 'Crowned', how: 'Visit the site for the first time.' },
    { id: 'vinyl', name: 'Needle drop', how: 'Play a song in the player.' },
    { id: 'phone', name: 'Page turner', how: 'Visit all nine pages.' },
    { id: 'moon', name: 'Night owl', how: 'Switch on Night mode.' },
    { id: 'flower', name: 'Little maker', how: 'Save any picture from the Make page.' },
    { id: 'tape', name: 'Beat maker', how: 'Press play on the Sound pad.' },
    { id: 'cherry', name: 'Bingo!', how: 'Get a line on Video bingo.' },
    { id: 'cup', name: 'Daily habit', how: 'Answer the daily challenge.' },
    { id: 'tower', name: 'Time traveller', how: 'Use the "Fly through the years" slider.' },
    { id: 'butterfly', name: 'Crate digger', how: 'Drop a record from the crate onto the turntable.' },
    { id: 'kiss', name: 'Desktop dweller', how: 'Open Desktop mode.' },
    { id: 'cloud', name: 'Secret word', how: 'Type "fancy" anywhere on a page.' }
  ];
  function got() { return store('pp.stk') || []; }
  function unlock(id) {
    var a = got(); if (a.indexOf(id) > -1) return; a.push(id); store('pp.stk', a);
    var s = STK.filter(function (x) { return x.id === id; })[0]; if (s) PP.toast('New sticker: ' + s.name + '!');
    document.dispatchEvent(new CustomEvent('pp:sticker', { detail: id })); renderBook(id);
  }
  function renderBook(fresh) {
    var grid = $('#sb-grid'); if (!grid) return; var a = got();
    grid.innerHTML = STK.map(function (s) { var on = a.indexOf(s.id) > -1; return '<li class="sbook__s' + (on ? '' : ' is-locked') + (fresh === s.id ? ' is-new' : '') + '">' + SHAPES[s.id] + '<b>' + (on ? esc(s.name) : '???') + '</b><span>' + esc(s.how) + '</span></li>'; }).join('');
    $('#sb-count').textContent = a.length + ' of ' + STK.length + ' collected';
  }
  wrap('lore', function () { renderBook(); });
  /* unlock hooks */
  if (!embedded) {
    unlock('crown');
    document.addEventListener('pp:player', function (e) { if (e.detail && e.detail.playing) unlock('vinyl'); });
    document.addEventListener('pp:saved', function () { unlock('flower'); });
    document.addEventListener('click', function (e) {
      var t = e.target; if (!t.closest) return;
      if (t.closest('#night-btn')) setTimeout(function () { if (root.getAttribute('data-mode') === 'night') unlock('moon'); }, 50);
      if (t.closest('#pad-play')) setTimeout(function () { var b = $('#pad-play'); if (b && b.getAttribute('aria-pressed') === 'true') unlock('tape'); }, 100);
      if (t.closest('.bng__c')) setTimeout(function () { if ($('.bng__c.is-win')) unlock('cherry'); }, 60);
      if (t.closest('.dly__opts .eq__opt')) setTimeout(function () { unlock('cup'); }, 80);
      if (t.closest('#cr-drop,.crate__rec.is-front')) unlock('butterfly');
      if (t.closest('#desk-btn')) unlock('kiss');
    });
    document.addEventListener('input', function (e) { if (e.target && e.target.id === 'evo-range') unlock('tower'); });
    var buf = ''; document.addEventListener('keydown', function (e) { if (e.key && e.key.length === 1 && !/input|textarea/i.test((e.target.tagName || ''))) { buf = (buf + e.key.toLowerCase()).slice(-5); if (buf === 'fancy') unlock('cloud'); } });
    var seen = store('pp.visited') || [];
    var NAMES = ['home', 'discography', 'songs', 'gallery', 'about', 'lore', 'play', 'make', 'feed'];
    NAMES.forEach(function (n) { wrap(n, function () { if (seen.indexOf(n) < 0) { seen.push(n); store('pp.visited', seen); } if (NAMES.every(function (x) { return seen.indexOf(x) > -1; })) unlock('phone'); decorate(); }); });
  }

  /* ---------- scrapbook (Home) ---------- */
  wrap('home', function () {
    var board = $('#sc-board'); if (!board) return;
    var G = D.gallery, byS = function (s) { return G.filter(function (g) { return g.src === s; })[0]; };
    var PH = ['assets/images/collage-red-crown.jpg', 'assets/images/collage-big-ben.jpg', 'assets/album-art/fancy-that-cover.jpg', 'assets/album-art/to-hell-with-it.jpg'].filter(byS);
    var MORE = [['assets/images/copper-hair-white-wall.jpg', 62, 34, 19, 5], ['assets/images/braids-in-the-garden.jpg', 80, 40, 18, -5], ['assets/images/holographic-curtain-tartan.jpg', 40, 38, 18, -4], ['assets/images/plaid-suit-red-wall.jpg', 2, 36, 18, 4], ['assets/images/pink-bokeh-sitting.jpg', 24, 30, 17, -3]].filter(function (m) { return byS(m[0]); });
    var CUT = 'assets/images/lace-tights-cutout.webp', seq = 0, items = store('pp.scrap');
    function defaults() {
      var pos = [[4, 8, 22, -6], [28, 4, 20, 4], [50, 10, 22, -3], [74, 6, 20, 6], [16, 46, 20, 3]], a = [];
      PH.forEach(function (s, i) { var p = pos[i % pos.length]; a.push({ id: 'p' + (seq++), t: 'photo', src: s, cap: (byS(s).title || '').split(':')[0].slice(0, 22), x: p[0], y: p[1], w: p[2], r: p[3] }); });
      a.push({ id: 'n' + (seq++), t: 'note', text: 'fancy that', x: 44, y: 56, w: 18, r: -5 });
      [['crown', 42, 4], ['bow', 70, 52], ['heart', 8, 70], ['star', 86, 78]].forEach(function (s) { a.push({ id: 's' + (seq++), t: 'sticker', k: s[0], x: s[1], y: s[2], w: 11, r: Math.round(Math.random() * 20 - 10) }); });
      a[a.length - 4].k = 'bow'; a[a.length - 4].x = 42;
      a.push({ id: 'c' + (seq++), t: 'cut', src: CUT, ratio: .3961, x: 6, y: 62, w: 52, r: -3, z: 3 });
      return a;
    }
    if (!items || !items.length) items = defaults(); seq = items.length + 50;
    if ((store('pp.scrapv') || 0) < 3) {
      items = items.filter(function (z) { return !(z.src && /storm-picket-fence/.test(z.src)); });
      MORE.forEach(function (m) { if (!items.some(function (z) { return z.src === m[0]; })) items.push({ id: 'p' + (seq++), t: 'photo', src: m[0], cap: (byS(m[0]).title || '').split(':')[0].slice(0, 22), x: m[1], y: m[2], w: m[3], r: m[4] }); });
      store('pp.scrapv', 3); store('pp.scrap', items);
    }
    if ((store('pp.scrapv') || 0) < 2) { if (!items.some(function (z) { return z.t === 'cut'; })) items.push({ id: 'c' + (seq++), t: 'cut', src: CUT, ratio: .3961, x: 6, y: 62, w: 52, r: -3, z: 3 }); store('pp.scrapv', 2); store('pp.scrap', items); }
    function save() { store('pp.scrap', items); }
    function html(it) {
      var inner = it.t === 'cut' ? '<img src="' + esc(it.src) + '" alt="" draggable="false">' : it.t === 'photo' ? '<img src="' + esc(it.src) + '" alt="" draggable="false"><b>' + esc(it.cap) + '</b>' : it.t === 'note' ? esc(it.text) : SHAPES[it.k] || '';
      return '<div class="sc sc--' + it.t + '" data-id="' + it.id + '" tabindex="0" role="group" aria-label="' + esc(it.t === 'cut' ? 'cut-out photo' : it.t === 'photo' ? it.cap : it.t === 'note' ? it.text : it.k + ' sticker') + '" style="left:' + it.x + '%;top:' + it.y + '%;width:' + it.w + '%;rotate:' + it.r + 'deg;z-index:' + (it.z || 1) + '">' + inner + '<span class="sc__ctl"><button type="button" data-a="rot" aria-label="Rotate">&#8635;</button><button type="button" data-a="del" aria-label="Remove">&times;</button></span></div>';
    }
    function paint() { board.innerHTML = items.map(html).join(''); }
    function trayPaint() {
      var a = got(), tray = $('#sc-tray');
      tray.innerHTML = '<span class="mono">Add:</span>' + FREE.concat(STK.map(function (s) { return s.id; })).map(function (k) { var ok = FREE.indexOf(k) > -1 || a.indexOf(k) > -1; return '<button type="button" class="chip" data-k="' + k + '"' + (ok ? '' : ' disabled title="Earn this in the sticker book on the Lore page"') + '>' + k + '</button>'; }).join('') + '<button type="button" class="chip" data-cutout="1">cut-out</button><button type="button" class="chip" data-note="1">note</button>';
    }
    var top = 10;
    function front(it) { it.z = ++top; }
    var drag = null;
    board.addEventListener('pointerdown', function (e) {
      var b = e.target.closest('.sc__ctl button');
      if (b) { var el0 = b.closest('.sc'), it0 = items.filter(function (z) { return z.id === el0.dataset.id; })[0]; if (b.dataset.a === 'del') items = items.filter(function (z) { return z !== it0; }); else it0.r = (it0.r + 15) % 360; save(); paint(); e.stopPropagation(); e.preventDefault(); return; }
      var el = e.target.closest('.sc'); if (!el) { $$('.sc.is-sel', board).forEach(function (s) { s.classList.remove('is-sel'); }); return; }
      var it = items.filter(function (z) { return z.id === el.dataset.id; })[0], r = board.getBoundingClientRect();
      front(it); el.style.zIndex = it.z; drag = { el: el, it: it, sx: e.clientX, sy: e.clientY, ox: it.x, oy: it.y, moved: false, r: r };
      try { el.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } el.classList.add('is-drag');
    });
    board.addEventListener('pointermove', function (e) {
      if (!drag) return; var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      drag.it.x = Math.max(-2, Math.min(96, drag.ox + dx / drag.r.width * 100)); drag.it.y = Math.max(-2, Math.min(94, drag.oy + dy / drag.r.height * 100));
      drag.el.style.left = drag.it.x + '%'; drag.el.style.top = drag.it.y + '%';
    });
    function end() { if (!drag) return; drag.el.classList.remove('is-drag'); if (!drag.moved) { var was = drag.el.classList.contains('is-sel'); $$('.sc.is-sel', board).forEach(function (s) { s.classList.remove('is-sel'); }); if (!was) drag.el.classList.add('is-sel'); } else save(); drag = null; }
    board.addEventListener('pointerup', end); board.addEventListener('pointercancel', end);
    board.addEventListener('keydown', function (e) { var el = e.target.closest && e.target.closest('.sc'); if (!el) return; var it = items.filter(function (z) { return z.id === el.dataset.id; })[0], st = e.shiftKey ? 5 : 1.5, h = true;
      if (e.key === 'ArrowLeft') it.x -= st; else if (e.key === 'ArrowRight') it.x += st; else if (e.key === 'ArrowUp') it.y -= st; else if (e.key === 'ArrowDown') it.y += st; else if (e.key === 'r') it.r += 15; else if (e.key === 'Delete' || e.key === 'Backspace') items = items.filter(function (z) { return z !== it; }); else h = false;
      if (h) { e.preventDefault(); save(); paint(); var n = $('[data-id="' + it.id + '"]', board); if (n) n.focus(); } });
    $('#sc-tray').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return; var it;
      if (b.dataset.cutout) it = { id: 'c' + (seq++), t: 'cut', src: CUT, ratio: .3961, x: 20 + Math.random() * 20, y: 40 + Math.random() * 25, w: 46, r: Math.round(Math.random() * 10 - 5) };
      else if (b.dataset.note) it = { id: 'n' + (seq++), t: 'note', text: ['fancy that', 'tonight', 'to hell with it', 'bows only', 'pain', 'so cute'][Math.floor(Math.random() * 6)], x: 30 + Math.random() * 30, y: 30 + Math.random() * 30, w: 18, r: Math.round(Math.random() * 16 - 8) };
      else it = { id: 's' + (seq++), t: 'sticker', k: b.dataset.k, x: 30 + Math.random() * 40, y: 25 + Math.random() * 40, w: 11, r: Math.round(Math.random() * 30 - 15) };
      front(it); items.push(it); save(); paint(); $('#sc-msg').textContent = 'Added. Drag it into place.';
    });
    $('#sc-shuffle').addEventListener('click', function () { items.forEach(function (it) { it.x = 2 + Math.random() * 78; it.y = 2 + Math.random() * 70; it.r = Math.round(Math.random() * 24 - 12); front(it); }); save(); paint(); });
    $('#sc-reset').addEventListener('click', function () { store('pp.scrap', null); seq = 0; items = defaults(); seq = 100; save(); paint(); $('#sc-msg').textContent = 'Board reset.'; });

    /* save the board as a picture */
    function snap() {
      var r = board.getBoundingClientRect(), W = 1600, H = Math.round(W * r.height / r.width), k = W / r.width, cv = document.createElement('canvas'); cv.width = W; cv.height = H; var g = cv.getContext('2d');
      var pending = 0, jobs = [];
      g.fillStyle = '#f1e4d4'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(168,25,43,.07)'; for (var i = 0; i < W; i += 56 * k / 2) { g.fillRect(i, 0, 28 * k / 2, H); } g.fillStyle = 'rgba(28,53,120,.07)'; for (var j = 0; j < H; j += 56 * k / 2) { g.fillRect(0, j, W, 28 * k / 2); }
      var sorted = items.slice().sort(function (a, b) { return (a.z || 1) - (b.z || 1); });
      function done() { if (--pending > 0) return; sorted.forEach(function (it) { var fn = jobs[it.id]; if (fn) fn(); }); g.lineWidth = 12; g.strokeStyle = '#1a1418'; g.strokeRect(6, 6, W - 12, H - 12); g.fillStyle = 'rgba(26,20,24,.7)'; g.font = '500 22px "DM Mono", monospace'; g.textAlign = 'right'; g.fillText('pp.archive · unofficial fan scrapbook', W - 28, H - 24); share(cv); }
      var fam = function () { return getComputedStyle(root).getPropertyValue('--hand').split(',')[0].replace(/["']/g, '').trim() || 'Reenie Beanie'; };
      jobs = {}; pending = 1;
      sorted.forEach(function (it) {
        var x = it.x / 100 * W, y = it.y / 100 * H, w = it.w / 100 * W, rot = it.r * Math.PI / 180;
        if (it.t === 'cut') { pending++; var ch = w * (it.ratio || .4); K.loadImg(it.src, function (im) { jobs[it.id] = function () { g.save(); g.translate(x + w / 2, y + ch / 2); g.rotate(rot); g.shadowColor = 'rgba(26,20,24,.45)'; g.shadowOffsetX = 8; g.shadowOffsetY = 10; g.shadowBlur = 8; g.drawImage(im, -w / 2, -ch / 2, w, ch); g.restore(); }; done(); }, function () { done(); }); }
        else if (it.t === 'photo') { pending++; var hh = w * 1.085; K.loadImg(it.src, function (im) { jobs[it.id] = function () { g.save(); g.translate(x + w / 2, y + hh / 2); g.rotate(rot); g.shadowColor = 'rgba(26,20,24,.6)'; g.shadowOffsetX = 8; g.shadowOffsetY = 9; g.fillStyle = '#fff'; g.fillRect(-w / 2, -hh / 2, w, hh); g.shadowColor = 'transparent'; g.lineWidth = 4; g.strokeStyle = '#1a1418'; g.strokeRect(-w / 2, -hh / 2, w, hh); K.cover(g, im, -w / 2 + w * .035, -hh / 2 + w * .035, w * .93, w * .93, 1); g.fillStyle = '#521a2e'; g.textAlign = 'center'; g.font = '400 ' + Math.round(w * .11) + 'px "' + fam() + '", cursive'; g.fillText(it.cap || '', 0, hh / 2 - w * .035); g.fillStyle = 'rgba(227,183,194,.85)'; g.fillRect(-w * .17, -hh / 2 - 12, w * .34, 24); g.restore(); }; done(); }, function () { done(); }); }
        else if (it.t === 'sticker') { pending++; var img = new Image(); img.onload = function () { jobs[it.id] = function () { g.save(); g.translate(x + w / 2, y + w / 2); g.rotate(rot); g.shadowColor = 'rgba(26,20,24,.35)'; g.shadowOffsetX = 4; g.shadowOffsetY = 5; g.drawImage(img, -w / 2, -w / 2, w, w); g.restore(); }; done(); }; img.onerror = function () { done(); }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent((SHAPES[it.k] || '').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" ')); }
        else { var nh = w * .5; jobs[it.id] = function () { g.save(); g.translate(x + w / 2, y + nh / 2); g.rotate(rot); g.shadowColor = 'rgba(26,20,24,.5)'; g.shadowOffsetX = 6; g.shadowOffsetY = 7; g.fillStyle = '#fff7a8'; g.fillRect(-w / 2, -nh / 2, w, nh); g.shadowColor = 'transparent'; g.fillStyle = '#521a2e'; g.textAlign = 'center'; g.textBaseline = 'middle'; var fs = nh * .5; g.font = '400 ' + fs + 'px "' + fam() + '", cursive'; while (g.measureText(it.text).width > w * .88 && fs > 12) { fs -= 2; g.font = '400 ' + fs + 'px "' + fam() + '", cursive'; } g.fillText(it.text, 0, 4); g.restore(); }; }
      });
      if (document.fonts && document.fonts.load) document.fonts.load('400 30px "Reenie Beanie"').then(done, done); else done();
    }
    function share(cv) {
      cv.toBlob(function (blob) {
        if (!blob) { PP.toast('Could not save that picture.'); return; }
        var file; try { file = new File([blob], 'my-scrapbook.png', { type: 'image/png' }); } catch (e) { file = null; }
        if (wantShare && file && navigator.canShare && navigator.canShare({ files: [file] })) { wantShare = false; navigator.share({ files: [file], title: 'My pp.archive scrapbook' }).catch(function () { /* cancelled */ }); return; }
        wantShare = false; var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'my-scrapbook.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); PP.toast('Saved my-scrapbook.png'); $('#sc-msg').textContent = 'Saved my-scrapbook.png.'; document.dispatchEvent(new CustomEvent('pp:saved', { detail: 'my-scrapbook.png' }));
      }, 'image/png');
    }
    var wantShare = false;
    $('#sc-save').addEventListener('click', function () { wantShare = false; snap(); });
    try { var probe = new File([new Blob(['x'])], 'x.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [probe] })) { var sb = $('#sc-share'); sb.hidden = false; sb.addEventListener('click', function () { wantShare = true; snap(); }); } } catch (e) { /* ignore */ }
    paint(); trayPaint();
    var onS = function () { trayPaint(); }; document.addEventListener('pp:sticker', onS); later(function () { document.removeEventListener('pp:sticker', onS); });
  });

  /* ---------- polaroid wall + film strip (Gallery) ---------- */
  wrap('gallery', function () {
    var G = D.gallery.slice(0, 28), pb = $('#pol-board');
    if (pb) {
      pb.innerHTML = G.slice(0, 12).map(function (g, i) {
        var r = ((i * 37) % 11) - 5;
        return '<button type="button" class="pol__c" style="--r:' + r + 'deg" aria-label="' + esc(g.title) + ': flip to read about it"><span class="pol__pin"></span><span class="pol__in"><span class="pol__f"><img src="' + esc(g.src) + '" alt="" loading="lazy" decoding="async"><b>' + esc((g.title || '').split(':')[0]) + '</b></span><span class="pol__k"><b>' + esc(g.title) + '</b><span>' + esc(g.note || '') + '</span></span></span></button>';
      }).join('');
      pb.addEventListener('click', function (e) { var c = e.target.closest('.pol__c'); if (c) c.classList.toggle('is-flip'); });
    }
    var roll = $('#film-roll');
    if (roll) {
      roll.innerHTML = G.map(function (g, i) { return '<button type="button" class="film__f" aria-label="' + esc(g.title) + '"><img src="' + esc(g.src) + '" alt="" loading="lazy" decoding="async"><span>' + (i + 1) + 'A</span><small>' + esc((g.title || '').split(':')[0]) + '</small></button>'; }).join('');
      roll.addEventListener('click', function (e) { var f = e.target.closest('.film__f'); if (f) f.classList.toggle('is-on'); });
      var step = function (d) { roll.scrollBy({ left: d * Math.min(360, roll.clientWidth * .8), behavior: reduced ? 'auto' : 'smooth' }); };
      $('#film-prev').addEventListener('click', function () { step(-1); }); $('#film-next').addEventListener('click', function () { step(1); });
      roll.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { step(1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); } });
    }
  });

  /* ---------- flip-through zine (Discography) ---------- */
  wrap('discography', function () {
    var book = $('#zine-book'); if (!book) return;
    var rels = D.releases.filter(function (r) { return r.trackIds && r.trackIds.length; });
    var pages = [{ k: 'cover' }, { k: 'toc' }];
    rels.forEach(function (r) { pages.push({ k: 'art', r: r }); pages.push({ k: 'tracks', r: r }); pages.push({ k: 'notes', r: r }); pages.push({ k: 'samples', r: r }); });
    var snaps = (D.gallery || []).filter(function (g) { return g.cat === 'editorial' || g.cat === 'promo'; }), step = Math.max(1, Math.floor(snaps.length / 8));
    pages.push({ k: 'photos', ph: [0, 1, 2, 3].map(function (i) { return snaps[(i * step) % snaps.length]; }).filter(Boolean) }); pages.push({ k: 'photos', ph: [4, 5, 6, 7].map(function (i) { return snaps[(i * step + 1) % snaps.length]; }).filter(Boolean) });
    pages.push({ k: 'end' }); pages.push({ k: 'back' }); if (pages.length % 2) pages.push({ k: 'back' });
    pages.forEach(function (p, i) { p.n = i + 1; });
    function pg(p, side) { var h = pg0(p, side); return (p.k === 'cover' || p.k === 'back' || p.k === 'end') ? h : h.replace(/<\/div>$/, '<span class="zine__no mono">' + p.n + '</span></div>'); }
    function pg0(p, side) {
      var c = 'zine__pg zine__pg--' + side, r = p.r;
      if (p.k === 'notes') { var bl = (r.blurb || []).slice(0, 2); return '<div class="' + c + '"><p class="mono">Liner notes</p><h3>' + esc(r.display) + '</h3>' + bl.map(function (t) { return '<p>' + esc(t.length > 330 ? t.slice(0, 330).replace(/\s+\S*$/, '') + '\u2026' : t) + '</p>'; }).join('') + '<p class="mono zine__facts">' + esc(r.type || 'release') + ' \u00B7 ' + r.year + ' \u00B7 ' + r.trackIds.length + ' tracks</p></div>'; }
      if (p.k === 'samples') { var rows = r.trackIds.map(function (id) { return PP.song(id); }).filter(function (x) { return x && x.sample; }); return '<div class="' + c + '"><p class="mono">Sample spotting</p><h3>Heard before</h3>' + (rows.length ? '<ul class="zine__smp">' + rows.map(function (x) { return '<li><b>' + esc(x.title) + '</b><span>' + esc(x.sample[0]) + ' \u2014 ' + esc(x.sample[1]) + '</span></li>'; }).join('') + '</ul>' : '<p>No samples listed for this one.</p>') + '</div>'; }
      if (p.k === 'photos') return '<div class="' + c + ' zine__pg--ph"><p class="mono">Pinned up</p><div class="zine__grid">' + p.ph.map(function (g, i) { return '<figure style="--r:' + [-3, 2.5, 2, -2.5][i % 4] + 'deg"><img src="' + esc(g.src) + '" alt="' + esc(g.title) + '" loading="lazy"><figcaption class="hand">' + esc(g.title) + '</figcaption></figure>'; }).join('') + '</div></div>';
      if (p.k === 'cover') return '<div class="' + c + ' zine__pg--tart"><p class="mono">unofficial fan zine</p><h3>The pp.archive</h3><p>handmade, in your browser</p></div>';
      if (p.k === 'back' || p.k === 'end') return '<div class="' + c + ' zine__pg--tart"><h3>' + (p.k === 'end' ? 'The end' : 'xx') + '</h3><p>' + (p.k === 'end' ? 'Now go and play it loud.' : 'unofficial, with love') + '</p></div>';
      if (p.k === 'toc') return '<div class="' + c + '"><p class="mono">Contents</p><h3>In this issue</h3><ol>' + rels.map(function (x, i) { return '<li><button type="button" data-go="' + (2 + i * 4) + '"><span>' + esc(x.display) + '</span><span>' + x.year + '</span></button></li>'; }).join('') + '</ol></div>';
      if (p.k === 'art') return '<div class="' + c + '"><p class="mono">' + esc(r.type || 'Release') + ' · ' + r.year + '</p><img class="zine__art" src="' + esc(r.art) + '" alt="' + esc(r.display) + ' cover" loading="lazy"><h3>' + esc(r.display) + '</h3></div>';
      var songs = r.trackIds.map(function (id) { return PP.song(id); }).filter(Boolean);
      return '<div class="' + c + '"><p class="mono">Tracklist</p><p>' + esc((r.blurb && r.blurb[0] || '').slice(0, 150)) + (r.blurb && r.blurb[0] && r.blurb[0].length > 150 ? '…' : '') + '</p><ol>' + songs.map(function (s, i) { return '<li><button type="button" data-play="' + s.id + '"><span>' + (i + 1) + '. ' + esc(s.title) + '</span><span>' + esc(s.time || '') + '</span></button></li>'; }).join('') + '</ol></div>';
    }
    var one = window.matchMedia('(max-width:700px)').matches, s = 0, m = 0, busy = false, nspread = pages.length / 2;
    function label() { $('#zn-pg').textContent = one ? (m + 1) + ' / ' + pages.length : (s * 2 + 1) + '–' + (s * 2 + 2) + ' / ' + pages.length; $('#zn-prev').disabled = one ? m === 0 : s === 0; $('#zn-next').disabled = one ? m === pages.length - 1 : s === nspread - 1; }
    function paint() {
      book.classList.toggle('is-one', one);
      book.innerHTML = one ? pg(pages[m], 'r') : pg(pages[s * 2], 'l') + pg(pages[s * 2 + 1], 'r'); label();
    }
    function flip(dir) {
      if (busy) return;
      if (one) {
        var nm = Math.max(0, Math.min(pages.length - 1, m + dir)); if (nm === m) return;
        if (reduced) { m = nm; paint(); return; }
        busy = true; var old = m; m = nm; var lf = document.createElement('div'); lf.className = 'zine__leaf zine__leaf--one ' + (dir > 0 ? 'zine__leaf--out' : 'zine__leaf--in');
        lf.innerHTML = '<div>' + pg(pages[dir > 0 ? old : m], 'r') + '</div>';
        book.innerHTML = pg(pages[dir > 0 ? m : old], 'r'); label(); book.appendChild(lf); void lf.offsetWidth; lf.classList.add('go');
        var f1 = false, d1 = function (ev) { if (f1 || (ev && ev.target !== lf)) return; f1 = true; requestAnimationFrame(function () { paint(); busy = false; }); }; lf.addEventListener('transitionend', d1); setTimeout(d1, 1100); return;
      }
      var t = s + dir; if (t < 0 || t >= nspread) return;
      if (reduced) { s = t; paint(); return; }
      busy = true; var leaf = document.createElement('div'); leaf.className = 'zine__leaf zine__leaf--' + (dir > 0 ? 'n' : 'p');
      if (dir > 0) { leaf.innerHTML = '<div>' + pg(pages[s * 2 + 1], 'r') + '</div><div>' + pg(pages[t * 2], 'l') + '</div>'; book.children[1].outerHTML = pg(pages[t * 2 + 1], 'r'); }
      else { leaf.innerHTML = '<div>' + pg(pages[s * 2], 'l') + '</div><div>' + pg(pages[t * 2 + 1], 'r') + '</div>'; book.children[0].outerHTML = pg(pages[t * 2], 'l'); }
      book.appendChild(leaf); void leaf.offsetWidth; leaf.classList.add('go');
      var fin = false, done = function (ev) {
        if (fin || (ev && ev.target !== leaf)) return; fin = true; leaf.removeEventListener('transitionend', done);
        /* land the leaf, then swap in the finished spread in the same frame so nothing flashes */
        s = t; requestAnimationFrame(function () { paint(); busy = false; });
      };
      leaf.addEventListener('transitionend', done); setTimeout(done, 1250);
    }
    $('#zn-next').addEventListener('click', function () { flip(1); }); $('#zn-prev').addEventListener('click', function () { flip(-1); });
    book.setAttribute('tabindex', '0'); book.setAttribute('aria-label', 'Zine. Use left and right arrow keys to turn pages.');
    book.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { flip(1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { flip(-1); e.preventDefault(); } });
    book.addEventListener('click', function (e) {
      var pl = e.target.closest('[data-play]'); if (pl) { PP.player.playSong(pl.dataset.play, 'all'); return; }
      var go = e.target.closest('[data-go]'); if (go) { var p = +go.dataset.go; if (one) { m = p; paint(); } else { var t = Math.floor(p / 2), d = t - s; if (d) { s = t - Math.sign(d); paint(); flip(Math.sign(d)); } } return; }
      if (e.target.closest('button')) return; var pgEl = e.target.closest('.zine__pg'); if (!pgEl) return; flip(pgEl.classList.contains('zine__pg--l') && !one ? -1 : 1);
    });
    var sx = null; book.addEventListener('pointerdown', function (e) { sx = e.clientX; }); book.addEventListener('pointerup', function (e) { if (sx === null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 60) flip(dx < 0 ? 1 : -1); });
    var mq = window.matchMedia('(max-width:700px)'), onM = function () { one = mq.matches; m = s * 2; paint(); };
    if (mq.addEventListener) { mq.addEventListener('change', onM); later(function () { mq.removeEventListener('change', onM); }); }
    paint();
  });
})();
