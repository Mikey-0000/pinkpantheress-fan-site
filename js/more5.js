/* more5.js: motion and interaction layer (scroll ribbon, tilt cards, magnetic buttons, tap sparkles, marquee scroll speed, image fade-in) */
(function () {
  'use strict';
  var PP = window.PP; if (!PP) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  var root = document.documentElement;
  if (reduce) { root.classList.add('fx-reduce'); }

  /* 1. scroll ribbon with a bow that rides along it */
  var bar = document.createElement('div'); bar.className = 'fxbar'; bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<i class="fxbar__fill"></i><b class="fxbar__bow"></b>'; document.body.appendChild(bar);
  var fill = bar.firstChild, bow = bar.lastChild, lastY = window.scrollY, vel = 0, ticking = false;
  function onScroll() {
    var h = root.scrollHeight - innerHeight, p = h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0;
    fill.style.transform = 'scaleX(' + p + ')'; bow.style.left = (p * 100) + '%';
    vel += scrollY - lastY; lastY = scrollY; ticking = false;
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* 2. marquees speed up with scroll velocity, then settle */
  if (!reduce) {
    var rate = 1;
    (function loop() {
      vel *= 0.9; var target = 1 + Math.min(6, Math.abs(vel) / 18);
      rate += (target - rate) * 0.12;
      if (!document.hidden && Math.abs(rate - 1) > 0.02) {
        document.querySelectorAll('.marquee__track').forEach(function (t) { try { t.getAnimations().forEach(function (a) { a.playbackRate = rate; }); } catch (e) {} });
      }
      requestAnimationFrame(loop);
    })();
  }

  /* 3. tilt + glare on cards, magnetic buttons (mouse only) */
  var TILT = '.soc__card,.tl__card,.dyk__card,.sw__card,.rd__card,.eq__card,.shot__btn,.dy__item,.gd__item,.sbook__grid > *,[data-tilt]';
  var MAG = '.btn,.hero__btns a,.foot__install';
  var curT = null, curM = null;
  function reset(el) { if (!el) return; el.style.transform = ''; el.style.removeProperty('--gx'); el.style.removeProperty('--gy'); el.classList.remove('fx-tilt'); }
  if (fine && !reduce) {
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var t = e.target.closest ? e.target.closest(TILT) : null;
      if (curT && curT !== t) { reset(curT); curT = null; }
      if (t) {
        var r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        t.classList.add('fx-tilt'); curT = t;
        t.style.transform = 'perspective(800px) rotateX(' + ((.5 - y) * 9).toFixed(2) + 'deg) rotateY(' + ((x - .5) * 11).toFixed(2) + 'deg) translateZ(0) scale(1.02)';
        t.style.setProperty('--gx', (x * 100).toFixed(0) + '%'); t.style.setProperty('--gy', (y * 100).toFixed(0) + '%');
      }
      var m = e.target.closest ? e.target.closest(MAG) : null;
      if (curM && curM !== m) { curM.style.translate = ''; curM = null; }
      if (m) { var b = m.getBoundingClientRect(); curM = m; m.style.translate = ((e.clientX - b.left - b.width / 2) * .18).toFixed(1) + 'px ' + ((e.clientY - b.top - b.height / 2) * .28).toFixed(1) + 'px'; }
    }, { passive: true });
    document.addEventListener('pointerleave', function () { reset(curT); curT = null; if (curM) { curM.style.translate = ''; curM = null; } }, true);
  }

  /* 4. tiny sparkles on every tap or click */
  var GL = ['\u2726', '\u2665', '\u273F', '\u2727', '\u2605'], CL = ['#ba3a63', '#a8192b', '#1c3578', '#e3b7c2', '#d9a43a'];
  document.addEventListener('pointerdown', function (e) {
    if (reduce || (e.button && e.button !== 0)) return;
    var n = 5;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span'); s.className = 'fxsp'; s.textContent = GL[(Math.random() * GL.length) | 0];
      var a = Math.random() * Math.PI * 2, d = 26 + Math.random() * 34;
      s.style.cssText = 'left:' + e.clientX + 'px;top:' + e.clientY + 'px;color:' + CL[(Math.random() * CL.length) | 0] + ';font-size:' + (10 + Math.random() * 12) + 'px;--dx:' + Math.cos(a) * d + 'px;--dy:' + (Math.sin(a) * d - 14) + 'px;--rr:' + ((Math.random() * 120 - 60) | 0) + 'deg';
      document.body.appendChild(s); setTimeout(function (el) { el.remove(); }.bind(null, s), 720);
    }
  }, { passive: true });

  /* 5. images fade in as they load (never hides a loaded image) */
  function fades() {
    document.querySelectorAll('#page img[loading=lazy]').forEach(function (im) {
      if (im.complete || im.dataset.fx) return; im.dataset.fx = '1'; im.classList.add('fx-wait');
      var d = function () { im.classList.remove('fx-wait'); };
      im.addEventListener('load', d, { once: true }); im.addEventListener('error', d, { once: true }); setTimeout(d, 4000);
    });
  }

  /* 6. headline letters wobble on hover (split once per page) */
  function split() {
    if (reduce) return;
    document.querySelectorAll('.pagehead__t:not([data-split])').forEach(function (h) {
      h.dataset.split = '1';
      var w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), nodes = [], n; while ((n = w.nextNode())) nodes.push(n);
      nodes.forEach(function (t) {
        if (!t.nodeValue.trim()) return; var f = document.createDocumentFragment(), k = 0;
        t.nodeValue.split('').forEach(function (c) { if (c === ' ') { f.appendChild(document.createTextNode(' ')); return; } var s = document.createElement('span'); s.className = 'fxl'; s.style.setProperty('--i', k++); s.textContent = c; f.appendChild(s); });
        t.parentNode.replaceChild(f, t);
      });
      h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    });
  }

  function init() { fades(); split(); }
  var obs = new MutationObserver(function () { init(); }), pg = document.getElementById('page');
  if (pg) obs.observe(pg, { childList: true });
  init();
  document.addEventListener('visibilitychange', function () { root.classList.toggle('fx-hidden', document.hidden); });
})();
