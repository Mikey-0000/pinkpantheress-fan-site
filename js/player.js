/* ==========================================================================
   player.js — the floating early-2000s MP3 player.

   Honest by design: no audio is bundled with this site. A track only plays if
   (a) assets/audio/manifest.json points to a file you added, or
   (b) the visitor loads their own file with the LOAD AUDIO button.
   Otherwise the display says so instead of pretending to play.
   ========================================================================== */
(function () {
  'use strict';
  var PP = window.PP, D = PP.DATA, $ = PP.$;
  var audio = new Audio();
  audio.preload = 'none';

  var manifest = {};           /* song id or slug -> relative url */
  var local = {};              /* song id -> { url, name } (visitor's own files) */
  var st = { listId: 'all', queue: [], idx: -1, id: null, ui: null };
  var els = {};

  var fmt = function (t) {
    if (!isFinite(t) || t < 0) return '0:00';
    var m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  };

  /* ---------- queues ---------- */
  function queueFor(listId) {
    if (listId === 'mine') return PP.playlist.ids.slice();
    if (listId === 'all') return D.songs.map(function (s) { return s.id; });
    var r = PP.release(listId);
    return r ? r.trackIds.slice() : [];
  }
  function sourceFor(id) {
    if (!id) return '';
    if (local[id]) return local[id].url;
    var s = PP.song(id);
    return manifest[id] || (s && manifest[s.slug]) || '';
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
        '<div class="mp3__top"><span class="mp3__brand">PP&middot;2000 <i>digital audio</i></span>' +
        '<button class="mp3__min" type="button" aria-label="Minimise music player">' + PP.icon('down') + '</button></div>' +
        '<div class="mp3__screen">' +
          '<div class="cd cd--art" id="mp3-cd"><img id="mp3-art" alt="" width="120" height="120"></div>' +
          '<div class="mp3__lcd">' +
            '<p class="mp3__title" id="mp3-title">pick a song</p>' +
            '<p class="mp3__sub" id="mp3-sub">press play or load audio</p>' +
            '<p class="mp3__status" id="mp3-status" role="status" aria-live="polite">NO AUDIO LOADED</p>' +
            '<div class="mp3__bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
          '</div>' +
        '</div>' +
        '<div class="mp3__time"><span id="mp3-cur">0:00</span>' +
          '<input id="mp3-seek" type="range" min="0" max="1000" value="0" step="1" aria-label="Seek" disabled>' +
          '<span id="mp3-dur">0:00</span></div>' +
        '<div class="mp3__ctrl">' +
          '<button type="button" id="mp3-prev" aria-label="Previous track">' + PP.icon('prev') + '</button>' +
          '<button type="button" id="mp3-play" class="mp3__play" aria-label="Play">' + PP.icon('play') + '</button>' +
          '<button type="button" id="mp3-next" aria-label="Next track">' + PP.icon('next') + '</button>' +
        '</div>' +
        '<div class="mp3__row">' +
          '<label class="mp3__vol">' + PP.icon('vol') + '<span class="sr-only">Volume</span><input id="mp3-vol" type="range" min="0" max="100" value="80"></label>' +
          '<label class="mp3__list"><span class="sr-only">Playlist</span><select id="mp3-list"></select></label>' +
        '</div>' +
        '<div class="mp3__row mp3__row--load">' +
          '<button type="button" class="mp3__load" id="mp3-load">' + PP.icon('upload') + ' load audio file</button>' +
          '<input id="mp3-file" type="file" accept="audio/*" multiple hidden>' +
        '</div>' +
      '</div>';
    document.body.appendChild(el);
    var t = document.createElement('div');
    t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite');
    document.body.appendChild(t);
    ['art', 'title', 'sub', 'status', 'cur', 'dur', 'seek', 'play', 'prev', 'next', 'vol', 'list', 'load', 'file', 'cd'].forEach(function (k) {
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
  function status(msg, kind) {
    els.status.textContent = msg;
    els.status.dataset.kind = kind || '';
  }
  function isPlaying() { return !audio.paused && !audio.ended && !!audio.src; }
  function refresh() {
    var s = PP.song(st.id);
    var playing = isPlaying();
    els.title.textContent = s ? s.title : 'pick a song';
    els.sub.textContent = s ? s.releaseTitle + ' · ' + s.year : 'press play or load audio';
    if (s) { els.art.src = s.art; els.art.alt = s.releaseTitle + ' artwork'; }
    else { els.art.src = 'assets/album-art/to-hell-with-it.jpg'; els.art.alt = ''; }
    els.root.classList.toggle('is-playing', playing);
    els.cd.classList.toggle('is-spinning', playing);
    els.fabcd.classList.toggle('is-spinning', playing);
    els.play.innerHTML = PP.icon(playing ? 'pause' : 'play');
    els.play.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    var src = sourceFor(st.id);
    els.seek.disabled = !src || !isFinite(audio.duration);
    if (playing) status(local[st.id] ? 'PLAYING · LOCAL FILE' : 'PLAYING', 'ok');
    else if (!s) status('NO AUDIO LOADED');
    else if (!src) status('NO AUDIO FOR THIS TRACK', 'warn');
    else if (audio.currentTime > 0 && !audio.ended) status('PAUSED', 'ok');
    else status('READY' + (local[st.id] ? ' · ' + local[st.id].name.slice(0, 22).toUpperCase() : ''), 'ok');
    els.load.classList.toggle('needs-audio', !!s && !src);
    persist();
    document.dispatchEvent(new CustomEvent('pp:player', { detail: { id: st.id, playing: playing, hasAudio: !!src } }));
    if ('mediaSession' in navigator && s) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: s.title, artist: 'PinkPantheress', album: s.releaseTitle,
          artwork: [{ src: new URL(s.art, location.href).href, sizes: '512x512', type: 'image/jpeg' }]
        });
      } catch (e) { /* unsupported */ }
    }
  }
  function persist() {
    PP.store.set('pp.player', {
      id: st.id, listId: st.listId, vol: audio.volume,
      open: els.root.dataset.state === 'open'
    });
  }

  /* ---------- core actions ---------- */
  function ensureSrc() {
    var src = sourceFor(st.id);
    if (!src) { audio.pause(); audio.removeAttribute('src'); audio.load(); return ''; }
    var abs = new URL(src, location.href).href;
    if (audio.src !== abs) { audio.src = src; }
    return src;
  }
  function select(id, listId) {
    if (listId && listId !== st.listId) { st.listId = listId; st.queue = queueFor(listId); }
    if (!st.queue.length) st.queue = queueFor(st.listId);
    var i = st.queue.indexOf(id);
    if (i < 0) { st.listId = 'all'; st.queue = queueFor('all'); i = st.queue.indexOf(id); }
    st.idx = i; st.id = id;
    els.list.value = st.listId;
    audio.pause();
    ensureSrc();
    els.seek.value = 0; els.cur.textContent = '0:00'; els.dur.textContent = '0:00';
    refresh();
  }
  function play() {
    if (!st.id) {
      if (!st.queue.length) st.queue = queueFor(st.listId);
      if (!st.queue.length) { status('MY PLAYLIST IS EMPTY', 'warn'); return; }
      select(st.queue[0]);
    }
    var src = ensureSrc();
    if (!src) {
      open();
      refresh();
      PP.toast('No audio file for this track yet. Use "load audio file" on the player.');
      return;
    }
    var p = audio.play();
    if (p && p.catch) p.catch(function () { status('COULD NOT PLAY THIS FILE', 'warn'); });
  }
  function pause() { audio.pause(); }
  function toggle() { if (isPlaying()) pause(); else play(); }
  function step(dir, auto) {
    if (!st.queue.length) st.queue = queueFor(st.listId);
    if (!st.queue.length) return;
    var wasPlaying = isPlaying() || auto;
    var i = st.idx + dir;
    if (i < 0) i = st.queue.length - 1;
    if (i >= st.queue.length) i = 0;
    select(st.queue[i]);
    if (wasPlaying && sourceFor(st.id)) play();
    else if (wasPlaying && !sourceFor(st.id)) status('NO AUDIO FOR THIS TRACK', 'warn');
  }
  function open() { els.root.dataset.state = 'open'; persist(); }
  function minimise() { els.root.dataset.state = 'min'; persist(); }

  /* ---------- public API ---------- */
  PP.player = {
    playSong: function (id, listId) { select(id, listId || st.listId); open(); play(); },
    playQueue: function (ids, start, label) {
      st.listId = label && PP.release(label) ? label : 'all';
      st.queue = ids.slice();
      select(ids[start || 0], st.listId);
      open(); play();
    },
    select: function (id, listId) { select(id, listId); },
    toggle: toggle, next: function () { step(1); }, prev: function () { step(-1); },
    open: open, minimise: minimise,
    isPlaying: isPlaying,
    current: function () { return st.id; },
    hasAudio: function (id) { return !!sourceFor(id); }
  };

  /* ---------- wiring ---------- */
  function wire() {
    els.root.querySelector('.mp3__fab').addEventListener('click', open);
    els.root.querySelector('.mp3__min').addEventListener('click', minimise);
    els.play.addEventListener('click', toggle);
    els.next.addEventListener('click', function () { step(1); });
    els.prev.addEventListener('click', function () {
      if (audio.currentTime > 3) { audio.currentTime = 0; } else step(-1);
    });
    els.vol.addEventListener('input', function () { audio.volume = els.vol.value / 100; persist(); });
    els.list.addEventListener('change', function () {
      st.listId = els.list.value; st.queue = queueFor(st.listId);
      if (!st.queue.length) { status('THAT LIST IS EMPTY', 'warn'); PP.toast('Add songs to your playlist on the Songs page first.'); return; }
      select(st.queue[0]);
    });
    els.load.addEventListener('click', function () { els.file.click(); });
    els.file.addEventListener('change', function () {
      var files = Array.prototype.slice.call(els.file.files || []).filter(function (f) { return /^audio\//.test(f.type) || /\.(mp3|m4a|wav|ogg|flac|aac)$/i.test(f.name); });
      els.file.value = '';
      if (!files.length) { status('THAT IS NOT AN AUDIO FILE', 'warn'); return; }
      if (!st.id) {
        if (!st.queue.length) st.queue = queueFor(st.listId);
        if (!st.queue.length) st.queue = queueFor('all');
        st.id = st.queue[0]; st.idx = 0;
      }
      files.forEach(function (f, i) {
        var tid = st.queue[st.idx + i];
        if (!tid) return;
        if (local[tid]) URL.revokeObjectURL(local[tid].url);
        local[tid] = { url: URL.createObjectURL(f), name: f.name };
      });
      select(st.id);
      PP.toast(files.length > 1 ? files.length + ' files attached to the next tracks in this list.' : 'Attached "' + files[0].name + '" to this track.');
      play();
    });
    els.seek.addEventListener('input', function () {
      if (isFinite(audio.duration)) audio.currentTime = (els.seek.value / 1000) * audio.duration;
    });

    audio.addEventListener('timeupdate', function () {
      els.cur.textContent = fmt(audio.currentTime);
      if (isFinite(audio.duration) && audio.duration > 0 && document.activeElement !== els.seek) {
        els.seek.value = Math.round((audio.currentTime / audio.duration) * 1000);
      }
    });
    audio.addEventListener('loadedmetadata', function () { els.dur.textContent = fmt(audio.duration); els.seek.disabled = false; });
    audio.addEventListener('play', refresh);
    audio.addEventListener('pause', refresh);
    audio.addEventListener('ended', function () { step(1, true); });
    audio.addEventListener('error', function () { if (audio.getAttribute('src')) status('COULD NOT LOAD THIS FILE', 'warn'); });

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
    audio.volume = typeof saved.vol === 'number' ? saved.vol : 0.8;
    els.vol.value = Math.round(audio.volume * 100);
    st.listId = saved.listId || 'all';
    fillLists();
    st.queue = queueFor(st.listId);
    if (!st.queue.length) { st.listId = 'all'; st.queue = queueFor('all'); els.list.value = 'all'; }
    wire();
    var open0 = typeof saved.open === 'boolean' ? saved.open : false;
    els.root.dataset.state = open0 ? 'open' : 'min';
    if (saved.id && PP.song(saved.id)) { st.id = saved.id; st.idx = Math.max(0, st.queue.indexOf(saved.id)); }
    refresh();
    /* optional audio you add yourself: assets/audio/manifest.json */
    if (location.protocol !== 'file:' && window.fetch) {
      fetch('assets/audio/manifest.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; })
        .then(function (m) { manifest = m && typeof m === 'object' ? m : {}; ensureSrc(); refresh(); })
        .catch(function () { /* no manifest: that is fine */ });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
