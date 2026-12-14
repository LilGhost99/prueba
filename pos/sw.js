// Service worker: guarda la app en la compu para que abra sin internet.
// Cambia VERSION en cada publicación para que las cajas tomen la nueva versión.
const VERSION = 'pos-v1';
const ARCHIVOS = [
  './', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'css/pos.css',
  'js/db.js', 'js/core.js', 'js/sync.js', 'js/print.js', 'js/ventas.js', 'js/inventario.js',
  'js/clientes.js', 'js/cotizaciones.js', 'js/corte.js', 'js/ajustes.js'
];
const EXTERNOS = ['https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(ARCHIVOS);
    for (const u of EXTERNOS) { try { await c.add(new Request(u, { mode: 'cors' })); } catch (err) {} }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Nunca cachear el conector de Google.
  if (url.hostname.includes('script.google') || url.hostname.includes('googleusercontent')) return;
  const propio = url.origin === location.origin;
  if (!propio && !EXTERNOS.includes(req.url)) return;
  // Red primero para la app (así toma cambios), con respaldo en caché si no hay internet.
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    try {
      const r = await fetch(req);
      if (r && r.ok) c.put(req, r.clone());
      return r;
    } catch (err) {
      const m = await c.match(req, { ignoreSearch: true });
      if (m) return m;
      if (req.mode === 'navigate') return c.match('index.html');
      throw err;
    }
  })());
});
