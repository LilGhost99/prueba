// Sincronización: manda la cola (outbox) al conector Apps Script cuando hay internet.
(() => {
  const API_FIJA = 'https://script.google.com/macros/s/AKfycbxJmI4oxdtZNfaVcK1FgiG_W69D7PgXhgzFu6E8SX6SSkN8V4ZonL82ibJq16zAsm4wPQ/exec';
  const LOTE = 20;
  const ATORADO = 5;            // intentos a partir de los cuales un item ya no frena a los demás
  const ESPERA_ATORADO = 120000; // los atorados se reintentan cada 2 min
  const NO_RESPONDE = 'El conector no responde (revisa el link en Ajustes)';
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
    else if (d.error === NO_RESPONDE) { txt = 'El conector no responde'; cls = 'rojo'; }
    else if (d.error && d.error.startsWith('Falta')) { txt = 'Falta el PIN'; cls = 'amarillo'; }
    else if (d.error) { txt = 'Error al sincronizar'; cls = 'rojo'; }
    else if (d.pendientes) { txt = d.pendientes + ' por subir'; cls = 'amarillo'; }
    else { txt = 'En línea'; cls = 'verde'; }
    el.className = 'sync ' + cls;
    el.title = d.error ? d.error : (d.enLinea ? 'Todo se guarda en la compu y se sube a Google Sheets' : 'Se sigue vendiendo normal; se sube cuando regrese el internet');
    el.textContent = '';
    el.append(POS.h('span', { class: 'punto' }), POS.h('span', null, !d.enLinea && d.pendientes ? txt + ' · ' + d.pendientes + ' por subir' : txt));
  }

  // Entidad de un item: los items de una misma entidad se mandan siempre en orden (FIFO) y nunca se saltan uno a otro.
  // La cancelación va con su venta, y existencia con su producto (las dos tocan el mismo renglón).
  function entidad(i) {
    const d = i.datos || {};
    if (i.accion === 'finanzas') return 'finanzas:' + d.clave;
    const tipo = i.accion === 'cancelacion' ? 'venta' : i.accion === 'existencia' ? 'producto' : i.accion;
    return d.id != null && d.id !== '' ? tipo + ':' + d.id : null;
  }

  // Arma el lote en orden de creación (id). Un item atorado (muchos intentos) o que ya falló en esta vuelta
  // se salta para no trabar la cola, pero entonces bloquea a los items más nuevos de su misma entidad.
  function armarLote(todos, fallaronAhora) {
    const lote = [], bloqueadas = new Set(), ahora = Date.now();
    for (const i of todos) {
      if (lote.length >= LOTE) break;
      const k = entidad(i);
      if (k && bloqueadas.has(k)) continue;
      const atorado = (i.intentos || 0) >= ATORADO && ahora - (i.ultimoIntento || 0) < ESPERA_ATORADO;
      if (fallaronAhora.has(i.id) || atorado) { if (k) bloqueadas.add(k); continue; }
      lote.push(i);
    }
    return lote;
  }

  async function correr() {
    if (corriendo) return;
    corriendo = true;
    try {
      const { api, pin } = await config();
      if (!api || !pin) { ultimoError = pin ? '' : 'Falta el PIN en Ajustes'; return; }
      if (!navigator.onLine) { enLinea = false; return; }
      const fallaronAhora = new Set();
      ultimoError = '';
      for (let vuelta = 0; vuelta < 60; vuelta++) {
        const todos = (await POS.db.all('outbox')).sort((a, b) => a.id - b.id);
        if (!todos.length) break;
        const lote = armarLote(todos, fallaronAhora);
        if (!lote.length) break;
        let resp;
        let r;
        try {
          r = await fetch(api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ pin, action: 'pos_lote', items: lote.map((i) => ({ id: i.id, accion: i.accion, datos: i.datos })) }) });
        } catch (e) {
          enLinea = false; // fetch falló: no hay internet (o no se alcanza el servidor)
          break;
        }
        enLinea = true;
        try { resp = await r.json(); } catch (e) { resp = null; } // respondió HTML / página de error de Google
        if (!resp || !resp.ok) {
          ultimoError = !resp ? NO_RESPONDE : resp.error === 'pin' ? 'PIN incorrecto: revísalo en Ajustes' : (resp.error === 'accion' ? 'Hay que actualizar el conector de Google (ver Ajustes)' : 'El conector respondió con error' + (resp.error ? ': ' + resp.error : ''));
          await POS.db.tx(['outbox'], 'readwrite', async (t) => {
            for (const i of lote) { i.intentos = (i.intentos || 0) + 1; i.error = ultimoError; i.ultimoIntento = Date.now(); await t.put('outbox', i); }
          });
          break;
        }
        const hechos = new Set(resp.hechos || []);
        await POS.db.tx(['outbox'], 'readwrite', async (t) => {
          for (const i of lote) {
            if (hechos.has(i.id)) await t.del('outbox', i.id);
            else {
              i.intentos = (i.intentos || 0) + 1; i.ultimoIntento = Date.now();
              i.error = (resp.errores && resp.errores[i.id]) || 'No procesado';
              fallaronAhora.add(i.id);
              await t.put('outbox', i);
            }
          }
        });
        if (!hechos.size) break;
      }
      // Si algo lleva muchos intentos fallando, mostrarlo (p. ej. "Folio repetido…").
      if (!ultimoError && enLinea) {
        const atorados = (await POS.db.all('outbox')).filter((i) => (i.intentos || 0) >= ATORADO);
        if (atorados.length) ultimoError = atorados.length + ' sin poder subir: ' + atorados[0].error;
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
    let j;
    try { j = await r.json(); } catch (e) { throw new Error(NO_RESPONDE); }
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
