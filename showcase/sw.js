// Offline cache for the in-store presentation: shop wifi is unreliable.
// Network first (so updates arrive), cache as fallback.
const C = 'gw-showcase-v1';
const FILES = ['./', 'qr.svg', '../fonts/inter-tight-latin.woff2', '../logo/favicon.svg',
  'app/', 'app/index.html', 'app/app.css', 'app/app.js', 'app/data.js', 'app/film.js',
  'app/assets/inter-tight-latin.woff2', 'app/assets/gw-mark-orange.svg', 'app/assets/gw-g.svg', 'app/assets/favicon.svg'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(C).then((c) => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
