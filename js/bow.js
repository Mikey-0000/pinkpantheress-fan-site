/* coquette bow: opens up on load, then hangs from the corner and swings */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var off = false; try { off = localStorage.getItem('pp.intro') === 'off'; } catch (e) { /* ignore */ }
  function bow(cls) {
    return '<svg class="bow ' + cls + '" viewBox="0 0 160 112" aria-hidden="true" focusable="false">' +
      '<defs><pattern id="bowdots-' + cls + '" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2.6" class="bow__dot"/><circle cx="11" cy="11" r="2.6" class="bow__dot"/></pattern></defs>' +
      '<g class="bow__tl"><path class="bow__f" d="M72 60C70 70 52 88 30 104c-6 3-13-1-11-8 4-14 18-28 40-38z"/><path d="M72 60C70 70 52 88 30 104c-6 3-13-1-11-8 4-14 18-28 40-38z" fill="url(#bowdots-' + cls + ')"/></g>' +
      '<g class="bow__tr"><path class="bow__f" d="M88 60c2 10 20 28 42 44 6 3 13-1 11-8-4-14-18-28-40-38z"/><path d="M88 60c2 10 20 28 42 44 6 3 13-1 11-8-4-14-18-28-40-38z" fill="url(#bowdots-' + cls + ')"/></g>' +
      '<g class="bow__l"><path class="bow__f" d="M80 58C62 22 14 4 6 36c-7 30 38 40 74 22z"/><path d="M80 58C62 22 14 4 6 36c-7 30 38 40 74 22z" fill="url(#bowdots-' + cls + ')"/></g>' +
      '<g class="bow__r"><path class="bow__f" d="M80 58C98 22 146 4 154 36c7 30-38 40-74 22z"/><path d="M80 58C98 22 146 4 154 36c7 30-38 40-74 22z" fill="url(#bowdots-' + cls + ')"/></g>' +
      '<g class="bow__k"><path class="bow__f" d="M71 46h18a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8H71a8 8 0 0 1-8-8v-8a8 8 0 0 1 8-8z"/></g></svg>';
  }
  function hang() {
    var h = document.createElement('button');
    h.type = 'button'; h.className = 'hang'; h.setAttribute('aria-label', 'A little bow. Tap to make it swing.');
    h.innerHTML = '<span class="hang__sw"><i class="hang__str"></i>' + bow('h') + '</span>';
    document.body.appendChild(h);
    requestAnimationFrame(function () { h.classList.add('is-in'); });
    h.addEventListener('click', function () {
      var sw = h.firstChild; sw.classList.remove('is-kick'); void sw.offsetWidth; sw.classList.add('is-kick');
      if (window.PP && PP.burst) { var r = h.getBoundingClientRect(); PP.burst(r.left + r.width / 2, r.bottom - 20, 6); }
    });
  }
  function intro() {
    var o = document.createElement('div');
    o.className = 'bowin'; o.setAttribute('role', 'presentation');
    o.innerHTML = '<div class="bowin__stage">' + bow('i') + '<p class="bowin__t mono">pp.archive</p></div>';
    document.body.appendChild(o);
    var done = false;
    function end() {
      if (done) return; done = true; o.classList.add('is-out'); hang();
      setTimeout(function () { o.remove(); }, 800);
    }
    o.addEventListener('click', end); document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { end(); document.removeEventListener('keydown', k); } });
    setTimeout(end, 3300);
  }
  var embed = document.documentElement.classList.contains('is-embed');
  function go() { if (embed) return; if (reduce || off) { hang(); } else intro(); }
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
