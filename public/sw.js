// KorTér service worker – csak a telepíthetőséghez és a szobaképek gyorsításához.
// Az oldalt és a programfájlokat NEM tárolja: azok mindig a hálózatról jönnek, így frissítés után sem ragad be régi változat.
const CACHE = 'korter-kepek-v3';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !/\/(szobak|assets\/korter)\/.+\.(jpe?g|png|webp|svg)$/i.test(url.pathname)) return; // minden más: a böngésző intézi
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(req);
    if (hit) return hit;
    const r = await fetch(req);
    if (r.ok) c.put(req, r.clone());
    return r;
  }).catch(() => fetch(req)));
});
