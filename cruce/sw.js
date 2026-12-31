/* Al publicar cambios: sube V aquí y el ?v= de index.html al mismo número. Así nunca se mezclan versiones. */
const V = '11', P = 'nico:' + new URL('./', location).pathname + ':', CACHE = P + V; // una caché por carpeta
const POSES = ['feliz', 'vuela', 'ok', 'guino', 'wow', 'lee', 'compu', 'duerme', 'susto', 'triste'].map(p => `img/nico-${p}.webp`);
const FILES = ['./', ...['css/style.css', 'css/anim.css', 'js/curso-1.js', 'js/curso-2.js', 'js/curso-mx.js', 'js/dibujos.js', 'js/anim.js', 'js/app.js'].map(f => f + '?v=' + V), 'manifest.webmanifest', 'icons/icon-192.png', 'fonts/urbanist.woff2', ...POSES];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => (n.startsWith(P) || n.startsWith('cruce-')) && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
// Primero la red, preguntando siempre si hay algo nuevo; sin internet, lo guardado.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const nav = e.request.mode === 'navigate';
  e.respondWith(fetch(nav ? e.request.url : e.request, { cache: 'no-cache' })
    .then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(nav ? './' : e.request, c))); } return r; })
    .catch(() => caches.open(CACHE).then(c => c.match(nav ? './' : e.request)).then(r => r || Response.error())));
});
