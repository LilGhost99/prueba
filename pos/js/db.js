// Capa de datos: IndexedDB con autoguardado, folios y cola de sincronización.
(() => {
  const NOMBRE = 'biorganics-pos';
  const VERSION = 1;
  const STORES = {
    productos:   { keyPath: 'id', indices: ['nombre', 'depto'] },
    clientes:    { keyPath: 'id', indices: ['nombre'] },
    ventas:      { keyPath: 'id', indices: ['fecha', 'dia', 'clienteId', 'corteId'] },
    movimientos: { keyPath: 'id', auto: true, indices: ['productoId', 'dia'] },
    abonos:      { keyPath: 'id', indices: ['clienteId', 'dia'] },
    cotizaciones:{ keyPath: 'id', indices: ['dia'] },
    caja:        { keyPath: 'id', auto: true, indices: ['dia'] },
    cortes:      { keyPath: 'id', indices: ['dia'] },
    borradores:  { keyPath: 'id', indices: [] },
    outbox:      { keyPath: 'id', auto: true, indices: [] },
    config:      { keyPath: 'key', indices: [] }
  };

  let conexion = null;
  function abrir() {
    if (conexion) return conexion;
    conexion = new Promise((ok, mal) => {
      const req = indexedDB.open(NOMBRE, VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        for (const [nombre, def] of Object.entries(STORES)) {
          if (db.objectStoreNames.contains(nombre)) continue;
          const s = db.createObjectStore(nombre, { keyPath: def.keyPath, autoIncrement: !!def.auto });
          for (const i of def.indices) s.createIndex(i, i, { unique: false });
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => db.close();
        ok(db);
      };
      req.onerror = () => mal(req.error);
      req.onblocked = () => console.warn('IndexedDB bloqueada por otra pestaña');
    });
    // Pedir almacenamiento persistente para que Windows/Chrome no borre los datos.
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
    return conexion;
  }

  const p = (req) => new Promise((ok, mal) => { req.onsuccess = () => ok(req.result); req.onerror = () => mal(req.error); });

  // Envoltura de un store dentro de una transacción.
  function envoltura(tx) {
    const st = (n) => tx.objectStore(n);
    return {
      get: (s, id) => p(st(s).get(id)),
      all: (s) => p(st(s).getAll()),
      put: (s, obj) => p(st(s).put(obj)),
      del: (s, id) => p(st(s).delete(id)),
      where: (s, i, v) => p(st(s).index(i).getAll(IDBKeyRange.only(v))),
      rango: (s, i, a, b) => p(st(s).index(i).getAll(IDBKeyRange.bound(a, b))),
      count: (s) => p(st(s).count()),
      clear: (s) => p(st(s).clear())
    };
  }

  async function tx(stores, modo, fn) {
    const db = await abrir();
    const lista = Array.isArray(stores) ? stores : [stores];
    const t = db.transaction(lista, modo || 'readonly');
    const listo = new Promise((ok, mal) => {
      t.oncomplete = () => ok();
      t.onerror = () => mal(t.error);
      t.onabort = () => mal(t.error || new Error('Transacción cancelada'));
    });
    listo.catch(() => {});
    let res;
    try { res = await fn(envoltura(t)); }
    catch (e) { try { t.abort(); } catch (x) {} throw e; }
    await listo;
    return res;
  }

  const uno = (s, modo, f) => tx([s], modo, (t) => f(t));

  const api = {
    abrir,
    tx,
    get: (s, id) => uno(s, 'readonly', (t) => t.get(s, id)),
    all: (s) => uno(s, 'readonly', (t) => t.all(s)),
    put: (s, o) => uno(s, 'readwrite', (t) => t.put(s, o)),
    del: (s, id) => uno(s, 'readwrite', (t) => t.del(s, id)),
    where: (s, i, v) => uno(s, 'readonly', (t) => t.where(s, i, v)),
    rango: (s, i, a, b) => uno(s, 'readonly', (t) => t.rango(s, i, a, b)),
    count: (s) => uno(s, 'readonly', (t) => t.count(s)),
    clear: (s) => uno(s, 'readwrite', (t) => t.clear(s)),

    async cfg(key, porDefecto) {
      const r = await api.get('config', key);
      return r === undefined ? porDefecto : r.value;
    },
    setCfg: (key, value) => api.put('config', { key, value }),

    // Folio consecutivo persistente: 'V-000123'. Usar dentro de la misma transacción si se pasa t.
    async folio(tipo, t) {
      const hacer = async (tt) => {
        const r = await tt.get('config', 'folios');
        const f = (r && r.value) || {};
        f[tipo] = (f[tipo] || 0) + 1;
        await tt.put('config', { key: 'folios', value: f });
        return tipo + '-' + String(f[tipo]).padStart(6, '0');
      };
      return t ? hacer(t) : tx(['config'], 'readwrite', hacer);
    },

    // Agrega una acción a la cola de sincronización. Acepta transacción t opcional (debe incluir 'outbox').
    async encolar(accion, datos, t) {
      const item = { accion, datos, creado: POS.ahora(), intentos: 0, error: '' };
      if (t) await t.put('outbox', item);
      else await api.put('outbox', item);
      if (window.POS && POS.emit) setTimeout(() => POS.emit('outbox'), 0);
    },

    // Respaldo completo a JSON (para descargar/copiar) y restauración.
    async respaldo() {
      const out = { app: 'biorganics-pos', version: VERSION, fecha: POS.ahora(), datos: {} };
      for (const s of Object.keys(STORES)) out.datos[s] = await api.all(s);
      return out;
    },
    async restaurar(json) {
      if (!json || json.app !== 'biorganics-pos' || !json.datos) throw new Error('Archivo de respaldo no válido');
      const nombres = Object.keys(STORES).filter((s) => Array.isArray(json.datos[s]));
      await tx(nombres, 'readwrite', async (t) => {
        for (const s of nombres) {
          await t.clear(s);
          for (const o of json.datos[s]) await t.put(s, o);
        }
      });
    },
    STORES
  };

  window.POS = window.POS || {};
  POS.db = api;
})();
