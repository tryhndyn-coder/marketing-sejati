// Service worker Marketing Sejati: aplikasi tetap terbuka saat sinyal hilang.
// Online: selalu ambil versi terbaru dari server (network-first), lalu simpan salinannya.
// Offline: pakai salinan terakhir. Panggilan /api dan situs luar tidak disimpan.
const CACHE = 'ms-v10';
const SHELL = ['/', '/index.html', '/pelanggan.json', '/wilayah-sulawesi.json', '/manifest.webmanifest',
  '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png', '/icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !fonts) return;
  if (url.pathname.startsWith('/api/')) return;
  if (fonts) { // font: pakai salinan bila ada
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r;
    })));
    return;
  }
  e.respondWith(fetch(req).then(r => {
    if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req.mode === 'navigate' ? '/' : req, cp)); }
    return r;
  }).catch(() => caches.match(req.mode === 'navigate' ? '/' : req, {ignoreSearch: req.mode === 'navigate'})));
});
