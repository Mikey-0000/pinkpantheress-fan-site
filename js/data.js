/* ==========================================================================
   PinkPantheress fan archive — data
   Everything the site knows lives here: releases, tracks, links, gallery.
   To add audio: drop a file into assets/audio/ and list it in
   assets/audio/manifest.json  (see assets/audio/README.txt).
   ========================================================================== */
(function () {
  'use strict';

  var slug = function (s) {
    return String(s).toLowerCase().replace(/[()]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  };
  var q = encodeURIComponent;

  /* Streaming links are search / album URLs so they never go stale. */
  var links = {
    spotifyAlbum: function (t) { return 'https://open.spotify.com/search/' + q('PinkPantheress ' + t) + '/albums'; },
    spotifyTrack: function (t) { return 'https://open.spotify.com/search/' + q('PinkPantheress ' + t) + '/tracks'; },
    appleSearch: function (t) { return 'https://music.apple.com/gb/search?term=' + q('PinkPantheress ' + t); },
    youtubeMusic: function (t) { return 'https://music.youtube.com/search?q=' + q('PinkPantheress ' + t); },
    genius: function (t) { return 'https://genius.com/search?q=' + q('PinkPantheress ' + t); }
  };

  var releases = [
    {
      id: 'to-hell-with-it',
      title: 'to hell with it',
      display: 'To Hell With It',
      year: 2021,
      date: '15 October 2021',
      type: 'Mixtape',
      label: 'Parlophone / Elektra',
      length: '18:36 (original 10-track release)',
      art: 'assets/album-art/to-hell-with-it.jpg',
      artAlt: 'Fan-made sleeve for To Hell With It: a pink and lavender window on a blurred silver CD',
      theme: 'twi',
      era: 'the dreamy one',
      kicker: 'Debut mixtape · 2021',
      blurb: [
        'The debut mixtape gathered the songs that had been spreading through short clips and playlists through 2021 into one small, bright, slightly heartbroken record. Garage shuffles, drum and bass breaks and sampled melodies sit underneath a soft, close-up vocal, and the whole thing is over in under twenty minutes.',
        'It is the bedroom-pop end of the archive: blurry, nostalgic, early-internet in feeling, and built from songs short enough to loop on repeat.'
      ],
      facts: [
        ['Released', '15 October 2021'],
        ['Label', 'Parlophone / Elektra'],
        ['Runtime', '18:36 (original release)'],
        ['Sound', 'UK garage, drum and bass, dance-pop'],
        ['Singles', 'Break It Off, Pain, Passion, Just for Me, I Must Apologise'],
        ['Afterlife', 'Remix collection released 28 January 2022']
      ],
      tracks: [
        { title: 'Pain', desc: 'The June 2021 single that pulled a lot of listeners in. A heartbreak song dressed in breakbeats, and one of the two singles that reached the UK top 40.' },
        { title: 'I must apologise', desc: 'The last single released before the mixtape arrived (6 October 2021), written and produced with Oscar Scheller. Apologetic, wry and very short.' },
        { title: 'Just for Me', desc: 'The August 2021 single that went viral on TikTok and became one of the signature songs of the era, reaching the UK top 40.' },
        { title: 'Noticed', desc: 'A quieter, closer moment on the tape. Hushed vocals and a slower drift between the big singles.' },
        { title: 'All I need', desc: 'Sits in the middle of the run as a soft, repeating mood piece, the kind of track that works best on headphones late at night.' },
        { title: 'Passion', desc: 'Released July 2021 and her first single on the major label. Produced by IZCO and jkarri, it is built on a rushing rhythm and a wide-eyed melody.' },
        { title: 'Nineteen', desc: 'Produced by Dill Aitchison. A wistful look at growing up, with a bouncing beat underneath it.' },
        { title: 'Break It Off', desc: 'The first single from the project (June 2021), produced with drum and bass pioneer Adam F. Fast, breathless and brief.' },
        { title: 'Last Valentines', desc: 'A closing-credits kind of song: gentle, a little melancholy, and tailor-made for the final spin of the disc.' },
        { title: 'Passion (Remix)', desc: 'A remix take on the single, listed in this archive as a bonus cut. Same song, new rooms. See the remix collection for the official versions.', bonus: true }
      ]
    },
    {
      id: 'fancy-that',
      title: 'Fancy That',
      display: 'Fancy That',
      year: 2025,
      date: '9 May 2025',
      type: 'Mixtape',
      label: 'Warner Records UK',
      length: 'About 20 minutes (9-track release)',
      art: 'assets/album-art/fancy-that-cover.jpg',
      artAlt: 'Fancy That artwork: four frames of one figure in red tartan on a deep blue background',
      theme: 'ft',
      era: 'the glossy one',
      kicker: 'Second mixtape · 2025',
      blurb: [
        'Her second mixtape swaps the bedroom for a bigger, brighter stage. It leans into a very British sense of play: tartan, crowns, lipstick and Big Ben, with club-ready production and the kind of grand, glossy sound she had been teasing for months.',
        'Nine tracks and about twenty minutes, mostly produced by PinkPantheress with collaborators including The Dare, Aksel Arvid and Count Baldor. It reached number three in the UK and was shortlisted for the 2025 Mercury Prize.'
      ],
      facts: [
        ['Released', '9 May 2025'],
        ['Label', 'Warner Records UK'],
        ['Runtime', 'About 20 minutes (9 tracks)'],
        ['Producers', 'PinkPantheress, The Dare, Aksel Arvid, Count Baldor and more'],
        ['Chart', 'Number 3 in the UK'],
        ['Afterlife', 'Remix collection Fancy Some More? (10 October 2025)']
      ],
      tracks: [
        { title: 'Illegal', desc: 'The opener. A bright, swaggering start that later returned in remix form with guests including Anitta and SEVENTEEN.' },
        { title: 'Girl Like Me', desc: 'Second on the tape. It was later reworked on the remix collection alongside Oklou.' },
        { title: 'Tonight', desc: 'The lead single, released 4 April 2025. A clubby track built around a sample of a Panic! At The Disco song, produced with Aksel Arvid and Count Baldor.' },
        { title: 'Stars', desc: 'A glittering mid-tape highlight, remixed later with Yves for the follow-up collection.' },
        { title: 'Intermission', desc: 'A short breather in the middle of the record, like a curtain pulled across the stage between acts.' },
        { title: 'Noises', desc: 'Restless and busy, a track that turns small sounds into the hook.' },
        { title: 'Nice to Know You', desc: 'Light on its feet and quietly flirtatious, a slow smile of a song in the closing stretch.' },
        { title: 'Stateside', desc: 'Named by PinkPantheress as her favourite song on the project, and produced with The Dare, Aksel Arvid and Count Baldor. A transatlantic romance in miniature.' },
        { title: 'Romeo', desc: 'The ninth and final track on the tape, a closing statement that looks back over how far she has come.' },
        { title: 'Tonight (Remix)', desc: 'A remix take on the lead single, listed in this archive as a bonus cut. For the official versions see the Fancy Some More? collection.', bonus: true }
      ]
    }
  ];

  /* Derive songs + links */
  var songs = [];
  releases.forEach(function (r) {
    r.links = {
      spotify: links.spotifyAlbum(r.display),
      apple: r.id === 'to-hell-with-it' ? 'https://music.apple.com/gb/album/to-hell-with-it/1587060922' : links.appleSearch(r.display),
      youtube: links.youtubeMusic(r.display)
    };
    r.tracks.forEach(function (t, i) {
      var s = {
        id: r.id + '-' + slug(t.title),
        slug: slug(t.title),
        n: i + 1,
        title: t.title,
        desc: t.desc,
        bonus: !!t.bonus,
        release: r.id,
        releaseTitle: r.display,
        year: r.year,
        art: r.art,
        theme: r.theme
      };
      var base = t.title.replace(/\s*\(Remix\)/i, ' remix');
      s.links = {
        spotify: links.spotifyTrack(base),
        apple: links.appleSearch(base),
        youtube: links.youtubeMusic(base),
        genius: links.genius(t.title)
      };
      songs.push(s);
    });
    r.trackIds = songs.filter(function (s) { return s.release === r.id; }).map(function (s) { return s.id; });
  });

  /* Gallery. Add your own: put a file in assets/images and add a line here.
     cat: artwork | editorial | details | live | video | bts | promo */
  var gallery = [
    { src: 'assets/images/collage-red-crown.jpg', w: 1024, h: 1024, cat: 'artwork', title: 'Crown, phone box & roses', note: 'red collage, 01' },
    { src: 'assets/images/storm-picket-fence.jpg', w: 1024, h: 1024, cat: 'editorial', title: 'Storm over the picket fence', note: 'night shoot' },
    { src: 'assets/images/collage-big-ben.jpg', w: 736, h: 736, cat: 'artwork', title: 'Big Ben & tartan', note: 'blue collage, 02' },
    { src: 'assets/album-art/fancy-that-cover.jpg', w: 1099, h: 1099, cat: 'artwork', title: 'Fancy That: four frames', note: 'mixtape artwork' },
    { src: 'assets/images/detail-crown.jpg', w: 320, h: 320, cat: 'details', title: 'The crown', note: 'detail from red collage' },
    { src: 'assets/images/box-frame-tr.jpg', w: 549, h: 549, cat: 'editorial', title: 'Frame two: perched', note: 'from Fancy That artwork' },
    { src: 'assets/images/detail-fence-portrait.jpg', w: 400, h: 440, cat: 'details', title: 'Behind the fence', note: 'detail from night shoot' },
    { src: 'assets/images/detail-big-ben.jpg', w: 220, h: 400, cat: 'details', title: 'Big Ben, up close', note: 'detail from blue collage' },
    { src: 'assets/images/box-frame-bl.jpg', w: 549, h: 549, cat: 'editorial', title: 'Frame three: curled up', note: 'from Fancy That artwork' },
    { src: 'assets/images/detail-roses.jpg', w: 340, h: 480, cat: 'details', title: 'Roses & feathers', note: 'detail from red collage' },
    { src: 'assets/images/box-frame-tl.jpg', w: 549, h: 549, cat: 'editorial', title: 'Frame one: pressed to the glass', note: 'from Fancy That artwork' },
    { src: 'assets/images/detail-house.jpg', w: 430, h: 590, cat: 'details', title: 'The house at night', note: 'detail from night shoot' },
    { src: 'assets/images/detail-phone-box.jpg', w: 280, h: 280, cat: 'details', title: 'Red phone box', note: 'detail from red collage' },
    { src: 'assets/images/box-frame-br.jpg', w: 549, h: 549, cat: 'editorial', title: 'Frame four: lying down', note: 'from Fancy That artwork' },
    { src: 'assets/images/detail-silver-star.jpg', w: 306, h: 316, cat: 'details', title: 'Silver glitter star', note: 'detail from blue collage' },
    { src: 'assets/images/detail-lilies.jpg', w: 380, h: 320, cat: 'details', title: 'Lilies & lipstick', note: 'detail from red collage' }
  ];

  var catLabels = {
    artwork: 'Artwork', editorial: 'Editorial', details: 'Details', live: 'Live',
    video: 'Video stills', bts: 'Behind the scenes', promo: 'Promo', yours: 'Yours'
  };

  window.PP = window.PP || {};
  window.PP.DATA = { releases: releases, songs: songs, gallery: gallery, catLabels: catLabels };
  window.PP.links = links;
  window.PP.slug = slug;
  window.PP.song = function (id) {
    for (var i = 0; i < songs.length; i++) if (songs[i].id === id) return songs[i];
    return null;
  };
  window.PP.release = function (id) {
    for (var i = 0; i < releases.length; i++) if (releases[i].id === id) return releases[i];
    return null;
  };
})();
