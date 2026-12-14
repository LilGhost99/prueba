// Núcleo: utilidades, router de pantallas, bus de eventos, componentes de UI y reglas de venta.
(() => {
  const POS = (window.POS = window.POS || {});

  // ---------- Utilidades ----------
  const pad = (n, l = 2) => String(n).padStart(l, '0');
  POS.r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
  const fmtMXN = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  POS.fmt = (n) => fmtMXN.format(POS.r2(n));
  POS.fmtCant = (n) => { const v = POS.r2(n); return Number.isInteger(v) ? String(v) : v.toFixed(3).replace(/0+$/, '').replace(/\.$/, ''); };
  POS.num = (s) => { const v = parseFloat(String(s ?? '').replace(/[$,\s]/g, '')); return isFinite(v) ? v : 0; };
  POS.hoy = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  POS.ahora = (d = new Date()) => POS.hoy(d) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  POS.fechaBonita = (s) => {
    if (!s) return '';
    const [f, h] = String(s).split(' ');
    const [y, m, d] = f.split('-');
    const M = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    return (+d) + ' ' + M[+m - 1] + ' ' + y + (h ? ' ' + h.slice(0, 5) : '');
  };
  // Normaliza texto para búsquedas: minúsculas y sin acentos.
  POS.norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

  // Crea elementos de forma segura: POS.h('div', {class:'x', onclick:fn}, 'texto', otroNodo)
  POS.h = (tag, attrs, ...hijos) => {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'value') el.value = v;
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
    for (const c of hijos.flat(Infinity)) {
      if (c == null || c === false) continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  };
  POS.$ = (s, r = document) => r.querySelector(s);
  POS.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  POS.debounce = (fn, ms = 250) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  // ---------- Bus de eventos ----------
  const oyentes = {};
  POS.on = (n, f) => { (oyentes[n] = oyentes[n] || []).push(f); };
  POS.emit = (n, d) => { for (const f of oyentes[n] || []) { try { f(d); } catch (e) { console.error(e); } } };

  // ---------- Pantallas y router ----------
  const pantallas = {};
  const orden = [];
  let actual = null;
  POS.pantalla = (id, def) => { pantallas[id] = def; orden.push(id); if (POS._listo) dibujarNav(); };
  POS.pantallaActual = () => actual;

  function dibujarNav() {
    const nav = POS.$('#nav');
    if (!nav) return;
    nav.textContent = '';
    const prioridad = ['ventas', 'inventario', 'clientes', 'cotizaciones', 'corte', 'ajustes'];
    const ids = [...orden].sort((a, b) => (prioridad.indexOf(a) + 99 * (prioridad.indexOf(a) < 0)) - (prioridad.indexOf(b) + 99 * (prioridad.indexOf(b) < 0)));
    for (const id of ids) {
      const p = pantallas[id];
      nav.append(POS.h('button', { class: 'nav-b' + (id === actual ? ' on' : ''), 'data-id': id, title: p.titulo + (p.tecla ? ' (' + p.tecla + ')' : ''), onclick: () => POS.ir(id) },
        POS.h('span', { class: 'nav-i', 'aria-hidden': 'true' }, p.icono || '•'),
        POS.h('span', { class: 'nav-t' }, p.titulo),
        p.tecla ? POS.h('kbd', null, p.tecla) : null));
    }
  }

  POS.ir = (id) => {
    const p = pantallas[id];
    if (!p) return;
    for (const s of POS.$$('.pantalla')) s.hidden = true;
    let el = POS.$('#p-' + id);
    if (!el) {
      el = POS.h('section', { class: 'pantalla', id: 'p-' + id });
      POS.$('#main').append(el);
      try { p.montar && p.montar(el); } catch (e) { console.error(e); el.append(POS.h('p', { class: 'error' }, 'Error al cargar esta pantalla: ' + e.message)); }
    }
    el.hidden = false;
    actual = id;
    if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
    dibujarNav();
    try { p.mostrar && p.mostrar(); } catch (e) { console.error(e); }
  };

  // ---------- UI: avisos y modales ----------
  POS.ui = {};
  POS.ui.aviso = (texto, tipo = 'ok', ms = 2600) => {
    const zona = POS.$('#avisos');
    const a = POS.h('div', { class: 'aviso ' + tipo, role: 'status' }, texto);
    zona.append(a);
    setTimeout(() => a.remove(), ms);
  };

  const pilaModales = [];
  // Abre un modal. contenido: nodo. opciones: {titulo, ancho, alCerrar}. Devuelve {el, cerrar}.
  POS.ui.modal = (contenido, op = {}) => {
    const fondo = POS.h('div', { class: 'modal-fondo' });
    const caja = POS.h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', style: op.ancho ? { maxWidth: op.ancho } : null },
      op.titulo ? POS.h('div', { class: 'modal-cab' }, POS.h('h2', null, op.titulo), POS.h('button', { class: 'x', 'aria-label': 'Cerrar', onclick: () => cerrar() }, '×')) : null,
      POS.h('div', { class: 'modal-cuerpo' }, contenido));
    fondo.append(caja);
    const previo = document.activeElement;
    function cerrar(valor) {
      if (!fondo.isConnected) return;
      fondo.remove();
      const i = pilaModales.indexOf(m); if (i >= 0) pilaModales.splice(i, 1);
      op.alCerrar && op.alCerrar(valor);
      if (previo && previo.focus && document.contains(previo)) previo.focus();
    }
    const m = { el: caja, cerrar, op };
    pilaModales.push(m);
    fondo.addEventListener('mousedown', (e) => { if (e.target === fondo && !op.fijo) cerrar(); });
    document.body.append(fondo);
    setTimeout(() => { const cuerpo = caja.querySelector('.modal-cuerpo'); const f = caja.querySelector('[autofocus]') || cuerpo.querySelector('input, select, textarea, button.primario, button'); f && f.focus(); }, 0);
    return m;
  };
  POS.ui.hayModal = () => pilaModales.length > 0;
  POS.ui.cerrarModal = () => { const m = pilaModales[pilaModales.length - 1]; if (m && !m.op.sinEsc) m.cerrar(); };

  // Confirmación: devuelve Promise<boolean>.
  POS.ui.confirmar = (texto, op = {}) => new Promise((ok) => {
    let r = false;
    const m = POS.ui.modal(POS.h('div', null,
      POS.h('p', { class: 'confirm-t' }, texto),
      POS.h('div', { class: 'acciones' },
        POS.h('button', { onclick: () => m.cerrar() }, op.no || 'Cancelar'),
        POS.h('button', { class: op.peligro ? 'peligro' : 'primario', autofocus: true, onclick: () => { r = true; m.cerrar(); } }, op.si || 'Aceptar'))),
      { titulo: op.titulo || 'Confirmar', ancho: '420px', alCerrar: () => ok(r) });
  });

  // Pedir un valor: devuelve Promise<string|null>.
  POS.ui.pedir = (texto, op = {}) => new Promise((ok) => {
    let r = null;
    const inp = POS.h('input', { type: op.tipo || 'text', value: op.valor ?? '', inputmode: op.numerico ? 'decimal' : null, placeholder: op.placeholder || '', autofocus: true });
    const err = POS.h('div', { class: 'err' });
    const aceptar = () => {
      const v = inp.value.trim();
      if (op.requerido !== false && !v) { err.textContent = 'Escribe un valor.'; return; }
      if (op.numerico && !(POS.num(v) >= (op.min ?? 0))) { err.textContent = 'Escribe un número válido.'; return; }
      r = v; m.cerrar();
    };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); aceptar(); } });
    inp.addEventListener('input', () => { err.textContent = ''; });
    const m = POS.ui.modal(POS.h('div', null, POS.h('label', null, texto), inp, err,
      POS.h('div', { class: 'acciones' }, POS.h('button', { onclick: () => m.cerrar() }, 'Cancelar'), POS.h('button', { class: 'primario', onclick: aceptar }, op.si || 'Aceptar'))),
      { titulo: op.titulo || '', ancho: '420px', alCerrar: () => ok(r) });
    setTimeout(() => { inp.focus(); inp.select(); }, 0);
  });

  // Tabla simple. columnas: [{t:'Título', v:(fila)=>texto|nodo, clase:'num'}]. Devuelve <table>.
  POS.ui.tabla = (columnas, filas, op = {}) => {
    const t = POS.h('table', { class: 'tabla' + (op.clase ? ' ' + op.clase : '') });
    t.append(POS.h('thead', null, POS.h('tr', null, columnas.map((c) => POS.h('th', { class: c.clase || null }, c.t)))));
    const tb = POS.h('tbody');
    if (!filas.length) tb.append(POS.h('tr', null, POS.h('td', { colspan: columnas.length, class: 'vacio' }, op.vacio || 'Sin registros')));
    filas.forEach((f, i) => {
      const tr = POS.h('tr', { onclick: op.alClic ? () => op.alClic(f, i) : null, class: op.alClic ? 'clic' : null },
        columnas.map((c) => POS.h('td', { class: c.clase || null }, c.v(f, i))));
      tb.append(tr);
    });
    t.append(tb);
    return t;
  };

  // Campo de formulario etiquetado: POS.ui.campo('Nombre', input)
  POS.ui.campo = (etiqueta, control, ayuda) => POS.h('label', { class: 'campo' }, POS.h('span', null, etiqueta), control, ayuda ? POS.h('small', null, ayuda) : null);

  // ---------- Reglas de negocio compartidas ----------
  POS.precioPara = (prod, cant, cliente) => {
    if (cliente && cliente.precios && cliente.precios[prod.id] != null) return { precio: POS.r2(cliente.precios[prod.id]), nivel: 'especial' };
    const hayMay = POS.num(prod.mayoreo) > 0;
    if (hayMay && ((cliente && cliente.nivel === 'mayoreo') || (POS.num(prod.mayoreoDesde) > 0 && cant >= POS.num(prod.mayoreoDesde))))
      return { precio: POS.r2(prod.mayoreo), nivel: 'mayoreo' };
    return { precio: POS.r2(prod.precio), nivel: 'menudeo' };
  };

  // Busca producto por código exacto o clave alterna. Devuelve producto o null.
  POS.buscarCodigo = async (codigo) => {
    const c = String(codigo || '').trim();
    if (!c) return null;
    const p = await POS.db.get('productos', c);
    if (p && p.activo !== false) return p;
    const todos = await POS.cacheProductos();
    const n = POS.norm(c);
    return todos.find((x) => x.activo !== false && (x.claves || []).some((k) => POS.norm(k) === n)) || null;
  };

  // Caché en memoria de productos para búsquedas rápidas (se invalida con 'producto-cambio').
  let cacheProd = null;
  POS.cacheProductos = async () => { if (!cacheProd) cacheProd = await POS.db.all('productos'); return cacheProd; };
  POS.on('producto-cambio', () => { cacheProd = null; });

  // Búsqueda por texto: todas las palabras deben aparecer en nombre/marca/depto/código.
  POS.buscarProductos = async (texto, limite = 50) => {
    const todos = await POS.cacheProductos();
    const pal = POS.norm(texto).split(/\s+/).filter(Boolean);
    if (!pal.length) return todos.filter((p) => p.activo !== false).slice(0, limite);
    const res = [];
    for (const p of todos) {
      if (p.activo === false) continue;
      const hay = POS.norm([p.nombre, p.marca, p.depto, p.id, ...(p.claves || [])].join(' '));
      if (pal.every((w) => hay.includes(w))) { res.push(p); if (res.length >= limite) break; }
    }
    return res;
  };

  // Registra una venta. borrador: {id?, clienteId, items:[{id,nombre,cant,unidad,precio,nivel,costo}], nota, cotizacionId}
  // pago: {efectivo, tarjeta, transferencia, credito, recibido}
  POS.vender = async (borrador, pago) => {
    const items = (borrador.items || []).filter((i) => POS.num(i.cant) > 0).map((i) => ({
      id: i.id, nombre: i.nombre, cant: POS.num(i.cant), unidad: i.unidad || 'pza',
      precio: POS.r2(i.precio), nivel: i.nivel || 'menudeo', importe: POS.r2(POS.num(i.cant) * POS.num(i.precio)), costo: POS.r2(i.costo)
    }));
    if (!items.length) throw new Error('El ticket está vacío');
    const total = POS.r2(items.reduce((a, i) => a + i.importe, 0));
    const pg = {
      efectivo: POS.r2(pago.efectivo), tarjeta: POS.r2(pago.tarjeta), transferencia: POS.r2(pago.transferencia), credito: POS.r2(pago.credito),
      recibido: POS.r2(pago.recibido ?? pago.efectivo)
    };
    const pagado = POS.r2(pg.efectivo + pg.tarjeta + pg.transferencia + pg.credito);
    if (pagado + 0.005 < total) throw new Error('El pago no cubre el total');
    // Si sobra en efectivo, el sobrante es cambio: el efectivo que entra a caja es solo lo que corresponde.
    const sobra = POS.r2(pagado - total);
    if (sobra > 0) pg.efectivo = POS.r2(Math.max(0, pg.efectivo - sobra));
    pg.cambio = POS.r2(Math.max(0, pg.recibido - pg.efectivo));
    if (pg.credito > 0 && !borrador.clienteId) throw new Error('Para vender a crédito elige un cliente');
    const caja = await POS.db.cfg('caja', 'Caja 1');
    const fecha = POS.ahora();
    let venta;
    await POS.db.tx(['ventas', 'productos', 'movimientos', 'clientes', 'borradores', 'outbox', 'config', 'cotizaciones'], 'readwrite', async (t) => {
      const id = await POS.db.folio('V', t);
      let cliente = null;
      if (borrador.clienteId) cliente = await t.get('clientes', borrador.clienteId);
      venta = {
        id, dia: fecha.slice(0, 10), fecha, usuario: caja, clienteId: cliente ? cliente.id : null, clienteNombre: cliente ? cliente.nombre : '',
        items, articulos: POS.r2(items.reduce((a, i) => a + i.cant, 0)), total, pago: pg, estado: 'ok', canceladaEn: null, motivo: '',
        corteId: null, cotizacionId: borrador.cotizacionId || null, nota: borrador.nota || ''
      };
      await t.put('ventas', venta);
      for (const it of items) {
        const p = await t.get('productos', it.id);
        if (!p || p.inventariable === false) continue;
        p.existencia = POS.r2(POS.num(p.existencia) - it.cant);
        p.actualizado = fecha;
        await t.put('productos', p);
        await t.put('movimientos', { dia: venta.dia, fecha, productoId: p.id, nombre: p.nombre, cant: -it.cant, tipo: 'venta', ref: id, costo: p.costo, nota: '', existenciaDespues: p.existencia });
        await POS.db.encolar('existencia', { id: p.id, nombre: p.nombre, existencia: p.existencia, actualizado: fecha }, t);
      }
      if (cliente && pg.credito > 0) {
        venta.saldoAnterior = POS.r2(cliente.saldo);
        cliente.saldo = POS.r2(POS.num(cliente.saldo) + pg.credito);
        venta.saldoNuevo = cliente.saldo;
        await t.put('ventas', venta);
        cliente.actualizado = fecha;
        await t.put('clientes', cliente);
        await POS.db.encolar('cliente', cliente, t);
      }
      if (borrador.cotizacionId) {
        const c = await t.get('cotizaciones', borrador.cotizacionId);
        if (c) { c.estado = 'vendida'; c.ventaId = id; await t.put('cotizaciones', c); await POS.db.encolar('cotizacion', c, t); }
      }
      if (borrador.id) await t.del('borradores', borrador.id);
      await POS.db.encolar('venta', venta, t);
    });
    POS.emit('producto-cambio');
    if (venta.clienteId) POS.emit('cliente-cambio');
    POS.emit('venta-hecha', venta);
    return venta;
  };

  // Cancela una venta: regresa existencias y crédito.
  POS.cancelarVenta = async (ventaId, motivo) => {
    let venta;
    await POS.db.tx(['ventas', 'productos', 'movimientos', 'clientes', 'outbox', 'cotizaciones'], 'readwrite', async (t) => {
      venta = await t.get('ventas', ventaId);
      if (!venta) throw new Error('No existe la venta');
      if (venta.estado === 'cancelada') throw new Error('La venta ya estaba cancelada');
      const fecha = POS.ahora();
      venta.estado = 'cancelada'; venta.canceladaEn = fecha; venta.motivo = motivo || '';
      await t.put('ventas', venta);
      for (const it of venta.items) {
        const p = await t.get('productos', it.id);
        if (!p || p.inventariable === false) continue;
        p.existencia = POS.r2(POS.num(p.existencia) + it.cant);
        p.actualizado = fecha;
        await t.put('productos', p);
        await t.put('movimientos', { dia: fecha.slice(0, 10), fecha, productoId: p.id, nombre: p.nombre, cant: it.cant, tipo: 'cancelacion', ref: venta.id, costo: p.costo, nota: motivo || '', existenciaDespues: p.existencia });
        await POS.db.encolar('existencia', { id: p.id, nombre: p.nombre, existencia: p.existencia, actualizado: fecha }, t);
      }
      if (venta.clienteId && venta.pago.credito > 0) {
        const c = await t.get('clientes', venta.clienteId);
        if (c) { c.saldo = POS.r2(POS.num(c.saldo) - venta.pago.credito); c.actualizado = fecha; await t.put('clientes', c); await POS.db.encolar('cliente', c, t); }
      }
      if (venta.cotizacionId) {
        const c = await t.get('cotizaciones', venta.cotizacionId);
        if (c && c.ventaId === venta.id) { c.estado = 'abierta'; c.ventaId = null; await t.put('cotizaciones', c); await POS.db.encolar('cotizacion', c, t); }
      }
      await POS.db.encolar('cancelacion', { id: venta.id, canceladaEn: fecha, motivo: venta.motivo }, t);
    });
    POS.emit('producto-cambio');
    POS.emit('cliente-cambio');
    POS.emit('venta-cancelada', venta);
    return venta;
  };

  // ---------- Arranque ----------
  async function iniciar() {
    POS._listo = true;
    dibujarNav();
    // Atajos globales: F1..F12 abren pantallas; Esc cierra modal.
    document.addEventListener('keydown', (e) => {
      if (e.defaultPrevented) return;
      if (e.key === 'Escape' && POS.ui.hayModal()) { e.preventDefault(); POS.ui.cerrarModal(); return; }
      // Con un modal abierto, las F no deben llegar al navegador (F3 buscar, F6 barra de direcciones, F12 DevTools…).
      if (POS.ui.hayModal()) { if (/^F([1-46-9]|1[02])$/.test(e.key)) e.preventDefault(); return; }
      const p = pantallas[actual];
      if (p && typeof p.atajos === 'function' && p.atajos(e)) { e.preventDefault(); return; }
      for (const id of orden) {
        if (pantallas[id].tecla && pantallas[id].tecla === e.key) { e.preventDefault(); POS.ir(id); return; }
      }
      // Teclas F sin uso: que no abran ayuda, búsqueda ni barra de direcciones (se dejan F5 recargar y F11 pantalla completa).
      if (/^F([1-46-9]|1[02])$/.test(e.key)) e.preventDefault();
    });
    window.addEventListener('hashchange', () => { const id = location.hash.slice(1); if (pantallas[id] && id !== actual) POS.ir(id); });
    const negocio = await POS.db.cfg('negocio', null);
    if (!negocio) await POS.db.setCfg('negocio', { nombre: 'BIORGANICS HIDALGO', direccion: 'Zempoala, Hidalgo', telefono: '443 202 9447', rfc: '', mensaje: '¡Gracias por su compra!' });
    const inicio = location.hash.slice(1);
    POS.ir(pantallas[inicio] ? inicio : (pantallas.ventas ? 'ventas' : orden[0]));
    POS.emit('listo');
  }
  // Las pantallas definen un método opcional atajos(e) para sus teclas propias (devuelve true si lo manejó).
  document.addEventListener('DOMContentLoaded', () => { iniciar().catch((e) => console.error(e)); });

  // Evita cerrar la pestaña con un ticket a medias sin querer.
  window.addEventListener('beforeunload', (e) => { if (POS._ticketSucio) { e.preventDefault(); e.returnValue = ''; } });
})();
