/* more6 — scrapbook layer: washi tape, torn edges, draggable Y2K British stickers */
(function () {
  'use strict';
  var PP = window.PP; if (!PP) return;
  /* turntable can play everything: album-only records and single-first queues */
  (function () {
    var D = PP.DATA, ALB = {
      'alb-heaven-knows': ['Heaven knows', 2023, 'heaven-knows'], 'alb-fancy-some-more': ['Fancy Some More?', 2025, 'fancy-some-more'], 'alb-take-me-home': ['Take me home', 2022, 'take-me-home']
    }, song0 = PP.song, rel0 = PP.release;
    function albSong(id) { var a = ALB[id]; if (!a) return null; return { id: id, slug: a[2], title: a[0], year: a[1], release: a[2], releaseTitle: a[0], spotifyAlbum: D.spotify.albums[a[2]], art: 'assets/album-art/album-' + a[2] + '.jpg', time: '', desc: '', hidden: true }; }
    PP.song = function (id) { return song0(id) || albSong(id); };
    PP.release = function (id) {
      var r = rel0(id); if (r) return r;
      if (ALB[id]) return { id: id, display: ALB[id][0], year: ALB[id][1], art: 'assets/album-art/album-' + ALB[id][2] + '.jpg', trackIds: [id], hidden: true };
      if (/^sgl-/.test(id)) {
        var sid = 'singles-' + id.slice(4), all = D.songs.filter(function (x) { return x.release === 'singles'; }).sort(function (a, b) { return a.year - b.year; }), at = all.map(function (x) { return x.id; }).indexOf(sid);
        if (at < 0) return null;
        return { id: id, display: all[at].title, year: all[at].year, art: all[at].art, trackIds: all.slice(at).concat(all.slice(0, at)).map(function (x) { return x.id; }), hidden: true };
      }
      return null;
    };
  })();
  var $ = PP.$, $$ = PP.$$, reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CARDS = '.sg,.rk,.soc__card,.tl__card,.dyk__card,.gd__item,.sw__card,.rd__card';

  function decorate() {
    $$('.pagehead').forEach(function (h) {
      if (h.nextElementSibling && h.nextElementSibling.classList.contains('fx6-torn')) return;
      var t = document.createElement('i'); t.className = 'fx6-torn'; t.setAttribute('aria-hidden', 'true'); h.insertAdjacentElement('afterend', t);
    });
    var n = 0;
    $$(CARDS).forEach(function (c) {
      if (c.querySelector(':scope > .wt') || n > 40) return;
      var cs = getComputedStyle(c); if (cs.overflow !== 'visible') return;
      if (cs.position === 'static') c.style.position = 'relative';
      var w = document.createElement('i'); w.className = 'wt ' + ['', 'wt--p', 'wt--b'][n % 3]; w.setAttribute('aria-hidden', 'true');
      w.style.left = (18 + (n * 37) % 50) + '%'; w.style.top = '-9px'; w.style.rotate = ((n * 7) % 11 - 5) + 'deg';
      c.appendChild(w); n++;
    });
  }

  var SVG = {
    jack: '<svg viewBox="0 0 64 64"><path d="M32 58C8 40 4 24 14 15c7-6 14-3 18 3 4-6 11-9 18-3 10 9 6 25-18 43z" fill="#1C3578" stroke="#1a1016" stroke-width="2.5"/><g clip-path="url(#hc)"><path d="M0 0L64 64M64 0L0 64" stroke="#F5EADD" stroke-width="9"/><path d="M0 0L64 64M64 0L0 64" stroke="#A8192B" stroke-width="3.5"/><path d="M32 0V64M0 28H64" stroke="#F5EADD" stroke-width="13"/><path d="M32 0V64M0 28H64" stroke="#A8192B" stroke-width="7"/></g><path d="M32 58C8 40 4 24 14 15c7-6 14-3 18 3 4-6 11-9 18-3 10 9 6 25-18 43z" fill="none" stroke="#1a1016" stroke-width="2.5"/><defs><clipPath id="hc"><path d="M32 58C8 40 4 24 14 15c7-6 14-3 18 3 4-6 11-9 18-3 10 9 6 25-18 43z"/></clipPath></defs></svg>',
    fly: '<svg viewBox="0 0 64 64"><path d="M32 32C18 6 4 12 8 28c2 8 12 10 24 4zM32 32C46 6 60 12 56 28c-2 8-12 10-24 4z" fill="#E3B7C2" stroke="#1a1016" stroke-width="2.5"/><path d="M32 34C16 38 12 56 24 54c8-1 8-12 8-20zM32 34c16 4 20 22 8 20-8-1-8-12-8-20z" fill="#BA3A63" stroke="#1a1016" stroke-width="2.5"/><rect x="29.5" y="14" width="5" height="38" rx="2.5" fill="#1a1016"/><path d="M31 14c-4-8-8-8-10-6M33 14c4-8 8-8 10-6" stroke="#1a1016" stroke-width="2" fill="none"/><circle cx="18" cy="22" r="3" fill="#fff"/><circle cx="46" cy="22" r="3" fill="#fff"/></svg>',
    phone: '<svg viewBox="0 0 64 64"><rect x="14" y="6" width="36" height="22" rx="6" fill="#E3B7C2" stroke="#1a1016" stroke-width="2.5"/><rect x="19" y="11" width="26" height="12" rx="2" fill="#cfe6f7" stroke="#1a1016" stroke-width="2"/><path d="M22 18h8M22 15h14" stroke="#1C3578" stroke-width="2"/><rect x="14" y="30" width="36" height="28" rx="6" fill="#BA3A63" stroke="#1a1016" stroke-width="2.5"/><g fill="#F5EADD"><circle cx="24" cy="38" r="2.3"/><circle cx="32" cy="38" r="2.3"/><circle cx="40" cy="38" r="2.3"/><circle cx="24" cy="45" r="2.3"/><circle cx="32" cy="45" r="2.3"/><circle cx="40" cy="45" r="2.3"/><circle cx="32" cy="52" r="2.3"/></g><path d="M50 8l7-4" stroke="#1a1016" stroke-width="3" stroke-linecap="round"/></svg>',
    star: '<svg viewBox="0 0 64 64"><path d="M32 4l7 19 20 1-16 12 6 20-17-12-17 12 6-20L5 24l20-1z" fill="#F5EADD" stroke="#1a1016" stroke-width="2.5" stroke-linejoin="round"/><path d="M32 14l4 11 12 .6-9.5 7.3 3.5 12L32 38l-10 7 3.5-12L16 25.600l12-.6z" fill="#A8192B" opacity=".85"/></svg>',
    bow: '<svg viewBox="0 0 64 64"><path d="M32 32L6 16v32zM32 32l26-16v32z" fill="#A8192B" stroke="#1a1016" stroke-width="2.5" stroke-linejoin="round"/><path d="M6 24l16 8M6 40l16-8M58 24L42 32M58 40L42 32" stroke="#F5EADD" stroke-width="2"/><path d="M32 32L22 56M32 32l10 24" stroke="#1C3578" stroke-width="7" stroke-linecap="round"/><rect x="25" y="24" width="14" height="16" rx="5" fill="#1C3578" stroke="#1a1016" stroke-width="2.5"/></svg>',
    cherry: '<svg viewBox="0 0 64 64"><path d="M22 40C24 24 32 14 44 8M44 40C44 26 44 16 44 8" stroke="#2f5a38" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M44 8c8-2 14 2 14 2s-6 6-14 4z" fill="#4c8a58" stroke="#1a1016" stroke-width="2"/><circle cx="20" cy="46" r="13" fill="#A8192B" stroke="#1a1016" stroke-width="2.5"/><circle cx="44" cy="46" r="13" fill="#A8192B" stroke="#1a1016" stroke-width="2.5"/><circle cx="15" cy="41" r="3.5" fill="#fff" opacity=".8"/><circle cx="39" cy="41" r="3.5" fill="#fff" opacity=".8"/></svg>'
  };
  PP.fx6svg = SVG;
  var SPOTS = [['jack', 'left:1.2%;bottom:22%;rotate:-10deg'], ['fly', 'right:1.2%;top:26%;rotate:12deg'], ['phone', 'right:2%;bottom:30%;rotate:8deg'], ['star', 'left:1.6%;top:38%;rotate:-14deg'], ['bow', 'left:3%;bottom:7%;rotate:6deg'], ['cherry', 'right:3%;bottom:8%;rotate:-6deg']];

  function stickers() {
    if ($('#fx6st') || window.innerWidth <= 900) return;
    var L = document.createElement('div'); L.id = 'fx6st'; L.setAttribute('aria-hidden', 'true');
    var saved = {}; try { saved = JSON.parse(localStorage.getItem('pp.fx6') || '{}'); } catch (e) {}
    SPOTS.forEach(function (sp) {
      var d = document.createElement('div'); d.className = 'fx6s'; d.dataset.k = sp[0]; d.innerHTML = SVG[sp[0]]; d.style.cssText = sp[1];
      if (saved[sp[0]]) { d.style.left = saved[sp[0]][0] + 'px'; d.style.top = saved[sp[0]][1] + 'px'; d.style.right = 'auto'; d.style.bottom = 'auto'; }
      var sx = 0, sy = 0, ox = 0, oy = 0, on = false;
      d.addEventListener('pointerdown', function (e) { on = true; var r = d.getBoundingClientRect(); ox = r.left; oy = r.top; sx = e.clientX; sy = e.clientY; d.classList.add('is-drag'); try { d.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
      d.addEventListener('pointermove', function (e) { if (!on) return; var x = Math.max(0, Math.min(window.innerWidth - 64, ox + e.clientX - sx)), y = Math.max(0, Math.min(window.innerHeight - 64, oy + e.clientY - sy)); d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.right = d.style.bottom = 'auto'; });
      var end = function () { if (!on) return; on = false; d.classList.remove('is-drag'); var r = d.getBoundingClientRect(); saved[sp[0]] = [Math.round(r.left), Math.round(r.top)]; try { localStorage.setItem('pp.fx6', JSON.stringify(saved)); } catch (e) {} if (PP.burst) try { PP.burst(r.left + 32, r.top + 32); } catch (e) {} };
      d.addEventListener('pointerup', end); d.addEventListener('pointercancel', end);
      L.appendChild(d);
    });
    document.body.appendChild(L);
    var h = document.createElement('button'); h.type = 'button'; h.className = 'fx6-hint'; h.textContent = 'stickers ✦ on'; h.setAttribute('aria-pressed', 'true');
    h.addEventListener('click', function () { var off = L.style.display === 'none'; L.style.display = off ? '' : 'none'; h.textContent = off ? 'stickers ✦ on' : 'stickers ✦ off'; h.setAttribute('aria-pressed', off ? 'true' : 'false'); });
    document.body.appendChild(h);
  }

  function run() { decorate(); stickers(); }
  document.addEventListener('pp:page', function () { setTimeout(decorate, 350); });
  if (document.readyState !== 'loading') setTimeout(run, 400); else document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 400); });
  setTimeout(decorate, 1500);
})();

