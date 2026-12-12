// KorTér service worker: az alkalmazás telepíthető és gyorsabban indul.
// Az oldal és a programfájlok hálózatról jönnek (ha van net), a képek gyorsítótárból.
// A Supabase-hívásokat (adatok, bejelentkezés, Mentor) soha nem tároljuk.
const CACHE = 'korter-v1';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './index.html', './manifest.webmanifest', './icon-192.png']))); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase, betűtípusok stb.: közvetlenül
  const isImg = /\.(png|jpe?g|webp|svg|gif)$/i.test(url.pathname);
  if (isImg) {
    e.respondWith(caches.open(CACHE).then(async (c) => { const hit = await c.match(req); if (hit) return hit; const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }));
    return;
  }
  e.respondWith(fetch(req).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); } return r; }).catch(() => caches.match(req).then((h) => h || caches.match('./index.html'))));
});
