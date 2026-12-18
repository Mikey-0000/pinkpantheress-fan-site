/* more8 — interactive London map + mini tour dashboard (Lore page) */
(function () {
  'use strict';
  var PP = window.PP; if (!PP || !PP.kit) return;
  var $ = PP.$, $$ = PP.$$, esc = PP.esc, D = PP.DATA, K = PP.kit, store = K.store, wrap = K.wrap;
  var lore = function (id) { return D.lore.filter(function (l) { return l.id === id; })[0] || {}; };

  var PINS = [
    { id: 'ally', n: 'Alexandra Palace', x: 40, y: 11, tag: 'Fact', t: 'Headline night, May 2026', p: 'On 29 May 2026 she headlined Alexandra Palace as part of the UK leg of An Evening with PinkPantheress, alongside two nights in Manchester before it.', s: 'fancy-that-tonight' },
    { id: 'camden', n: 'Camden', x: 46, y: 31, tag: 'Fan pick', t: 'Soundtrack for the market', p: 'A fan pick, not a fact: bright and busy, so Mosquito for wandering between the stalls.', s: 'singles-mosquito' },
    { id: 'ual', n: 'Central London', x: 55, y: 43, tag: 'Lore', t: lore('lockdown').title || 'GarageBand in lockdown', p: lore('lockdown').text || '', s: 'to-hell-with-it-passion' },
    { id: 'phone', n: 'Red phone box', x: 47, y: 50, tag: 'Fact', t: 'Phone boxes on the artwork', p: 'Fancy That is deliberately, joyfully British: crowns, phone boxes, tartan and Big Ben all turn up on the artwork.', s: 'fancy-that-girl-like-me' },
    { id: 'ben', n: 'Big Ben', x: 36, y: 63, tag: 'Fact', t: 'Big Ben on the cover world', p: 'Big Ben is one of the London landmarks on the Fancy That artwork. This is the one on the tartan theme here too.', s: 'fancy-that-illegal' },
    { id: 'vic', n: 'Victoria station', x: 17, y: 66, tag: 'Lore', t: lore('start').title || 'Bath, Kent and a piano', p: lore('start').text || '', s: 'to-hell-with-it-pain' },
    { id: 'tower', n: 'Tower Bridge', x: 72, y: 58, tag: 'Fan pick', t: 'Crossing the river', p: 'A fan pick, not a fact: Stateside with Zara Larsson for a walk over the bridge.', s: 'singles-stateside-zara-larsson' }
  ];

  var LEGS = [
    { y: '2024', n: 'Capable of Love Tour', m: 'North America headline run', d: ['6 Apr \u00b7 Detroit \u00b7 Saint Andrew\u2019s Hall', '7 Apr \u00b7 Toronto \u00b7 The Danforth Music Hall', '10 Apr \u00b7 Montreal \u00b7 Th\u00e9\u00e2tre Beanfield', '12 Apr \u00b7 Boston \u00b7 Royale', '14 Apr \u00b7 New York \u00b7 Brooklyn Paramount', '17 Apr \u00b7 Chicago \u00b7 Metro', '20 Apr \u00b7 Nashville \u00b7 Brooklyn Bowl', '22 Apr \u00b7 Dallas \u00b7 House of Blues', '24 Apr \u00b7 Houston \u00b7 White Oak Music Hall', '25 Apr \u00b7 Austin \u00b7 Emo\u2019s', '28 Apr \u00b7 San Diego \u00b7 Observatory North Park', '30 Apr \u00b7 Los Angeles \u00b7 Hollywood Palladium', 'Then support on the Olivia Rodrigo GUTS World Tour, 19 Jul (Philadelphia) to 10 Aug (Portland)'] },
    { y: '2025', n: 'An Evening with PinkPantheress', m: 'Opens in London, 18 Sept', d: ['18 Sept \u00b7 London (opening night)', '24 and 25 Oct \u00b7 Brooklyn \u00b7 Kings Theatre', '27 Oct \u00b7 Toronto \u00b7 Massey Hall', 'Plus a 13-show residency-style run, including four nights at the Wiltern, Los Angeles'] },
    { y: '2026', n: 'North America spring', m: 'Mexico City to Montreal', d: ['8 Apr \u00b7 Mexico City', '11 Apr \u00b7 Indio \u00b7 Coachella', '14 Apr \u00b7 Seattle \u00b7 WaMu Theater', '16 Apr \u00b7 Vancouver \u00b7 PNE Forum', '20 Apr \u00b7 Phoenix', 'More US dates in between', '12 May \u00b7 Boston \u00b7 MGM Music Hall', '15 May \u00b7 Montreal \u00b7 MTELUS'] },
    { y: '2026', n: 'UK and Europe', m: 'Manchester to Berlin', d: ['25 and 26 May \u00b7 Manchester \u00b7 O2 Victoria Warehouse', '29 May \u00b7 London \u00b7 Alexandra Palace', '31 May \u00b7 Paris \u00b7 Zenith', '1 Jun \u00b7 Amsterdam \u00b7 AFAS Live', '2 Jun \u00b7 Berlin \u00b7 Tempodrom (end of the tour)'] }
  ];

  wrap('lore', function () {
    var host = $('#page'); if (!host || $('#x8-map')) return;
    var map = document.createElement('section'); map.className = 'x8'; map.id = 'x8-map'; map.setAttribute('aria-labelledby', 'x8-mh');
    map.innerHTML = '<h2 id="x8-mh">The London <em>map</em></h2><p class="play__lede">Tap a pin. Some open a fact or a lore moment from the archive, some are fan picks with a song to play. Find all seven.</p>' +
      '<div class="x8m"><div class="x8m__map" id="x8-canvas"><svg viewBox="0 0 800 520" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="x8t" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#f6ecdc"/><rect width="14" height="40" fill="rgba(28,53,120,.08)"/><rect height="14" width="40" fill="rgba(168,25,43,.07)"/></pattern></defs><rect width="800" height="520" fill="url(#x8t)"/>' +
      '<path d="M-10 330 C120 300 190 360 290 340 S420 290 480 330 S610 380 700 330 S790 290 820 300 L820 360 C790 345 700 400 610 410 S420 345 340 390 S140 410 -10 385Z" fill="#cfe3f2" stroke="#8fb8d4" stroke-width="3"/>' +
      '<g fill="#cfe5c6" stroke="#9cc593" stroke-width="2"><ellipse cx="190" cy="210" rx="90" ry="46"/><ellipse cx="350" cy="130" rx="70" ry="38"/><ellipse cx="560" cy="250" rx="58" ry="30"/></g>' +
      '<g fill="none" stroke-width="7" stroke-linecap="round" opacity=".85"><path d="M60 440 L250 330 L360 250 L520 215 L760 150" stroke="#A8192B"/><path d="M110 120 L260 230 L420 290 L520 400 L690 470" stroke="#1C3578"/><path d="M40 260 L260 280 L430 270 L600 300 L780 270" stroke="#BA3A63" stroke-dasharray="2 12"/></g></svg>' +
      '<div class="x8m__pins" id="x8-pins"></div></div>' +
      '<aside class="x8m__card" id="x8-card" aria-live="polite"><p class="mono">Pick a pin <span id="x8-count">0 / 7</span></p><h3>Welcome to London</h3><p>Start with the red phone box.</p></aside></div>';
    host.appendChild(map);

    var seen = store('pp.map') || [], pins = $('#x8-pins');
    pins.innerHTML = PINS.map(function (p) { return '<button type="button" class="x8p' + (seen.indexOf(p.id) > -1 ? ' is-seen' : '') + '" data-id="' + p.id + '" style="left:' + p.x + '%;top:' + p.y + '%" aria-label="' + esc(p.n) + '"><i>' + (p.tag === 'Fan pick' ? '\u266a' : p.tag === 'Lore' ? '\u2736' : '\u2606') + '</i><span>' + esc(p.n) + '</span></button>'; }).join('');
    function cnt() { $('#x8-count').textContent = seen.length + ' / ' + PINS.length; }
    cnt();
    pins.addEventListener('click', function (e) {
      var b = e.target.closest('.x8p'); if (!b) return; var p = PINS.filter(function (x) { return x.id === b.dataset.id; })[0], sg = PP.song(p.s);
      $$('.x8p', pins).forEach(function (x) { x.classList.toggle('is-on', x === b); }); b.classList.add('is-seen');
      if (seen.indexOf(p.id) < 0) { seen.push(p.id); store('pp.map', seen); if (seen.length === PINS.length) { PP.toast('Map complete! You found every spot.'); if (PP.burst) for (var i = 0; i < 5; i++) PP.burst(innerWidth / 2 + (Math.random() - .5) * 300, innerHeight / 2); } }
      $('#x8-card').innerHTML = '<p class="mono">' + esc(p.tag) + ' &middot; ' + esc(p.n) + ' <span id="x8-count"></span></p><h3>' + esc(p.t) + '</h3><p>' + esc(p.p) + '</p>' + (sg ? '<button type="button" class="btn btn--small" id="x8-play">&#9654; Play ' + esc(sg.title) + '</button>' : ''); cnt();
      var pb = $('#x8-play'); if (pb) pb.addEventListener('click', function () { PP.player.playSong(p.s); });
    });

    /* ---------- tour dashboard ---------- */
    var dash = document.createElement('section'); dash.className = 'x8'; dash.id = 'x8-tour'; dash.setAttribute('aria-labelledby', 'x8-th');
    dash.innerHTML = '<h2 id="x8-th">Tour <em>dashboard</em></h2><p class="play__lede">Where she has played, a countdown for your own next show, and a drawer for your ticket stubs. Your show and stubs stay on this device.</p>' +
      '<div class="x8d"><div class="x8d__top"><div class="x8d__big"><p class="mono">Her next announced show</p><b>None announced</b><span>The An Evening with tour wrapped on 2 June 2026 in Berlin, and I could not find newer dates. When some drop, set yours below.</span></div>' +
      '<div class="x8d__big x8d__big--you"><p class="mono">Your next show</p><b id="x8-cd">Set a date</b><span id="x8-cdl"></span><form id="x8-cf" class="x8d__f"><input id="x8-cn" maxlength="40" placeholder="City or venue" aria-label="City or venue"><input id="x8-cdate" type="date" aria-label="Date"><button class="btn btn--small" type="submit">Count it down</button></form></div></div>' +
      '<div class="x8d__legs" id="x8-legs"></div>' +
      '<h3 class="x8d__h">Ticket stubs</h3><form id="x8-sf" class="x8d__f x8d__f--stub"><input id="x8-sn" maxlength="40" placeholder="Where (e.g. Alexandra Palace)" aria-label="Where" required><input id="x8-sd" type="date" aria-label="Date" required><input id="x8-ss" maxlength="14" placeholder="Seat / section" aria-label="Seat"><button class="btn btn--small" type="submit">&#127903; Keep stub</button></form><div class="x8d__stubs" id="x8-stubs"></div></div>';
    host.appendChild(dash);

    $('#x8-legs').innerHTML = LEGS.map(function (l, i) { return '<details class="x8d__leg"' + (i === 3 ? ' open' : '') + '><summary><span class="mono">' + l.y + '</span><b>' + esc(l.n) + '</b><em>' + esc(l.m) + '</em></summary><ul>' + l.d.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></details>'; }).join('');

    function days(dt) { var a = new Date(); a.setHours(0, 0, 0, 0); var b = new Date(dt + 'T00:00:00'); return Math.round((b - a) / 864e5); }
    var ns = store('pp.nextshow');
    function showCd() { if (!ns) return; var d = days(ns.d); $('#x8-cd').textContent = d > 0 ? d + ' days' : d === 0 ? 'Tonight!' : 'Done \u2661'; $('#x8-cdl').textContent = ns.n + ' \u00b7 ' + new Date(ns.d + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); }
    showCd();
    $('#x8-cf').addEventListener('submit', function (e) { e.preventDefault(); var d = $('#x8-cdate').value; if (!d) return; ns = { n: $('#x8-cn').value.trim() || 'My show', d: d }; store('pp.nextshow', ns); showCd(); if (PP.burst) PP.burst(innerWidth / 2, innerHeight / 2); });

    var stubs = store('pp.stubs2') || [];
    function rs() {
      $('#x8-stubs').innerHTML = stubs.length ? stubs.map(function (s, i) { var dd = days(s.d); return '<div class="x8s" style="rotate:' + ((i * 37) % 7 - 3) + 'deg"><div class="x8s__l"><p class="mono">ADMIT ONE</p><b>' + esc(s.n) + '</b><span class="mono">' + esc(new Date(s.d + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })) + (s.s ? ' \u00b7 ' + esc(s.s) : '') + '</span></div><div class="x8s__r"><span class="mono">' + (dd < 0 ? Math.abs(dd) + 'd ago' : dd === 0 ? 'today' : 'in ' + dd + 'd') + '</span><button type="button" data-d="' + i + '" aria-label="Remove stub">&times;</button></div></div>'; }).join('') : '<p class="mono x8d__empty">No stubs yet. Keep your first one above.</p>';
    }
    rs();
    $('#x8-sf').addEventListener('submit', function (e) { e.preventDefault(); stubs.unshift({ n: $('#x8-sn').value.trim(), d: $('#x8-sd').value, s: $('#x8-ss').value.trim() }); store('pp.stubs2', stubs.slice(0, 40)); stubs = stubs.slice(0, 40); e.target.reset(); rs(); });
    $('#x8-stubs').addEventListener('click', function (e) { var b = e.target.closest('[data-d]'); if (!b) return; stubs.splice(+b.dataset.d, 1); store('pp.stubs2', stubs); rs(); });
  });
})();
