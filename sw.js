/* offline cache for the fan archive shell; Spotify and other hosts are never cached */
var V = 'pp-archive-v41';
var SHELL = ['./', 'index.html', 'discography.html', 'songs.html', 'gallery.html', 'about.html', 'lore.html', 'play.html', 'make.html', 'feed.html',
  'css/style.css', 'css/discography.css', 'css/editorial.css', 'css/animations.css', 'css/coquette.css', 'css/lore.css', 'css/extras.css', 'css/feed.css', 'css/bow.css', 'css/more.css', 'css/more2.css', 'css/more3.css', 'css/more5.css', 'css/more6.css', 'css/more7.css', 'css/more8.css', 'css/more9.css',
  'js/data.js', 'js/main.js', 'js/player.js', 'js/discography.js', 'js/gallery.js', 'js/play.js', 'js/lore.js', 'js/extras.js', 'js/bow.js', 'js/more.js', 'js/more2.js', 'js/more3.js', 'js/more4.js', 'js/more5.js', 'js/more6.js', 'js/more7.js', 'js/more8.js', 'js/more9.js', 'manifest.webmanifest'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  /* network first so new deploys show straight away; the cache is only the offline fallback */
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(V).then(function (c) { c.put(r, copy); }); }
    return res;
  }).catch(function () { return caches.match(r); }));
});
