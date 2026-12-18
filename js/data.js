/* ==========================================================================
   PinkPantheress fan archive — data
   Everything the site knows lives here: releases, tracks, links, gallery.
   Music plays through Spotify embeds (see js/player.js).
   ========================================================================== */
(function () {
  'use strict';

  var slug = function (s) {
    return String(s).toLowerCase().replace(/[()]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  };
  var q = encodeURIComponent;

  /* Spotify ids were checked against open.spotify.com. Anything without a
     track id (a few tracks I could not confirm) falls back to its album. */
  var SPOTIFY = {
    artist: '78rUTD7y6Cy67W1RVzYs7t',
    albums: {
      'to-hell-with-it': '65YAjLCn7Jp33nJpOxIPMe',
      'fancy-that': '3o81FH5FTYVtoBQOZr3T7y',
      'heaven-knows': '2pOEFqvfxp5uUQ8vQEmVA0',
      'fancy-some-more': '12Lig9oAX9nvpWHft5cHgF',
      'take-me-home': '4CykmPXyJzacASnoxR33ns'
    }
  };
  var links = {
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
      length: '18:36 (10 tracks)',
      art: 'assets/album-art/to-hell-with-it.jpg',
      artAlt: 'Cover of to hell with it: a woman with long braids behind a white picket fence in front of a house at night, with lightning in the sky',
      theme: 'twi',
      era: 'the bedroom one',
      kicker: 'Debut mixtape · 2021',
      blurb: [
        'The debut mixtape gathered the songs that had been spreading through short clips in 2021 into one small, bright, slightly heartbroken record. Garage shuffles, drum and bass breaks and sampled melodies sit under whispered vocals, and almost nothing runs past two minutes.',
        'She has said she picked the title after asking friends over FaceTime, and that it was her way of saying to hell with it and finally releasing full versions of songs that had only existed as snippets. It debuted at number 20 in the UK and went Gold.'
      ],
      facts: [
        ['Released', '15 October 2021'],
        ['Label', 'Parlophone / Elektra'],
        ['Runtime', '18:36, ten tracks'],
        ['Sound', 'UK garage, drum and bass, bedroom pop'],
        ['Singles', 'Break It Off, Pain, Passion, Just for Me, I Must Apologise'],
        ['Chart', 'Number 20 UK, certified Gold'],
        ['Afterlife', 'Remix collection, 28 January 2022']
      ],
      tracks: [
        { title: 'Pain', time: '1:38', spotify: '4S4QJfBGGrC8jRIjJHf1Ka', sample: ['Sweet Female Attitude', 'Flowers'],
          desc: 'The song that pulled the most listeners in. A heartbreak lyric over rushing breakbeats, it passed a billion Spotify streams and was one of two singles from the tape to reach the UK top 40.' },
        { title: 'I Must Apologise', time: '1:48', spotify: '2rrq3SGYxk90xLx5fMmPhZ', sample: ['Crystal Waters', 'Gypsy Woman'],
          desc: 'Written with Oscar Scheller and the last single before the tape landed. Wry, apologetic and built on a house classic.' },
        { title: 'Last Valentines', time: '1:13', spotify: '5aX9ocVkS6HqK5orEbsOoe', sample: ['Linkin Park', 'Forgotten'],
          desc: 'The shortest song on the tape, a flash of a love song that leans on an emo sample.' },
        { title: 'Passion', time: '2:18', spotify: null,
          desc: 'Released in July 2021 and produced by Izco and jkarri. A wide-eyed melody over a rolling rhythm.' },
        { title: 'Just for Me', time: '1:56', spotify: '1Vrj9Vcbb0lOG94pQbYvzv',
          desc: 'Produced by Mura Masa. A clip of it spread first, then the full song arrived in August 2021 and became her highest-charting single of the era (number 27 in the UK).' },
        { title: 'Noticed I Cried', time: '1:22', spotify: '5w9YU63asHqNFyWq3nCsSl', sample: ['Signaldrift', 'And Yet...'],
          desc: 'Hushed and brief, made with Oscar Scheller. A quieter drift between the big singles.' },
        { title: 'Reason', time: '2:11', spotify: '0REGWAoURfSLQe5hQhlsKK',
          desc: 'Co-produced with Zach Nahome. A soft, steady mood piece in the second half of the tape.' },
        { title: 'All My Friends Know', time: '1:58', spotify: null, sample: ['Sven Torstenson', 'Wind Glider'],
          desc: 'Produced by Dill Aitchison and Kairos Laferme, floating over a sampled ambient track.' },
        { title: 'Nineteen', time: '2:33', spotify: '5XmI1062gtk39XjFMRye0K', sample: ['Toco', 'Outro Lugar'],
          desc: 'The longest song on the tape, a look at growing up over a Brazilian-tinged sample. Produced by Dill Aitchison.' },
        { title: 'Break It Off', time: '1:36', spotify: '78ul3D77noQsYjSwvwiPU1', sample: ['Adam F', 'Circles'], bonus: true,
          desc: 'The bonus closer and the first single (June 2021). Built on a pitched sample of drum and bass pioneer Adam F, who also co-produced it.' }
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
      length: '20:33 (9 tracks)',
      art: 'assets/images/collage-red-crown.jpg',
      artAlt: 'Fancy That artwork: a crowned figure ringed with roses and lilies and a red phone box on a deep red ground',
      theme: 'ft',
      era: 'the kitsch one',
      kicker: 'Second mixtape · 2025',
      blurb: [
        'Her second mixtape trades the bedroom for the dance floor. It is deliberately, joyfully British: crowns, phone boxes, tartan and Big Ben on the artwork, and a sound borrowed from 90s and 2000s big-beat, house and pop.',
        'Nine tracks, about twenty minutes, mostly produced by PinkPantheress with Aksel Arvid, Count Baldor and collaborators including The Dare. It reached number three in the UK, was shortlisted for the Mercury Prize, and earned Grammy nominations for the album and for Illegal.'
      ],
      facts: [
        ['Released', '9 May 2025'],
        ['Label', 'Warner Records UK'],
        ['Runtime', '20:33, nine tracks'],
        ['Producers', 'PinkPantheress, Aksel Arvid, Count Baldor, The Dare and more'],
        ['Chart', 'Number 3 UK, Gold'],
        ['Honours', 'Mercury Prize shortlist; two Grammy nominations'],
        ['Afterlife', 'Remix collection Fancy Some More?, 10 October 2025']
      ],
      tracks: [
        { title: 'Illegal', time: '2:29', spotify: '1WmBVbFmLt0w6zPP37TeCG', sample: ['Underworld', 'Dark & Long'],
          desc: 'The opener, built on an Underworld track. It earned a Grammy nomination for Best Dance Pop Recording.' },
        { title: 'Girl Like Me', time: '2:25', spotify: '7aYGCP34Xo6XujY7Ix1DxB', sample: ['Basement Jaxx', 'Romeo'],
          desc: 'Borrows from two Basement Jaxx songs. It became a single in 2026 and part of her Tonight Show medley.' },
        { title: 'Tonight', time: '2:54', spotify: '5QCfOMH5K7bS4dH7H7PNeI', sample: ['Panic! at the Disco', 'Do You Know What I’m Seeing?'],
          desc: 'The lead single (4 April 2025). A clubby flip of a Panic! at the Disco song, with a Regency-style video.' },
        { title: 'Stars', time: '2:21', spotify: '0ZzHRRPxUmNVr4vWNnlDAe', sample: ['Just Jack', 'Starz in Their Eyes'],
          desc: 'Her second time using the Just Jack sample (the first was Attracted to You), plus a Basement Jaxx cut.' },
        { title: 'Intermission', time: '0:24', spotify: '6nlIvHKnWYZ1cEZBEANp5V',
          desc: 'Twenty-four seconds of curtain between acts.' },
        { title: 'Noises', time: '1:44', spotify: '3dTyQ8CON5t5jreYf2GRhA', sample: ['Groove Armada', 'Suntoucher'],
          desc: 'Restless and busy, sampling both a rap track and a Groove Armada chiller.' },
        { title: 'Nice to Know You', time: '2:50', spotify: '39BYU2nLFR8Q1RcPdVvUMn', sample: ['William Orbit & Sugababes', 'Spiral'],
          desc: 'Flirtatious and light on its feet, mixing a Sugababes-era sample with a Jessica Simpson one.' },
        { title: 'Stateside', time: '2:48', spotify: '5UBfLYnkImP1RKMMy4TGs8', sample: ['Groove Armada', 'I See You Baby'],
          desc: 'Her stated favourite on the project, made with The Dare. A transatlantic romance in miniature, later remixed with Zara Larsson.' },
        { title: 'Romeo', time: '2:34', spotify: '6POxiQbr5dFg2gU68yh4NK', sample: ['Basement Jaxx', 'Good Luck'],
          desc: 'The closer. She teased it on TikTok in April 2024, long before the tape, and a video followed in August 2025.' }
      ]
    }
  ];

  /* More of her music: shown as Spotify embeds on the discography page. */
  var more = [
    { id: 'heaven-knows', title: 'Heaven knows', year: 2023, type: 'Debut album', note: '13 songs, 34 minutes. Released 10 November 2023, with guests including Ice Spice, Central Cee, Kelela and Rema.' },
    { id: 'fancy-some-more', title: 'Fancy Some More?', year: 2025, type: 'Remix album', note: 'A 31-song expansion of Fancy That, released 10 October 2025, with guests from Kylie Minogue and Zara Larsson to Kaytranada and Sugababes.' },
    { id: 'take-me-home', title: 'Take me home', year: 2022, type: 'EP', note: 'A three-song EP from between the two mixtapes.' }
  ];

  /* Derive songs + links */
  var songs = [];
  releases.forEach(function (r) {
    r.spotifyAlbum = SPOTIFY.albums[r.id];
    r.links = {
      spotify: 'https://open.spotify.com/album/' + r.spotifyAlbum,
      apple: r.id === 'to-hell-with-it' ? 'https://music.apple.com/gb/album/to-hell-with-it/1587060922' : 'https://music.apple.com/gb/album/fancy-that/1806614239',
      youtube: 'https://music.youtube.com/search?q=' + q('PinkPantheress ' + r.display)
    };
    r.tracks.forEach(function (t, i) {
      var s = {
        id: r.id + '-' + slug(t.title),
        slug: slug(t.title),
        n: i + 1,
        title: t.title,
        desc: t.desc,
        time: t.time,
        sample: t.sample || null,
        spotify: t.spotify || null,
        bonus: !!t.bonus,
        release: r.id,
        releaseTitle: r.display,
        year: r.year,
        art: r.art,
        theme: r.theme
      };
      s.links = {
        spotify: t.spotify ? 'https://open.spotify.com/track/' + t.spotify : links.spotifyTrack(t.title),
        apple: links.appleSearch(t.title),
        youtube: links.youtubeMusic(t.title),
        genius: links.genius(t.title)
      };
      songs.push(s);
    });
    r.trackIds = songs.filter(function (s) { return s.release === r.id; }).map(function (s) { return s.id; });
  });

  /* Singles and features: Spotify ids below were checked against Spotify's own listings.
     "album" means the item is played as that single's album, from track one. */
  var SINGLES = [
    { t: 'Attracted to You', y: 2021, time: '1:07', track: '4fPjI40ElIwJQ4DJJxSCOe', album: '3tY6ZOPhcl9B5HVVhs7GkC', kind: 'Single', who: 'PinkPantheress', desc: 'One of her earliest songs: a one minute, seven second sketch from 2021.' },
    { t: 'Picture in My Mind', y: 2022, time: '2:56', track: '0z3YYobsavHguLTgqg5GC1', kind: 'Single', who: 'with Sam Gellaitry', desc: 'A 2022 single made with the Scottish producer Sam Gellaitry, released in August that year.' },
    { t: "Boy's a Liar", y: 2022, time: '2:11', track: '3NanY0K4okhIQzL33U5Ad8', album: '5Kdlc7Kds94W7UFFg6Me0N', kind: 'Single', who: 'with Mura Masa', desc: 'Her big viral moment, made with Mura Masa and released in late 2022. It later opened the Take me home EP.' },
    { t: "Boy's a Liar Pt. 2", y: 2023, time: '2:11', track: '1EykrYMcP8KxWhVG5UBrC7', kind: 'Feature', who: 'with Ice Spice', desc: 'The February 2023 follow-up with Ice Spice, later added to Heaven knows as a bonus track.' },
    { t: 'Rush', y: 2023, time: '2:36', track: '4gqakJ2DQ5NoTqNHxyIBAM', kind: 'Feature', who: 'Troye Sivan, with PinkPantheress and Hyunjin', desc: "A July 2023 single by Troye Sivan, with guest parts from PinkPantheress and Hyunjin of Stray Kids." },
    { t: 'Mosquito', y: 2023, time: '2:27', album: '0v71HfYxKmyN4kGA96Iwn2', kind: 'Single', who: 'from Heaven knows', desc: 'The lead single from Heaven knows, released in October 2023. This plays the double single from its first track.' },
    { t: 'Capable of Love', y: 2023, time: '3:43', album: '0v71HfYxKmyN4kGA96Iwn2', kind: 'Single', who: 'from Heaven knows', desc: 'A Heaven knows single from 2023, released as a pair with Mosquito.' },
    { t: 'Turn It Up', y: 2024, time: '2:27', track: '1YhNljrEyPYaYNgBNsWap5', album: '53oYO35gOzGGGINKHB8cd0', kind: 'Single', who: 'PinkPantheress', desc: 'A standalone single from May 2024, not on any of her albums.' },
    { t: 'Stateside + Zara Larsson', y: 2025, time: '3:04', album: '553gwPPa6VUWikljMiQyGM', kind: 'Feature', who: 'with Zara Larsson', desc: 'Stateside reworked with Zara Larsson, released in September 2025.' }
  ];
  var singlesRel = { id: 'singles', title: 'Singles and features', display: 'Singles & features', year: '2021-25', type: 'Singles', art: 'assets/album-art/singles.jpg', theme: releases[0].theme, blurb: ['Standalone singles, features and guest spots from 2021 to 2025.'], trackIds: [], hidden: true };
  SINGLES.forEach(function (x, i) {
    var s = { id: 'singles-' + slug(x.t), slug: slug(x.t), n: i + 1, title: x.t, desc: x.desc, time: x.time, sample: null, spotify: x.track || null, spotifyAlbum: x.album || null, bonus: false, release: 'singles', releaseTitle: 'Singles & features', year: x.y, art: 'assets/album-art/single-' + slug(x.t) + '.jpg', theme: singlesRel.theme, kind: x.kind, who: x.who };
    var url = x.track ? 'https://open.spotify.com/track/' + x.track : 'https://open.spotify.com/album/' + x.album;
    s.links = { spotify: url, apple: links.appleSearch(x.t), youtube: links.youtubeMusic(x.t), genius: links.genius(x.t) };
    songs.push(s); singlesRel.trackIds.push(s.id);
  });
  /* full tracklists for records that are not playable song by song (durations from Spotify's album listings) */
  var RECORDS = [
    { id: 'heaven-knows', title: 'Heaven knows', year: 2023, tracks: [['Another Life (feat. Rema)', '2:52'], ['True Romance', '2:16'], ['Mosquito', '2:27'], ['The Aisle', '2:45'], ['Nice to Meet You (feat. Central Cee)', '2:42'], ['Bury Me (feat. Kelela)', '2:04'], ['Internet Baby (interlude)', '2:11'], ['Ophelia', '2:35'], ['Feel Complete', '2:43'], ['Blue', '3:01'], ['Feelings', '2:40'], ['Capable of Love', '3:43'], ["Boy's a Liar Pt. 2 (feat. Ice Spice)", '2:11']] },
    { id: 'take-me-home', title: 'Take me home', year: 2022, tracks: [["Boy's a Liar", '2:11'], ['Do You Miss Me?', '2:08'], ['Take Me Home', '3:20']] }
  ];


  /* Lore: facts below come from published profiles and credits (Wikipedia,
     Apple Music, NME, the Spotify listings). Paraphrased, not quoted. */
  var lore = [
    { id: 'start', when: 'Before it began', title: 'Bath, Kent and a piano', tag: 'origins',
      text: 'Victoria Walker was born in Bath in April 2001 and grew up from the age of five in Kent. She had piano lessons as a child, and at twelve sang a classic soul standard at a school talent show.' },
    { id: 'lockdown', when: '2020', title: 'GarageBand in lockdown', tag: 'origins',
      text: 'While studying at the University of the Arts London (she later left the course), she began making music in GarageBand during the first lockdowns. A video on her personal TikTok passed half a million likes in December 2020, and she began posting song snippets anonymously as PinkPantheress, starting with one built on a Michael Jackson instrumental.' },
    { id: 'viral', when: 'Early 2021', title: 'Two clips take off', tag: 'twi',
      text: 'Pain and Break It Off spread across TikTok. The attention led to a record deal with Parlophone and Elektra, and Pain went on to reach number 35 in the UK.', song: 'to-hell-with-it-pain' },
    { id: 'summer21', when: 'Summer 2021', title: 'The singles pile up', tag: 'twi',
      text: 'Break It Off (4 June), Pain (7 June) and Passion (1 July) arrive, then Just for Me on 13 August, produced by Mura Masa. A clip of it spread first; the full song reached number 27 in the UK, her highest chart entry of the era.', song: 'to-hell-with-it-just-for-me' },
    { id: 'thwi', when: '15 October 2021', title: 'to hell with it', tag: 'twi',
      text: 'The debut mixtape lands: ten songs and 18 minutes and 36 seconds. It debuts at number 20 in the UK and later goes Gold. She plays her first live shows in London that autumn.', song: 'to-hell-with-it-i-must-apologise' },
    { id: 'sound22', when: '2022', title: 'Sound of 2022', tag: 'twi',
      text: 'She is named the winner of the BBC Sound of 2022 poll, and a remix collection of the mixtape follows on 28 January 2022.' },
    { id: 'heaven', when: '2023', title: 'Boy’s a liar Pt. 2 and Heaven knows', tag: 'between',
      text: 'A collaboration with Ice Spice, Boy’s a liar Pt. 2, becomes a US top ten single. Her debut studio album, Heaven knows, follows on 10 November 2023.' },
    { id: 'tour24', when: '2024', title: 'Capable of Love, on the road', tag: 'between',
      text: 'She headlines the Capable of Love Tour, and in April she teases a new song called Romeo on TikTok. It will not appear in full for another year.' },
    { id: 'ft25', when: 'Spring 2025', title: 'Fancy That', tag: 'ft',
      text: 'Tonight arrives on 4 April with a Regency-style video, Stateside on 25 April, and the mixtape on 9 May. It reaches number three in the UK, her highest album chart position there.', song: 'fancy-that-tonight' },
    { id: 'fallon', when: 'Summer 2025', title: 'Illegal, and Fallon', tag: 'ft',
      text: 'Illegal is released as a single on 6 June. On 30 July she makes her TV debut on The Tonight Show, performing a medley of Illegal, Girl Like Me and Tonight.', song: 'fancy-that-illegal' },
    { id: 'more', when: 'Autumn 2025', title: 'Fancy Some More?', tag: 'ft',
      text: 'An An Evening With… tour begins in London on 18 September. On 10 October the remix collection Fancy Some More? arrives after a teaser in which her animated alter ego writes out the names of 23 guest artists on a whiteboard.' },
    { id: 'honours', when: 'Winter 2025', title: 'Mercury and Grammy nods', tag: 'ft',
      text: 'Fancy That is shortlisted for the Mercury Prize, and the 68th Grammys nominate Illegal for Best Dance Pop Recording and the mixtape for Best Dance/Electronic Album.' },
    { id: 'now', when: '2026', title: 'Still going', tag: 'ft',
      text: 'Stateside + Zara Larsson is released on 15 January. Girl Like Me becomes a single in April, with a video featuring Davina McCall, and she appears on the Grand Theft Auto VI album.', song: 'fancy-that-stateside' }
  ];

  var facts = [
    'The shortest track on Fancy That is Intermission, at just 24 seconds. On to hell with it the shortest is Last Valentines, at 1:13.',
    'Stars is the second time she has used the Just Jack song Starz in Their Eyes. The first was Attracted to You, back in 2021.',
    'Basement Jaxx are all over Fancy That. Girl Like Me, Stars and Romeo all borrow from them, and she has named their debut album Remedy as a major inspiration.',
    'The strings in Tonight come from a 2008 Panic! at the Disco album track, flipped into a clubby house song.',
    'She chose the name to hell with it after asking friends over FaceTime what to call her first mixtape.',
    'Romeo was teased on TikTok in April 2024. The full song only arrived with Fancy That, a year later.',
    'Pain has passed a billion streams on Spotify. It runs 1 minute 38 seconds.',
    'Reviewers described the Fancy That cover, with its crown and ring of flowers, as kitsch and very UK-centric.',
    'She named Stateside as her favourite song on Fancy That. The Dare worked on it, and Zara Larsson later jumped on a remix.',
    'Fancy Some More? has 31 songs and features everyone from Kylie Minogue to Sugababes, Kaytranada and Bladee.',
    'On to hell with it, the longest song is Nineteen at 2:33. Nothing else on the tape reaches two and a half minutes.'
  ];

  var palette = [
    { name: 'Tartan red', hex: '#A8192B', note: 'the plaid skirt, the phone box, the roses' },
    { name: 'Cobalt', hex: '#1C3578', note: 'the box frames and Big Ben sky' },
    { name: 'Cream', hex: '#F5EADD', note: 'gingham, lace and paper' },
    { name: 'Raspberry', hex: '#BA3A63', note: 'bows and lipstick' },
    { name: 'Dusty rose', hex: '#E3B7C2', note: 'tape and tissue' },
    { name: 'Burgundy', hex: '#521A2E', note: 'the deep shadow' }
  ];

  /* Gallery. Add your own: put a file in assets/images and add a line here.
     cat: artwork | editorial | details | live | video | bts | promo */
  var gallery = [
    { src: 'assets/album-art/to-hell-with-it.jpg', w: 1600, h: 1600, cat: 'artwork', title: 'to hell with it: the cover', note: 'mixtape artwork, supplied by the site owner' },
    { src: 'assets/images/collage-red-crown.jpg', w: 1024, h: 1024, cat: 'artwork', title: 'Crown, phone box & roses', note: 'red collage, 01' },
    { src: 'assets/images/storm-picket-fence.jpg', w: 1024, h: 1024, cat: 'editorial', title: 'Storm over the picket fence', note: 'night shoot' },
    { src: 'assets/images/collage-big-ben.jpg', w: 1472, h: 1472, cat: 'artwork', title: 'Big Ben & tartan', note: 'blue collage, 02' },
    { src: 'assets/album-art/fancy-that-cover.jpg', w: 1099, h: 1099, cat: 'artwork', title: 'Fancy That: four frames', note: 'mixtape artwork' },
    { src: 'assets/images/braids-in-the-garden.jpg', w: 600, h: 750, cat: 'editorial', title: 'Braids in the garden light', note: 'supplied by the site owner' },
    { src: 'assets/images/paris-window-leather-bag.jpg', w: 1333, h: 2000, cat: 'editorial', title: 'Paris window, leather jacket and bag', note: 'supplied by the site owner' },
    { src: 'assets/images/stateside-airbrush-tees.jpg', w: 568, h: 378, cat: 'promo', title: 'Stateside airbrush tees (cut-out)', note: 'supplied by the site owner' },
    { src: 'assets/images/fuzzy-scarf-sky-balcony.jpg', w: 1200, h: 1200, cat: 'editorial', title: 'Fuzzy scarf against the sky', note: 'supplied by the site owner' },
    { src: 'assets/images/blue-blazer-stage-lights.jpg', w: 1038, h: 778, cat: 'live', title: 'Blue blazer, stage lights', note: 'supplied by the site owner' },
    { src: 'assets/images/plaid-suit-red-wall.jpg', w: 660, h: 440, cat: 'editorial', title: 'Plaid suit on a white car', note: 'supplied by the site owner' },
    { src: 'assets/images/copper-hair-white-wall.jpg', w: 1200, h: 900, cat: 'editorial', title: 'Copper hair, white wall', note: 'supplied by the site owner' },
    { src: 'assets/images/pink-bokeh-sitting.jpg', w: 1024, h: 759, cat: 'promo', title: 'Sitting on pink bokeh', note: 'supplied by the site owner' },
    { src: 'assets/images/lace-tights-cutout.webp', w: 1636, h: 648, cat: 'editorial', title: 'Lace tights cut-out', note: 'cut-out, supplied by the site owner' },
    { src: 'assets/images/box-frame-tr.jpg', w: 878, h: 878, cat: 'editorial', title: 'Frame two: perched', note: 'from Fancy That artwork' },
    { src: 'assets/images/woven-trench-window.jpg', w: 1600, h: 2000, cat: 'editorial', title: 'Woven trench by the window', note: 'supplied by the site owner' },
    { src: 'assets/images/lilac-studio-hair-pull.jpg', w: 1791, h: 1500, cat: 'editorial', title: 'Lilac studio: hand in hair', note: 'supplied by the site owner' },
    { src: 'assets/images/lilac-studio-chin-hands.jpg', w: 1150, h: 1500, cat: 'editorial', title: 'Lilac studio: chin on hands', note: 'supplied by the site owner' },
    { src: 'assets/images/graffiti-wall-navy-trench.jpg', w: 1600, h: 2000, cat: 'editorial', title: 'Navy trench, graffiti wall', note: 'supplied by the site owner' },
    { src: 'assets/images/holographic-curtain-tartan.jpg', w: 505, h: 607, cat: 'editorial', title: 'Holographic curtain, blue tartan', note: 'supplied by the site owner' },
    { src: 'assets/images/magazine-shoot-hands-up.jpg', w: 819, h: 1024, cat: 'editorial', title: 'Magazine shoot: hands up', note: 'supplied by the site owner' },
    { src: 'assets/images/studio-floor-denim-mesh.jpg', w: 1920, h: 1080, cat: 'editorial', title: 'Denim and mesh, studio floor', note: 'supplied by the site owner' },
    { src: 'assets/images/studio-desk-portrait.jpg', w: 1152, h: 1080, cat: 'video', title: 'At the mixing desk', note: 'supplied by the site owner' },
    { src: 'assets/images/hand-over-one-eye.jpg', w: 2000, h: 1125, cat: 'editorial', title: 'Two fingers over one eye', note: 'supplied by the site owner' },
    { src: 'assets/images/red-lips-tee.jpg', w: 1539, h: 2000, cat: 'editorial', title: 'Red lips tee, mauve backdrop', note: 'supplied by the site owner' },
    { src: 'assets/images/braids-at-the-decks.jpg', w: 1200, h: 1200, cat: 'video', title: 'Braids at the decks', note: 'supplied by the site owner' },
    { src: 'assets/images/pink-p-mask.jpg', w: 2000, h: 1394, cat: 'editorial', title: 'The pink P mask', note: 'supplied by the site owner' },
    { src: 'assets/images/black-hat-feather-dress.jpg', w: 1600, h: 2000, cat: 'editorial', title: 'Black hat, feather dress', note: 'supplied by the site owner' },
    { src: 'assets/images/box-frame-bl.jpg', w: 878, h: 878, cat: 'editorial', title: 'Frame three: curled up', note: 'from Fancy That artwork' },
    { src: 'assets/images/box-frame-tl.jpg', w: 878, h: 878, cat: 'editorial', title: 'Frame one: pressed to the glass', note: 'from Fancy That artwork' },
    { src: 'assets/images/box-frame-br.jpg', w: 878, h: 878, cat: 'editorial', title: 'Frame four: lying down', note: 'from Fancy That artwork' },
    { src: 'assets/images/blue-wall-shoot.jpg', w: 1200, h: 1200, cat: 'editorial', title: 'Blue wall, red tights', note: 'supplied by the site owner' },
    { src: 'assets/images/lace-tea-collage.jpg', w: 1520, h: 1520, cat: 'artwork', title: 'Lace, tea & tartan', note: 'supplied by the site owner' },
    { src: 'assets/images/fancy-that-zine.jpg', w: 1800, h: 2581, cat: 'promo', title: 'Fancy That: the zine', note: 'cover scan, supplied by the site owner' }
  ];

  var catLabels = {
    artwork: 'Artwork', editorial: 'Editorial', details: 'Details', live: 'Live',
    video: 'Video stills', bts: 'Behind the scenes', promo: 'Promo', yours: 'Yours'
  };

  window.PP = window.PP || {};
  window.PP.DATA = { releases: releases, songs: songs, gallery: gallery, records: RECORDS, singlesRel: singlesRel, catLabels: catLabels, more: more, lore: lore, facts: facts, palette: palette, spotify: SPOTIFY };
  window.PP.links = links;
  window.PP.slug = slug;
  window.PP.song = function (id) {
    for (var i = 0; i < songs.length; i++) if (songs[i].id === id) return songs[i];
    return null;
  };
  window.PP.release = function (id) {
    for (var i = 0; i < releases.length; i++) if (releases[i].id === id) return releases[i];
    return id === 'singles' ? singlesRel : null;
  };
})();
