/* ==========================================================================
   discography.js — release pages (modal "editorial experiences"),
   the Song Explorer (search, filters, lyric notebook) and the playlist.
   ========================================================================== */
(function () {
  'use strict';
  var PP = window.PP, D = PP.DATA, $ = PP.$, $$ = PP.$$, esc = PP.esc, icon = PP.icon;
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* ---------- now-playing markers (shared by every list on the page) ---------- */
  function markNow() {
    var cur = PP.player ? PP.player.current() : null;
    var playing = PP.player ? PP.player.isPlaying() : false;
    $$('[data-song-id]').forEach(function (el) {
      var on = el.dataset.songId === cur;
      el.classList.toggle('is-current', on);
      el.classList.toggle('is-playing', on && playing);
      var pb = $('[data-act=play]', el);
      if (pb) {
        pb.innerHTML = icon(on && playing ? 'pause' : 'play');
        pb.setAttribute('aria-label', (on && playing ? 'Pause ' : 'Play ') + el.dataset.title);
      }
    });
    $$('.rel-disc').forEach(function (d) {
      var rel = d.closest('.release');
      var s = cur && PP.song(cur);
      d.classList.toggle('is-spinning', !!(playing && s && rel && rel.dataset.release === s.release));
    });
  }
  document.addEventListener('pp:player', markNow);

  function syncAddButtons() {
    $$('[data-act=add]').forEach(function (b) {
      var row = b.closest('[data-song-id]');
      if (!row) return;
      var has = PP.playlist.has(row.dataset.songId);
      b.setAttribute('aria-pressed', String(has));
      b.innerHTML = icon(has ? 'check' : 'plus');
      b.setAttribute('aria-label', (has ? 'Remove from' : 'Add to') + ' my playlist: ' + row.dataset.title);
    });
  }
  document.addEventListener('pp:playlist', syncAddButtons);

  function rowAction(e, listId) {
    var b = e.target.closest('[data-act]');
    if (!b) return false;
    var row = b.closest('[data-song-id]');
    if (!row) return false;
    var id = row.dataset.songId;
    if (b.dataset.act === 'play') {
      if (PP.player.current() === id && PP.player.isPlaying()) PP.player.toggle();
      else PP.player.playSong(id, listId);
      return true;
    }
    if (b.dataset.act === 'add') {
      var added = PP.playlist.toggle(id);
      PP.toast(added ? 'Added to ' + PP.playlist.name : 'Removed from ' + PP.playlist.name);
      return true;
    }
    return false;
  }

  /* ======================================================================
     RELEASE MODAL
     ====================================================================== */
  var lastOpener = null;

  function trackHTML(s) {
    return '<li class="trk" data-song-id="' + s.id + '" data-title="' + esc(s.title) + '">' +
      '<span class="trk__n mono">' + pad(s.n) + '</span>' +
      '<button class="trk__title" type="button" aria-expanded="false" aria-controls="d-' + s.id + '"><span>' + esc(s.title) + '</span>' +
        (s.bonus ? '<em class="tag">bonus</em>' : '') + '</button>' +
      '<span class="trk__eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
      '<button class="icon-btn" type="button" data-act="play">' + icon('play') + '</button>' +
      '<button class="icon-btn" type="button" data-act="add" aria-pressed="false">' + icon('plus') + '</button>' +
      '<div class="trk__desc" id="d-' + s.id + '" hidden>' +
        '<p>' + esc(s.desc) + '</p>' +
        '<p class="trk__links mono"><a href="' + s.links.spotify + '" target="_blank" rel="noopener">Spotify ' + icon('arrow') + '</a>' +
        '<a href="' + s.links.apple + '" target="_blank" rel="noopener">Apple Music ' + icon('arrow') + '</a>' +
        '<a href="' + s.links.youtube + '" target="_blank" rel="noopener">YouTube Music ' + icon('arrow') + '</a></p>' +
      '</div></li>';
  }

  function releaseHTML(r) {
    var idx = D.releases.indexOf(r);
    var tracks = r.trackIds.map(function (id) { return trackHTML(PP.song(id)); }).join('');
    var facts = r.facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('');
    var disc = r.theme === 'ft'
      ? '<div class="rel-disc vinyl" aria-hidden="true"><span class="vinyl__label"></span></div>'
      : '<div class="rel-disc cd" aria-hidden="true"></div>';
    var barTitle = r.theme === 'twi' ? 'to hell with it.exe — media archive' : 'FANCY THAT — the archive edit';
    return '' +
      '<div class="release__bar"><span class="release__barname">' + esc(barTitle) + '</span><span class="release__barbtns">' +
        '<button type="button" data-rel-nav="-1" aria-label="Previous release">' + icon('prev') + '</button>' +
        '<button type="button" data-rel-nav="1" aria-label="Next release">' + icon('next') + '</button>' +
        '<button type="button" data-rel-close aria-label="Close release">' + icon('close') + '</button></span></div>' +
      '<div class="release__scroll">' +
        '<div class="rel-hero">' +
          '<div class="rel-art" data-tilt>' + disc +
            '<img class="rel-cover" src="' + r.art + '" alt="' + esc(r.artAlt) + '" width="900" height="900">' +
            '<span class="rel-sheen" aria-hidden="true"></span></div>' +
          '<div class="rel-head">' +
            '<p class="mono rel-kicker">' + esc(r.kicker) + '</p>' +
            '<h2 class="rel-title" id="rel-title">' + esc(r.display) + '</h2>' +
            '<p class="hand rel-era">' + esc(r.era) + ' ' + icon('sparkle') + '</p>' +
            '<p class="mono rel-line">' + esc(r.type) + ' · ' + esc(r.date) + ' · ' + esc(r.label) + '</p>' +
            '<div class="rel-actions">' +
              '<button class="btn" type="button" data-rel-play>' + icon('play') + ' Play release</button>' +
              '<button class="btn btn--ghost" type="button" data-rel-addall>' + icon('plus') + ' Add all to playlist</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="rel-body">' +
          '<section class="rel-story"><h3 class="cond">The story</h3>' +
            r.blurb.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
            '<dl class="rel-facts mono">' + facts + '</dl></section>' +
          '<section class="rel-tracks"><h3 class="cond">Tracklist <span class="mono">' + r.tracks.length + ' files</span></h3><ol>' + tracks + '</ol>' +
            '<p class="rel-foot mono">Tap a title for its note. Track notes mix public facts with fan impressions. Lyrics are not reproduced on this site.</p></section>' +
          '<section class="rel-stream"><h3 class="cond">Listen on</h3><div class="rel-links">' +
            '<a class="btn btn--silver" href="' + r.links.spotify + '" target="_blank" rel="noopener">Spotify ' + icon('arrow') + '</a>' +
            '<a class="btn btn--silver" href="' + r.links.apple + '" target="_blank" rel="noopener">Apple Music ' + icon('arrow') + '</a>' +
            '<a class="btn btn--silver" href="' + r.links.youtube + '" target="_blank" rel="noopener">YouTube Music ' + icon('arrow') + '</a>' +
          '</div><p class="rel-next hand">' + (idx === 0 ? 'next up: the glossy one →' : '← back to the dreamy one') + '</p></section>' +
        '</div>' +
      '</div>';
  }

  function openRelease(id, opener) {
    var r = PP.release(id);
    if (!r) return;
    var old = $('.release');
    if (old) old.remove();
    var el = document.createElement('div');
    el.className = 'release';
    el.dataset.theme = r.theme;
    el.dataset.release = r.id;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'rel-title');
    el.innerHTML = releaseHTML(r);
    document.body.appendChild(el);
    if (opener) lastOpener = opener;
    document.documentElement.classList.add('is-locked');
    PP.reduceMotion ? el.classList.add('is-open') : requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('is-open'); }); });
    if (history.replaceState && location.protocol !== 'file:') history.replaceState(null, '', '#' + id);
    else location.hash = id;
    syncAddButtons(); markNow();

    el.addEventListener('click', function (e) {
      if (e.target.closest('[data-rel-close]')) { closeRelease(); return; }
      var nav = e.target.closest('[data-rel-nav]');
      if (nav) {
        var i = (D.releases.indexOf(r) + parseInt(nav.dataset.relNav, 10) + D.releases.length) % D.releases.length;
        openRelease(D.releases[i].id);
        return;
      }
      if (e.target.closest('[data-rel-play]')) { PP.player.playQueue(r.trackIds.slice(), 0, r.id); return; }
      if (e.target.closest('[data-rel-addall]')) {
        var n = 0; r.trackIds.forEach(function (tid) { if (PP.playlist.add(tid)) n++; });
        PP.toast(n ? n + ' songs added to ' + PP.playlist.name : 'Already all in your playlist');
        return;
      }
      if (rowAction(e, r.id)) return;
      var t = e.target.closest('.trk__title');
      if (t) {
        var open = t.getAttribute('aria-expanded') === 'true';
        t.setAttribute('aria-expanded', String(!open));
        var d = document.getElementById(t.getAttribute('aria-controls'));
        d.hidden = open;
        t.closest('.trk').classList.toggle('is-open', !open);
      }
    });
    var first = $('[data-rel-close]', el);
    setTimeout(function () { if (first) first.focus({ preventScroll: true }); }, 60);
  }

  function closeRelease() {
    var el = $('.release');
    if (!el) return;
    el.classList.remove('is-open');
    document.documentElement.classList.remove('is-locked');
    if (history.replaceState && location.protocol !== 'file:') history.replaceState(null, '', location.pathname + location.search);
    else location.hash = '';
    setTimeout(function () { el.remove(); }, PP.reduceMotion ? 0 : 450);
    if (lastOpener && document.contains(lastOpener)) lastOpener.focus({ preventScroll: true });
  }

  document.addEventListener('keydown', function (e) {
    var el = $('.release.is-open');
    if (!el) return;
    if (e.key === 'Escape') { closeRelease(); return; }
    if (e.key === 'Tab') {
      var f = $$('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])', el).filter(function (n) { return !n.disabled && n.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  PP.pages.discography = function () {
    $$('[data-open-release]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        openRelease(b.dataset.openRelease, b);
      });
    });
    var fromHash = function () {
      var id = location.hash.replace('#', '');
      if (id && PP.release(id) && !$('.release')) openRelease(id);
    };
    fromHash();
    if (PP.wall) PP.wall();
    window.addEventListener('hashchange', fromHash);
    PP.onLeave(function () { window.removeEventListener('hashchange', fromHash); });
  };

  /* ======================================================================
     SONG EXPLORER
     ====================================================================== */
  function lyricKey(id) { return 'pp.lyrics.' + id; }

  PP.pages.songs = function () {
    var root = $('.explorer');
    if (!root) return;
    var list = $('.songlist', root);
    var input = $('#song-search', root);
    var sortSel = $('#song-sort', root);
    var count = $('#song-count', root);
    var state = { q: '', filter: 'all', sort: 'release', open: null, editing: null };

    function visible() {
      var q = state.q.trim().toLowerCase();
      var arr = D.songs.filter(function (s) {
        if (state.filter === 'mine' && !PP.playlist.has(s.id)) return false;
        if (state.filter !== 'all' && state.filter !== 'mine' && s.release !== state.filter) return false;
        if (!q) return true;
        return (s.title + ' ' + s.releaseTitle + ' ' + s.year + ' ' + s.n).toLowerCase().indexOf(q) > -1;
      });
      if (state.sort === 'az') arr.sort(function (a, b) { return a.title.localeCompare(b.title); });
      else if (state.sort === 'za') arr.sort(function (a, b) { return b.title.localeCompare(a.title); });
      else if (state.sort === 'new') arr.sort(function (a, b) { return b.year - a.year || a.n - b.n; });
      return arr;
    }

    function detailHTML(s) {
      var saved = PP.store.get(lyricKey(s.id), '');
      var editing = state.editing === s.id || !saved;
      var lyr = editing
        ? '<label class="mono" for="ly-' + s.id + '">Your lyric notebook</label>' +
          '<textarea id="ly-' + s.id + '" rows="6" maxlength="8000" placeholder="Paste lyrics you have the right to use, or write your own notes about this song. Saved only in this browser."></textarea>' +
          '<div class="lyr-actions"><button class="btn btn--small" type="button" data-lyr="save">Save</button>' +
          (saved ? '<button class="btn btn--small btn--ghost" type="button" data-lyr="cancel">Cancel</button>' : '') + '</div>'
        : '<p class="mono lyr-label">Your lyric notebook</p><pre class="lyr-sheet">' + esc(saved) + '</pre>' +
          '<div class="lyr-actions"><button class="btn btn--small btn--ghost" type="button" data-lyr="edit">Edit</button>' +
          '<button class="btn btn--small btn--ghost" type="button" data-lyr="clear">Clear</button></div>';
      return '<div class="song__detail" id="sd-' + s.id + '">' +
        '<div class="song__note"><p>' + esc(s.desc) + '</p>' +
        '<p class="mono song__meta2">Track ' + pad(s.n) + ' · ' + esc(s.releaseTitle) + ' · ' + s.year + (s.bonus ? ' · bonus cut' : '') + '</p>' +
        '<p class="song__links mono"><a href="' + s.links.spotify + '" target="_blank" rel="noopener">Spotify ' + icon('arrow') + '</a>' +
        '<a href="' + s.links.apple + '" target="_blank" rel="noopener">Apple Music ' + icon('arrow') + '</a>' +
        '<a href="' + s.links.youtube + '" target="_blank" rel="noopener">YouTube Music ' + icon('arrow') + '</a>' +
        '<a href="' + s.links.genius + '" target="_blank" rel="noopener">Official lyrics (Genius) ' + icon('arrow') + '</a></p></div>' +
        '<div class="song__lyrics">' + lyr + '</div></div>';
    }

    function rowHTML(s, i) {
      var open = state.open === s.id;
      return '<li class="song' + (open ? ' is-open' : '') + '" data-song-id="' + s.id + '" data-title="' + esc(s.title) + '" data-theme="' + s.theme + '">' +
        '<span class="song__idx mono">' + pad(i + 1) + '</span>' +
        '<span class="song__disc" aria-hidden="true"><img src="' + s.art + '" alt="" width="64" height="64" loading="lazy"></span>' +
        '<button class="song__title" type="button" aria-expanded="' + open + '" aria-controls="sd-' + s.id + '">' +
          '<span class="song__name">' + esc(s.title) + '</span>' +
          '<span class="song__rel mono">' + esc(s.releaseTitle) + ' · ' + s.year + ' · track ' + pad(s.n) + (s.bonus ? ' · bonus' : '') + '</span></button>' +
        '<span class="trk__eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
        '<span class="song__btns">' +
          '<button class="icon-btn" type="button" data-act="play">' + icon('play') + '</button>' +
          '<button class="icon-btn" type="button" data-act="add" aria-pressed="false">' + icon('plus') + '</button>' +
        '</span>' +
        (open ? detailHTML(s) : '') + '</li>';
    }

    function render() {
      var arr = visible();
      count.textContent = arr.length + (arr.length === 1 ? ' file' : ' files') + ' found';
      if (!arr.length) {
        list.innerHTML = '<li class="song-empty"><p class="hand">nothing here' + (state.filter === 'mine' ? ' yet. tap ＋ on a song and it lands in your playlist.' : ' for “' + esc(state.q) + '”.') + '</p>' +
          '<button class="btn btn--small" type="button" data-reset>Show everything</button></li>';
      } else {
        list.innerHTML = arr.map(rowHTML).join('');
      }
      syncAddButtons(); markNow();
    }

    input.addEventListener('input', function () { state.q = input.value; render(); });
    sortSel.addEventListener('change', function () { state.sort = sortSel.value; render(); });
    $$('.chip[data-filter]', root).forEach(function (c) {
      c.addEventListener('click', function () {
        state.filter = c.dataset.filter;
        $$('.chip[data-filter]', root).forEach(function (o) { o.setAttribute('aria-pressed', String(o === c)); });
        render();
      });
    });

    var queueIds = function () { return visible().map(function (s) { return s.id; }); };
    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-reset]')) {
        state.q = ''; state.filter = 'all'; input.value = '';
        $$('.chip[data-filter]', root).forEach(function (o) { o.setAttribute('aria-pressed', String(o.dataset.filter === 'all')); });
        render(); return;
      }
      /* playback buttons inside rows */
      var act = e.target.closest('[data-act]');
      if (act && act.closest('.songlist')) {
        var id = act.closest('[data-song-id]').dataset.songId;
        if (act.dataset.act === 'play') {
          if (PP.player.current() === id && PP.player.isPlaying()) PP.player.toggle();
          else PP.player.playQueue(queueIds(), queueIds().indexOf(id), 'all');
        } else rowAction(e, 'all');
        return;
      }
      var t = e.target.closest('.song__title');
      if (t) {
        var sid = t.closest('.song').dataset.songId;
        state.open = state.open === sid ? null : sid;
        state.editing = null;
        render();
        var row = $('[data-song-id="' + sid + '"] .song__title', list);
        if (row) row.focus({ preventScroll: true });
        return;
      }
      var ly = e.target.closest('[data-lyr]');
      if (ly) {
        var rowEl = ly.closest('[data-song-id]'), lid = rowEl.dataset.songId, a = ly.dataset.lyr;
        if (a === 'save') {
          var v = $('textarea', rowEl).value.trim();
          if (v) { PP.store.set(lyricKey(lid), v); PP.toast('Saved in this browser'); } else PP.store.del(lyricKey(lid));
          state.editing = null;
        } else if (a === 'edit') state.editing = lid;
        else if (a === 'cancel') state.editing = null;
        else if (a === 'clear') { PP.store.del(lyricKey(lid)); state.editing = null; PP.toast('Cleared'); }
        render();
        if (a === 'edit') { var ta = $('textarea', $('[data-song-id="' + lid + '"]', list)); if (ta) { ta.value = PP.store.get(lyricKey(lid), ''); ta.focus(); } }
      }
    });

    /* ---------- playlist notebook ---------- */
    var pList = $('.pl__list', root), pName = $('#pl-name', root), pCount = $('#pl-count', root);
    pName.value = PP.playlist.name;
    pName.addEventListener('change', function () { PP.playlist.setName(pName.value); pName.value = PP.playlist.name; });
    function renderPlaylist() {
      var ids = PP.playlist.ids;
      pCount.textContent = ids.length + (ids.length === 1 ? ' song' : ' songs');
      if (!ids.length) {
        pList.innerHTML = '<li class="pl__empty hand">tap ＋ on any song and it lands here ♡</li>';
      } else {
        pList.innerHTML = ids.map(function (id, i) {
          var s = PP.song(id);
          return '<li data-song-id="' + id + '" data-title="' + esc(s.title) + '"><span class="pl__n mono">' + pad(i + 1) + '</span>' +
            '<button class="pl__t" type="button" data-pl="play">' + esc(s.title) + '<small class="mono">' + esc(s.releaseTitle) + '</small></button>' +
            '<span class="pl__tools"><button type="button" data-pl="up" aria-label="Move up">' + icon('up') + '</button>' +
            '<button type="button" data-pl="down" aria-label="Move down">' + icon('down') + '</button>' +
            '<button type="button" data-pl="rm" aria-label="Remove">' + icon('close') + '</button></span></li>';
        }).join('');
      }
      markNow();
    }
    pList.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pl]');
      if (!b) return;
      var id = b.closest('li').dataset.songId;
      if (b.dataset.pl === 'play') PP.player.playQueue(PP.playlist.ids.slice(), PP.playlist.ids.indexOf(id), 'all');
      if (b.dataset.pl === 'rm') PP.playlist.remove(id);
      if (b.dataset.pl === 'up') PP.playlist.move(id, -1);
      if (b.dataset.pl === 'down') PP.playlist.move(id, 1);
    });
    $('[data-pl-playall]', root).addEventListener('click', function () {
      if (!PP.playlist.ids.length) { PP.toast('Your playlist is empty. Add a song with ＋ first.'); return; }
      PP.player.playQueue(PP.playlist.ids.slice(), 0, 'all');
    });
    $('[data-pl-clear]', root).addEventListener('click', function () {
      if (!PP.playlist.ids.length) return;
      PP.playlist.clear(); PP.toast('Playlist cleared');
    });
    $('[data-pl-copy]', root).addEventListener('click', function () {
      if (!PP.playlist.ids.length) { PP.toast('Nothing to copy yet'); return; }
      var text = PP.playlist.name + '\n' + PP.playlist.ids.map(function (id, i) {
        var s = PP.song(id); return (i + 1) + '. ' + s.title + ' — ' + s.releaseTitle + ' (' + s.year + ')';
      }).join('\n');
      var done = function () { PP.toast('Playlist copied to clipboard'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { PP.toast('Could not copy'); });
      else {
        var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (er) { PP.toast('Could not copy'); }
        ta.remove();
      }
    });
    var onPl = function () {
      renderPlaylist();
      if (state.filter === 'mine') render(); else syncAddButtons();
    };
    document.addEventListener('pp:playlist', onPl);
    PP.onLeave(function () { document.removeEventListener('pp:playlist', onPl); });

    render(); renderPlaylist();
  };
})();
