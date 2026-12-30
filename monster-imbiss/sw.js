/* Macht den Monster-Imbiss offline spielbar. Aus dem Speicher laden, im Hintergrund aktualisieren. */
const LAGER = 'monster-imbiss-10';
const DATEIEN = ['./', 'index.html', 'three.js', 'bilder.js', 'stimmen.js', 'koerper.js', 'musik/titelsong.mp3', 'musik/imbissmusik.mp3', 'musik/flugmusik.mp3', 'musik/wackeltanz.mp3', 'welt.js', 'spiele.js', 'andika.woff2', 'lilita.woff2', 'manifest.webmanifest', 'icon.svg', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(LAGER).then(c => Promise.all(DATEIEN.map(d => c.add(d).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('monster-imbiss-') && n !== LAGER).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope) || e.request.headers.has('range')) return;
  e.respondWith(caches.open(LAGER).then(async c => {
    const da = await c.match(e.request, { ignoreSearch: true });
    const netz = fetch(e.request).then(r => { if (r.status === 200) c.put(e.request, r.clone()); return r; });
    if (da) { e.waitUntil(netz.catch(() => {})); return da; }
    return netz;
  }));
});
