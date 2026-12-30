/* Primero la red (para recibir cambios), y si no hay internet, lo guardado. */
const CACHE = 'cruce-v4';
const FILES = ['./', 'index.html', 'css/style.css', 'js/curso-1.js', 'js/curso-2.js', 'js/dibujos.js', 'js/app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'fonts/space-grotesk.woff2', 'fonts/inter.woff2', 'img/papel.jpg'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('cruce-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
