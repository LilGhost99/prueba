// Sincronización: manda la cola (outbox) al conector Apps Script cuando hay internet.
(() => {
  const API_FIJA = 'https://script.google.com/macros/s/AKfycbwwPKG_F0brh-lg3wTy08Bd3CuRWeLL4ks6RG5vGziEKFy6nWEwGSiqzcOH5L9rfNOxuQ/exec';
  const LOTE = 20;
  let corriendo = false;
  let ultimoError = '';
  let enLinea = navigator.onLine;

  async function config() {
    const api = (await POS.db.cfg('api', '')) || API_FIJA;
    const pin = await POS.db.cfg('pin', '');
    return { api, pin };
  }

  async function estado() {
    const pendientes = await POS.db.count('outbox');
    const d = { pendientes, enLinea, error: ultimoError };
    POS.emit('sync-estado', d);
    pintar(d);
    return d;
  }

  function pintar(d) {
    const el = POS.$('#sync');
    if (!el) return;
    let txt, cls;
    if (!d.enLinea) { txt = 'Sin internet'; cls = 'gris'; }
    else if (d.error && d.error.startsWith('Falta')) { txt = 'Falta el PIN'; cls = 'amarillo'; }
    else if (d.error) { txt = 'Error al sincronizar'; cls = 'rojo'; }
    else if (d.pendientes) { txt = d.pendientes + ' por subir'; cls = 'amarillo'; }
    else { txt = 'En línea'; cls = 'verde'; }
    el.className = 'sync ' + cls;
    el.title = d.error ? d.error : (d.enLinea ? 'Todo se guarda en la compu y se sube a Google Sheets' : 'Se sigue vendiendo normal; se sube cuando regrese el internet');
    el.textContent = '';
    el.append(POS.h('span', { class: 'punto' }), POS.h('span', null, !d.enLinea && d.pendientes ? txt + ' · ' + d.pendientes + ' por subir' : txt));
  }

  async function correr() {
    if (corriendo) return;
    corriendo = true;
    try {
      const { api, pin } = await config();
      if (!api || !pin) { ultimoError = pin ? '' : 'Falta el PIN en Ajustes'; return; }
      if (!navigator.onLine) { enLinea = false; return; }
      for (let vuelta = 0; vuelta < 60; vuelta++) {
        const todos = await POS.db.all('outbox');
        if (!todos.length) { ultimoError = ''; break; }
        // Primero lo nuevo; lo que ya falló muchas veces va al final para no atorar la cola.
        // Se respeta el orden de creación entre items con los mismos intentos (venta antes que su cancelación).
        const lote = todos.slice().sort((a, b) => (Math.min(a.intentos || 0, 5) - Math.min(b.intentos || 0, 5)) || (a.id - b.id)).slice(0, LOTE);
        let resp;
        try {
          const r = await fetch(api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ pin, action: 'pos_lote', items: lote.map((i) => ({ id: i.id, accion: i.accion, datos: i.datos })) }) });
          resp = await r.json();
          enLinea = true;
        } catch (e) {
          enLinea = false;
          ultimoError = '';
          break;
        }
        if (!resp || !resp.ok) {
          ultimoError = resp && resp.error === 'pin' ? 'PIN incorrecto: revísalo en Ajustes' : (resp && resp.error === 'accion' ? 'Hay que actualizar el conector de Google (ver Ajustes)' : 'El conector respondió con error');
          for (const i of lote) { i.intentos = (i.intentos || 0) + 1; i.error = ultimoError; await POS.db.put('outbox', i); }
          break;
        }
        const hechos = new Set(resp.hechos || []);
        await POS.db.tx(['outbox'], 'readwrite', async (t) => {
          for (const i of lote) {
            if (hechos.has(i.id)) await t.del('outbox', i.id);
            else { i.intentos = (i.intentos || 0) + 1; i.error = (resp.errores && resp.errores[i.id]) || 'No procesado'; await t.put('outbox', i); }
          }
        });
        ultimoError = '';
        if (!hechos.size) break;
      }
    } finally {
      corriendo = false;
      estado();
    }
  }

  // Descarga productos y clientes del Sheet (para restaurar en una compu nueva).
  async function snapshot() {
    const { api, pin } = await config();
    const r = await fetch(api + '?action=pos_snapshot&pin=' + encodeURIComponent(pin));
    const j = await r.json();
    if (!j.ok) throw new Error(j.error === 'pin' ? 'PIN incorrecto' : 'El conector no respondió bien');
    return j;
  }

  // Prueba la conexión (sin escribir nada).
  async function probar(api, pin) {
    const r = await fetch(api + '?action=ping&pin=' + encodeURIComponent(pin) + '&meses=');
    const j = await r.json();
    return j;
  }

  POS.sync = { correr, estado, snapshot, probar, API_FIJA };
  window.addEventListener('online', () => { enLinea = true; correr(); });
  window.addEventListener('offline', () => { enLinea = false; estado(); });
  POS.on('outbox', POS.debounce(() => correr(), 1500));
  POS.on('listo', () => { estado(); correr(); setInterval(correr, 20000); });
})();
