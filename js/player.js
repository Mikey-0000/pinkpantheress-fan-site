/* ==========================================================================
   player.js — the floating player, powered by Spotify embeds.

   Songs really play. The player loads Spotify's official embed and (when
   Spotify's iFrame API loads) drives it: play, pause, next, previous.
   Spotify decides what you hear: signed in to Spotify in this browser you get
   full tracks, otherwise 30-second previews. The embed lives outside the
   page area, so music keeps going while you move between pages.

   If the iFrame API is blocked, it falls back to a plain Spotify embed that
   you control yourself; the LCD says so rather than pretending.
   ========================================================================== */
(function () {
  'use strict';
  var PP = window.PP, D = PP.DATA, $ = PP.$;

  /* inside a desktop-mode window: borrow the parent page's player instead of making a second one */
  if (document.documentElement.classList.contains('is-embed')) {
    try {
      if (window.parent && window.parent.PP && window.parent.PP.player) {
        PP.player = window.parent.PP.player;
        window.parent.document.addEventListener('pp:player', function (e) { document.dispatchEvent(new CustomEvent('pp:player', { detail: e.detail })); });
        return;
      }
    } catch (e) { /* cross-origin: fall through */ }
  }

  var st = { listId: 'all', queue: [], idx: -1, id: null, playing: false, mode: 'loading', pos: 0, dur: 0, advanced: null };
  var els = {};
  var ctl = null;

  var fmt = function (ms) {
    var t = Math.max(0, Math.floor((ms || 0) / 1000));
    var m = Math.floor(t / 60), s = t % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  };

  /* ---------- queues ---------- */
  function queueFor(listId) {
    if (listId === 'mine') return PP.playlist.ids.slice();
    if (listId === 'all') return D.songs.map(function (s) { return s.id; });
    var r = PP.release(listId);
    return r ? r.trackIds.slice() : [];
  }
  function uriFor(id) {
    var s = PP.song(id);
    if (!s) return 'spotify:album:' + D.spotify.albums['fancy-that'];
    if (s.spotify) return 'spotify:track:' + s.spotify;
    if (s.spotifyAlbum) return 'spotify:album:' + s.spotifyAlbum;
    return 'spotify:album:' + D.spotify.albums[s.release];
  }
  function srcFor(uri) {
    var p = uri.split(':');
    return 'https://open.spotify.com/embed/' + p[1] + '/' + p[2] + '?utm_source=generator&theme=0';
  }

  /* ---------- DOM ---------- */
  function build() {
    var el = document.createElement('aside');
    el.className = 'mp3';
    el.id = 'mp3';
    el.dataset.state = 'min';
    el.setAttribute('aria-label', 'Music player');
    el.innerHTML =
      '<button class="mp3__fab" type="button" aria-label="Open music player"><span class="cd cd--fab" id="mp3-fab-cd"></span></button>' +
      '<div class="mp3__body">' +
        '<div class="mp3__top"><span class="mp3__brand">pp&middot;player <i>via Spotify</i></span>' +
        '<button class="mp3__min" type="button" aria-label="Minimise music player">' + PP.icon('down') + '</button></div>' +
        '<div class="mp3__screen">' +
          '<div class="cd cd--art" id="mp3-cd"><img id="mp3-art" alt="" width="120" height="120"></div>' +
          '<div class="mp3__lcd">' +
            '<p class="mp3__title" id="mp3-title">pick a song</p>' +
            '<p class="mp3__sub" id="mp3-sub">press play</p>' +
            '<p class="mp3__status" id="mp3-status" role="status" aria-live="polite">LOADING SPOTIFY</p>' +
            '<div class="mp3__bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
          '</div>' +
        '</div>' +
        '<div class="mp3__ctrl">' +
          '<button type="button" id="mp3-prev" aria-label="Previous track">' + PP.icon('prev') + '</button>' +
          '<button type="button" id="mp3-play" class="mp3__play" aria-label="Play">' + PP.icon('play') + '</button>' +
          '<button type="button" id="mp3-next" aria-label="Next track">' + PP.icon('next') + '</button>' +
        '</div>' +
        '<div class="mp3__row">' +
          '<label class="mp3__list"><span class="sr-only">Playlist</span><select id="mp3-list"></select></label>' +
          '<button type="button" class="mp3__shuf" id="mp3-shuf" aria-label="Play a random song">shuffle</button>' +
        '</div>' +
        '<div class="mp3__embed" id="mp3-embed"></div>' +
        '<p class="mp3__note">Full songs if you are signed in to Spotify in this browser, otherwise 30-second previews.</p>' +
      '</div>';
    document.body.appendChild(el);
    var t = document.createElement('div');
    t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite');
    document.body.appendChild(t);
    ['art', 'title', 'sub', 'status', 'play', 'prev', 'next', 'list', 'shuf', 'embed', 'cd'].forEach(function (k) {
      els[k] = $('#mp3-' + k);
    });
    els.root = el; els.fabcd = $('#mp3-fab-cd');
    return el;
  }

  function fillLists() {
    var opts = [['all', 'All songs'], ['to-hell-with-it', 'To hell with it'], ['fancy-that', 'Fancy That'],
                ['mine', 'My playlist (' + PP.playlist.ids.length + ')']];
    els.list.innerHTML = opts.map(function (o) {
      return '<option value="' + o[0] + '">' + PP.esc(o[1]) + '</option>';
    }).join('');
    els.list.value = st.listId;
  }

  /* ---------- state -> UI ---------- */
  function status(msg, kind) { els.status.textContent = msg; els.status.dataset.kind = kind || ''; }
  function isPlaying() { return !!st.playing; }
  function refresh() {
    var s = PP.song(st.id);
    var playing = isPlaying();
    els.title.textContent = s ? s.title : 'pick a song';
    els.sub.textContent = s ? s.releaseTitle + ' · ' + s.year : 'press play';
    if (s) { els.art.src = s.art; els.art.alt = s.releaseTitle + ' artwork'; }
    else { els.art.src = 'assets/images/collage-red-crown.jpg'; els.art.alt = ''; }
    els.root.classList.toggle('is-playing', playing);
    els.cd.classList.toggle('is-spinning', playing);
    els.fabcd.classList.toggle('is-spinning', playing);
    els.fabcd.style.backgroundImage = s ? 'url("' + s.art + '")' : '';
    els.play.innerHTML = PP.icon(playing ? 'pause' : 'play');
    els.play.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    if (st.mode === 'loading') status('LOADING SPOTIFY');
    else if (st.mode === 'frame') status('PRESS PLAY IN THE SPOTIFY BOX', 'warn');
    else if (playing) status('PLAYING ' + fmt(st.pos) + ' / ' + fmt(st.dur), 'ok');
    else if (s) status(st.pos > 0 ? 'PAUSED ' + fmt(st.pos) : 'READY', 'ok');
    else status('READY', 'ok');
    persist();
    document.dispatchEvent(new CustomEvent('pp:player', { detail: { id: st.id, playing: playing, hasAudio: true } }));
    if ('mediaSession' in navigator && s) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: 'PinkPantheress', album: s.releaseTitle, artwork: [{ src: new URL(s.art, location.href).href, sizes: '1024x1024' }] });
        if (!refresh.ms) {
          refresh.ms = true;
          [['play', function () { PP.player.toggle(); }], ['pause', function () { PP.player.toggle(); }], ['previoustrack', function () { PP.player.prev(); }], ['nexttrack', function () { PP.player.next(); }]].forEach(function (a) { try { navigator.mediaSession.setActionHandler(a[0], a[1]); } catch (x) { /* unsupported action */ } });
        }
      } catch (e) { /* unsupported */ }
    }
  }
  function persist() {
    PP.store.set('pp.player', { id: st.id, listId: st.listId, open: els.root.dataset.state === 'open' });
  }
  function open() { els.root.dataset.state = 'open'; persist(); }
  function minimise() { els.root.dataset.state = 'min'; persist(); }

  /* ---------- Spotify ---------- */
  function mountFrame(uri) {
    st.mode = 'frame';
    els.embed.innerHTML = '<iframe title="Spotify player" src="' + srcFor(uri) + '" width="100%" height="152" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>';
  }
  function mountApi(IFrameAPI) {
    var holder = document.createElement('div');
    els.embed.innerHTML = '';
    els.embed.appendChild(holder);
    IFrameAPI.createController(holder, { uri: uriFor(st.id), width: '100%', height: 152 }, function (c) {
      ctl = c;
      st.mode = 'api';
      c.addListener('playback_update', function (e) {
        var d = e && e.data ? e.data : {};
        st.playing = !d.isPaused;
        st.pos = d.position || 0; st.dur = d.duration || 0;
        /* previews and full tracks both end with position at (or near) duration */
        if (st.dur > 0 && st.pos >= st.dur - 400 && st.advanced !== st.id) {
          st.advanced = st.id;
          st.playing = false;
          refresh();
          step(1, true);
          return;
        }
        refresh();
      });
      refresh();
    });
  }
  function bootSpotify() {
    var done = false;
    window.onSpotifyIframeApiReady = function (IFrameAPI) {
      if (done) return;
      done = true;
      mountApi(IFrameAPI);
    };
    var sc = document.createElement('script');
    sc.src = 'https://open.spotify.com/embed/iframe-api/v1';
    sc.async = true;
    sc.onerror = function () { if (!done) { done = true; mountFrame(uriFor(st.id)); refresh(); } };
    document.head.appendChild(sc);
    setTimeout(function () { if (!done) { done = true; mountFrame(uriFor(st.id)); refresh(); } }, 6000);
  }

  /* ---------- core actions ---------- */
  function load(id) {
    st.id = id; st.pos = 0; st.dur = 0; st.advanced = null; st.playing = false;
    var uri = uriFor(id);
    if (ctl && st.mode === 'api') { try { ctl.loadUri(uri); } catch (e) { /* ignore */ } }
    else if (st.mode === 'frame') mountFrame(uri);
  }
  function select(id, listId) {
    if (listId && listId !== st.listId) { st.listId = listId; st.queue = queueFor(listId); }
    if (!st.queue.length) st.queue = queueFor(st.listId);
    var i = st.queue.indexOf(id);
    if (i < 0) { st.listId = 'all'; st.queue = queueFor('all'); i = st.queue.indexOf(id); }
    st.idx = i;
    els.list.value = st.listId;
    load(id);
    refresh();
  }
  function play() {
    if (!st.id) {
      if (!st.queue.length) st.queue = queueFor(st.listId);
      if (!st.queue.length) { status('MY PLAYLIST IS EMPTY', 'warn'); return; }
      select(st.queue[0]);
    }
    if (st.mode === 'api' && ctl) {
      try { ctl.play(); } catch (e) { /* ignore */ }
      /* if the browser blocked it, tell the truth after a moment */
      var id = st.id;
      setTimeout(function () {
        if (st.id === id && !st.playing && st.mode === 'api') {
          open();
          PP.toast('Press the play button in the Spotify box to start. Browsers sometimes need that first tap.');
        }
      }, 2200);
    } else if (st.mode === 'frame') {
      open();
      PP.toast('Press play in the Spotify box.');
    } else {
      open();
      PP.toast('Spotify is still loading. Try again in a second.');
    }
  }
  function pause() { if (ctl && st.mode === 'api') { try { ctl.pause(); } catch (e) { /* ignore */ } } }
  function toggle() {
    if (ctl && st.mode === 'api') { if (!st.id) { play(); return; } try { ctl.togglePlay(); } catch (e) { /* ignore */ } }
    else play();
  }
  function step(dir, auto) {
    if (!st.queue.length) st.queue = queueFor(st.listId);
    if (!st.queue.length) return;
    var wasPlaying = isPlaying() || auto;
    var i = st.idx + dir;
    if (i < 0) i = st.queue.length - 1;
    if (i >= st.queue.length) i = 0;
    select(st.queue[i]);
    if (wasPlaying) setTimeout(play, 350);
  }

  /* ---------- public API ---------- */
  PP.player = {
    playSong: function (id, listId) { select(id, listId || st.listId); open(); play(); },
    playQueue: function (ids, start, label) {
      st.listId = label && PP.release(label) ? label : 'all';
      st.queue = ids.slice();
      select(ids[start || 0], st.listId);
      open(); play();
    },
    playRandom: function (listId) {
      var q = queueFor(listId || 'all');
      if (!q.length) return null;
      var id = q[Math.floor(Math.random() * q.length)];
      select(id, listId || 'all'); open(); play();
      return id;
    },
    select: function (id, listId) { select(id, listId); },
    toggle: toggle, next: function () { step(1); }, prev: function () { step(-1); },
    open: open, minimise: minimise,
    isPlaying: isPlaying,
    current: function () { return st.id; },
    mode: function () { return st.mode; },
    hasAudio: function () { return true; }
  };

  /* ---------- wiring ---------- */
  function wire() {
    els.root.querySelector('.mp3__fab').addEventListener('click', open);
    els.root.querySelector('.mp3__min').addEventListener('click', minimise);
    els.play.addEventListener('click', toggle);
    els.next.addEventListener('click', function () { step(1); });
    els.prev.addEventListener('click', function () { step(-1); });
    els.shuf.addEventListener('click', function () { PP.player.playRandom(els.list.value === 'mine' ? 'all' : els.list.value); });
    els.list.addEventListener('change', function () {
      st.listId = els.list.value; st.queue = queueFor(st.listId);
      if (!st.queue.length) { status('THAT LIST IS EMPTY', 'warn'); PP.toast('Add songs to your playlist on the Songs page first.'); return; }
      select(st.queue[0]);
    });
    document.addEventListener('pp:playlist', function () {
      var keep = els.list.value; fillLists(); els.list.value = keep;
      if (st.listId === 'mine') { st.queue = queueFor('mine'); st.idx = st.queue.indexOf(st.id); }
    });
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.setActionHandler('play', play);
        navigator.mediaSession.setActionHandler('pause', pause);
        navigator.mediaSession.setActionHandler('nexttrack', function () { step(1); });
        navigator.mediaSession.setActionHandler('previoustrack', function () { step(-1); });
      } catch (e) { /* unsupported */ }
    }
  }

  function boot() {
    build();
    var saved = PP.store.get('pp.player', null) || {};
    st.listId = saved.listId || 'all';
    fillLists();
    st.queue = queueFor(st.listId);
    if (!st.queue.length) { st.listId = 'all'; st.queue = queueFor('all'); els.list.value = 'all'; }
    wire();
    els.root.dataset.state = (typeof saved.open === 'boolean' ? saved.open : false) ? 'open' : 'min';
    st.id = saved.id && PP.song(saved.id) ? saved.id : 'fancy-that-tonight';
    st.idx = Math.max(0, st.queue.indexOf(st.id));
    refresh();
    bootSpotify();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
