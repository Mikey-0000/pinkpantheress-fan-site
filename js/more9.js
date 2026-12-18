(function () {
  'use strict';
  var PP = window.PP; if (!PP) return;
  var CARDS = '.tl__card,.dyk__card,.soc__card,.rd__card,.eq__card,.sw__card,.smp__card,.look__card,.x8m__card,.factfile,.rk,.gd__item,.dy__item';
  function ransom(root) {
    var n = 0;
    function conv(t) {
      var f = document.createDocumentFragment(), tmp = document.createElement('span');
      tmp.innerHTML = t.split(/(\s+)/).map(function (w) {
        if (!w) return '';
        if (/^\s+$/.test(w)) return '<i class="rl sp" aria-hidden="true"> </i>';
        return '<span class="rn" aria-hidden="true">' + w.split('').map(function (c) { return '<i class="rl rl' + (n++ % 5) + '">' + c.replace(/&/, '&amp;').replace(/</, '&lt;') + '</i>'; }).join('') + '</span>';
      }).join('');
      while (tmp.firstChild) f.appendChild(tmp.firstChild);
      return f;
    }
    root.querySelectorAll('h2:not([data-rn])').forEach(function (h) {
      if (h.closest('.wordmark,.ide,.mp3,.zine')) return;
      var full = h.textContent.trim(); if (!full || full.length > 46) return;
      h.dataset.rn = '1'; h.setAttribute('aria-label', full);
      Array.prototype.slice.call(h.childNodes).forEach(function (nd) {
        if (nd.nodeType === 3 && nd.textContent.trim()) h.replaceChild(conv(nd.textContent), nd);
        else if (nd.nodeType === 1 && !nd.children.length && nd.textContent.trim()) { var t = nd.textContent; nd.textContent = ''; nd.appendChild(conv(t)); }
      });
    });
  }
  function cards(root) {
    var i = 0;
    root.querySelectorAll(CARDS).forEach(function (c) {
      if (c.dataset.sc || c.closest('.mp3,.ide,.zine')) return;
      if (c.offsetWidth < 120 || c.offsetWidth > 700) return;
      c.dataset.sc = '1'; i++;
      c.classList.add('sc'); if (i % 3 === 0) c.classList.add('sc--b'); if (i % 5 === 0) c.classList.add('sc--c');
      c.style.setProperty('--sr', ((i % 4) - 1.5) * 0.7 + 'deg');
      c.style.setProperty('--tr', ((i * 7) % 11 - 5) + 'deg');
      if (getComputedStyle(c).position === 'static') c.style.position = 'relative';
      var t = document.createElement('span'); t.className = 'sc__tape'; t.setAttribute('aria-hidden', 'true'); c.appendChild(t);
    });
  }
  function run() {
    var p = document.getElementById('page'); if (!p) return;
    ransom(p); cards(p);
    // late-rendered cards (lists built by JS)
    setTimeout(function () { cards(p); }, 900);
  }
  document.addEventListener('pp:page', run);
  if (document.readyState !== 'loading') run(); else document.addEventListener('DOMContentLoaded', run);
})();
