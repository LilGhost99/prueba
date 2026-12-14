// Cotizaciones: lista, editor con autoguardado, impresión carta/PDF y conversión a venta.
(() => {
  const h = (...a) => POS.h(...a);
  const BORRADOR = 'cot-edicion';
  const ATENCION = 'A QUIEN CORRESPONDA';
  const CONDICIONES = 'CONTADO ANTICIPADO';
  const ENTREGA = '1 DÍA HÁBIL';
  const VIGENCIA = 15;

  const CSS = `
#p-cotizaciones .cot-vista{display:flex;flex-direction:column;gap:12px;flex:1;min-height:0}
#p-cotizaciones .cot-vista[hidden]{display:none}
#p-cotizaciones .cot-buscar{width:300px}
#p-cotizaciones .cot-filtro{width:170px}
#p-cotizaciones .cot-caja{flex:1;overflow:auto;padding:0;min-height:120px}
#p-cotizaciones .cot-resumen{display:flex;gap:16px;flex-wrap:wrap;font-size:14px}
#p-cotizaciones .cot-cli small{display:block;color:var(--mut);font-size:12px}
#p-cotizaciones .cot-ed{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:12px;flex:1;min-height:0}
#p-cotizaciones .cot-izq{display:flex;flex-direction:column;gap:10px;min-height:0}
#p-cotizaciones .cot-der{display:flex;flex-direction:column;gap:10px;overflow:auto;min-height:0}
#p-cotizaciones .cot-entrada{display:flex;gap:8px}
#p-cotizaciones .cot-entrada input{flex:1;font-size:16px}
#p-cotizaciones .cot-tabla td{padding:4px 6px}
#p-cotizaciones .cot-tabla th{padding:6px}
#p-cotizaciones .cot-tabla input{min-height:34px;padding:4px 8px}
#p-cotizaciones .cot-tabla .cot-c-cant input,#p-cotizaciones .cot-tabla .cot-c-precio input{text-align:right}
#p-cotizaciones .cot-tabla .cot-c-cant{width:92px}
#p-cotizaciones .cot-tabla .cot-c-precio{width:120px}
#p-cotizaciones .cot-tabla .cot-c-uni{width:78px}
#p-cotizaciones .cot-tabla .cot-c-imp{width:120px;font-weight:600}
#p-cotizaciones .cot-tabla .cot-c-x{width:44px;text-align:center}
#p-cotizaciones .cot-tabla .cot-c-i{width:30px;color:var(--mut);text-align:right}
#p-cotizaciones .cot-tabla tr.sel td{background:var(--gx)}
#p-cotizaciones .cot-tabla .cot-x{min-height:32px;width:34px;padding:0;color:var(--rojo);font-size:18px;line-height:1}
#p-cotizaciones .cot-nivel{font-size:11px;margin-left:4px;vertical-align:middle}
#p-cotizaciones .cot-total{display:flex;align-items:center;justify-content:space-between;gap:12px;background:var(--g);color:#fff;border-radius:12px;padding:10px 16px}
#p-cotizaciones .cot-total .grande{font-size:34px}
#p-cotizaciones .cot-estado-g{font-size:13px}
#p-cotizaciones .cot-linea{display:flex;gap:6px;align-items:flex-end}
#p-cotizaciones .cot-linea .campo{flex:1}
#p-cotizaciones .cot-acc{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px}
#p-cotizaciones .cot-acc button{font-size:14px;padding:6px 8px;min-height:44px}
#p-cotizaciones .cot-der .cot-datos{display:flex;flex-direction:column;gap:8px}
#p-cotizaciones .cot-der textarea{min-height:56px}
#p-cotizaciones .cot-guardado{font-size:13px}
.cot-res{max-height:52vh;overflow:auto;margin-top:8px;border:1px solid var(--line);border-radius:10px}
.cot-res .tabla td{padding:6px 10px}
`;

  // ---------- Utilidades ----------
  const sumarDias = (dia, n) => {
    const [y, m, d] = String(dia).slice(0, 10).split('-').map(Number);
    return POS.hoy(new Date(y, m - 1, d + (Number(n) || 0)));
  };
  const venceEl = (c) => sumarDias(c.dia || POS.hoy(), c.vigenciaDias ?? VIGENCIA);
  const estadoDe = (c) => {
    if (c.estado === 'vendida') return 'vendida';
    if (c.estado === 'vencida') return 'vencida';
    if (c.dia && Number(c.vigenciaDias) > 0 && POS.hoy() > venceEl(c)) return 'vencida';
    return 'abierta';
  };
  const PILL = { abierta: 'pill ok', vendida: 'pill', vencida: 'pill mal' };
  const pillEstado = (c) => { const e = estadoDe(c); return h('span', { class: PILL[e] }, e === 'vendida' && c.ventaId ? 'vendida · ' + c.ventaId : e); };
  const totalDe = (items) => POS.r2(items.reduce((a, i) => a + POS.num(i.importe), 0));
  const idLibre = () => 'LIBRE-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const enInput = (el) => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT');

  function nuevaCot() {
    return {
      id: null, dia: null, fecha: null, clienteId: null, clienteNombre: '', atencion: ATENCION, items: [], total: 0,
      vigenciaDias: VIGENCIA, condiciones: CONDICIONES, entrega: ENTREGA, notas: '', estado: 'abierta', ventaId: null
    };
  }

  // ---------- Estado ----------
  let raiz, vLista, vEditor, inBuscar, selFiltro, cajaLista, resumen;
  let filasLista = [];
  let selLista = -1;
  // ed: { c (cotización), cliente, sucio, sel, solo (solo lectura), refs de UI }
  let ed = null;

  // ---------- Lista ----------
  async function refrescarLista() {
    if (!cajaLista) return;
    const todas = await POS.db.all('cotizaciones');
    todas.sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')) || String(b.id).localeCompare(String(a.id)));
    const pal = POS.norm(inBuscar.value).split(/\s+/).filter(Boolean);
    const est = selFiltro.value;
    filasLista = todas.filter((c) => {
      if (est !== 'todas' && estadoDe(c) !== est) return false;
      if (!pal.length) return true;
      const t = POS.norm([c.id, c.clienteNombre, c.atencion, c.notas, ...(c.items || []).map((i) => i.nombre)].join(' '));
      return pal.every((w) => t.includes(w));
    });
    const abiertas = todas.filter((c) => estadoDe(c) === 'abierta');
    resumen.textContent = '';
    resumen.append(
      h('span', null, h('b', null, String(abiertas.length)), ' abiertas por ', h('b', null, POS.fmt(totalDe(abiertas.map((c) => ({ importe: c.total })))))),
      h('span', { class: 'muted' }, filasLista.length + ' de ' + todas.length + ' cotizaciones'));
    const visibles = filasLista.slice(0, 300);
    if (selLista >= visibles.length) selLista = visibles.length - 1;
    const tabla = POS.ui.tabla([
      { t: 'Folio', v: (c) => h('b', null, c.id) },
      { t: 'Fecha', v: (c) => POS.fechaBonita(c.fecha) },
      { t: 'Cliente / Atención', v: (c) => h('div', { class: 'cot-cli' }, c.clienteNombre || c.atencion || ATENCION, c.clienteNombre && c.atencion ? h('small', null, 'Atn. ' + c.atencion) : null) },
      { t: 'Conceptos', v: (c) => String((c.items || []).length), clase: 'num' },
      { t: 'Total', v: (c) => POS.fmt(c.total), clase: 'num' },
      { t: 'Vence', v: (c) => (c.estado === 'vendida' ? '—' : POS.fechaBonita(venceEl(c))) },
      { t: 'Estado', v: pillEstado }
    ], visibles, { alClic: (c) => abrirEditor(c), vacio: pal.length || est !== 'todas' ? 'Ninguna cotización coincide' : 'Aún no hay cotizaciones. Crea una con Insert.' });
    cajaLista.textContent = '';
    cajaLista.append(tabla);
    marcarSelLista();
  }
  function marcarSelLista() {
    const tb = cajaLista && cajaLista.querySelector('tbody');
    if (!tb) return;
    [...tb.rows].forEach((r, i) => r.classList.toggle('sel', i === selLista));
    const r = tb.rows[selLista];
    r && r.scrollIntoView({ block: 'nearest' });
  }

  // ---------- Editor ----------
  async function abrirEditor(c, op = {}) {
    if (ed && ed.sucio && !op.forzar) {
      if (!(await descartar())) return false;
    }
    const copia = JSON.parse(JSON.stringify(c || nuevaCot()));
    if (!copia.atencion && copia.atencion !== '') copia.atencion = ATENCION;
    if (copia.entrega == null) copia.entrega = '';
    copia.items = copia.items || [];
    let cliente = null;
    if (copia.clienteId) { try { cliente = (await POS.db.get('clientes', copia.clienteId)) || null; } catch (e) {} }
    ed = { c: copia, cliente, sucio: !!op.sucio, sel: copia.items.length ? copia.items.length - 1 : -1, solo: copia.estado === 'vendida' };
    construirEditor();
    vLista.hidden = true;
    vEditor.hidden = false;
    if (op.sucio) guardarBorrador();
    setTimeout(() => (ed && !ed.solo ? ed.ui.entrada.focus() : ed && ed.ui.btnImprimir.focus()), 0);
    return true;
  }

  function cerrarEditor() {
    ed = null;
    vEditor.hidden = true;
    vEditor.textContent = '';
    vLista.hidden = false;
    POS.db.del('borradores', BORRADOR).catch(() => {});
    refrescarLista().then(() => inBuscar.focus());
  }

  async function descartar() {
    if (!ed || !ed.sucio) return true;
    return POS.ui.confirmar('Hay cambios sin guardar en esta cotización. ¿Descartarlos?', { si: 'Descartar cambios', no: 'Seguir editando', peligro: true, titulo: 'Cambios sin guardar' });
  }
  async function volver() {
    if (!ed) return;
    if (await descartar()) cerrarEditor();
  }

  // Autoguardado del editor en curso (por si se va la luz).
  const guardarBorrador = POS.debounce(() => {
    if (!ed || !ed.sucio) return;
    POS.db.put('borradores', { id: BORRADOR, tipo: 'cotizacion', nombre: 'Cotización en edición', cot: ed.c, sucio: true, actualizado: POS.ahora() }).catch((e) => console.error(e));
  }, 400);
  function cambio() {
    if (!ed) return;
    ed.sucio = true;
    pintarCabecera();
    guardarBorrador();
  }

  function construirEditor() {
    const c = ed.c;
    const solo = ed.solo;
    vEditor.textContent = '';
    const ui = (ed.ui = {});

    // Cabecera
    ui.titulo = h('h1');
    ui.estado = h('span');
    ui.guardado = h('span', { class: 'cot-guardado muted' });
    vEditor.append(h('div', { class: 'barra' },
      h('button', { class: 'chico', onclick: volver, title: 'Volver a la lista (Esc)' }, '← Lista'),
      ui.titulo, ui.estado, ui.guardado,
      solo ? null : h('button', { class: 'primario', onclick: () => guardar() }, 'Guardar ', h('kbd', null, 'Ctrl+S'))));

    // Entrada de productos
    ui.entrada = h('input', { type: 'text', placeholder: 'Código de barras o nombre del producto y Enter  (3*código = 3 piezas)', autocomplete: 'off', 'aria-label': 'Agregar producto' });
    ui.entrada.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); entradaEnter(); } });
    const entrada = solo ? null : h('div', { class: 'cot-entrada' }, ui.entrada,
      h('button', { onclick: () => buscarYAgregar(ui.entrada.value.trim()) }, 'Buscar ', h('kbd', null, 'F10')),
      h('button', { class: 'secundario', onclick: renglonLibre }, 'Renglón libre ', h('kbd', null, 'F9')));

    ui.tablaCaja = h('div', { class: 'tarjeta cot-caja' });
    ui.total = h('span', { class: 'grande' });
    ui.articulos = h('span', { class: 'cot-estado-g' });
    const izq = h('div', { class: 'cot-izq' }, entrada, ui.tablaCaja,
      h('div', { class: 'cot-total' }, h('div', null, h('div', null, 'Total de la cotización'), ui.articulos), ui.total));

    // Datos
    const inp = (v, at = {}) => h('input', { type: 'text', value: v ?? '', disabled: solo, ...at });
    ui.cliente = inp(c.clienteNombre, { placeholder: 'Nombre del cliente (opcional)' });
    ui.cliente.addEventListener('input', () => { c.clienteNombre = ui.cliente.value; cambio(); });
    ui.cliInfo = h('small', { class: 'muted' });
    ui.atencion = inp(c.atencion, { placeholder: ATENCION });
    ui.atencion.addEventListener('input', () => { c.atencion = ui.atencion.value; cambio(); });
    ui.vigencia = inp(c.vigenciaDias, { inputmode: 'numeric' });
    ui.vigencia.addEventListener('input', () => { c.vigenciaDias = Math.max(0, Math.round(POS.num(ui.vigencia.value))); pintarVence(); cambio(); });
    ui.vence = h('small');
    ui.entrega = inp(c.entrega, { placeholder: ENTREGA, list: 'cot-dl-entrega' });
    ui.entrega.addEventListener('input', () => { c.entrega = ui.entrega.value; cambio(); });
    ui.condiciones = inp(c.condiciones, { placeholder: CONDICIONES, list: 'cot-dl-cond' });
    ui.condiciones.addEventListener('input', () => { c.condiciones = ui.condiciones.value; cambio(); });
    ui.notas = h('textarea', { disabled: solo, rows: 2, placeholder: 'Notas para el cliente (aparecen en la hoja)' });
    ui.notas.value = c.notas || '';
    ui.notas.addEventListener('input', () => { c.notas = ui.notas.value; cambio(); });
    const tieneClientes = !!(POS.clientes && POS.clientes.elegir);

    ui.btnImprimir = h('button', { class: 'primario', onclick: imprimir, title: 'Guardar e imprimir o guardar como PDF (Ctrl+P)' }, 'Imprimir / PDF');
    ui.btnVenta = h('button', { class: 'secundario', onclick: convertir, disabled: solo }, 'Convertir a venta');
    ui.btnDup = h('button', { onclick: duplicar }, 'Duplicar');
    ui.btnEliminar = h('button', { class: 'peligro', onclick: eliminar, hidden: solo }, c.id ? 'Eliminar' : 'Descartar');

    const der = h('div', { class: 'cot-der' },
      h('div', { class: 'tarjeta cot-acc' }, ui.btnImprimir, ui.btnVenta, ui.btnDup, ui.btnEliminar),
      h('div', { class: 'tarjeta cot-datos' },
        h('div', { class: 'cot-linea' },
          POS.ui.campo('Cliente', ui.cliente),
          solo ? null : h('button', { onclick: elegirCliente, title: tieneClientes ? 'Elegir de la lista de clientes (F6)' : 'Escribe el nombre' }, 'Elegir ', h('kbd', null, 'F6'))),
        ui.cliInfo,
        POS.ui.campo('Atención', ui.atencion),
        h('div', { class: 'grid2' }, POS.ui.campo('Vigencia (días)', ui.vigencia), POS.ui.campo('Tiempo de entrega', ui.entrega)),
        ui.vence,
        POS.ui.campo('Condiciones de pago', ui.condiciones),
        POS.ui.campo('Notas', ui.notas),
        h('datalist', { id: 'cot-dl-cond' }, ['CONTADO ANTICIPADO', 'CONTADO CONTRA ENTREGA', '50% DE ANTICIPO Y 50% CONTRA ENTREGA', 'CRÉDITO 15 DÍAS', 'CRÉDITO 30 DÍAS'].map((v) => h('option', { value: v }))),
        h('datalist', { id: 'cot-dl-entrega' }, ['INMEDIATA', '1 DÍA HÁBIL', '2 A 3 DÍAS HÁBILES', '1 SEMANA', 'SUJETO A DISPONIBILIDAD'].map((v) => h('option', { value: v })))));

    vEditor.append(h('div', { class: 'cot-ed' }, izq, der));
    pintarCabecera();
    pintarCliente();
    pintarVence();
    pintarTabla();
  }

  function pintarCabecera() {
    if (!ed) return;
    const { c, ui } = ed;
    ui.titulo.textContent = c.id ? 'Cotización ' + c.id : 'Nueva cotización';
    ui.estado.textContent = '';
    if (c.id) ui.estado.append(pillEstado(c));
    ui.guardado.textContent = ed.solo ? 'Solo lectura: ya se vendió' : ed.sucio ? 'Sin guardar · se respalda solo' : c.id ? 'Guardada' : '';
    if (ui.btnEliminar) ui.btnEliminar.textContent = c.id ? 'Eliminar' : 'Descartar';
  }
  function pintarCliente() {
    const { c, ui, cliente } = ed;
    ui.cliInfo.textContent = '';
    if (!c.clienteId) {
      ui.cliInfo.append(POS.clientes && POS.clientes.elegir ? 'Sin cliente registrado: precios de menudeo/mayoreo normales.' : 'Escribe el nombre del cliente.');
      return;
    }
    const nEsp = cliente && cliente.precios ? Object.keys(cliente.precios).length : 0;
    ui.cliInfo.append(c.clienteId + (cliente && cliente.nivel === 'mayoreo' ? ' · precio de mayoreo' : '') + (nEsp ? ' · ' + nEsp + (nEsp === 1 ? ' precio especial' : ' precios especiales') : '') + ' ',
      ed.solo ? null : h('button', { class: 'chico', onclick: quitarCliente }, 'Quitar'));
  }
  function pintarVence() {
    const { c, ui } = ed;
    const d = Number(c.vigenciaDias) || 0;
    ui.vence.className = estadoDe(c) === 'vencida' ? 'err' : 'muted';
    ui.vence.textContent = d ? (estadoDe(c) === 'vencida' ? 'Venció el ' : 'Vence el ') + POS.fechaBonita(sumarDias(c.dia || POS.hoy(), d)) : 'Sin vigencia';
  }

  const NIVEL = { mayoreo: ['M', 'pill ok', 'Precio de mayoreo'], especial: ['E', 'pill warn', 'Precio especial del cliente'], manual: ['a mano', 'pill', 'Precio escrito a mano'] };
  function pintarTabla() {
    const { c, ui, solo } = ed;
    const tb = h('tbody');
    c.items.forEach((it, i) => {
      const nom = h('input', { type: 'text', value: it.nombre || '', disabled: solo, placeholder: 'Descripción', 'aria-label': 'Descripción' });
      nom.addEventListener('input', () => { it.nombre = nom.value; cambio(); });
      const uni = it.libre ? h('input', { type: 'text', value: it.unidad || 'pza', disabled: solo, 'aria-label': 'Unidad' }) : h('span', null, it.unidad || 'pza');
      if (it.libre) uni.addEventListener('input', () => { it.unidad = uni.value.trim(); cambio(); });
      const cant = h('input', { type: 'text', inputmode: 'decimal', value: POS.fmtCant(it.cant), disabled: solo, 'aria-label': 'Cantidad' });
      const precio = h('input', { type: 'text', inputmode: 'decimal', value: POS.r2(it.precio).toFixed(2), disabled: solo, 'aria-label': 'Precio' });
      const imp = h('td', { class: 'num cot-c-imp' }, POS.fmt(it.importe));
      const nivelTd = h('span');
      const pintarNivel = () => {
        nivelTd.textContent = '';
        const n = NIVEL[it.nivel];
        if (n && !it.libre) nivelTd.append(h('span', { class: n[1] + ' cot-nivel', title: n[2] }, n[0]));
      };
      pintarNivel();
      const actualizar = () => { imp.textContent = POS.fmt(it.importe); pintarNivel(); pintarTotal(); };
      cant.addEventListener('input', async () => {
        it.cant = POS.num(cant.value);
        await repreciar(it);
        if (document.activeElement !== precio) precio.value = POS.r2(it.precio).toFixed(2);
        actualizar(); cambio();
      });
      precio.addEventListener('input', () => {
        it.precio = POS.r2(POS.num(precio.value));
        if (!it.libre) it.nivel = 'manual';
        it.importe = POS.r2(POS.num(it.cant) * it.precio);
        actualizar(); cambio();
      });
      precio.addEventListener('blur', () => { precio.value = POS.r2(it.precio).toFixed(2); });
      cant.addEventListener('blur', () => { cant.value = POS.fmtCant(it.cant); });
      for (const x of [nom, cant, precio]) {
        x.addEventListener('focus', () => { selRenglon(i); if (x !== nom) x.select(); });
        x.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ui.entrada.focus(); } });
      }
      tb.append(h('tr', { class: i === ed.sel ? 'sel' : null, onclick: () => selRenglon(i) },
        h('td', { class: 'cot-c-i' }, String(i + 1)),
        h('td', null, nom),
        h('td', { class: 'cot-c-uni' }, uni),
        h('td', { class: 'cot-c-cant' }, cant),
        h('td', { class: 'cot-c-precio' }, h('div', { style: { display: 'flex', alignItems: 'center' } }, precio, nivelTd)),
        imp,
        h('td', { class: 'cot-c-x' }, solo ? null : h('button', { class: 'cot-x', title: 'Quitar renglón', 'aria-label': 'Quitar renglón', onclick: (e) => { e.stopPropagation(); quitarRenglon(i); } }, '×'))));
    });
    if (!c.items.length) tb.append(h('tr', null, h('td', { colspan: 7, class: 'vacio' }, solo ? 'Sin conceptos' : 'Escanea o busca productos para agregarlos. Usa “Renglón libre” para conceptos sin código (flete, servicio…).')));
    const t = h('table', { class: 'tabla cot-tabla' },
      h('thead', null, h('tr', null, h('th', { class: 'cot-c-i' }, '#'), h('th', null, 'Descripción'), h('th', null, 'Unidad'),
        h('th', { class: 'num' }, 'Cantidad'), h('th', { class: 'num' }, 'Precio'), h('th', { class: 'num' }, 'Importe'), h('th'))),
      tb);
    ui.tablaCaja.textContent = '';
    ui.tablaCaja.append(t);
    ui.filas = tb;
    pintarTotal();
    const r = tb.rows[ed.sel];
    r && r.scrollIntoView({ block: 'nearest' });
  }
  function selRenglon(i) {
    if (!ed) return;
    ed.sel = i;
    [...ed.ui.filas.rows].forEach((r, k) => r.classList.toggle('sel', k === i));
  }
  function pintarTotal() {
    const { c, ui } = ed;
    c.total = totalDe(c.items);
    ui.total.textContent = POS.fmt(c.total);
    const n = c.items.length;
    ui.articulos.textContent = n + (n === 1 ? ' concepto' : ' conceptos');
  }

  async function repreciar(it) {
    if (it.libre || it.nivel === 'manual') { it.importe = POS.r2(POS.num(it.cant) * POS.num(it.precio)); return; }
    const todos = await POS.cacheProductos();
    const p = todos.find((x) => x.id === it.id);
    if (p) { const r = POS.precioPara(p, POS.num(it.cant), ed && ed.cliente); it.precio = r.precio; it.nivel = r.nivel; }
    it.importe = POS.r2(POS.num(it.cant) * POS.num(it.precio));
  }

  // ---------- Acciones del editor ----------
  async function agregarProducto(p, cant = 1, enfocarCant = false) {
    if (!ed || ed.solo) return;
    const items = ed.c.items;
    let i = items.findIndex((x) => x.id === p.id && !x.libre);
    if (i >= 0) items[i].cant = POS.r2(POS.num(items[i].cant) + cant);
    else {
      items.push({ id: p.id, nombre: p.nombre, cant, unidad: p.unidad || 'pza', precio: POS.r2(p.precio), nivel: 'menudeo', importe: 0, costo: POS.r2(p.costo) });
      i = items.length - 1;
    }
    await repreciar(items[i]);
    ed.sel = i;
    pintarTabla();
    cambio();
    if (enfocarCant) { const inp = ed.ui.filas.rows[i] && ed.ui.filas.rows[i].querySelector('.cot-c-cant input'); inp && inp.focus(); }
    else ed.ui.entrada.focus();
  }

  async function entradaEnter() {
    const ui = ed.ui;
    let txt = ui.entrada.value.trim();
    if (!txt) return;
    let cant = 1;
    const m = txt.match(/^(\d+(?:\.\d+)?)\s*\*\s*(.*)$/);
    if (m) { cant = parseFloat(m[1]) || 1; txt = m[2].trim(); }
    if (!txt) return;
    const p = await POS.buscarCodigo(txt);
    if (p) { ui.entrada.value = ''; await agregarProducto(p, cant); return; }
    await buscarYAgregar(txt, cant);
  }

  async function buscarYAgregar(texto, cant = 1) {
    if (!ed || ed.solo) return;
    const p = POS.inventario && POS.inventario.elegirProducto ? await POS.inventario.elegirProducto(texto || '') : await buscador(texto || '');
    if (!ed) return;
    if (p) { ed.ui.entrada.value = ''; await agregarProducto(p, cant, true); }
    else ed.ui.entrada.focus();
  }

  // Buscador propio (respaldo si inventario.js no ofrece elegirProducto).
  function buscador(texto) {
    return new Promise((ok) => {
      let elegido = null, res = [], sel = 0;
      const inp = h('input', { type: 'text', value: texto, placeholder: 'Nombre, marca o código', autocomplete: 'off', autofocus: true });
      const caja = h('div', { class: 'cot-res' });
      const pintar = () => {
        caja.textContent = '';
        const t = POS.ui.tabla([
          { t: 'Producto', v: (p) => p.nombre },
          { t: 'Existencia', v: (p) => (p.inventariable === false ? '—' : POS.fmtCant(p.existencia) + ' ' + (p.unidad || '')), clase: 'num' },
          { t: 'Precio', v: (p) => POS.fmt(p.precio), clase: 'num' }
        ], res, { alClic: (p) => { elegido = p; m.cerrar(); }, vacio: 'Sin resultados' });
        const r = t.tBodies[0].rows[sel];
        if (r && res.length) { r.classList.add('sel'); setTimeout(() => r.scrollIntoView({ block: 'nearest' }), 0); }
        caja.append(t);
      };
      const buscar = async () => { res = await POS.buscarProductos(inp.value, 60); sel = 0; pintar(); };
      inp.addEventListener('input', POS.debounce(buscar, 150));
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(res.length - 1, sel + 1); pintar(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); pintar(); }
        else if (e.key === 'Enter') { e.preventDefault(); if (res[sel]) { elegido = res[sel]; m.cerrar(); } }
      });
      const m = POS.ui.modal(h('div', null, inp, caja), { titulo: 'Buscar producto', ancho: '760px', alCerrar: () => ok(elegido) });
      setTimeout(() => { inp.focus(); inp.select(); }, 0);
      buscar();
    });
  }

  function renglonLibre() {
    if (!ed || ed.solo) return;
    ed.c.items.push({ id: idLibre(), nombre: '', cant: 1, unidad: 'pza', precio: 0, nivel: 'manual', importe: 0, costo: 0, libre: true });
    ed.sel = ed.c.items.length - 1;
    pintarTabla();
    cambio();
    const r = ed.ui.filas.rows[ed.sel];
    const inp = r && r.querySelector('input');
    inp && inp.focus();
  }

  function quitarRenglon(i) {
    if (!ed || ed.solo || i < 0 || i >= ed.c.items.length) return;
    ed.c.items.splice(i, 1);
    ed.sel = Math.min(i, ed.c.items.length - 1);
    pintarTabla();
    cambio();
  }

  async function elegirCliente() {
    if (!ed || ed.solo) return;
    if (!(POS.clientes && POS.clientes.elegir)) { ed.ui.cliente.focus(); return; }
    const cli = await POS.clientes.elegir({});
    if (!ed) return;
    if (cli) {
      ed.c.clienteId = cli.id; ed.c.clienteNombre = cli.nombre; ed.cliente = cli;
      ed.ui.cliente.value = cli.nombre;
      for (const it of ed.c.items) await repreciar(it);
      pintarCliente(); pintarTabla(); cambio();
    } else if (cli === null && ed.c.clienteId) await quitarCliente();   // null = público en general; undefined = cancelado
    ed.ui.entrada.focus();
  }
  async function quitarCliente() {
    if (!ed) return;
    ed.c.clienteId = null; ed.cliente = null;
    for (const it of ed.c.items) await repreciar(it);
    pintarCliente(); pintarTabla(); cambio();
  }

  function validar() {
    const c = ed.c;
    c.items = c.items.filter((i) => POS.num(i.cant) > 0 || (i.nombre || '').trim());
    if (!c.items.length) { POS.ui.aviso('Agrega al menos un producto o renglón', 'error'); return false; }
    const malo = c.items.findIndex((i) => !(i.nombre || '').trim() || !(POS.num(i.cant) > 0) || POS.num(i.precio) < 0);
    if (malo >= 0) {
      POS.ui.aviso('Revisa el renglón ' + (malo + 1) + ': falta descripción, cantidad o precio', 'error');
      pintarTabla(); selRenglon(malo);
      const inp = ed.ui.filas.rows[malo] && ed.ui.filas.rows[malo].querySelector('input');
      inp && inp.focus();
      return false;
    }
    return true;
  }

  // Guarda la cotización. Devuelve la cotización guardada o null.
  async function guardar(op = {}) {
    if (!ed || ed.solo) return ed ? ed.c : null;
    if (!ed.sucio && ed.c.id) return ed.c;
    if (!validar()) return null;
    const c = ed.c;
    const items = c.items.map((i) => {
      const it = { id: i.id, nombre: i.nombre.trim(), cant: POS.num(i.cant), unidad: (i.unidad || 'pza').trim(), precio: POS.r2(i.precio), nivel: i.nivel || 'menudeo', importe: POS.r2(POS.num(i.cant) * POS.num(i.precio)), costo: POS.r2(i.costo) };
      if (i.libre) it.libre = true;
      return it;
    });
    const base = {
      ...c, items, total: totalDe(items), atencion: (c.atencion || '').trim() || ATENCION, clienteNombre: (c.clienteNombre || '').trim(),
      vigenciaDias: Math.max(0, Math.round(POS.num(c.vigenciaDias))), condiciones: (c.condiciones || '').trim() || CONDICIONES,
      entrega: (c.entrega || '').trim(), notas: (c.notas || '').trim(), estado: c.estado === 'vendida' ? 'vendida' : 'abierta', ventaId: c.ventaId || null
    };
    let guardada;
    try {
      if (!base.id) {
        await POS.db.tx(['config', 'cotizaciones', 'outbox'], 'readwrite', async (t) => {
          const id = await POS.db.folio('C', t);
          const fecha = POS.ahora();
          guardada = { ...base, id, dia: fecha.slice(0, 10), fecha, actualizado: fecha };
          await t.put('cotizaciones', guardada);
          await POS.db.encolar('cotizacion', guardada, t);
        });
      } else {
        await POS.db.tx(['cotizaciones', 'outbox'], 'readwrite', async (t) => {
          const previa = await t.get('cotizaciones', base.id);
          if (previa && previa.estado === 'vendida') throw new Error('Esta cotización ya se vendió (' + (previa.ventaId || '') + '); duplícala para hacer otra.');
          guardada = { ...base, actualizado: POS.ahora() };
          await t.put('cotizaciones', guardada);
          await POS.db.encolar('cotizacion', guardada, t);
        });
      }
    } catch (e) {
      console.error(e);
      POS.ui.aviso('No se pudo guardar: ' + e.message, 'error', 5000);
      return null;
    }
    if (!ed) return guardada;
    ed.c = guardada;
    ed.sucio = false;
    await POS.db.del('borradores', BORRADOR).catch(() => {});
    construirEditor();
    setTimeout(() => ed && !ed.solo && ed.ui.entrada.focus(), 0);
    if (!op.silencioso) POS.ui.aviso('Cotización ' + guardada.id + ' guardada');
    return guardada;
  }

  async function imprimir() {
    if (!ed) return;
    const c = await guardar({ silencioso: true });
    if (!c) return;
    if (!(POS.imprimir && POS.imprimir.cotizacion)) { POS.ui.aviso('La impresión no está disponible', 'error'); return; }
    await POS.imprimir.cotizacion(c);
  }

  async function duplicar() {
    if (!ed) return;
    if (ed.sucio && !(await guardar({ silencioso: true }))) return;
    const o = ed.c;
    const n = { ...nuevaCot(), clienteId: o.clienteId, clienteNombre: o.clienteNombre, atencion: o.atencion, vigenciaDias: o.vigenciaDias, condiciones: o.condiciones, entrega: o.entrega || '', notas: o.notas || '',
      items: JSON.parse(JSON.stringify(o.items || [])) };
    await abrirEditor(n, { sucio: true, forzar: true });
    for (const it of ed.c.items) await repreciar(it);   // precios de hoy (los escritos a mano se respetan)
    pintarTabla();
    guardarBorrador();
    POS.ui.aviso('Copia de ' + (o.id || 'la cotización') + ' con precios de hoy. Revísala y guárdala.', 'info', 4000);
  }

  async function convertir() {
    if (!ed || ed.solo) return;
    if (!POS.$('#nav [data-id="ventas"]')) { POS.ui.aviso('La pantalla de Ventas no está disponible', 'error'); return; }
    const c = await guardar({ silencioso: true });
    if (!c) return;
    if (c.estado === 'vendida') { POS.ui.aviso('Esta cotización ya se vendió', 'error'); return; }
    if (estadoDe(c) === 'vencida' && !(await POS.ui.confirmar('Esta cotización venció el ' + POS.fechaBonita(venceEl(c)) + '. Se cobrará con los precios cotizados. ¿Continuar?', { si: 'Convertir a venta', titulo: 'Cotización vencida' }))) return;
    POS.emit('cotizacion-a-venta', JSON.parse(JSON.stringify(c)));
    cerrarEditor();
    POS.ir('ventas');
  }

  async function eliminar() {
    if (!ed || ed.solo) return;
    const c = ed.c;
    if (!c.id) {
      if (!ed.sucio || (await POS.ui.confirmar('¿Descartar esta cotización sin guardarla?', { si: 'Descartar', peligro: true }))) cerrarEditor();
      return;
    }
    const previa = await POS.db.get('cotizaciones', c.id);
    if (previa && previa.estado === 'vendida') { POS.ui.aviso('No se puede eliminar: ya se vendió', 'error'); return; }
    if (!(await POS.ui.confirmar('¿Eliminar la cotización ' + c.id + '? No se puede deshacer.', { si: 'Eliminar', peligro: true, titulo: 'Eliminar cotización' }))) return;
    try {
      await POS.db.tx(['cotizaciones', 'outbox'], 'readwrite', async (t) => {
        await t.del('cotizaciones', c.id);
        await POS.db.encolar('cotizacion', { ...(previa || c), estado: 'eliminada', eliminadaEn: POS.ahora() }, t);
      });
    } catch (e) { POS.ui.aviso('No se pudo eliminar: ' + e.message, 'error'); return; }
    POS.ui.aviso('Cotización ' + c.id + ' eliminada');
    cerrarEditor();
  }

  async function nueva() {
    if (ed && !(await descartar())) return;
    await abrirEditor(null, { forzar: true });
  }

  // ---------- Pantalla ----------
  function montar(el) {
    if (!document.getElementById('cot-estilos')) document.head.append(h('style', { id: 'cot-estilos' }, CSS));
    raiz = el;
    inBuscar = h('input', { type: 'search', class: 'cot-buscar', placeholder: 'Buscar folio, cliente o producto  (Ctrl+F)', 'aria-label': 'Buscar cotización' });
    selFiltro = h('select', { class: 'cot-filtro', 'aria-label': 'Estado' },
      h('option', { value: 'todas' }, 'Todas'), h('option', { value: 'abierta' }, 'Abiertas'),
      h('option', { value: 'vencida' }, 'Vencidas'), h('option', { value: 'vendida' }, 'Vendidas'));
    inBuscar.addEventListener('input', POS.debounce(() => { selLista = -1; refrescarLista(); }, 200));
    selFiltro.addEventListener('change', () => { selLista = -1; refrescarLista(); });
    inBuscar.addEventListener('keydown', (e) => {
      const n = Math.min(filasLista.length, 300);
      if (e.key === 'ArrowDown') { e.preventDefault(); selLista = Math.min(n - 1, selLista + 1); marcarSelLista(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); selLista = Math.max(0, selLista - 1); marcarSelLista(); }
      else if (e.key === 'Enter') { e.preventDefault(); const c = filasLista[selLista >= 0 ? selLista : 0]; if (c) abrirEditor(c); }
    });
    cajaLista = h('div', { class: 'tarjeta cot-caja' });
    resumen = h('div', { class: 'cot-resumen' });
    vLista = h('div', { class: 'cot-vista' },
      h('div', { class: 'barra' }, h('h1', null, 'Cotizaciones'), inBuscar, selFiltro,
        h('button', { class: 'primario', onclick: nueva }, 'Nueva cotización ', h('kbd', null, 'Ins'))),
      resumen, cajaLista);
    vEditor = h('div', { class: 'cot-vista', hidden: true });
    el.append(vLista, vEditor);
    refrescarLista();
    // Recupera lo que se estaba capturando (si se fue la luz o se cerró la pestaña).
    POS.db.get('borradores', BORRADOR).then((b) => {
      if (b && b.cot && !ed) {
        abrirEditor(b.cot, { sucio: true, forzar: true }).then(() => POS.ui.aviso('Se recuperó la cotización que estabas capturando', 'info', 4000));
      }
    }).catch(() => {});
    POS.on('venta-hecha', (v) => { if (v && v.cotizacionId && !ed) refrescarLista(); });
    POS.on('cliente-cambio', () => {
      if (ed && ed.c.clienteId) POS.db.get('clientes', ed.c.clienteId).then((c) => { if (ed && c) { ed.cliente = c; pintarCliente(); } });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && ed && ed.sucio) POS.db.put('borradores', { id: BORRADOR, tipo: 'cotizacion', nombre: 'Cotización en edición', cot: ed.c, sucio: true, actualizado: POS.ahora() }).catch(() => {});
    });
  }

  function mostrar() {
    if (ed) {
      if (ed.c.id) POS.db.get('cotizaciones', ed.c.id).then((c) => {
        // Si se vendió mientras estaba abierta (desde Ventas), pasa a solo lectura.
        if (ed && c && c.estado === 'vendida' && !ed.solo) { ed.c = c; ed.sucio = false; ed.solo = true; construirEditor(); POS.db.del('borradores', BORRADOR).catch(() => {}); }
      });
      setTimeout(() => ed && (ed.solo ? ed.ui.btnImprimir.focus() : ed.ui.entrada.focus()), 0);
    } else {
      refrescarLista();
      setTimeout(() => inBuscar && inBuscar.focus(), 0);
    }
  }

  function atajos(e) {
    const k = e.key;
    const ctrl = e.ctrlKey || e.metaKey;
    if (k === 'Insert' && !ctrl) { nueva(); return true; }
    if (ctrl && (k === 'f' || k === 'F')) {
      if (ed) { if (!ed.solo) { ed.ui.entrada.focus(); ed.ui.entrada.select(); } }
      else { inBuscar.focus(); inBuscar.select(); }
      return true;
    }
    if (ctrl && (k === 'p' || k === 'P')) {
      if (ed) imprimir();
      else { const c = filasLista[selLista]; if (c && POS.imprimir) POS.imprimir.cotizacion(c); else POS.ui.aviso('Abre o selecciona una cotización para imprimir', 'info'); }
      return true;
    }
    if (!ed) return false;
    if (ctrl && (k === 's' || k === 'S')) { guardar(); return true; }
    if (k === 'Escape') { volver(); return true; }
    if (k === 'F10') { buscarYAgregar(ed.ui.entrada.value.trim()); return true; }
    if (k === 'F6') { elegirCliente(); return true; }
    if (k === 'F9') { renglonLibre(); return true; }
    if (k === 'Delete' && !enInput(document.activeElement) && ed.sel >= 0) { quitarRenglon(ed.sel); return true; }
    return false;
  }

  POS.pantalla('cotizaciones', { titulo: 'Cotizaciones', tecla: 'F4', icono: '📄', montar, mostrar, atajos });
})();
