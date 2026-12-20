/* Service worker Aplikasi SPJ Sekolah — membuat aplikasi bisa dibuka offline.
   VERSI berubah otomatis setiap index.html diperbarui, sehingga perangkat mengambil versi baru. */
const VERSI = 'spj-8e314736bb';
const ASET = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'icon-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(VERSI)
      .then(c => c.addAll(ASET.map(u => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith('spj-') && k !== VERSI).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin) return;       // hanya berkas aplikasi sendiri
  if (u.pathname.endsWith('/akun.json')) return;        // database akun: selalu lewat jaringan (disalin ke IndexedDB oleh aplikasi)
  e.respondWith((async () => {
    const hit = await caches.match(r, { ignoreSearch: true });
    if (hit) return hit;                                // cache dulu -> cepat & offline
    try { return await fetch(r); }
    catch (err) {
      if (r.mode === 'navigate') { const i = await caches.match('./index.html'); if (i) return i; }
      throw err;
    }
  })());
});
