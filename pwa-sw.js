/* Nara Novel — PWA service worker (pwa-sw.js)
   Tanpa kode iklan. Yang di-cache HANYA shell statis;
   API Forgebase / data novel TIDAK PERNAH di-cache.
   Shell + navigasi selalu network dulu, cache hanya saat offline. */
const CACHE = 'nara-novel-v14';
const SHELL = [
  '/',
 '/style.css',
 '/app.js',
 '/manifest.json',
 '/icon-192.png',
 '/icon-512.png',
 '/icon-maskable-512.png',
 '/apple-touch-icon.png',
 '/syarat.html',
 '/privasi.html'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
      .catch(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Jangan sentuh API / Forgebase / pihak ketiga: langsung network.
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/functions/') === 0 || url.pathname.indexOf('/rest/') === 0) return;
  // Shell + navigasi: network dulu (no-store — jangan sampai cache
  // HTTP maupun cache SW menyajikan shell basi setelah muat ulang),
  // cache hanya sebagai cadangan saat offline.
  event.respondWith(
    fetch(req, { cache: 'no-store' }).then(function (res) {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) { return hit || caches.match('/'); });
    })
  );
});
