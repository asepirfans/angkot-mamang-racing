// Simpanan offline: selalu coba versi terbaru dulu, baru pakai yang tersimpan kalau internetnya mati.
const LEMARI = 'angkot-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k !== LEMARI).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin && !/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname) || u.pathname.endsWith('/sehat')) return;
  const kunci = q.mode === 'navigate' ? new URL('./', location.href).href : q.url;   // halaman utama disimpan sekali, tanpa ?room= dan sejenisnya
  e.respondWith(fetch(q).then(r => { if (r.ok) { const s = r.clone(); e.waitUntil(caches.open(LEMARI).then(c => c.put(kunci, s)).catch(() => { })); } return r; }).catch(async g => { const r = await caches.match(kunci); if (r) return r; throw g; }));
});