/* pp.ide — a tiny pretend code editor for her songs, with a working terminal */
(function () {
  'use strict';
  var PP = window.PP; if (!PP || !PP.kit) return;
  var $ = PP.$, esc = PP.esc, D = PP.DATA;
  PP.kit.wrap('play', function () {
    var tree = $('#ide-tree'); if (!tree) return;
    var songs = D.songs.slice(), cur = null, log = $('#ide-log'), code = $('#ide-code'), cmd = $('#ide-cmd'), hist = [], hi = 0;
    var q = function (s) { return '<span class="s">"' + esc(String(s == null ? '' : s)) + '"</span>'; };
    var line = function (h, c) { return '<span class="l' + (c ? ' is-cur' : '') + '">' + (h || '&nbsp;') + '</span>'; };
    function key(k, v) { return line('  <span class="k">' + k + '</span>: ' + v + ','); }
    function show(s) {
      cur = s; $('#ide-tab').textContent = (s ? s.slug || s.id : 'welcome') + '.pp';
      tree.querySelectorAll('.ide__f').forEach(function (b) { b.classList.toggle('is-on', !!s && b.dataset.id === s.id); });
      if (!s) {
        code.innerHTML = line('<span class="c">// welcome to pp.ide ✦ pick a song on the left</span>') + line('<span class="c">// or type "help" in the terminal below</span>') + line('') +
          line('<span class="k">let</span> vibe = [' + q('garage') + ', ' + q('2-step') + ', ' + q('sampled') + ', ' + q('whisper') + '];') + line('<span class="k">for</span> song <span class="k">in</span> archive { <span class="f">play</span>(song) }') + line('<span class="ide__cur"></span>');
        return;
      }
      var rel = s.releaseTitle || (PP.release(s.release) || {}).display || '';
      code.innerHTML = line('<span class="c">// ' + esc(s.title) + ' — ' + esc(rel) + '</span>') +
        line('<span class="k">song</span> ' + q(s.title) + ' {') + key('year', '<span class="n">' + (s.year || '—') + '</span>') + key('release', q(rel)) + key('runtime', q(s.time || '?')) +
        key('sample', q(s.sample || 'none credited')) + key('about', q((s.desc || '').slice(0, 120) + ((s.desc || '').length > 120 ? '…' : ''))) + key('vibe', '[' + q('tartan') + ', ' + q('y2k') + ', ' + q('britain') + ']') + line('}') + line('') +
        line('<span class="f">run</span>(' + q(s.title) + ')  <span class="c">// press ▶ Run</span>', true) + line('<span class="ide__cur"></span>');
      code.scrollTop = 0;
    }
    function find(t) {
      t = (t || '').toLowerCase().trim(); if (!t) return null;
      return songs.filter(function (s) { return s.title.toLowerCase() === t; })[0] || songs.filter(function (s) { return s.title.toLowerCase().indexOf(t) > -1 || (s.slug || '').indexOf(t) > -1; })[0] || null;
    }
    function out(t, c) { var d = document.createElement('div'); d.className = c || 'o'; d.textContent = t; log.appendChild(d); log.scrollTop = log.scrollHeight; }
    function run(s) { if (!s) { out('nothing selected', 'e'); return; } show(s); if (PP.player) PP.player.playSong(s.id); out('▶ running ' + s.title + '…'); }
    songs.forEach(function (s) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ide__f'; b.dataset.id = s.id; b.textContent = (s.slug || s.id).replace(/^singles-/, '') + '.pp'; b.addEventListener('click', function () { show(s); }); tree.appendChild(b); });
    var PAGES = { home: 'index.html', songs: 'songs.html', gallery: 'gallery.html', about: 'about.html', lore: 'lore.html', make: 'make.html', feed: 'feed.html', discography: 'discography.html', play: 'play.html' };
    var CMDS = {
      help: function () { out('help · ls · cat <song> · play <song> · pause · next · open <page> · night · whoami · clear · sudo love', 'u'); },
      ls: function () { out(songs.slice(0, 40).map(function (s) { return (s.slug || s.id).replace(/^singles-/, ''); }).join('  ') + (songs.length > 40 ? '  … +' + (songs.length - 40) : '')); },
      cat: function (a) { var s = find(a); if (s) show(s); else out('no such song: ' + a, 'e'); },
      play: function (a) { var s = find(a); if (s) run(s); else if (PP.player && !a) { PP.player.toggle(); out('toggled playback'); } else out('no such song: ' + a, 'e'); },
      pause: function () { if (PP.player) PP.player.pause(); out('paused'); },
      next: function () { if (PP.player) PP.player.next(); out('skipped ⏭'); },
      open: function (a) { var u = PAGES[(a || '').toLowerCase()]; if (u) { out('opening ' + a + '…'); setTimeout(function () { PP.go ? PP.go(u, true) : (location.href = u); }, 400); } else out('pages: ' + Object.keys(PAGES).join(', '), 'e'); },
      night: function () { var b = $('#night-btn'); if (b) b.click(); out('night mode toggled'); },
      whoami: function () { out('a very dedicated fan, est. 2021'); },
      clear: function () { log.innerHTML = ''; },
      sudo: function (a) { if (/love/i.test(a || '')) { out('permission granted ♡ bows deployed'); if (PP.burst) for (var i = 0; i < 6; i++) PP.burst(innerWidth / 2 + (Math.random() - .5) * 300, innerHeight / 2 + (Math.random() - .5) * 200); } else out('nice try', 'e'); }
    };
    cmd.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp' && hist.length) { hi = Math.max(0, hi - 1); cmd.value = hist[hi]; e.preventDefault(); return; }
      if (e.key === 'ArrowDown') { hi = Math.min(hist.length, hi + 1); cmd.value = hist[hi] || ''; e.preventDefault(); return; }
      if (e.key !== 'Enter') return;
      var v = cmd.value.trim(); cmd.value = ''; if (!v) return; hist.push(v); hi = hist.length; out('$ ' + v, 'u');
      var p = v.split(/\s+/), f = CMDS[p[0].toLowerCase()]; if (f) f(p.slice(1).join(' ')); else out('command not found: ' + p[0] + ' (try help)', 'e');
    });
    $('#ide-run').addEventListener('click', function () { run(cur || songs[0]); });
    if (location.hash === '#ide') setTimeout(function () { var w = $('#ide'); if (w) w.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 700);
    show(null); out('pp.ide ready ✦ type help', 'u');
  });
})();


/* hero wordmark: cut-out letters */
(function () {
  'use strict';
  var PP = window.PP; if (!PP || !PP.kit) return;
  PP.kit.wrap('home', function () {
    PP.$$('.wordmark .wm').forEach(function (w) {
      if (w.dataset.cut) return; w.dataset.cut = '1'; var t = w.textContent.trim(), n = 0;
      w.innerHTML = t.split('').map(function (c) { n++; return '<i class="wl wl' + (n % 5) + '" style="--i:' + n + '">' + c + '</i>'; }).join('');
    });
  });
})();
