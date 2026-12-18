/* more6 — scrapbook layer: washi tape, torn edges, draggable Y2K British stickers */
(function () {
  'use strict';
  var PP = window.PP; if (!PP) return;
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
