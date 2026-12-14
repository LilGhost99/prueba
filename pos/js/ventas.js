// Pantalla de Ventas (la principal): lector de código de barras, tickets múltiples con autoguardado y cobro.
(() => {
  const POS = window.POS;
  const h = (...a) => POS.h(...a);
  const MAX = 5;
  const r3 = (n) => Math.round((Number(n) || 0) * 1000) / 1000;
  // Cantidades: acepta "2,5" como 2.5 (coma decimal) sin romper "1,000".
  const numCant = (s) => { const t = String(s ?? '').trim(); return POS.num(/^\d+,\d+$/.test(t) ? t.replace(',', '.') : t); };
  const sinFoco = (e) => e.preventDefault();   // botones que no roban el foco del input principal
  // Selecciona todo el texto al enfocar (también con clic: el mouseup no debe quitar la selección).
  const autoSel = (i) => {
    let recien = false;
    i.addEventListener('focus', () => { i.select(); recien = true; setTimeout(() => { recien = false; }, 300); });
    i.addEventListener('mouseup', (e) => { if (recien) { e.preventDefault(); recien = false; } });
    return i;
  };

  // Confirmación con el foco en "No": un Enter de más (o un escaneo) no acepta por accidente.
  const preguntarNo = (texto, op) => {
    const pr = POS.ui.confirmar(texto, op);
    setTimeout(() => {
      const f = document.querySelector('.modal-fondo:last-of-type .acciones button:not(.primario):not(.peligro)');
      f && f.focus();
    }, 0);
    return pr;
  };
  // Parece un código de barras tecleado por el lector (y no una cantidad o un precio).
  const pareceCodigo = (s, min = 8) => new RegExp('^\\d{' + min + ',}$').test(String(s || '').trim());
  // Beep corto (WebAudio) para "código no encontrado".
  let audio = null;
  const beep = () => {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'square'; o.frequency.value = 880; g.gain.value = 0.08;
      o.connect(g); g.connect(audio.destination);
      o.start(); o.stop(audio.currentTime + 0.15);
    } catch (e) { /* sin audio: no pasa nada */ }
  };

  // ---------- Estilos propios (prefijo v-) ----------
  const CSS = `
.v-pant{padding:12px 14px;overflow:hidden}
.v-grid{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:12px}
.v-izq{display:flex;flex-direction:column;gap:8px;min-height:0}
.v-tabs{display:flex;gap:6px;align-items:center;overflow-x:auto;flex:none}
.v-tab{display:flex;align-items:center;gap:8px;min-height:40px;max-width:280px;padding:5px 12px;background:#e6ebe3;border:1px solid var(--line);border-radius:10px;font-size:15px}
.v-tab .v-tab-n{flex:0 1 auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.v-tab .v-badge{flex:none;background:rgba(0,0,0,.09);border-radius:20px;padding:0 8px;font-size:13px;white-space:nowrap}
.v-tab.on{background:var(--g);border-color:var(--g);color:#fff}
.v-tab.on .v-badge{background:rgba(255,255,255,.22)}
.v-tab-mas{min-height:40px;font-size:15px;color:var(--g);background:none;border-style:dashed}
.v-tabs-ayuda{margin-left:auto;font-size:13px;color:var(--mut);white-space:nowrap}
.v-entrada{display:flex;gap:8px;align-items:center;flex:none}
.v-inp{font-size:22px;min-height:58px;padding:8px 16px;border:2px solid var(--g);border-radius:12px;font-weight:600}
.v-inp::placeholder{color:#8a978d;font-weight:400}
.v-inp:focus{outline:none;box-shadow:0 0 0 4px rgba(232,163,23,.5)}
.v-mult{flex:none;background:var(--acc);color:#1b1200;font-weight:800;font-size:20px;padding:10px 14px;border-radius:12px;white-space:nowrap}
.v-mult[hidden]{display:none}
.v-ayuda{font-size:13px;color:var(--mut);flex:none}
.v-ayuda kbd{font-size:11px}
.v-caja{flex:1;min-height:0;overflow:auto;background:#fff;border:1px solid var(--line);border-radius:12px}
.v-tabla{font-size:16px}
.v-tabla th{font-size:13px;padding:8px}
.v-tabla td{padding:6px 8px}
.v-tabla tbody tr{cursor:pointer}
.v-tabla tr.sel td{background:#dcefd5}
.v-tabla tr.sel td:first-child{box-shadow:inset 5px 0 0 var(--g)}
.v-cod{font-size:14px;color:var(--mut);font-variant-numeric:tabular-nums;white-space:nowrap;width:1%}
.v-nom{font-weight:600;line-height:1.25}
.v-prod .pill{margin-top:3px}
.v-ed{width:78px;min-height:38px;padding:4px 8px;text-align:right;font-size:16px;font-variant-numeric:tabular-nums}
.v-ed-precio{width:92px}
.v-uni{font-size:13px;color:var(--mut);margin-left:4px}
.v-signo{color:var(--mut);margin-right:2px}
.v-imp{font-weight:700;font-size:17px}
.v-x{min-height:38px;width:40px;padding:0;font-size:24px;line-height:1;color:var(--rojo);border-color:transparent;background:none}
.v-x:hover{background:var(--rojobg);border-color:transparent}
.pill.v-esp{background:#e3ecfb;color:#2b4a7a}
.pill.v-clic{cursor:pointer}
.v-vacio td{text-align:center;padding:70px 20px;color:var(--mut);font-size:18px;cursor:default}
.v-vacio-ico{font-size:44px;opacity:.5}
.v-der{display:flex;flex-direction:column;gap:10px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px;min-height:0;overflow:auto}
.v-total-box{background:var(--g);color:#fff;border-radius:12px;padding:10px 14px 12px}
.v-total-lbl{font-size:14px;letter-spacing:.1em;font-weight:700;opacity:.85}
.v-total{font-size:50px;font-weight:800;line-height:1.05;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.v-total.m{font-size:42px}.v-total.s{font-size:34px}
.v-arts{font-size:15px;text-align:right;opacity:.92}
.v-cli{border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-size:15px;background:#fafcf9}
.v-cli-lbl{font-size:12px;color:var(--mut);font-weight:700;letter-spacing:.05em}
.v-cli-n{font-size:17px;font-weight:700;line-height:1.25;overflow-wrap:anywhere}
.v-cli-d{display:flex;justify-content:space-between;gap:8px}
.v-cli-d b{font-variant-numeric:tabular-nums}
.v-cot{font-size:14px;background:var(--warnbg);color:var(--warn);border-radius:8px;padding:6px 10px;font-weight:600}
.v-btns{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:auto}
.v-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:58px;font-size:15px;line-height:1.15;padding:6px 8px}
.v-btn kbd{font-size:12px}
.v-cobrar{grid-column:1/-1;flex-direction:row;justify-content:space-between;min-height:66px;font-size:24px;padding:8px 18px}
.v-cobrar kbd{background:rgba(255,255,255,.22);font-size:13px}
.v-cancelar{grid-column:1/-1;flex-direction:row;justify-content:space-between;min-height:46px;color:var(--rojo)}
.v-bloqueo:focus{outline:none}
.v-bloqueo{position:fixed;inset:0;z-index:80;background:rgba(10,20,12,.82);display:flex;align-items:center;justify-content:center;padding:20px}
.v-bloqueo-caja{background:#fff;border-radius:16px;max-width:560px;padding:28px 30px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.35)}
.v-bloqueo-caja h2{font-size:28px;color:var(--rojo);margin:6px 0 10px}
.v-bloqueo-caja p{font-size:17px;margin:0 0 18px}
.v-bloqueo-ico{font-size:54px;line-height:1}
.v-bloqueo-caja button{min-height:50px;font-size:17px}
/* Cobro */
.v-cob-top{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;background:var(--g);color:#fff;border-radius:12px;padding:12px 16px;margin-bottom:14px}
.v-cob-top small{display:block;font-size:14px;letter-spacing:.08em;font-weight:700;opacity:.85}
.v-cob-total{font-size:56px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums;white-space:nowrap}
.v-cob-cli{font-size:15px;text-align:left;max-width:45%;overflow-wrap:anywhere}
.v-cob{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px}
.v-cob .campo>span{font-size:15px;color:var(--ink)}
.v-cob-campos{display:flex;flex-direction:column;gap:10px}
.v-pago-inp{font-size:24px;min-height:50px;text-align:right;font-weight:700;font-variant-numeric:tabular-nums}
.v-billetes{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px}
.v-billetes button{min-height:44px;padding:4px 2px;font-size:15px}
.v-cob-der{display:flex;flex-direction:column;gap:10px}
.v-cob-res{border-radius:12px;padding:12px 14px;text-align:right;background:#eef2ec}
.v-cob-res small{display:block;font-size:15px;font-weight:700;letter-spacing:.05em}
.v-cob-res b{display:block;font-size:42px;line-height:1.05;font-variant-numeric:tabular-nums;white-space:nowrap}
.v-cob-res.falta{background:var(--rojobg);color:var(--rojo)}
.v-cob-res.cambio{background:var(--okbg);color:var(--ok)}
.v-cob-cred{font-size:14px;border:1px solid var(--line);border-radius:10px;padding:8px 10px}
.v-cob-cred .v-cli-d{font-size:15px}
.v-cob-cred.mal{border-color:var(--rojo);background:var(--rojobg)}
.v-cob-ok{min-height:60px;font-size:22px}
/* Cambio */
.v-cambio{text-align:center}
.v-cambio-lbl{font-size:20px;font-weight:700;color:var(--mut)}
.v-cambio-num{font-size:84px;font-weight:800;line-height:1.05;color:var(--g);font-variant-numeric:tabular-nums}
.v-cambio-det{display:inline-grid;grid-template-columns:auto auto;gap:2px 20px;text-align:left;font-size:16px;margin-top:8px}
.v-cambio-det span:nth-child(even){text-align:right;font-variant-numeric:tabular-nums;font-weight:600}
/* Buscadores de respaldo y tickets */
.v-bus-inp{font-size:18px;min-height:48px}
.v-bus-lista{margin-top:10px;max-height:56vh;overflow:auto;border:1px solid var(--line);border-radius:10px}
.v-bus-lista .tabla{font-size:15px}
.v-bus-lista tr{cursor:pointer}
.v-tk-lista{display:flex;flex-direction:column;gap:8px}
.v-tk-op{display:grid;grid-template-columns:34px 1fr auto;gap:10px;align-items:center;text-align:left;min-height:54px;font-size:16px}
.v-tk-op .v-tk-num{background:#e6ebe3;border-radius:8px;text-align:center;font-size:18px;padding:4px 0}
.v-tk-op.on{border-color:var(--g);box-shadow:inset 4px 0 0 var(--g)}
.v-tk-op small{display:block;color:var(--mut);font-weight:400}
`;
  if (!document.getElementById('v-estilos')) document.head.append(h('style', { id: 'v-estilos' }, CSS));

  // ---------- Estado ----------
  // ticket: {id:'t1', nombre:'Ticket 1', clienteId, cliente(objeto, no se guarda), items:[…], cotizacionId, nota, actualizado}
  let tickets = [];
  let actualId = null;
  let sel = -1;                 // renglón seleccionado del ticket actual
  let cantPendiente = null;     // "3*" escrito esperando el código
  const prods = new Map();      // productos por id (existencias y reglas de precio)
  let ui = null;                // referencias DOM una vez montada la pantalla
  let cola = Promise.resolve(); // procesa escaneos en orden aunque lleguen rápido
  let cobrando = false;
  let cargaP = null;
  let bloqueada = false;        // true si la caja está abierta en otra ventana (ver BroadcastChannel abajo)

  const actual = () => tickets.find((t) => t.id === actualId) || null;
  const nombreDe = (id) => 'Ticket ' + String(id).replace(/^t/, '');
  const vacio = (t) => !t.items.length && !t.clienteId && !t.cotizacionId;
  const importeDe = (it) => POS.r2(POS.num(it.cant) * POS.num(it.precio));
  const totalDe = (t) => POS.r2(t.items.reduce((a, i) => a + importeDe(i), 0));
  const articulosDe = (t) => POS.r2(t.items.reduce((a, i) => a + POS.num(i.cant), 0));
  const nuevoTicket = (id) => ({ id, nombre: nombreDe(id), clienteId: null, cliente: null, items: [], cotizacionId: null, nota: '', actualizado: '' });
  const marcarSucio = () => { POS._ticketSucio = tickets.some((t) => t.items.length > 0); };

  async function recargarProductos() {
    const todos = await POS.cacheProductos();
    prods.clear();
    for (const p of todos) prods.set(p.id, p);
  }

  async function leerCliente(id) {
    if (!id) return null;
    try { return (await POS.db.get('clientes', id)) || null; } catch (e) { return null; }
  }

  // Carga inicial: productos y tickets guardados (borradores). Se hace una sola vez.
  function cargar() {
    if (!cargaP) cargaP = (async () => {
      try { await recargarProductos(); } catch (e) { console.error(e); }
      let bs = [];
      try { bs = await POS.db.all('borradores'); } catch (e) { console.error(e); }
      bs = bs.filter((b) => b && /^t\d+$/.test(b.id))
        .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true })).slice(0, MAX);
      for (const b of bs) {
        const t = nuevoTicket(b.id);
        t.nombre = b.nombre || t.nombre;
        t.items = (Array.isArray(b.items) ? b.items : []).filter((i) => i && i.id);
        t.cotizacionId = b.cotizacionId || null;
        t.nota = b.nota || '';
        t.actualizado = b.actualizado || '';
        t.cliente = await leerCliente(b.clienteId);
        t.clienteId = t.cliente ? t.cliente.id : null;
        tickets.push(t);
      }
      if (!tickets.length) tickets.push(nuevoTicket('t1'));
      const reciente = [...tickets].sort((a, b) => String(b.actualizado).localeCompare(String(a.actualizado)))[0];
      actualId = reciente.id;
      sel = reciente.items.length - 1;
      marcarSucio();
      const n = tickets.filter((t) => t.items.length).length;
      if (n) POS.ui.aviso(n === 1 ? 'Se recuperó la venta que estaba en curso' : 'Se recuperaron ' + n + ' tickets abiertos', 'info', 4000);
    })();
    return cargaP;
  }

  // ---------- Autoguardado (store borradores) ----------
  const timers = {};
  function guardar(t, inmediato) {
    t.actualizado = POS.ahora();
    marcarSucio();
    clearTimeout(timers[t.id]);
    if (inmediato) return escribir(t);
    timers[t.id] = setTimeout(() => escribir(t), 250);
    return Promise.resolve();
  }
  function escribir(t) {
    clearTimeout(timers[t.id]);
    delete timers[t.id];
    if (bloqueada) return Promise.resolve();   // otra ventana es la dueña de los borradores
    const op = vacio(t)
      ? POS.db.del('borradores', t.id)
      : POS.db.put('borradores', {
        id: t.id, nombre: t.nombre, clienteId: t.clienteId || null, cotizacionId: t.cotizacionId || null, nota: t.nota || '',
        items: t.items.map((i) => ({ id: i.id, nombre: i.nombre, cant: i.cant, unidad: i.unidad || 'pza', precio: i.precio, nivel: i.nivel || 'menudeo', costo: i.costo || 0, ...(i.cot ? { cot: true } : {}) })),
        actualizado: t.actualizado || POS.ahora()
      });
    return op.catch((e) => { console.error(e); POS.ui.aviso('No se pudo guardar el ticket: ' + (e.message || e), 'error'); });
  }
  function guardarPendientes() {
    for (const id of Object.keys(timers)) { const t = tickets.find((x) => x.id === id); if (t) escribir(t); }
  }
  window.addEventListener('pagehide', guardarPendientes);
  document.addEventListener('visibilitychange', () => { if (document.hidden) guardarPendientes(); });

  // ---------- Reglas del ticket ----------
  // Recalcula el precio según cantidad y cliente. No toca precios escritos a mano, de cotización ni artículos varios.
  function repreciar(t, it) {
    if (it.nivel === 'manual' || it.cot || it.id === 'VARIOS' || it.forzado) return;
    const p = prods.get(it.id);
    if (!p) return;
    const r = POS.precioPara(p, POS.num(it.cant), t.cliente);
    it.precio = r.precio;
    it.nivel = r.nivel;
  }

  async function agregar(prod, cant) {
    const t = actual();
    if (!t || !prod || bloqueada) return;
    prods.set(prod.id, prod);
    if (cant == null && prod.granel) {
      cant = await pedirGranel(prod);
      if (cant == null) return enfocar();
    }
    cant = r3(cant == null ? 1 : cant);
    let idx = t.items.findIndex((i) => i.id === prod.id && i.id !== 'VARIOS');
    if (idx >= 0) {
      const it = t.items[idx];
      it.cant = r3(POS.num(it.cant) + cant);
      repreciar(t, it);
    } else {
      const it = { id: prod.id, nombre: prod.nombre, cant, unidad: prod.unidad || 'pza', precio: 0, nivel: 'menudeo', costo: POS.r2(prod.costo) };
      repreciar(t, it);
      if (!prods.has(prod.id)) it.precio = POS.r2(prod.precio);
      t.items.push(it);
      idx = t.items.length - 1;
    }
    sel = idx;
    guardar(t, true);
    render();
    enfocar();
  }

  // Pide la cantidad de un producto a granel (0.001 a 999). Si el lector escanea dentro del modal,
  // ese código se deja en cola para después y se vuelve a pedir la cantidad.
  async function pedirGranel(prod) {
    // Si el lector está a media lectura en el input, esperar a que termine (su Enter lo encola para después).
    for (let i = 0; i < 10 && ui && ui.inp.value; i++) await new Promise((r) => setTimeout(r, 50));
    const u = prod.unidad && prod.unidad !== 'pza' ? prod.unidad : 'kg';
    let aviso = '';
    for (;;) {
      const v = await POS.ui.pedir((aviso ? aviso + ' ' : '') + '¿Cuántos ' + u + ' de ' + prod.nombre + '?', { titulo: 'Venta a granel', numerico: true, min: 0.001, valor: '1', si: 'Agregar' });
      if (v == null) return null;
      const t = String(v).trim();
      if (pareceCodigo(t, 6)) { encolar(() => procesarTexto(t)); POS.ui.aviso('Se escaneó ' + t + ' mientras pedía la cantidad: se agregará después', 'info', 4000); aviso = ''; continue; }
      const n = r3(numCant(t));
      if (!/^\d{1,6}([.,]\d+)?$/.test(t) || !(n >= 0.001) || n > 999) { beep(); aviso = 'Cantidad no válida (de 0.001 a 999).'; continue; }
      return n;
    }
  }

  // Interpreta lo escrito en el input: "7501234", "3*7501234", "3*" (cantidad para el siguiente) o un nombre.
  async function procesarTexto(texto) {
    let s = String(texto || '').trim();
    if (!s) return;
    let cant = null;
    const m = s.match(/^(\d+(?:[.,]\d+)?)\s*\*\s*(.*)$/);
    if (m) {
      cant = numCant(m[1]);
      s = m[2].trim();
      if (!(cant > 0)) { POS.ui.aviso('Cantidad no válida', 'error'); return; }
      if (!s) { cantPendiente = cant; pintarEstado(); return; }
    } else if (cantPendiente) cant = cantPendiente;
    cantPendiente = null;
    pintarEstado();
    const p = await POS.buscarCodigo(s);
    if (p) return agregar(p, cant);
    if (pareceCodigo(s, 6)) {   // un escaneo que no existe no abre el buscador (si no, los siguientes escaneos caerían en él)
      beep();
      POS.ui.aviso('Código no encontrado: ' + s + ' · F10 para buscar · Ins para artículo varios', 'error', 5000);
      return enfocar();
    }
    const elegido = await buscarProducto(s);
    if (elegido) return agregar(elegido, cant);
    enfocar();
  }

  function encolar(fn) {
    cola = cola.then(fn).catch((e) => { console.error(e); POS.ui.aviso(e.message || String(e), 'error'); });
    return cola;
  }

  // Si en un editor cayó un escaneo, se restaura el valor y el código se agrega como producto.
  function escaneoEnEditor(texto) {
    render();
    enfocar();
    encolar(() => procesarTexto(texto));
  }

  async function setCant(idx, valor) {
    const t = actual(); const it = t && t.items[idx];
    if (!it) return;
    const s = String(valor).trim();
    if (pareceCodigo(s)) return escaneoEnEditor(s);
    const n = r3(numCant(s));
    if (!/^\d+([.,]\d+)?$/.test(s) || !(n >= 0)) { beep(); POS.ui.aviso('Cantidad no válida: "' + s + '"', 'error'); render(); return enfocar(); }
    if (n === 0) return borrar(idx);
    if (n > 999 && !(await preguntarNo('¿Seguro que son ' + POS.fmtCant(n) + ' de ' + it.nombre + '?', { titulo: 'Cantidad muy grande', si: 'Sí, ' + POS.fmtCant(n), no: 'No' }))) { render(); return enfocar(); }
    if (!t.items.includes(it)) return;
    it.cant = n;
    repreciar(t, it);
    sel = t.items.indexOf(it);
    guardar(t, true);
    render();
    enfocar();
  }

  async function setPrecio(idx, valor) {
    const t = actual(); const it = t && t.items[idx];
    if (!it) return;
    const s = String(valor).trim();
    if (pareceCodigo(s)) return escaneoEnEditor(s);
    const n = POS.r2(POS.num(s));
    if (!/^\$?\s*(\d{1,3}(,\d{3})+|\d+)(\.\d+)?$/.test(s) || !(n >= 0)) { beep(); POS.ui.aviso('Precio no válido: "' + s + '"', 'error'); render(); return enfocar(); }
    const p = prods.get(it.id);
    const normal = POS.num(p ? p.precio : it.precio);
    let duda = '';
    if (n === 0) duda = '¿Dejar ' + it.nombre + ' en $0.00 (regalado)?';
    else if (normal > 0 && n > normal * 10) duda = 'El precio ' + POS.fmt(n) + ' es más de 10 veces el normal (' + POS.fmt(normal) + '). ¿Es correcto?';
    if (duda && !(await preguntarNo(duda, { titulo: 'Revisa el precio', si: 'Sí, ' + POS.fmt(n), no: 'No' }))) { render(); return enfocar(); }
    if (!t.items.includes(it)) return;
    idx = t.items.indexOf(it);
    it.precio = n;
    it.nivel = 'manual';
    if (POS.num(it.costo) > 0 && n < POS.num(it.costo)) POS.ui.aviso('Ojo: el precio quedó abajo del costo (' + POS.fmt(it.costo) + ')', 'info', 4000);
    sel = idx;
    guardar(t, true);
    render();
    enfocar();
  }

  function precioNormal(idx) {
    const t = actual(); const it = t && t.items[idx];
    if (!it || !(it.nivel === 'manual' || it.cot || it.forzado) || !prods.has(it.id)) return;
    it.nivel = 'menudeo';
    delete it.cot; delete it.forzado;
    repreciar(t, it);
    guardar(t, true);
    render();
    enfocar();
  }

  // Cambia el renglón entre precio de menudeo y de mayoreo (Ctrl+M o clic en la etiqueta).
  function alternarNivel(idx) {
    const t = actual(); const it = t && t.items[idx];
    if (!it || it.id === 'VARIOS') return;
    const p = prods.get(it.id);
    if (!p) return;
    if (!(POS.num(p.mayoreo) > 0)) { POS.ui.aviso(it.nombre + ' no tiene precio de mayoreo', 'info'); return enfocar(); }
    const aMay = it.nivel !== 'mayoreo';
    it.precio = POS.r2(aMay ? p.mayoreo : p.precio);
    it.nivel = aMay ? 'mayoreo' : 'menudeo';
    it.forzado = true;
    delete it.cot;
    sel = idx;
    guardar(t, true);
    render();
    POS.ui.aviso(it.nombre + ': precio de ' + (aMay ? 'mayoreo ' : 'menudeo ') + POS.fmt(it.precio), 'info', 2500);
    enfocar();
  }

  function cambiarCant(delta) {
    const t = actual(); const it = t && t.items[sel];
    if (!it) return;
    const n = r3(POS.num(it.cant) + delta);
    if (n <= 0) { POS.ui.aviso('Para quitar el producto usa Supr', 'info'); return; }
    it.cant = n;
    repreciar(t, it);
    guardar(t);
    render();
  }

  function borrar(idx) {
    const t = actual();
    if (!t || !t.items[idx]) return;
    t.items.splice(idx, 1);
    if (sel >= t.items.length) sel = t.items.length - 1;
    guardar(t, true);
    render();
    enfocar();
  }

  function moverSel(d) {
    const t = actual();
    if (!t || !t.items.length) return;
    sel = Math.max(0, Math.min(t.items.length - 1, (sel < 0 ? 0 : sel + d)));
    marcarSel();
  }

  async function articuloVarios() {
    const t = actual();
    if (!t) return;
    const desc = await POS.ui.pedir('Descripción del artículo', { titulo: 'Artículo varios', valor: 'Varios', si: 'Siguiente' });
    if (desc == null) return enfocar();
    const precio = await POS.ui.pedir('Precio de "' + desc + '"', { titulo: 'Artículo varios', numerico: true, min: 0, si: 'Agregar' });
    if (precio == null) return enfocar();
    const cant = cantPendiente || 1;
    cantPendiente = null;
    t.items.push({ id: 'VARIOS', nombre: desc, cant, unidad: 'pza', precio: POS.r2(POS.num(precio)), nivel: 'manual', costo: 0 });
    sel = t.items.length - 1;
    guardar(t, true);
    render();
    enfocar();
  }

  // ---------- Tickets múltiples ----------
  function crearTicket() {
    if (tickets.length >= MAX) return null;
    for (let n = 1; n <= MAX; n++) {
      const id = 't' + n;
      if (!tickets.some((t) => t.id === id)) {
        const t = nuevoTicket(id);
        tickets.push(t);
        tickets.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
        return t;
      }
    }
    return null;
  }

  function cambiarA(id) {
    const prev = actual();
    const dest = tickets.find((t) => t.id === id);
    if (!dest) return;
    if (prev && prev.id !== id && vacio(prev) && tickets.length > 1) {
      tickets = tickets.filter((t) => t !== prev);   // los tickets vacíos se cierran solos
      escribir(prev);
    }
    actualId = id;
    sel = dest.items.length - 1;
    cantPendiente = null;
    render();
    enfocar();
  }

  function nuevoYCambiar() {
    const t0 = actual();
    if (t0 && vacio(t0)) { POS.ui.aviso(t0.nombre + ' ya está vacío: úsalo para la nueva venta', 'info'); return enfocar(); }
    const t = crearTicket();
    if (!t) { POS.ui.aviso('Ya hay ' + MAX + ' tickets abiertos. Cobra o cancela uno.', 'error'); return enfocar(); }
    cambiarA(t.id);
    POS.ui.aviso('Nuevo ' + t.nombre + '. El anterior queda guardado (F9 para regresar).', 'info', 2500);
  }

  function modalTickets() {
    const t0 = actual();
    const puedeNuevo = tickets.length < MAX && t0 && !vacio(t0);
    let m;
    const ops = tickets.map((t) => {
      const n = String(t.id).replace(/^t/, '');
      return h('button', { class: 'v-tk-op' + (t.id === actualId ? ' on' : ''), 'data-n': n, onclick: () => { m.cerrar(); cambiarA(t.id); } },
        h('span', { class: 'v-tk-num' }, n),
        h('span', null, t.nombre + (t.id === actualId ? ' (actual)' : ''), h('small', null, (t.cliente ? t.cliente.nombre : 'Público en general') + (t.cotizacionId ? ' · ' + t.cotizacionId : ''))),
        h('span', { class: 'num' }, t.items.length ? POS.fmtCant(articulosDe(t)) + ' art. · ' + POS.fmt(totalDe(t)) : 'vacío'));
    });
    const nuevo = puedeNuevo
      ? h('button', { class: 'primario', onclick: () => { m.cerrar(); nuevoYCambiar(); } }, '+ Nuevo ticket (N)')
      : null;
    const nota = tickets.length >= MAX ? h('p', { class: 'muted' }, 'Ya hay ' + MAX + ' tickets abiertos. Cobra o cancela uno para abrir otro.') : null;
    const cuerpo = h('div', null,
      h('div', { class: 'v-tk-lista' }, ops),
      nota,
      h('div', { class: 'acciones' }, h('span', { class: 'muted', style: { marginRight: 'auto', alignSelf: 'center' } }, 'Número = cambiar · N = nuevo · Esc = cerrar'), nuevo));
    cuerpo.addEventListener('keydown', (e) => {
      const b = ops.find((x) => x.dataset.n === e.key);
      if (b) { e.preventDefault(); b.click(); return; }
      if ((e.key === 'n' || e.key === 'N' || e.key === '+') && nuevo) { e.preventDefault(); nuevo.click(); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const lista = [...ops, nuevo].filter(Boolean);
        const i = lista.indexOf(document.activeElement);
        lista[(i + (e.key === 'ArrowDown' ? 1 : -1) + lista.length) % lista.length].focus();
      }
    });
    m = POS.ui.modal(cuerpo, { titulo: 'Tickets abiertos (F9)', ancho: '560px', alCerrar: () => setTimeout(enfocar, 0) });
    const i = tickets.indexOf(t0);
    const foco = nuevo || ops[(i + 1) % ops.length] || ops[0];
    setTimeout(() => foco && foco.focus(), 0);
  }

  async function cancelarTicket() {
    const t = actual();
    if (!t) return;
    if (vacio(t)) {
      if (tickets.length > 1) { const otro = tickets.find((x) => x !== t); cambiarA(otro.id); }
      return enfocar();
    }
    const ok = await POS.ui.confirmar('¿Cancelar ' + t.nombre + '? Se quitarán ' + t.items.length + ' producto(s)' + (t.cliente ? ' y el cliente ' + t.cliente.nombre : '') + '.',
      { titulo: 'Cancelar ticket', si: 'Sí, cancelar ticket', no: 'No', peligro: true });
    if (!ok) return enfocar();
    vaciar(t);
    escribir(t);
    render();
    POS.ui.aviso('Ticket cancelado', 'info');
    enfocar();
  }

  function vaciar(t) {
    clearTimeout(timers[t.id]);
    delete timers[t.id];
    t.items = []; t.clienteId = null; t.cliente = null; t.cotizacionId = null; t.nota = '';
    t.actualizado = POS.ahora();
    if (t.id === actualId) { sel = -1; cantPendiente = null; }
    marcarSucio();
  }

  // ---------- Cliente ----------
  async function elegirCliente() {
    const t = actual();
    if (!t) return;
    let r;
    try {
      if (POS.clientes && typeof POS.clientes.elegir === 'function') r = await POS.clientes.elegir({});
      else r = await elegirClienteRespaldo();
    } catch (e) { console.error(e); POS.ui.aviso(e.message || String(e), 'error'); }
    if (r === undefined) return enfocar();   // cancelado sin elegir
    await ponerCliente(t, r);
  }

  async function ponerCliente(t, c) {
    if (c && c.id) c = (await leerCliente(c.id)) || c;
    if (!c && !t.clienteId) return enfocar();   // ya era público en general
    t.cliente = c || null;
    t.clienteId = c ? c.id : null;
    t.items.forEach((it) => repreciar(t, it));
    guardar(t, true);
    render();
    enfocar();
    POS.ui.aviso(c ? 'Cliente: ' + c.nombre : 'Público en general', 'info');
  }

  // Respaldo si clientes.js aún no expone POS.clientes.elegir: null = público en general, undefined = cancelado.
  async function elegirClienteRespaldo() {
    let todos = [];
    try { todos = await POS.db.all('clientes'); } catch (e) { console.error(e); }
    todos.sort((a, b) => String(a.nombre).localeCompare(String(b.nombre), 'es'));
    return elegirDeLista({
      titulo: 'Elegir cliente (F6)',
      placeholder: 'Nombre, teléfono o RFC del cliente',
      columnas: ['Cliente', 'Teléfono', 'Crédito'],
      fijos: [{ valor: null, celdas: [h('b', null, 'Público en general'), '', ''] }],
      buscar: async (q) => {
        const pal = POS.norm(q).split(/\s+/).filter(Boolean);
        return todos.filter((c) => { const s = POS.norm([c.nombre, c.telefono, c.rfc, c.id].join(' ')); return pal.every((w) => s.includes(w)); })
          .slice(0, 60).map((c) => ({
            valor: c,
            celdas: [c.nombre, c.telefono || '', c.credito ? h('span', { class: 'pill ' + (POS.num(c.saldo) > 0 ? 'warn' : 'ok') }, 'Debe ' + POS.fmt(c.saldo)) : h('span', { class: 'muted' }, 'Sin crédito')]
          }));
      }
    });
  }

  // ---------- Buscar producto ----------
  async function buscarProducto(texto) {
    try {
      if (POS.inventario && typeof POS.inventario.elegirProducto === 'function') return await POS.inventario.elegirProducto(texto || '');
      return await elegirDeLista({
        titulo: 'Buscar producto (F10)',
        texto,
        placeholder: 'Nombre, marca, departamento o código',
        columnas: ['Código', 'Producto', 'Existencia', 'Precio'],
        clases: ['', '', 'num', 'num'],
        buscar: async (q) => (await POS.buscarProductos(q, 60)).map((p) => ({
          valor: p,
          celdas: [
            h('span', { class: 'muted' }, p.id),
            h('span', null, h('b', null, p.nombre), p.marca ? h('span', { class: 'muted' }, ' · ' + p.marca) : null),
            p.inventariable === false ? h('span', { class: 'muted' }, '—')
              : h('span', { class: 'pill ' + (POS.num(p.existencia) <= 0 ? 'mal' : POS.num(p.existencia) <= POS.num(p.minimo) ? 'warn' : 'ok') }, POS.fmtCant(p.existencia) + ' ' + (p.unidad || 'pza')),
            POS.fmt(p.precio)
          ]
        }))
      });
    } catch (e) { console.error(e); POS.ui.aviso(e.message || String(e), 'error'); return null; }
  }

  async function buscarDesdeInput() {
    const texto = ui ? ui.inp.value : '';
    if (ui) ui.inp.value = '';
    let s = texto.trim(), cant = null;
    const m = s.match(/^(\d+(?:[.,]\d+)?)\s*\*\s*(.*)$/);
    if (m) { cant = numCant(m[1]) || null; s = m[2]; } else if (cantPendiente) cant = cantPendiente;
    cantPendiente = null;
    pintarEstado();
    const p = await buscarProducto(s);
    if (p) await agregar(p, cant); else enfocar();
  }

  // Lista filtrable genérica (respaldo). Devuelve Promise<valor | undefined si se cancela>.
  function elegirDeLista({ titulo, texto, placeholder, columnas, clases, fijos, buscar }) {
    return new Promise((ok) => {
      let res, filas = [], i = 0, m;
      const inp = h('input', { class: 'v-bus-inp', placeholder: placeholder || 'Buscar…', value: texto || '', autocomplete: 'off', spellcheck: 'false' });
      const lista = h('div', { class: 'v-bus-lista' });
      const elegir = (f) => { if (!f) return; res = f.valor; m.cerrar(); };
      const pintar = () => {
        lista.textContent = '';
        const tb = h('tbody');
        if (!filas.length) tb.append(h('tr', null, h('td', { colspan: columnas.length, class: 'vacio' }, 'Sin resultados')));
        filas.forEach((f, k) => tb.append(h('tr', { class: k === i ? 'sel' : null, onclick: () => elegir(f) },
          f.celdas.map((c, j) => h('td', { class: (clases && clases[j]) || null }, c)))));
        lista.append(h('table', { class: 'tabla' }, h('thead', null, h('tr', null, columnas.map((c, j) => h('th', { class: (clases && clases[j]) || null }, c)))), tb));
        const s = tb.children[i];
        s && s.scrollIntoView({ block: 'nearest' });
      };
      let turno = 0;
      const actualizar = async () => {
        const mio = ++turno;
        const r = await buscar(inp.value);
        if (mio !== turno) return;
        filas = [...(inp.value.trim() ? [] : fijos || []), ...r];
        i = 0;
        pintar();
      };
      inp.addEventListener('input', POS.debounce(actualizar, 120));
      inp.addEventListener('keydown', (e) => {
        const salto = { ArrowDown: 1, ArrowUp: -1, PageDown: 8, PageUp: -8 }[e.key];
        if (salto) { e.preventDefault(); i = Math.max(0, Math.min(filas.length - 1, i + salto)); pintar(); }
        else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); elegir(filas[i]); }
      });
      m = POS.ui.modal(h('div', null, inp, lista, h('div', { class: 'muted', style: { marginTop: '8px', fontSize: '13px' } }, '↑↓ moverse · Enter elegir · Esc cerrar')),
        { titulo, ancho: '860px', alCerrar: () => ok(res) });
      setTimeout(() => { inp.focus(); const n = inp.value.length; inp.setSelectionRange(n, n); }, 0);
      actualizar();
    });
  }

  // ---------- Cobro ----------
  async function cobrar() {
    if (cobrando || POS.ui.hayModal() || bloqueada) return;
    const t = actual();
    if (!t) return;
    if (!t.items.length) { POS.ui.aviso('El ticket está vacío: escanea un producto', 'info'); return enfocar(); }
    if (ui && ui.inp.value.trim()) { POS.ui.aviso('Primero termina lo que escribiste (Enter) o bórralo (Esc)', 'info'); return enfocar(); }
    cobrando = true;
    try {
      if (POS.corte && POS.corte.asegurarAbierto) {
        const ok = await POS.corte.asegurarAbierto();
        if (ok === false) return;
      }
      if (t.clienteId) t.cliente = (await leerCliente(t.clienteId)) || t.cliente;   // saldo al día
      await modalCobro(t);
    } catch (e) {
      console.error(e);
      POS.ui.aviso(e.message || String(e), 'error');
    } finally {
      cobrando = false;
      enfocar();
    }
  }

  function modalCobro(t) {
    return new Promise((fin) => {
      const total = totalDe(t);
      const c = t.cliente;
      const conCredito = !!(c && c.credito);
      const r2 = POS.r2;
      let tocado = false, envio = null, venta = null, m;
      const campo = () => h('input', { class: 'v-pago-inp', inputmode: 'decimal', autocomplete: 'off', placeholder: '0.00' });
      const dos = (n) => r2(n).toFixed(2);
      const ef = campo(), tj = campo(), tr = campo(), cr = conCredito ? campo() : null;
      ef.value = dos(total);
      const res = h('div', { class: 'v-cob-res' });
      const err = h('div', { class: 'err' });
      const credInfo = conCredito ? h('div', { class: 'v-cob-cred' }) : null;
      const leer = () => ({ efectivo: r2(POS.num(ef.value)), tarjeta: r2(POS.num(tj.value)), transferencia: r2(POS.num(tr.value)), credito: cr ? r2(POS.num(cr.value)) : 0 });
      const otrosDe = (p) => r2(p.tarjeta + p.transferencia + p.credito);

      function actualizar() {
        const p = leer();
        const otros = otrosDe(p);
        const pagado = r2(p.efectivo + otros);
        res.textContent = '';
        err.textContent = '';
        if (otros > total + 0.005) {
          res.className = 'v-cob-res falta';
          res.append(h('small', null, 'REVISA'), h('div', { style: { fontSize: '16px', fontWeight: '700' } }, 'Tarjeta, transferencia y crédito no pueden pasar del total'));
        } else if (pagado + 0.005 < total) {
          res.className = 'v-cob-res falta';
          res.append(h('small', null, 'FALTA'), h('b', null, POS.fmt(total - pagado)));
        } else {
          res.className = 'v-cob-res cambio';
          res.append(h('small', null, 'CAMBIO'), h('b', null, POS.fmt(pagado - total)));
        }
        if (credInfo) {
          const saldo = POS.num(c.saldo), lim = POS.num(c.limite), nuevo = r2(saldo + p.credito);
          const rebasa = lim > 0 && nuevo > lim + 0.005;
          credInfo.className = 'v-cob-cred' + (rebasa ? ' mal' : '');
          credInfo.textContent = '';
          credInfo.append(...[
            h('div', { class: 'v-cli-d' }, h('span', null, 'Saldo actual'), h('b', null, POS.fmt(saldo))),
            h('div', { class: 'v-cli-d' }, h('span', null, 'Límite'), h('b', null, lim > 0 ? POS.fmt(lim) : 'Sin límite')),
            lim > 0 ? h('div', { class: 'v-cli-d' }, h('span', null, 'Disponible'), h('b', null, POS.fmt(Math.max(0, lim - saldo)))) : null,
            p.credito > 0 ? h('div', { class: 'v-cli-d' }, h('span', null, 'Saldo después'), h('b', null, POS.fmt(nuevo))) : null,
            rebasa ? h('div', { style: { fontWeight: '700', marginTop: '4px' } }, '⚠ Rebasa el límite por ' + POS.fmt(nuevo - lim)) : null].filter(Boolean));
        }
      }
      // Si no se ha tocado el efectivo, se ajusta solo a lo que falta.
      const otroCambia = () => { if (!tocado) ef.value = dos(Math.max(0, total - otrosDe(leer()))); actualizar(); };
      ef.addEventListener('input', () => { tocado = true; actualizar(); });
      for (const x of [tj, tr, cr]) if (x) x.addEventListener('input', otroCambia);
      for (const x of [ef, tj, tr, cr]) if (x) autoSel(x);

      const billete = (b) => h('button', { type: 'button', class: 'secundario', tabindex: '-1', onmousedown: sinFoco, onclick: () => {
        ef.value = dos((tocado ? POS.num(ef.value) : 0) + b);
        tocado = true; actualizar(); ef.focus();
      } }, '$' + b.toLocaleString('es-MX'));
      const exacto = h('button', { type: 'button', tabindex: '-1', onmousedown: sinFoco, onclick: () => { ef.value = dos(Math.max(0, total - otrosDe(leer()))); tocado = false; actualizar(); ef.focus(); } }, 'Exacto');
      const todoCredito = conCredito ? h('button', { type: 'button', class: 'secundario', onmousedown: sinFoco, onclick: () => {
        cr.value = dos(total); ef.value = '0.00'; tj.value = ''; tr.value = ''; tocado = true; actualizar(); cr.focus();
      } }, 'Todo a crédito') : null;

      const btnOk = h('button', { type: 'button', class: 'primario v-cob-ok', onclick: () => confirmar() }, 'Cobrar (Enter)');
      const btnNo = h('button', { type: 'button', onclick: () => m.cerrar() }, 'Regresar (Esc)');

      async function confirmar() {
        if (envio || bloqueada) return;
        // Un monto de 8+ dígitos casi seguro es un código escaneado dentro del campo.
        const malo = [[ef, 'Efectivo'], [tj, 'Tarjeta'], [tr, 'Transferencia'], [cr, 'Crédito']]
          .find(([x]) => x && (pareceCodigo(x.value) || Math.floor(POS.num(x.value)) >= 1e7));
        if (malo) {
          const [x, nombre] = malo;
          beep();
          if (x === ef) { tocado = false; x.value = dos(Math.max(0, total - otrosDe({ ...leer(), efectivo: 0 }))); } else x.value = '';
          if (x !== ef) otroCambia(); else actualizar();
          err.textContent = 'El monto en ' + nombre + ' parecía un código escaneado; se borró. Revisa y vuelve a cobrar.';
          x.focus();
          return;
        }
        const p = leer();
        const otros = otrosDe(p);
        const pagado = r2(p.efectivo + otros);
        if (otros > total + 0.005) { err.textContent = 'Tarjeta, transferencia y crédito juntos no pueden pasar del total.'; return; }
        if (pagado + 0.005 < total) { err.textContent = 'Falta ' + POS.fmt(total - pagado) + ' para cubrir el total.'; ef.focus(); return; }
        if (p.credito > 0) {
          const lim = POS.num(c.limite), nuevo = r2(POS.num(c.saldo) + p.credito);
          if (lim > 0 && nuevo > lim + 0.005) {
            const si = await preguntarNo(c.nombre + ' quedaría debiendo ' + POS.fmt(nuevo) + ' y su límite es ' + POS.fmt(lim) +
              ' (lo rebasa por ' + POS.fmt(nuevo - lim) + '). ¿Vender a crédito de todos modos?', { titulo: 'Límite de crédito rebasado', si: 'Sí, vender a crédito', no: 'No' });
            if (!si) { cr.focus(); return; }
          }
        }
        if (envio) return;
        btnOk.disabled = true;
        btnOk.textContent = 'Registrando…';
        clearTimeout(timers[t.id]);   // que el autoguardado no reviva el borrador después de vender
        delete timers[t.id];
        envio = POS.vender({ id: t.id, clienteId: t.clienteId, items: t.items, cotizacionId: t.cotizacionId, nota: t.nota },
          { efectivo: p.efectivo, tarjeta: p.tarjeta, transferencia: p.transferencia, credito: p.credito, recibido: p.efectivo })
          .then((v) => { venta = v; return v; })
          .catch((e) => { console.error(e); return e; });
        const r = await envio;
        if (r instanceof Error) {
          envio = null;
          btnOk.disabled = false;
          btnOk.textContent = 'Cobrar (Enter)';
          err.textContent = r.message || String(r);
          POS.ui.aviso(r.message || String(r), 'error', 4000);
          return;
        }
        m.cerrar();
      }

      const cuerpo = h('div', null,
        h('div', { class: 'v-cob-top' },
          h('div', { class: 'v-cob-cli' }, h('small', null, 'CLIENTE'), c ? c.nombre : 'Público en general',
            h('div', { style: { opacity: '.85', fontSize: '14px' } }, POS.fmtCant(articulosDe(t)) + ' artículos')),
          h('div', { style: { textAlign: 'right' } }, h('small', null, 'TOTAL A COBRAR'), h('div', { class: 'v-cob-total' }, POS.fmt(total)))),
        h('div', { class: 'v-cob' },
          h('div', { class: 'v-cob-campos' },
            POS.ui.campo('Efectivo (paga con)', ef),
            h('div', { class: 'v-billetes' }, [50, 100, 200, 500, 1000].map(billete), exacto),
            h('div', { class: 'grid2' }, POS.ui.campo('Tarjeta', tj), POS.ui.campo('Transferencia', tr)),
            cr ? POS.ui.campo('Crédito (fiado)', cr) : null,
            todoCredito),
          h('div', { class: 'v-cob-der' }, res, credInfo, err, h('div', { style: { marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' } }, btnOk, btnNo))));
      cuerpo.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !(e.target.tagName === 'BUTTON' && !e.ctrlKey)) { e.preventDefault(); e.stopPropagation(); confirmar(); }
        else if (e.key === 'F12') { e.preventDefault(); confirmar(); }
      });
      m = POS.ui.modal(cuerpo, {
        titulo: 'Cobrar — ' + t.nombre, ancho: '780px', fijo: false,
        alCerrar: () => {
          // Si la venta ya se estaba registrando, esperar a que termine antes de cerrar el flujo.
          Promise.resolve(envio).then(() => {
            if (venta) terminarVenta(t, venta);
            fin();
          });
        }
      });
      actualizar();
      setTimeout(() => { ef.focus(); ef.select(); }, 0);
    });
  }

  function terminarVenta(t, venta) {
    vaciar(t);
    escribir(t);
    render();
    mostrarCambio(venta);
    setTimeout(async () => {
      try {
        if (await POS.db.cfg('imprimirAuto', true) && POS.imprimir && POS.imprimir.ticket) await POS.imprimir.ticket(venta);
      } catch (e) { console.error(e); POS.ui.aviso('No se pudo imprimir: ' + (e.message || e), 'error'); }
    }, 120);
  }

  function mostrarCambio(venta) {
    const pg = venta.pago || {};
    const det = [['Total', POS.fmt(venta.total)]];
    if (pg.recibido > 0) det.push(['Efectivo recibido', POS.fmt(pg.recibido)]);
    if (pg.tarjeta > 0) det.push(['Tarjeta', POS.fmt(pg.tarjeta)]);
    if (pg.transferencia > 0) det.push(['Transferencia', POS.fmt(pg.transferencia)]);
    if (pg.credito > 0) det.push(['A crédito', POS.fmt(pg.credito)]);
    let m;
    const listo = h('button', { class: 'primario v-cob-ok', style: { minWidth: '220px' }, onclick: () => m.cerrar() }, 'Listo (Enter)');
    const reimp = POS.imprimir && POS.imprimir.ticket
      ? h('button', { onclick: () => { POS.imprimir.ticket(venta).catch(() => {}); listo.focus(); } }, 'Imprimir ticket') : null;
    const cuerpo = h('div', { class: 'v-cambio' },
      h('div', { class: 'v-cambio-lbl' }, pg.cambio > 0 ? 'SU CAMBIO' : 'SIN CAMBIO'),
      h('div', { class: 'v-cambio-num' }, POS.fmt(pg.cambio || 0)),
      h('div', { class: 'v-cambio-det' }, det.flat().map((x) => h('span', null, x))),
      venta.clienteNombre ? h('div', { class: 'muted', style: { marginTop: '6px' } }, 'Cliente: ' + venta.clienteNombre) : null,
      h('div', { class: 'acciones', style: { justifyContent: 'center' } }, reimp, listo));
    cuerpo.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target !== reimp) { e.preventDefault(); m.cerrar(); }
    });
    m = POS.ui.modal(cuerpo, { titulo: 'Venta ' + venta.id + ' registrada', ancho: '520px', alCerrar: () => setTimeout(enfocar, 0) });
    setTimeout(() => listo.focus(), 0);
  }

  // ---------- Dibujo ----------
  const NIVEL = { menudeo: ['Menudeo', ''], mayoreo: ['Mayoreo', 'ok'], especial: ['Especial', 'v-esp'], manual: ['Manual', 'warn'] };

  function montar(el) {
    el.classList.add('v-pant');
    const inp = h('input', {
      class: 'v-inp', type: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Código o nombre del producto',
      placeholder: 'Código o nombre del producto'
    });
    const mult = h('span', { class: 'v-mult', hidden: true });
    const tabs = h('div', { class: 'v-tabs' });
    const tbody = h('tbody');
    const tabla = h('table', { class: 'tabla v-tabla' },
      h('thead', null, h('tr', null,
        h('th', null, 'Código'), h('th', null, 'Producto'), h('th', { class: 'num' }, 'Cantidad'), h('th', { class: 'num' }, 'Precio'),
        h('th', null, 'Nivel'), h('th', { class: 'num' }, 'Importe'), h('th', null, ''))),
      tbody);
    const caja = h('div', { class: 'v-caja' }, tabla);
    const total = h('div', { class: 'v-total' }, POS.fmt(0));
    const arts = h('div', { class: 'v-arts' });
    const cli = h('div', { class: 'v-cli' });
    const cot = h('div', { class: 'v-cot', hidden: true });
    const boton = (txt, tecla, fn, clase) => h('button', { class: 'v-btn ' + (clase || ''), onmousedown: sinFoco, onclick: fn, title: txt + ' (' + tecla + ')' },
      h('span', null, txt), h('kbd', null, tecla));
    const btns = h('div', { class: 'v-btns' },
      boton('Cobrar', 'F12', () => encolarCobro(), 'primario v-cobrar'),
      boton('Buscar producto', 'F10', () => buscarDesdeInput()),
      boton('Cliente', 'F6', () => elegirCliente()),
      boton('Artículo varios', 'Ins', () => articuloVarios()),
      boton('Tickets', 'F9', () => modalTickets()),
      boton('Cancelar ticket', 'Ctrl+Supr', () => cancelarTicket(), 'v-cancelar'));

    el.append(h('div', { class: 'v-grid' },
      h('div', { class: 'v-izq' },
        tabs,
        h('div', { class: 'v-entrada' }, mult, inp),
        h('div', { class: 'v-ayuda' },
          h('kbd', null, 'Enter'), ' agrega · vacío = cobrar  ·  ', h('kbd', null, '3*'), ' cantidad  ·  ', h('kbd', null, '↑↓'), ' renglón  ·  ',
          h('kbd', null, '+'), ' ', h('kbd', null, '−'), ' cantidad  ·  ', h('kbd', null, 'Supr'), ' quitar  ·  ', h('kbd', null, 'Ctrl+M'), ' mayoreo/menudeo  ·  ', h('kbd', null, 'Esc'), ' limpiar'),
        caja),
      h('aside', { class: 'v-der' },
        h('div', { class: 'v-total-box' }, h('div', { class: 'v-total-lbl' }, 'TOTAL'), total, arts),
        cli, cot, btns)));

    inp.addEventListener('keydown', (e) => {
      if (bloqueada) { e.preventDefault(); e.stopPropagation(); return; }
      if (e.key !== 'Enter' || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      e.stopPropagation();
      const txt = inp.value;
      inp.value = '';
      if (!txt.trim()) { if (!cantPendiente) encolarCobro(); return; }
      encolar(() => procesarTexto(txt));
    });
    // Clic en zona vacía: regresar el foco al input (el lector teclea donde esté el foco).
    el.addEventListener('click', (e) => { if (!e.target.closest('input, button, select, textarea, a, .pill')) enfocar(); });

    ui = { el, inp, mult, tabs, tbody, caja, total, arts, cli, cot };
    cargar().then(() => { render(); enfocar(); });
  }

  function encolarCobro() { cola.then(() => cobrar()); }

  function render() {
    if (!ui || !actual()) return;
    pintarTabs();
    pintarTabla();
    pintarPanel();
    pintarEstado();
  }

  function pintarTabs() {
    ui.tabs.textContent = '';
    const muchos = tickets.length >= 4;   // con 4-5 tickets se muestran compactos para que quepan
    for (const t of tickets) {
      const n = t.items.length;
      const conCli = t.cliente && tickets.length <= 2;
      ui.tabs.append(h('button', {
        class: 'v-tab' + (t.id === actualId ? ' on' : ''), onmousedown: sinFoco, onclick: () => cambiarA(t.id),
        title: t.nombre + (t.cliente ? ' · ' + t.cliente.nombre : '') + (n ? ' · ' + POS.fmt(totalDe(t)) : '')
      },
        h('span', { class: 'v-tab-n' }, t.nombre + (conCli ? ' · ' + t.cliente.nombre : '')),
        n && !muchos ? h('span', { class: 'v-badge' }, POS.fmt(totalDe(t))) : null));
    }
    if (tickets.length < MAX) ui.tabs.append(h('button', { class: 'v-tab-mas', onmousedown: sinFoco, onclick: () => nuevoYCambiar(), title: 'Nuevo ticket' }, '+ Nuevo'));
    if (!muchos) ui.tabs.append(h('span', { class: 'v-tabs-ayuda' }, h('kbd', null, 'F9'), ' tickets abiertos'));
  }

  // Editor en línea de cantidad o precio: Enter confirma, Esc deshace.
  function editor(valor, alConfirmar, clase, etiqueta) {
    const i = h('input', { class: 'v-ed ' + clase, value: valor, inputmode: 'decimal', autocomplete: 'off', 'aria-label': etiqueta });
    let hecho = false;
    const confirmar = () => { if (hecho || i.value === valor) return; hecho = true; alConfirmar(i.value); };
    autoSel(i);
    i.addEventListener('change', confirmar);
    i.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); confirmar(); enfocar(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); i.value = valor; hecho = true; enfocar(); }
    });
    return i;
  }

  function pintarTabla() {
    const t = actual();
    const tb = ui.tbody;
    tb.textContent = '';
    if (!t.items.length) {
      tb.append(h('tr', { class: 'v-vacio' }, h('td', { colspan: 7 },
        h('div', { class: 'v-vacio-ico', 'aria-hidden': 'true' }, '🛒'),
        h('div', null, 'Escanea un producto o escribe su nombre y presiona Enter'),
        h('div', { style: { fontSize: '15px', marginTop: '6px' } }, 'Ejemplo: 3*7501234567890 agrega 3 piezas de un jalón'))));
      return;
    }
    if (sel >= t.items.length || sel < 0) sel = t.items.length - 1;
    const usados = {};
    for (const it of t.items) usados[it.id] = (usados[it.id] || 0) + POS.num(it.cant);
    t.items.forEach((it, idx) => {
      const p = prods.get(it.id);
      let pill = null;
      if (p && it.id !== 'VARIOS' && p.inventariable !== false) {
        const ex = POS.num(p.existencia);
        if (usados[it.id] > ex + 0.0005) pill = ex <= 0 ? h('span', { class: 'pill mal' }, 'Sin existencia') : h('span', { class: 'pill warn' }, 'Quedan ' + POS.fmtCant(ex));
      }
      const nv = NIVEL[it.nivel] || NIVEL.menudeo;
      const pillNivel = it.id === 'VARIOS' ? h('span', { class: 'muted' }, 'Varios')
        : it.cot ? h('span', p ? { class: 'pill v-clic v-esp', title: 'Precio de la cotización (no cambia solo). Clic para usar el precio actual', onclick: () => precioNormal(idx) } : { class: 'pill v-esp' }, 'Cotizado')
        : h('span', it.nivel === 'manual' && p
          ? { class: 'pill v-clic ' + nv[1], title: 'Clic para volver al precio normal', onclick: () => precioNormal(idx) }
          : p && POS.num(p.mayoreo) > 0 && it.nivel !== 'especial'
            ? { class: 'pill v-clic ' + nv[1], title: 'Clic (o Ctrl+M) para cambiar a ' + (it.nivel === 'mayoreo' ? 'menudeo' : 'mayoreo'), onclick: () => alternarNivel(idx) }
            : { class: 'pill ' + nv[1] }, nv[0] + (p && POS.num(p.mayoreo) > 0 && it.nivel !== 'especial' && it.nivel !== 'manual' ? ' ⇄' : ''));
      tb.append(h('tr', {
        class: idx === sel ? 'sel' : null,
        onclick: (e) => { sel = idx; marcarSel(); if (!e.target.closest('input, button, .pill')) enfocar(); }
      },
        h('td', { class: 'v-cod' }, it.id === 'VARIOS' ? '—' : it.id),
        h('td', { class: 'v-prod' }, h('div', { class: 'v-nom' }, it.nombre), pill),
        h('td', { class: 'num' }, editor(POS.fmtCant(it.cant), (v) => setCant(idx, v), 'v-ed-cant', 'Cantidad de ' + it.nombre),
          it.unidad && it.unidad !== 'pza' ? h('span', { class: 'v-uni' }, it.unidad) : null),
        h('td', { class: 'num' }, h('span', { class: 'v-signo' }, '$'), editor(POS.r2(it.precio).toFixed(2), (v) => setPrecio(idx, v), 'v-ed-precio', 'Precio de ' + it.nombre)),
        h('td', null, pillNivel),
        h('td', { class: 'num v-imp' }, POS.fmt(importeDe(it))),
        h('td', null, h('button', { class: 'v-x', title: 'Quitar (Supr)', 'aria-label': 'Quitar ' + it.nombre, onmousedown: sinFoco, onclick: () => borrar(idx) }, '×'))));
    });
    marcarSel();
  }

  function marcarSel() {
    if (!ui) return;
    [...ui.tbody.children].forEach((tr, i) => tr.classList.toggle('sel', i === sel));
    const tr = ui.tbody.children[sel];
    if (tr && !tr.classList.contains('v-vacio')) tr.scrollIntoView({ block: 'nearest' });
  }

  function pintarPanel() {
    const t = actual();
    const tot = POS.fmt(totalDe(t));
    ui.total.textContent = tot;
    ui.total.className = 'v-total' + (tot.length > 11 ? ' s' : tot.length > 9 ? ' m' : '');
    const a = articulosDe(t);
    ui.arts.textContent = t.items.length ? POS.fmtCant(a) + (a === 1 ? ' artículo' : ' artículos') + ' · ' + t.items.length + (t.items.length === 1 ? ' producto' : ' productos') : 'Sin artículos';
    const c = t.cliente;
    ui.cli.textContent = '';
    ui.cli.append(h('div', { class: 'v-cli-lbl' }, 'CLIENTE'), h('div', { class: 'v-cli-n' }, c ? c.nombre : 'Público en general'));
    if (c) {
      if (c.nivel === 'mayoreo') ui.cli.append(h('span', { class: 'pill ok' }, 'Precio de mayoreo'));
      if (c.credito) {
        const saldo = POS.num(c.saldo), lim = POS.num(c.limite);
        ui.cli.append(h('div', { class: 'v-cli-d' }, h('span', null, 'Debe'), h('b', null, POS.fmt(saldo))));
        if (lim > 0) ui.cli.append(h('div', { class: 'v-cli-d', style: { color: saldo >= lim ? 'var(--rojo)' : 'var(--ok)' } }, h('span', null, 'Crédito disponible'), h('b', null, POS.fmt(Math.max(0, lim - saldo)))));
      } else ui.cli.append(h('div', { class: 'muted', style: { fontSize: '14px' } }, 'Sin crédito'));
    }
    ui.cot.hidden = !t.cotizacionId;
    ui.cot.textContent = t.cotizacionId ? 'Viene de la cotización ' + t.cotizacionId : '';
  }

  function pintarEstado() {
    if (!ui) return;
    ui.mult.hidden = !cantPendiente;
    ui.mult.textContent = cantPendiente ? POS.fmtCant(cantPendiente) + ' ×' : '';
    ui.inp.placeholder = cantPendiente ? 'Escanea el producto (se agregarán ' + POS.fmtCant(cantPendiente) + ')' : 'Código o nombre del producto';
  }

  function enfocar() {
    if (!ui || POS.pantallaActual() !== 'ventas' || POS.ui.hayModal() || bloqueada) return;
    ui.inp.focus();
  }

  // ---------- Teclas ----------
  function atajos(e) {
    if (!ui) return false;
    if (bloqueada) return true;
    const k = e.key;
    const enMain = e.target === ui.inp;
    const enOtroCampo = !enMain && e.target && e.target.matches && e.target.matches('input, textarea, select');
    if (k === 'F12' || (k === 'Enter' && e.ctrlKey)) { encolarCobro(); return true; }
    if (k === 'F10') { buscarDesdeInput(); return true; }
    if (k === 'F6') { elegirCliente(); return true; }
    if (k === 'F9') { modalTickets(); return true; }
    if (k === 'Insert') { articuloVarios(); return true; }
    if ((k === 'm' || k === 'M') && e.ctrlKey && !e.altKey) { alternarNivel(sel); return true; }
    if (k === 'Delete' && e.ctrlKey) { cancelarTicket(); return true; }
    if (enOtroCampo) return false;
    const vacioInp = !ui.inp.value;
    if (k === 'ArrowDown') { moverSel(1); return true; }
    if (k === 'ArrowUp') { moverSel(-1); return true; }
    if (k === 'Delete' && vacioInp) { borrar(sel); return true; }
    if ((k === '+' || k === '-') && vacioInp && !e.ctrlKey && !e.altKey) { cambiarCant(k === '+' ? 1 : -1); return true; }
    if (k === 'Escape') {
      if (ui.inp.value || cantPendiente) { ui.inp.value = ''; cantPendiente = null; pintarEstado(); }
      enfocar();
      return true;
    }
    // Si el foco se perdió (clic en un botón, etc.), cualquier tecla normal regresa al input para no perder el escaneo.
    if (!enMain && k.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) { ui.inp.focus(); return false; }
    return false;
  }

  // ---------- Eventos de otros módulos ----------
  POS.on('producto-cambio', () => { recargarProductos().then(() => { if (ui && POS.pantallaActual() === 'ventas') render(); }).catch((e) => console.error(e)); });

  POS.on('cliente-cambio', async () => {
    try {
      await cargar();
      for (const t of tickets) {
        const id = t.clienteId;
        if (!id) continue;
        const c = await leerCliente(id);
        if (t.clienteId !== id) continue;   // el ticket cambió mientras se leía (p.ej. se acaba de cobrar)
        if (c) t.cliente = c;
        const antes = JSON.stringify(t.items);
        t.items.forEach((it) => repreciar(t, it));
        if (JSON.stringify(t.items) !== antes) guardar(t);
      }
      render();
    } catch (e) { console.error(e); }
  });

  POS.on('cotizacion-a-venta', async (c) => {
    try {
      await cargar();
      if (!c || !Array.isArray(c.items) || !c.items.length) { POS.ui.aviso('La cotización no tiene productos', 'error'); return; }
      let t = tickets.find((x) => c.id && x.cotizacionId === c.id);
      if (!t) {
        const a = actual();
        t = (a && vacio(a)) ? a : (tickets.find(vacio) || crearTicket());
        if (!t) { POS.ir('ventas'); POS.ui.aviso('Ya hay ' + MAX + ' tickets abiertos. Cobra o cancela uno para cargar la cotización.', 'error', 5000); return; }
        t.items = c.items.filter((i) => i && i.id && POS.num(i.cant) > 0).map((i) => ({
          id: i.id, nombre: i.nombre, cant: r3(POS.num(i.cant)), unidad: i.unidad || 'pza', precio: POS.r2(i.precio),
          nivel: i.nivel || 'manual', costo: POS.r2(i.costo != null ? i.costo : (prods.get(i.id) || {}).costo), cot: true
        }));
        t.cotizacionId = c.id || null;
        t.cliente = await leerCliente(c.clienteId);
        t.clienteId = t.cliente ? t.cliente.id : null;
        await guardar(t, true);
      }
      actualId = t.id;
      sel = 0;
      cantPendiente = null;
      POS.ir('ventas');
      render();
      enfocar();
      POS.ui.aviso('Cotización ' + (c.id || '') + ' cargada en ' + t.nombre + '. Revisa y cobra con F12.', 'ok', 4000);
    } catch (e) { console.error(e); POS.ui.aviso('No se pudo cargar la cotización: ' + (e.message || e), 'error'); }
  });

  // ---------- Una sola ventana de caja ----------
  // Si se abre una segunda ventana/pestaña, la nueva se bloquea (las dos compartirían los mismos borradores).
  // "Usar esta ventana" la desbloquea, recarga los tickets guardados y bloquea a las demás.
  const yo = Date.now() + Math.random();
  let confirmada = false;
  let capa = null;
  const canal = typeof BroadcastChannel === 'function' ? new BroadcastChannel('pos-ventas') : null;
  function bloquear(texto) {
    if (bloqueada) { if (capa && texto) capa.querySelector('p').textContent = texto; return; }
    guardarPendientes();
    bloqueada = true;
    POS._ticketSucio = false;
    for (let i = 0; i < 5 && POS.ui.hayModal(); i++) POS.ui.cerrarModal();
    const btn = h('button', { class: 'primario', onclick: () => tomar(), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') e.preventDefault(); } }, 'Usar esta ventana (clic)');
    capa = h('div', { class: 'v-bloqueo', role: 'alertdialog', 'aria-modal': 'true', tabindex: '-1' },
      h('div', { class: 'v-bloqueo-caja' },
        h('div', { class: 'v-bloqueo-ico', 'aria-hidden': 'true' }, '⚠'),
        h('h2', null, 'La caja ya está abierta en otra ventana'),
        h('p', null, texto || 'Para no mezclar ventas, cobra en la otra ventana y cierra esta.'),
        btn));
    document.body.append(capa);
    // El foco va a la capa y no al botón: un Enter del lector no debe "robar" la caja a la otra ventana.
    setTimeout(() => capa && capa.focus(), 0);
  }
  async function tomar() {
    if (canal) canal.postMessage({ tipo: 'tomar', yo });
    confirmada = true;
    bloqueada = false;
    if (capa) { capa.remove(); capa = null; }
    for (const k of Object.keys(timers)) { clearTimeout(timers[k]); delete timers[k]; }
    tickets = []; cargaP = null; actualId = null; sel = -1; cantPendiente = null;
    await cargar();
    render();
    enfocar();
  }
  if (canal) {
    canal.onmessage = (e) => {
      const d = e.data || {};
      if (d.yo === yo) return;
      if (d.tipo === 'hola' && !bloqueada && (confirmada || yo < d.yo)) canal.postMessage({ tipo: 'aqui', yo });
      else if (d.tipo === 'aqui' && !confirmada) bloquear();
      else if (d.tipo === 'tomar') bloquear('Se eligió usar la caja en otra ventana. Esta quedó bloqueada para no mezclar ventas.');
    };
    canal.postMessage({ tipo: 'hola', yo });
    setTimeout(() => { if (!bloqueada) confirmada = true; }, 700);
  }

  POS.pantalla('ventas', {
    titulo: 'Ventas', tecla: 'F1', icono: '🛒',
    montar,
    mostrar() { enfocar(); cargar().then(() => { render(); enfocar(); }); },
    atajos
  });

  // Pequeña API para otros módulos y pruebas.
  POS.ventas = {
    ticket: () => actual(),
    tickets: () => tickets,
    agregarCodigo: (texto) => encolar(() => procesarTexto(texto)),
    cobrar: () => cobrar(),
    listo: () => cargar()
  };
})();
