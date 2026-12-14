// Inventario: catálogo de productos, existencias, entradas de mercancía, ajustes, conteo rápido,
// kardex, importador de eleventa (Excel/CSV) y exportación a CSV.
(() => {
  const POS = window.POS;
  const h = (...a) => POS.h(...a);
  const n = (v) => POS.num(v);
  const r2 = (v) => POS.r2(v);
  const ceder = () => new Promise((r) => setTimeout(r));
  const XLSX_URL = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
  const MAX_FILAS = 200;   // filas visibles en la tabla principal
  const LOTE = 200;        // productos por transacción al importar / guardar en masa
  const coll = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });
  const miles = (v) => Number(v || 0).toLocaleString('es-MX');
  const distintos = (arr) => [...new Set(arr.map((x) => String(x || '').trim()).filter(Boolean))].sort(coll.compare);
  const TIPOS = { venta: 'Venta', cancelacion: 'Cancelación', entrada: 'Entrada', ajuste: 'Ajuste', importacion: 'Importación' };
  const UNIDADES = { pza: 'Pieza (pza)', kg: 'Kilo (kg)', lt: 'Litro (lt)' };

  // ---------- Estilos propios (prefijo inv-) ----------
  const CSS = `
.inv-pant{gap:10px}
.inv-resumen{display:flex;gap:10px;flex-wrap:wrap}
.inv-kpi{background:#fff;border:1px solid var(--line);border-radius:12px;padding:6px 14px;min-width:150px}
.inv-kpi b{display:block;font-size:20px;font-variant-numeric:tabular-nums}
.inv-kpi span{font-size:12px;color:var(--mut)}
button.inv-kpi{text-align:left;font-weight:400;min-height:0}
.inv-kpi.mal b{color:var(--rojo)}
.inv-kpi.on{border-color:var(--rojo);background:var(--rojobg)}
.inv-filtros{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.inv-filtros input[type=search]{flex:1 1 300px;width:auto}
.inv-filtros select{width:auto;min-width:190px;max-width:260px}
.inv-chk{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border:1px solid var(--line);border-radius:20px;background:#fff;cursor:pointer;font-size:13px;user-select:none;min-height:36px;color:var(--ink)}
.inv-chk input{width:auto;min-height:0;margin:0}
.inv-wrap{flex:1;min-height:180px;overflow:auto;border:1px solid var(--line);border-radius:12px;background:#fff}
.inv-tabla td{padding:4px 10px}
.inv-tabla th.inv-ord{cursor:pointer;user-select:none}
.inv-tabla th.inv-ord:hover{color:var(--g)}
.inv-cod{font-family:Consolas,"Courier New",monospace;font-size:13px;color:var(--mut);white-space:nowrap}
.inv-nom{font-weight:600;line-height:1.25}
.inv-tabla small{display:block;font-size:12px;line-height:1.2}
.inv-tabla tr.inv-inact td{color:#97a39a}
.inv-acc{white-space:nowrap;text-align:right}
.inv-acc button{min-height:28px;padding:2px 8px;font-size:12px;margin-left:4px}
.inv-pie{font-size:13px;color:var(--mut);display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap}
.inv-pie b{color:var(--ink)}
.inv-ayuda kbd{margin:0 2px}
.inv-codfila{display:flex;gap:6px}
.inv-codfila input{flex:1}
.inv-codfila button{flex:none}
.inv-span2{grid-column:span 2}
.inv-margen{font-size:13px;padding:8px 10px;border-radius:8px;background:var(--gx);color:var(--g)}
.inv-margen.mal{background:var(--rojobg);color:var(--rojo)}
.inv-checks{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end}
.inv-form .grid3,.inv-form .grid2{margin-bottom:10px}
.inv-exist{display:flex;gap:6px;align-items:center}
.inv-exist input{flex:1}
.inv-exist button{flex:none}
.inv-el-lista{max-height:52vh;overflow:auto;border:1px solid var(--line);border-radius:10px;margin-top:8px}
.inv-el-lista td{padding:5px 10px}
.inv-el-lista tr.sel td{background:var(--g);color:#fff}
.inv-el-lista tr.sel .muted,.inv-el-lista tr.sel .inv-cod{color:#d9eedd}
.inv-el-pie{display:flex;justify-content:space-between;font-size:12px;color:var(--mut);margin-top:6px;gap:8px;flex-wrap:wrap}
.inv-ent-tabla{max-height:42vh;overflow:auto;border:1px solid var(--line);border-radius:10px;margin-top:10px}
.inv-ent-tabla input{min-height:34px;padding:4px 8px;text-align:right;width:110px}
.inv-ent-tabla td{padding:4px 8px}
.inv-total{font-size:24px;font-variant-numeric:tabular-nums}
.inv-fila-tot{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px;flex-wrap:wrap}
.inv-dif{font-size:15px;font-weight:600;min-height:22px}
.inv-dif.mas{color:var(--ok)}.inv-dif.menos{color:var(--rojo)}
.inv-sis{font-size:34px;font-weight:700;font-variant-numeric:tabular-nums}
.inv-cnt-tabla{max-height:46vh;overflow:auto;border:1px solid var(--line);border-radius:10px;margin-top:10px}
.inv-cnt-tabla input{min-height:32px;padding:3px 8px;width:110px;text-align:right}
.inv-cnt-tabla td{padding:3px 8px}
.inv-cnt-tabla tr.inv-camb td{background:var(--warnbg)}
.inv-mas{color:var(--ok);font-weight:600}.inv-menos{color:var(--rojo);font-weight:600}
.inv-kdx{max-height:55vh;overflow:auto;border:1px solid var(--line);border-radius:10px;margin-top:10px}
.inv-imp-drop{border:2px dashed #b9cdb3;border-radius:12px;padding:16px;background:#fbfdfa;text-align:center}
.inv-imp-drop.on{background:var(--gx);border-color:var(--g)}
.inv-imp-drop input{max-width:460px;margin:6px auto}
.inv-imp-drop p{margin:4px 0}
.inv-imp-cab{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin:12px 0 6px}
.inv-imp-cab .campo{width:auto}
.inv-imp-cab select,.inv-imp-cab input{width:auto;min-width:90px}
.inv-map{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px;margin:6px 0 10px}
.inv-map-c{border:1px solid var(--line);border-radius:10px;padding:6px 8px;background:#fff;font-size:12px}
.inv-map-c.on{border-color:var(--gl);background:var(--gx)}
.inv-map-c b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.inv-map-c select{min-height:32px;padding:3px 6px;font-size:13px;margin:3px 0}
.inv-map-c small{display:block;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.inv-imp-res{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}
.inv-imp-res .pill{font-size:13px;padding:4px 10px}
.inv-prev{max-height:34vh;overflow:auto;border:1px solid var(--line);border-radius:10px}
.inv-prev td,.inv-prev th{padding:4px 8px;font-size:13px}
.inv-prev small{display:block;color:var(--mut);font-size:11px}
.inv-imp-ops{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}
.inv-prog{width:100%;height:18px;margin-top:8px}
.inv-imp details{margin-top:8px;font-size:13px}
.inv-imp details ul{max-height:160px;overflow:auto;margin:6px 0;padding-left:20px}
.inv-imp-drop.chica{padding:6px 10px;display:flex;align-items:center;gap:10px;text-align:left}
.inv-imp-drop.chica p{display:none}
.inv-imp-drop.chica input{margin:0}
.inv-imp-pie{position:sticky;bottom:-16px;background:#fff;padding:6px 0 12px;margin-top:8px;border-top:1px solid var(--line)}
.inv-imp-pie .acciones{margin-top:6px}
.inv-aviso{background:var(--warnbg);color:var(--warn);padding:8px 12px;border-radius:8px;font-size:13px;margin:6px 0}
`;
  function estilos() {
    if (document.getElementById('inv-css')) return;
    document.head.append(h('style', { id: 'inv-css' }, CSS));
  }

  // ---------- Utilidades de formulario ----------
  const numInp = (valor, attrs = {}) => h('input', Object.assign({
    type: 'text', inputmode: 'decimal', autocomplete: 'off', class: 'num',
    value: valor === '' || valor == null ? '' : String(valor),
    onfocus: (e) => e.target.select()
  }, attrs));
  const casilla = (txt, marcado, attrs = {}) => {
    const c = h('input', Object.assign({ type: 'checkbox', checked: !!marcado }, attrs));
    return { c, el: h('label', { class: 'inv-chk' }, c, txt) };
  };
  const pct = (x) => (isFinite(x) ? (x * 100).toFixed(1) + '%' : '—');
  const idDe = (x) => (x && typeof x === 'object' ? x.id : x == null ? '' : String(x).trim());
  const bajoMin = (p) => p.inventariable !== false && n(p.existencia) <= n(p.minimo);
  const valorInv = (p) => (p.inventariable === false ? 0 : Math.max(0, n(p.existencia)) * n(p.costo));
  const enfocar = (el, seleccionar = true) => setTimeout(() => { if (el && el.isConnected) { el.focus(); if (seleccionar && el.select) el.select(); } }, 0);

  // Modal que no se cierra por clic afuera; Esc o × preguntan si hay cambios sin guardar.
  function modalFijo(cuerpo, op, sucio = () => false, ocupado = () => false) {
    let m;
    const cerrarSeguro = async () => {
      if (ocupado()) return;
      if (!sucio() || await POS.ui.confirmar('¿Salir sin guardar? Se perderán los datos capturados.', { si: 'Salir sin guardar', no: 'Seguir aquí', peligro: true, titulo: 'Cambios sin guardar' })) m.cerrar();
    };
    m = POS.ui.modal(cuerpo, Object.assign({}, op, { fijo: true }));
    m.el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrarSeguro(); } });
    m.el.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('.modal-cab .x')) { e.preventDefault(); e.stopPropagation(); cerrarSeguro(); } }, true);
    m.cerrarSeguro = cerrarSeguro;
    return m;
  }

  // Reserva n códigos internos consecutivos 'BIO-000001' (folio 'P'), saltando los ocupados.
  async function reservarCodigos(cuantos, ocupados) {
    if (!ocupados) ocupados = new Set((await POS.db.all('productos')).map((p) => p.id));
    const out = [];
    await POS.db.tx(['config'], 'readwrite', async (t) => {
      const r = await t.get('config', 'folios');
      const f = (r && r.value) || {};
      let k = f.P || 0;
      while (out.length < cuantos) {
        k++;
        const c = 'BIO-' + String(k).padStart(6, '0');
        if (!ocupados.has(c)) out.push(c);
      }
      f.P = k;
      await t.put('config', { key: 'folios', value: f });
    });
    return out;
  }

  // Guarda un movimiento de inventario y (opcional) lo encola para subir el kardex a Sheets.
  // clave estable: fecha + producto + id local autoincremental.
  async function registrarMov(t, mov, subir = true) {
    const id = await t.put('movimientos', mov);
    if (subir) await POS.db.encolar('movimiento', Object.assign({ clave: 'mov-' + String(mov.fecha || '').replace(/\D/g, '') + '-' + mov.productoId + '-' + id }, mov), t);
    return id;
  }

  // ---------- Pantalla principal ----------
  const est = { todos: [], texto: '', depto: '', bajo: false, sinPrecio: false, inactivos: false, orden: 'nombre', dir: 1, sel: 0, vis: [], sucio: true };
  const ui = {};
  const llaves = new WeakMap();
  const llave = (p) => {
    let k = llaves.get(p);
    if (k === undefined) { k = POS.norm([p.id, p.nombre, p.marca, p.depto, ...(p.claves || [])].join(' ')); llaves.set(p, k); }
    return k;
  };
  const COLS = [
    { k: 'id', t: 'Código' }, { k: 'nombre', t: 'Producto' }, { k: 'depto', t: 'Depto.' },
    { k: 'existencia', t: 'Existencia', c: 'num' }, { k: 'costo', t: 'Costo', c: 'num' }, { k: 'precio', t: 'Precio', c: 'num' },
    { k: 'mayoreo', t: 'Mayoreo', c: 'num' }, { k: 'valor', t: 'Valor inv.', c: 'num' }, { k: '', t: '' }
  ];

  function montar(el) {
    estilos();
    ui.el = el;
    el.classList.add('inv-pant');
    ui.buscar = h('input', {
      type: 'search', placeholder: 'Buscar por nombre, código, marca o departamento…', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Buscar producto',
      oninput: POS.debounce(() => { est.texto = ui.buscar.value; est.sel = 0; filtrar(); }, 120)
    });
    ui.depto = h('select', { 'aria-label': 'Departamento', onchange: () => { est.depto = ui.depto.value; est.sel = 0; filtrar(); } });
    const chk = (k, txt) => { const c = casilla(txt, false, { onchange: (e) => { est[k] = e.target.checked; est.sel = 0; pintarResumen(); filtrar(); } }); ui['chk_' + k] = c.c; return c.el; };
    ui.resumen = h('div', { class: 'inv-resumen' });
    ui.thead = h('thead');
    ui.tbody = h('tbody');
    ui.wrap = h('div', { class: 'inv-wrap' }, h('table', { class: 'tabla inv-tabla' }, ui.thead, ui.tbody));
    ui.cuenta = h('span');
    ui.pie = h('div', { class: 'inv-pie' }, ui.cuenta,
      h('span', { class: 'inv-ayuda' }, h('kbd', null, 'Enter'), ' editar · ', h('kbd', null, 'F6'), ' ajustar · ', h('kbd', null, 'F10'), ' kardex · ',
        h('kbd', null, '↑↓'), ' moverse · ', h('kbd', null, '/'), ' buscar'));
    el.append(
      h('div', { class: 'barra' }, h('h1', null, 'Inventario'),
        h('button', { class: 'primario', onclick: () => editar(null) }, '+ Nuevo producto ', h('kbd', null, 'Ins')),
        h('button', { onclick: () => entrada() }, 'Entrada de mercancía ', h('kbd', null, 'F9')),
        h('button', { onclick: () => conteo(est.depto) }, 'Conteo rápido'),
        h('button', { class: 'secundario', onclick: () => importador() }, 'Importar de eleventa / Excel'),
        h('button', { onclick: () => exportarCSV() }, 'Exportar CSV')),
      ui.resumen,
      h('div', { class: 'inv-filtros' }, ui.buscar, ui.depto, chk('bajo', 'Bajo mínimo'), chk('sinPrecio', 'Sin precio'), chk('inactivos', 'Inactivos')),
      ui.wrap, ui.pie);
    pintarCabecera();
    ui.tbody.addEventListener('click', (e) => {
      const tr = e.target.closest('tr[data-i]');
      if (!tr) { if (e.target.closest('[data-a="importar"]')) importador(); return; }
      const i = +tr.dataset.i;
      const p = est.vis[i];
      if (!p) return;
      marcar(i);
      const b = e.target.closest('button[data-a]');
      if (!b) editar(p);
      else if (b.dataset.a === 'ajuste') ajustar(p);
      else if (b.dataset.a === 'kardex') kardex(p);
    });
  }

  function pintarCabecera() {
    ui.thead.textContent = '';
    ui.thead.append(h('tr', null, COLS.map((c) => c.k
      ? h('th', { class: 'inv-ord' + (c.c ? ' ' + c.c : ''), title: 'Ordenar', onclick: () => { if (est.orden === c.k) est.dir = -est.dir; else { est.orden = c.k; est.dir = ['existencia', 'costo', 'precio', 'mayoreo', 'valor'].includes(c.k) ? -1 : 1; } ordenar(); pintarCabecera(); filtrar(); } },
        c.t, est.orden === c.k ? (est.dir > 0 ? ' ▲' : ' ▼') : '')
      : h('th', null, ''))));
  }

  function ordenar() {
    const k = est.orden, d = est.dir;
    if (k === 'id' || k === 'nombre' || k === 'depto') est.todos.sort((a, b) => d * coll.compare(String(a[k] || ''), String(b[k] || '')) || coll.compare(a.nombre || '', b.nombre || ''));
    else {
      const v = k === 'valor' ? valorInv : (p) => n(p[k]);
      est.todos.sort((a, b) => d * (v(a) - v(b)) || coll.compare(a.nombre || '', b.nombre || ''));
    }
  }

  async function cargar() {
    est.sucio = false;
    est.todos = (await POS.cacheProductos()).slice();
    ordenar();
    const deptos = distintos(est.todos.map((p) => p.depto));
    if (est.depto && !deptos.includes(est.depto)) est.depto = '';
    ui.depto.textContent = '';
    ui.depto.append(h('option', { value: '' }, 'Todos los departamentos'), ...deptos.map((d) => h('option', { value: d, selected: d === est.depto }, d)));
    pintarResumen();
    filtrar();
  }

  function pintarResumen() {
    let activos = 0, inactivos = 0, valor = 0, bajos = 0, sinPrecio = 0;
    for (const p of est.todos) {
      if (p.activo === false) { inactivos++; continue; }
      activos++;
      valor += valorInv(p);
      if (bajoMin(p)) bajos++;
      if (!(n(p.precio) > 0)) sinPrecio++;
    }
    ui.resumen.textContent = '';
    ui.resumen.append(...[
      h('div', { class: 'inv-kpi' }, h('span', null, 'Productos activos'), h('b', null, miles(activos)), inactivos ? h('span', null, miles(inactivos) + ' inactivos') : null),
      h('div', { class: 'inv-kpi' }, h('span', null, 'Valor del inventario (a costo)'), h('b', null, POS.fmt(valor))),
      h('button', { class: 'inv-kpi' + (bajos ? ' mal' : '') + (est.bajo ? ' on' : ''), title: 'Ver productos bajo mínimo', onclick: () => { ui.chk_bajo.checked = !ui.chk_bajo.checked; ui.chk_bajo.dispatchEvent(new Event('change')); } },
        h('span', null, 'Bajo mínimo / agotados'), h('b', null, miles(bajos))),
      sinPrecio ? h('button', { class: 'inv-kpi', title: 'Ver productos sin precio', onclick: () => { ui.chk_sinPrecio.checked = !ui.chk_sinPrecio.checked; ui.chk_sinPrecio.dispatchEvent(new Event('change')); } },
        h('span', null, 'Sin precio de venta'), h('b', null, miles(sinPrecio))) : null].filter(Boolean));
  }

  function filtrar() {
    const pal = POS.norm(est.texto).split(/\s+/).filter(Boolean);
    const exacto = est.texto.trim();
    const r = [];
    for (const p of est.todos) {
      if (est.inactivos ? p.activo !== false : p.activo === false) continue;
      if (est.depto && String(p.depto || '').trim() !== est.depto) continue;
      if (est.bajo && !bajoMin(p)) continue;
      if (est.sinPrecio && n(p.precio) > 0) continue;
      if (pal.length) { const k = llave(p); if (!pal.every((w) => k.includes(w))) continue; }
      r.push(p);
    }
    if (exacto) {
      const i = r.findIndex((p) => p.id === exacto || (p.claves || []).includes(exacto));
      if (i > 0) r.unshift(r.splice(i, 1)[0]);
    }
    est.vis = r;
    pintarTabla();
  }

  function fila(p, i) {
    const inv = p.inventariable !== false;
    const u = p.unidad && p.unidad !== 'pza' ? ' ' + p.unidad : '';
    return h('tr', { class: 'clic' + (i === est.sel ? ' sel' : '') + (p.activo === false ? ' inv-inact' : ''), 'data-i': i },
      h('td', { class: 'inv-cod' }, p.id),
      h('td', null, h('div', { class: 'inv-nom' }, p.nombre || '(sin nombre)'), p.marca || p.activo === false ? h('small', { class: 'muted' }, [p.marca, p.activo === false ? 'INACTIVO' : ''].filter(Boolean).join(' · ')) : null),
      h('td', null, p.depto || ''),
      h('td', { class: 'num' }, inv
        ? h('span', { class: bajoMin(p) ? 'pill mal' : null, title: 'Mínimo: ' + POS.fmtCant(n(p.minimo)) }, POS.fmtCant(n(p.existencia)) + u)
        : h('span', { class: 'muted', title: 'No maneja inventario' }, '—')),
      h('td', { class: 'num' }, POS.fmt(p.costo)),
      h('td', { class: 'num' }, n(p.precio) > 0 ? POS.fmt(p.precio) : h('span', { class: 'pill warn' }, 'Sin precio')),
      h('td', { class: 'num' }, n(p.mayoreo) > 0 ? POS.fmt(p.mayoreo) : h('span', { class: 'muted' }, '—')),
      h('td', { class: 'num' }, inv ? POS.fmt(valorInv(p)) : ''),
      h('td', { class: 'inv-acc' },
        inv ? h('button', { class: 'chico', 'data-a': 'ajuste', tabindex: '-1', title: 'Ajustar existencia (F6)' }, 'Ajustar') : null,
        h('button', { class: 'chico', 'data-a': 'kardex', tabindex: '-1', title: 'Movimientos (F10)' }, 'Kardex')));
  }

  function pintarTabla() {
    const vis = est.vis;
    const m = Math.min(vis.length, MAX_FILAS);
    if (est.sel >= m) est.sel = Math.max(0, m - 1);
    const frag = document.createDocumentFragment();
    for (let i = 0; i < m; i++) frag.append(fila(vis[i], i));
    ui.tbody.textContent = '';
    if (m) ui.tbody.append(frag);
    else if (!est.todos.length) ui.tbody.append(h('tr', null, h('td', { colspan: COLS.length, class: 'vacio' },
      h('p', null, 'Aún no hay productos en el catálogo.'),
      h('button', { class: 'primario', 'data-a': 'importar' }, 'Importar de eleventa / Excel'), ' ',
      h('span', { class: 'muted' }, 'o da de alta uno con Ins.'))));
    else ui.tbody.append(h('tr', null, h('td', { colspan: COLS.length, class: 'vacio' }, 'Ningún producto coincide con la búsqueda o los filtros.')));
    ui.cuenta.textContent = '';
    ui.cuenta.append(vis.length > m
      ? h('span', null, 'Mostrando ', h('b', null, miles(m)), ' de ', h('b', null, miles(vis.length)), ' — afina la búsqueda para ver los demás.')
      : h('span', null, h('b', null, miles(vis.length)), vis.length === 1 ? ' producto' : ' productos'));
  }

  function marcar(i) {
    const filas = ui.tbody.rows;
    const viejo = filas[est.sel];
    if (viejo) viejo.classList.remove('sel');
    est.sel = i;
    const nuevo = filas[i];
    if (nuevo && nuevo.dataset.i != null) { nuevo.classList.add('sel'); nuevo.scrollIntoView({ block: 'nearest' }); }
  }
  const seleccionado = () => est.vis[est.sel] || null;

  function mostrar() {
    if (est.sucio) cargar().catch((e) => console.error(e));
    enfocar(ui.buscar, false);
  }

  function atajos(e) {
    const t = e.target;
    const enCampo = t && t.matches && t.matches('input, select, textarea, button');
    const enBuscar = t === ui.buscar;
    if ((e.ctrlKey && (e.key === 'f' || e.key === 'F')) || (e.key === '/' && !enCampo)) { ui.buscar.focus(); ui.buscar.select(); return true; }
    if (e.key === 'Insert') { editar(null); return true; }
    if (e.key === 'F9') { entrada(); return true; }
    if (e.key === 'F6') { const p = seleccionado(); if (p) ajustar(p); return true; }
    if (e.key === 'F10') { const p = seleccionado(); if (p) kardex(p); return true; }
    if (enCampo && !enBuscar) return false;
    const m = Math.min(est.vis.length, MAX_FILAS);
    const mover = { ArrowDown: 1, ArrowUp: -1, PageDown: 12, PageUp: -12 }[e.key];
    if (mover && m) { marcar(Math.max(0, Math.min(m - 1, est.sel + mover))); return true; }
    if (e.key === 'Enter') {
      if (enBuscar && ui.buscar.value !== est.texto) { est.texto = ui.buscar.value; est.sel = 0; filtrar(); }
      const p = seleccionado();
      if (p) editar(p);
      return true;
    }
    if (e.key === 'Escape' && enBuscar && ui.buscar.value) { ui.buscar.value = ''; est.texto = ''; est.sel = 0; filtrar(); return true; }
    return false;
  }

  POS.on('producto-cambio', () => {
    est.sucio = true;
    if (ui.el && POS.pantallaActual() === 'inventario') recargarPronto();
  });
  const recargarPronto = POS.debounce(() => { if (est.sucio) cargar().catch((e) => console.error(e)); }, 150);

  // ---------- Alta / edición de producto ----------
  // editar(null) → alta. editar('código inexistente') → alta con ese código. Devuelve Promise<producto guardado|null>.
  async function editar(prodOId, prefill) {
    estilos();
    let antes = null;
    const id0 = idDe(prodOId);
    if (id0) antes = (await POS.db.get('productos', id0)) || null;
    if (!antes && id0) prefill = Object.assign({}, typeof prodOId === 'object' ? prodOId : {}, prefill || {}, { id: id0 });
    const nuevo = !antes;
    const p = antes ? Object.assign({}, antes) : Object.assign({
      id: '', nombre: '', marca: '', depto: '', unidad: 'pza', granel: false, costo: 0, precio: 0, mayoreo: 0, mayoreoDesde: 0,
      existencia: 0, minimo: 0, inventariable: true, claves: [], activo: true
    }, prefill || {});
    const todos = await POS.cacheProductos();
    const v0 = (x) => (nuevo && !n(x) ? '' : n(x));

    return new Promise((resolve) => {
      let guardado = null, sucio = false, ocupado = false;
      const f = {};
      f.id = h('input', { value: p.id || '', disabled: !nuevo, maxlength: 60, autocomplete: 'off', spellcheck: 'false', placeholder: 'Escanea o escribe el código' });
      f.nombre = h('input', { value: p.nombre || '', maxlength: 160, autocomplete: 'off' });
      f.marca = h('input', { value: p.marca || '', list: 'inv-dl-marcas', autocomplete: 'off' });
      f.depto = h('input', { value: p.depto || '', list: 'inv-dl-deptos', autocomplete: 'off' });
      f.unidad = h('select', null, Object.keys(UNIDADES).map((u) => h('option', { value: u, selected: (p.unidad || 'pza') === u }, UNIDADES[u])));
      const cGranel = casilla('Se vende a granel (fracciones)', p.granel);
      f.costo = numInp(v0(p.costo)); f.precio = numInp(v0(p.precio)); f.ganancia = numInp('', { placeholder: '%' });
      f.mayoreo = numInp(v0(p.mayoreo)); f.mayoreoDesde = numInp(v0(p.mayoreoDesde), { placeholder: '0 = solo clientes de mayoreo' });
      f.existencia = numInp(nuevo ? v0(p.existencia) : n(p.existencia), { disabled: !nuevo });
      f.minimo = numInp(v0(p.minimo));
      const cInv = casilla('Maneja inventario', p.inventariable !== false);
      const cAct = casilla('Activo (se puede vender)', p.activo !== false);
      f.claves = h('input', { value: (p.claves || []).join(', '), placeholder: 'GG1L, GREEN1', autocomplete: 'off', spellcheck: 'false' });
      const margen = h('div', { class: 'inv-margen' });
      const err = h('div', { class: 'err' });

      const calcMargen = () => {
        const c = n(f.costo.value), pr = n(f.precio.value), my = n(f.mayoreo.value);
        margen.className = 'inv-margen' + (pr > 0 && pr < c ? ' mal' : '');
        if (!(pr > 0)) { margen.textContent = 'Sin precio de venta.'; return; }
        let t = 'Utilidad ' + POS.fmt(pr - c) + ' · ' + (c > 0 ? pct((pr - c) / c) + ' sobre costo · ' : '') + 'margen ' + pct((pr - c) / pr) + ' del precio';
        if (my > 0) t += ' · Mayoreo: utilidad ' + POS.fmt(my - c) + ' (margen ' + pct((my - c) / my) + ')';
        if (pr < c) t = '¡El precio es menor que el costo! ' + t;
        margen.textContent = t;
      };
      const calcGanancia = () => { const c = n(f.costo.value), pr = n(f.precio.value); f.ganancia.value = c > 0 && pr > 0 ? String(r2((pr - c) / c * 100)) : ''; };
      f.costo.addEventListener('input', () => { calcGanancia(); calcMargen(); });
      f.precio.addEventListener('input', () => { calcGanancia(); calcMargen(); });
      f.mayoreo.addEventListener('input', calcMargen);
      f.ganancia.addEventListener('input', () => { const c = n(f.costo.value); if (c > 0 && f.ganancia.value.trim() !== '') { f.precio.value = String(r2(c * (1 + n(f.ganancia.value) / 100))); calcMargen(); } });
      cGranel.c.addEventListener('change', () => { if (cGranel.c.checked && f.unidad.value === 'pza') f.unidad.value = 'kg'; });
      calcGanancia(); calcMargen();

      const btnGen = nuevo ? h('button', { type: 'button', class: 'chico secundario', title: 'Para productos sin código de barras', onclick: async () => {
        try { f.id.value = (await reservarCodigos(1))[0]; sucio = true; f.nombre.focus(); } catch (e) { err.textContent = e.message; }
      } }, 'Generar código') : null;
      const btnAjuste = !nuevo ? h('button', { type: 'button', class: 'chico', onclick: async () => {
        const q = await ajustar(p.id);
        if (q) { p.existencia = q.existencia; f.existencia.value = String(n(q.existencia)); }
      } }, 'Ajustar…') : null;

      const form = h('div', { class: 'inv-form' },
        h('datalist', { id: 'inv-dl-deptos' }, distintos(todos.map((x) => x.depto)).map((d) => h('option', { value: d }))),
        h('datalist', { id: 'inv-dl-marcas' }, distintos(todos.map((x) => x.marca)).map((d) => h('option', { value: d }))),
        h('div', { class: 'grid3' },
          POS.ui.campo('Código / código de barras', h('div', { class: 'inv-codfila' }, f.id, btnGen), nuevo ? null : 'El código no se puede cambiar.'),
          h('div', { class: 'inv-span2' }, POS.ui.campo('Descripción *', f.nombre))),
        h('div', { class: 'grid3' }, POS.ui.campo('Marca', f.marca), POS.ui.campo('Departamento', f.depto), POS.ui.campo('Unidad', f.unidad)),
        h('div', { class: 'grid3' }, POS.ui.campo('Costo', f.costo), POS.ui.campo('Precio venta (menudeo)', f.precio), POS.ui.campo('% de ganancia sobre costo', f.ganancia, 'Escríbelo para calcular el precio')),
        h('div', { class: 'grid3' }, POS.ui.campo('Precio mayoreo', f.mayoreo, '0 = no tiene'), POS.ui.campo('Mayoreo a partir de (cantidad)', f.mayoreoDesde), h('div', { class: 'inv-checks' }, cGranel.el)),
        margen,
        h('div', { class: 'grid3', style: { marginTop: '10px' } },
          POS.ui.campo(nuevo ? 'Existencia inicial' : 'Existencia', nuevo ? f.existencia : h('div', { class: 'inv-exist' }, f.existencia, btnAjuste), nuevo ? null : 'Se cambia con un ajuste (queda en el kardex).'),
          POS.ui.campo('Inventario mínimo', f.minimo),
          h('div', { class: 'inv-checks' }, cInv.el)),
        h('div', { class: 'grid2' }, POS.ui.campo('Claves alternas (separadas por coma)', f.claves, 'También encuentran el producto al escanear o buscar'), h('div', { class: 'inv-checks' }, cAct.el)),
        err,
        h('div', { class: 'acciones' },
          !nuevo ? h('button', { type: 'button', onclick: () => kardex(p.id) }, 'Kardex') : null,
          h('button', { type: 'button', onclick: () => m.cerrarSeguro() }, 'Cancelar'),
          h('button', { type: 'button', class: 'primario', onclick: () => guardar() }, 'Guardar ', h('kbd', null, 'Ctrl+Enter'))));

      form.addEventListener('input', () => { sucio = true; err.textContent = ''; });
      form.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' || e.target.tagName === 'BUTTON') return;
        e.preventDefault();
        if (e.ctrlKey) return guardar();
        // Enter en el código (lector de barras) o en campos con sugerencias pasa al siguiente campo; en los demás guarda.
        if (e.target === f.id) return f.nombre.focus();
        if (e.target === f.marca || e.target === f.depto || e.target === f.nombre) {
          const orden = [f.nombre, f.marca, f.depto, f.unidad];
          const i = orden.indexOf(e.target); return orden[i + 1].focus();
        }
        guardar();
      });

      async function guardar() {
        if (ocupado) return;
        const id = (nuevo ? f.id.value : p.id).trim();
        const nombre = f.nombre.value.replace(/\s+/g, ' ').trim();
        if (!id) { err.textContent = 'Escribe el código o usa "Generar código".'; return f.id.focus(); }
        if (/\s/.test(id)) { err.textContent = 'El código no debe tener espacios.'; return f.id.focus(); }
        if (!nombre) { err.textContent = 'Escribe la descripción del producto.'; return f.nombre.focus(); }
        for (const [k, nom] of [['costo', 'costo'], ['precio', 'precio'], ['mayoreo', 'precio de mayoreo'], ['mayoreoDesde', 'mayoreo a partir de'], ['minimo', 'mínimo']]) {
          if (f[k].value.trim() !== '' && (!/\d/.test(f[k].value) || n(f[k].value) < 0)) { err.textContent = 'Revisa el ' + nom + '.'; return f[k].focus(); }
        }
        if (nuevo && f.existencia.value.trim() !== '' && !/\d/.test(f.existencia.value)) { err.textContent = 'Revisa la existencia.'; return f.existencia.focus(); }
        const claves = [...new Set(f.claves.value.split(/[,;]/).map((s) => s.trim()).filter((s) => s && s !== id))];
        const choque = claves.find((c) => todos.some((x) => x.id === c));
        if (choque) { err.textContent = 'La clave alterna "' + choque + '" ya es el código de otro producto.'; return f.claves.focus(); }
        const q = Object.assign({}, p, {
          id, nombre, marca: f.marca.value.trim(), depto: f.depto.value.replace(/\s+/g, ' ').trim(),
          unidad: f.unidad.value, granel: cGranel.c.checked,
          costo: r2(f.costo.value), precio: r2(f.precio.value), mayoreo: r2(f.mayoreo.value), mayoreoDesde: r2(f.mayoreoDesde.value),
          existencia: nuevo ? r2(f.existencia.value) : n(p.existencia), minimo: r2(f.minimo.value),
          inventariable: cInv.c.checked, claves, activo: cAct.c.checked, actualizado: POS.ahora()
        });
        ocupado = true;
        try {
          await POS.db.tx(['productos', 'movimientos', 'outbox'], 'readwrite', async (t) => {
            const ya = await t.get('productos', id);
            if (nuevo && ya) throw new Error('Ya existe un producto con el código ' + id + ' (' + ya.nombre + ').');
            if (!nuevo && ya) q.existencia = n(ya.existencia); // no pisar ventas hechas mientras se editaba
            await t.put('productos', q);
            if (nuevo && q.inventariable && q.existencia) {
              await registrarMov(t, { dia: q.actualizado.slice(0, 10), fecha: q.actualizado, productoId: id, nombre, cant: q.existencia, tipo: 'ajuste', ref: '', costo: q.costo, nota: 'Existencia inicial', existenciaDespues: q.existencia });
            }
            await POS.db.encolar('producto', q, t);
          });
        } catch (e) {
          ocupado = false; err.textContent = e.message || String(e); return;
        }
        guardado = q;
        POS.emit('producto-cambio');
        POS.ui.aviso((nuevo ? 'Producto dado de alta: ' : 'Producto guardado: ') + nombre);
        m.cerrar();
      }

      const m = modalFijo(form, { titulo: nuevo ? 'Nuevo producto' : 'Editar producto', ancho: '820px', alCerrar: () => resolve(guardado) }, () => sucio, () => ocupado);
      enfocar(nuevo && !p.id ? f.id : f.nombre);
    });
  }

  // ---------- Buscador rápido para la caja ----------
  // elegirProducto(texto) → Promise<producto|null>. ↑↓ moverse, Enter elegir, Esc cancelar, Ins dar de alta.
  async function rankear(q) {
    const t = String(q || '').trim();
    const nq = POS.norm(t);
    let lista = await POS.buscarProductos(t, 400);
    const exacto = t ? await POS.buscarCodigo(t) : null;
    const pal = nq.split(/\s+/).filter(Boolean);
    const puntos = (p) => {
      const nom = POS.norm(p.nombre);
      if (!pal.length) return 3;
      if (nom.startsWith(nq)) return 1;
      if (pal.every((w) => nom.startsWith(w) || nom.includes(' ' + w))) return 2;
      return 3;
    };
    lista = lista.map((p) => [puntos(p), p]).sort((a, b) => a[0] - b[0] || coll.compare(a[1].nombre || '', b[1].nombre || '')).map((x) => x[1]);
    if (exacto) lista = [exacto, ...lista.filter((p) => p.id !== exacto.id)];
    return lista;
  }

  function elegirProducto(textoInicial = '') {
    estilos();
    return new Promise((resolve) => {
      let lista = [], sel = 0, elegido = null, seq = 0, mostrado = null;
      const VER = 60;
      const inp = h('input', { type: 'search', value: textoInicial || '', autocomplete: 'off', spellcheck: 'false', placeholder: 'Nombre, marca, departamento o código', 'aria-label': 'Buscar producto' });
      const tbody = h('tbody');
      const contenedor = h('div', { class: 'inv-el-lista' }, h('table', { class: 'tabla' },
        h('thead', null, h('tr', null, h('th', null, 'Código'), h('th', null, 'Producto'), h('th', null, 'Depto.'), h('th', { class: 'num' }, 'Existencia'), h('th', { class: 'num' }, 'Precio'), h('th', { class: 'num' }, 'Mayoreo'))),
        tbody));
      const info = h('span');
      const cuerpo = h('div', { class: 'inv-el' }, inp, contenedor,
        h('div', { class: 'inv-el-pie' }, info, h('span', null, h('kbd', null, '↑↓'), ' moverse · ', h('kbd', null, 'Enter'), ' elegir · ', h('kbd', null, 'Esc'), ' cancelar · ', h('kbd', null, 'Ins'), ' dar de alta')));

      const pintar = () => {
        const frag = document.createDocumentFragment();
        const m = Math.min(lista.length, VER);
        for (let i = 0; i < m; i++) {
          const p = lista[i];
          const inv = p.inventariable !== false;
          frag.append(h('tr', { class: 'clic' + (i === sel ? ' sel' : ''), 'data-i': i },
            h('td', { class: 'inv-cod' }, p.id),
            h('td', null, h('b', null, p.nombre || ''), p.marca ? h('span', { class: 'muted' }, ' · ' + p.marca) : null),
            h('td', { class: 'muted' }, p.depto || ''),
            h('td', { class: 'num' }, inv ? h('span', { class: n(p.existencia) <= 0 ? 'pill mal' : bajoMin(p) ? 'pill warn' : null }, POS.fmtCant(n(p.existencia)) + (p.unidad && p.unidad !== 'pza' ? ' ' + p.unidad : '')) : '—'),
            h('td', { class: 'num' }, h('b', null, POS.fmt(p.precio))),
            h('td', { class: 'num' }, n(p.mayoreo) > 0 ? POS.fmt(p.mayoreo) : '')));
        }
        tbody.textContent = '';
        if (m) tbody.append(frag);
        else tbody.append(h('tr', null, h('td', { colspan: 6, class: 'vacio' }, inp.value.trim() ? 'No se encontró "' + inp.value.trim() + '". Presiona Ins para darlo de alta.' : 'No hay productos.')));
        info.textContent = lista.length > VER ? 'Mostrando ' + VER + ' de ' + miles(lista.length) + ' — escribe más para afinar' : miles(lista.length) + ' resultado' + (lista.length === 1 ? '' : 's');
      };
      const mover = (i) => {
        const m = Math.min(lista.length, VER);
        if (!m) return;
        const filas = tbody.rows;
        if (filas[sel]) filas[sel].classList.remove('sel');
        sel = Math.max(0, Math.min(m - 1, i));
        if (filas[sel]) { filas[sel].classList.add('sel'); filas[sel].scrollIntoView({ block: 'nearest' }); }
      };
      const buscar = async (q) => {
        const yo = ++seq;
        const res = await rankear(q);
        if (yo !== seq) return false;
        lista = res; sel = 0; mostrado = q; pintar();
        return true;
      };
      const buscarPronto = POS.debounce(() => buscar(inp.value), 70);
      const elegir = (p) => { if (!p) return; elegido = p; m.cerrar(); };
      const alta = async () => {
        const t = inp.value.trim();
        const pareceCodigo = t && !/\s/.test(t) && /\d/.test(t);
        const nuevo = await editar(pareceCodigo ? t : null, pareceCodigo || !t ? null : { nombre: t });
        if (nuevo) elegir(nuevo); else enfocar(inp);
      };

      inp.addEventListener('input', buscarPronto);
      inp.addEventListener('keydown', async (e) => {
        const paso = { ArrowDown: 1, ArrowUp: -1, PageDown: 10, PageUp: -10 }[e.key];
        if (paso) { e.preventDefault(); mover(sel + paso); return; }
        if (e.key === 'Insert') { e.preventDefault(); alta(); return; }
        if (e.key === 'Enter') {
          e.preventDefault();
          for (let k = 0; k < 8 && mostrado !== inp.value; k++) await buscar(inp.value);
          if (mostrado !== inp.value) return;
          elegir(lista[sel]);
        }
      });
      tbody.addEventListener('click', (e) => { const tr = e.target.closest('tr[data-i]'); if (tr) elegir(lista[+tr.dataset.i]); });

      const m = POS.ui.modal(cuerpo, { titulo: 'Buscar producto', ancho: '900px', alCerrar: () => resolve(elegido) });
      setTimeout(() => { inp.focus(); const l = inp.value.length; inp.setSelectionRange(l, l); }, 0);
      buscar(inp.value);
    });
  }

  // ---------- Entrada de mercancía (compra a proveedor) ----------
  async function entrada() {
    estilos();
    const provs = (await POS.db.cfg('invProveedores', [])) || [];
    return new Promise((resolve) => {
      const rens = [];
      let ocupado = false, hecho = null;
      const prov = h('input', { list: 'inv-dl-prov', placeholder: 'Nombre del proveedor', autocomplete: 'off' });
      const nota = h('input', { placeholder: 'Factura, remisión u observaciones', autocomplete: 'off' });
      const scan = h('input', { placeholder: 'Escanea el código o escribe el nombre y presiona Enter', autocomplete: 'off', spellcheck: 'false' });
      const tbody = h('tbody');
      const total = h('b', { class: 'inv-total' }, POS.fmt(0));
      const cFin = casilla('Registrar también como compra en Finanzas', true);
      const err = h('div', { class: 'err' });

      const agregar = (p) => {
        let i = rens.findIndex((r) => r.p.id === p.id);
        if (i < 0) { rens.push({ p, cant: '1', costo: String(n(p.costo)) }); i = rens.length - 1; pintar(); }
        const fila = tbody.rows[i];
        const c = fila && fila.querySelector('input');
        if (c) { c.focus(); c.select(); }
      };
      const sumar = () => { total.textContent = POS.fmt(rens.reduce((a, r) => a + r2(n(r.cant) * n(r.costo)), 0)); };
      const pintar = () => {
        tbody.textContent = '';
        if (!rens.length) tbody.append(h('tr', null, h('td', { colspan: 6, class: 'vacio' }, 'Agrega productos escaneando su código o buscándolos por nombre.')));
        rens.forEach((r, i) => {
          const imp = h('td', { class: 'num' }, POS.fmt(r2(n(r.cant) * n(r.costo))));
          const aviso = h('small', { class: 'muted' });
          const notaCosto = () => { aviso.textContent = r2(r.costo) !== r2(r.p.costo) ? 'Costo anterior ' + POS.fmt(r.p.costo) : ''; };
          const cant = numInp(r.cant, { 'aria-label': 'Cantidad', oninput: (e) => { r.cant = e.target.value; imp.textContent = POS.fmt(r2(n(r.cant) * n(r.costo))); sumar(); } });
          const costo = numInp(r.costo, { 'aria-label': 'Costo unitario', oninput: (e) => { r.costo = e.target.value; imp.textContent = POS.fmt(r2(n(r.cant) * n(r.costo))); notaCosto(); sumar(); } });
          cant.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.ctrlKey) { e.preventDefault(); costo.focus(); costo.select(); } });
          costo.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.ctrlKey) { e.preventDefault(); scan.focus(); } });
          notaCosto();
          tbody.append(h('tr', null,
            h('td', null, h('b', null, r.p.nombre), h('small', { class: 'inv-cod', style: { display: 'block' } }, r.p.id)),
            h('td', { class: 'num' }, POS.fmtCant(n(r.p.existencia))),
            h('td', { class: 'num' }, cant),
            h('td', { class: 'num' }, costo, aviso),
            imp,
            h('td', null, h('button', { class: 'chico', title: 'Quitar', 'aria-label': 'Quitar ' + r.p.nombre, onclick: () => { rens.splice(i, 1); pintar(); scan.focus(); } }, '×'))));
        });
        sumar();
      };
      const buscarYAgregar = async (texto) => {
        let p = texto ? await POS.buscarCodigo(texto) : null;
        if (!p) p = await elegirProducto(texto);
        if (p) { scan.value = ''; agregar(p); } else { scan.focus(); scan.select(); }
      };
      scan.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.ctrlKey) { e.preventDefault(); const t = scan.value.trim(); if (t || !rens.length) buscarYAgregar(t); }
        if (e.key === 'F10') { e.preventDefault(); buscarYAgregar(''); }
      });

      async function guardar() {
        if (ocupado) return;
        err.textContent = '';
        if (!rens.length) { err.textContent = 'Agrega al menos un producto.'; return scan.focus(); }
        for (const r of rens) {
          if (!(n(r.cant) > 0)) { err.textContent = 'La cantidad de "' + r.p.nombre + '" debe ser mayor a cero.'; return; }
          if (n(r.costo) < 0 || (String(r.costo).trim() !== '' && !/\d/.test(r.costo))) { err.textContent = 'Revisa el costo de "' + r.p.nombre + '".'; return; }
        }
        const proveedor = prov.value.replace(/\s+/g, ' ').trim();
        const obs = nota.value.trim();
        const tot = r2(rens.reduce((a, r) => a + r2(n(r.cant) * n(r.costo)), 0));
        const fin = cFin.c.checked;
        ocupado = true;
        let folio;
        try {
          await POS.db.tx(['productos', 'movimientos', 'outbox', 'config'], 'readwrite', async (t) => {
            folio = await POS.db.folio('E', t);
            const fecha = POS.ahora(), dia = fecha.slice(0, 10);
            for (const r of rens) {
              const p = await t.get('productos', r.p.id);
              if (!p) throw new Error('El producto "' + r.p.nombre + '" ya no existe.');
              const cant = r2(r.cant), costo = r2(r.costo);
              if (p.inventariable !== false) p.existencia = r2(n(p.existencia) + cant);
              if (costo !== r2(p.costo)) p.costo = costo;
              p.actualizado = fecha;
              await t.put('productos', p);
              await registrarMov(t, { dia, fecha, productoId: p.id, nombre: p.nombre, cant, tipo: 'entrada', ref: folio, costo, nota: [proveedor, obs].filter(Boolean).join(' · '), existenciaDespues: n(p.existencia) });
              await POS.db.encolar('producto', p, t);
            }
            if (fin && tot > 0) {
              await POS.db.encolar('finanzas', { clave: 'pos-' + folio, fecha: POS.hoy(), tipo: 'compra', monto: tot, concepto: 'Compra a ' + (proveedor || 'proveedor') + ' (' + folio + ')' + (obs ? ' ' + obs : '') }, t);
            }
          });
        } catch (e) {
          ocupado = false; err.textContent = e.message || String(e); return;
        }
        if (proveedor) {
          const lista = [proveedor, ...provs.filter((x) => POS.norm(x) !== POS.norm(proveedor))].slice(0, 60);
          POS.db.setCfg('invProveedores', lista).catch(() => {});
        }
        hecho = { folio, total: tot, renglones: rens.length };
        POS.emit('producto-cambio');
        POS.ui.aviso('Entrada ' + folio + ' guardada: ' + rens.length + ' producto' + (rens.length === 1 ? '' : 's') + ', ' + POS.fmt(tot));
        m.cerrar();
      }

      const cuerpo = h('div', null,
        h('datalist', { id: 'inv-dl-prov' }, provs.map((x) => h('option', { value: x }))),
        h('div', { class: 'grid2' }, POS.ui.campo('Proveedor', prov), POS.ui.campo('Nota', nota)),
        h('div', { class: 'inv-codfila', style: { marginTop: '10px' } }, scan, h('button', { type: 'button', onclick: () => buscarYAgregar('') }, 'Buscar ', h('kbd', null, 'F10'))),
        h('div', { class: 'inv-ent-tabla' }, h('table', { class: 'tabla' },
          h('thead', null, h('tr', null, h('th', null, 'Producto'), h('th', { class: 'num' }, 'Existencia'), h('th', { class: 'num' }, 'Cantidad'), h('th', { class: 'num' }, 'Costo unitario'), h('th', { class: 'num' }, 'Importe'), h('th', null, ''))),
          tbody)),
        h('div', { class: 'inv-fila-tot' }, cFin.el, h('div', null, h('span', { class: 'muted' }, 'Total de la compra '), total)),
        err,
        h('div', { class: 'acciones' },
          h('button', { type: 'button', onclick: () => m.cerrarSeguro() }, 'Cancelar'),
          h('button', { type: 'button', class: 'primario', onclick: () => guardar() }, 'Guardar entrada ', h('kbd', null, 'Ctrl+Enter'))));
      cuerpo.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' && e.ctrlKey) || e.key === 'F12') { e.preventDefault(); guardar(); }
      });
      pintar();
      const m = modalFijo(cuerpo, { titulo: 'Entrada de mercancía', ancho: '980px', alCerrar: () => resolve(hecho) }, () => rens.length > 0, () => ocupado);
      enfocar(scan);
    });
  }

  // ---------- Ajuste de inventario de un producto ----------
  async function ajustar(prodOId) {
    estilos();
    const p = await POS.db.get('productos', idDe(prodOId));
    if (!p) { POS.ui.aviso('No se encontró el producto.', 'error'); return null; }
    if (p.inventariable === false) { POS.ui.aviso('Este producto no maneja inventario.', 'info'); return null; }
    return new Promise((resolve) => {
      let res = null, ocupado = false;
      const ex = n(p.existencia);
      const real = numInp('', { placeholder: POS.fmtCant(ex), 'aria-label': 'Existencia real' });
      const motivo = h('input', { value: 'Conteo físico', list: 'inv-dl-motivos', autocomplete: 'off' });
      const dif = h('div', { class: 'inv-dif' });
      const err = h('div', { class: 'err' });
      real.addEventListener('input', () => {
        err.textContent = '';
        if (real.value.trim() === '') { dif.textContent = ''; dif.className = 'inv-dif'; return; }
        const d = r2(n(real.value) - ex);
        dif.className = 'inv-dif' + (d > 0 ? ' mas' : d < 0 ? ' menos' : '');
        dif.textContent = d === 0 ? 'Sin diferencia' : 'Diferencia: ' + (d > 0 ? '+' : '') + POS.fmtCant(d) + ' (' + POS.fmt(d * n(p.costo)) + ' a costo)';
      });
      async function guardar() {
        if (ocupado) return;
        if (real.value.trim() === '' || !/\d/.test(real.value)) { err.textContent = 'Escribe la existencia que contaste.'; return real.focus(); }
        const v = r2(real.value);
        ocupado = true;
        let cambio = 0;
        try {
          await POS.db.tx(['productos', 'movimientos', 'outbox'], 'readwrite', async (t) => {
            const q = await t.get('productos', p.id);
            if (!q) throw new Error('El producto ya no existe.');
            cambio = r2(v - n(q.existencia));
            if (cambio === 0) { res = q; return; }
            const fecha = POS.ahora();
            q.existencia = v; q.actualizado = fecha;
            await t.put('productos', q);
            await registrarMov(t, { dia: fecha.slice(0, 10), fecha, productoId: q.id, nombre: q.nombre, cant: cambio, tipo: 'ajuste', ref: '', costo: n(q.costo), nota: motivo.value.trim() || 'Ajuste', existenciaDespues: v });
            await POS.db.encolar('producto', q, t);
            res = q;
          });
        } catch (e) { ocupado = false; err.textContent = e.message; return; }
        if (cambio) { POS.emit('producto-cambio'); POS.ui.aviso('Existencia ajustada: ' + p.nombre + ' → ' + POS.fmtCant(v)); }
        else POS.ui.aviso('Sin cambios: la existencia ya era ' + POS.fmtCant(v), 'info');
        m.cerrar();
      }
      const cuerpo = h('div', null,
        h('datalist', { id: 'inv-dl-motivos' }, ['Conteo físico', 'Merma', 'Producto dañado', 'Caducado', 'Error de captura', 'Uso interno', 'Regalo / muestra'].map((x) => h('option', { value: x }))),
        h('p', { style: { margin: '0 0 4px' } }, h('b', null, p.nombre), ' ', h('span', { class: 'inv-cod' }, p.id)),
        h('div', { class: 'grid2' },
          h('div', null, h('div', { class: 'muted' }, 'Existencia en sistema'), h('div', { class: 'inv-sis' }, POS.fmtCant(ex) + (p.unidad && p.unidad !== 'pza' ? ' ' + p.unidad : ''))),
          POS.ui.campo('Existencia real (contada)', real)),
        dif,
        POS.ui.campo('Motivo', motivo),
        err,
        h('div', { class: 'acciones' },
          h('button', { type: 'button', onclick: () => m.cerrar() }, 'Cancelar'),
          h('button', { type: 'button', class: 'primario', onclick: () => guardar() }, 'Guardar ajuste')));
      cuerpo.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); if (e.target === real && !e.ctrlKey) motivo.focus(); else guardar(); } });
      const m = POS.ui.modal(cuerpo, { titulo: 'Ajuste de inventario', ancho: '520px', alCerrar: () => resolve(res) });
      enfocar(real);
    });
  }

  // ---------- Conteo rápido por departamento ----------
  async function conteo(deptoInicial) {
    estilos();
    const todos = (await POS.db.all('productos')).filter((p) => p.activo !== false && p.inventariable !== false)
      .sort((a, b) => coll.compare(a.nombre || '', b.nombre || ''));
    const deptos = distintos(todos.map((p) => p.depto));
    const cambios = new Map(); // id → existencia real capturada
    return new Promise((resolve) => {
      let ocupado = false, guardados = 0;
      const VER = 400;
      const selD = h('select', null, h('option', { value: '' }, 'Todos los departamentos'), deptos.map((d) => h('option', { value: d, selected: d === deptoInicial }, d)));
      const filtro = h('input', { type: 'search', placeholder: 'Filtrar por nombre o código', autocomplete: 'off' });
      const tbody = h('tbody');
      const cuenta = h('b', null, '0');
      const info = h('span', { class: 'muted' });
      const err = h('div', { class: 'err' });
      const motivo = h('input', { value: 'Conteo físico', autocomplete: 'off' });
      let visibles = [];

      const pintar = () => {
        const d = selD.value, pal = POS.norm(filtro.value).split(/\s+/).filter(Boolean);
        visibles = todos.filter((p) => (!d || String(p.depto || '').trim() === d) && (!pal.length || pal.every((w) => llave(p).includes(w))));
        const frag = document.createDocumentFragment();
        visibles.slice(0, VER).forEach((p, i) => {
          const ex = n(p.existencia);
          const difc = h('td', { class: 'num' });
          const tr = h('tr');
          const inp = numInp(cambios.has(p.id) ? cambios.get(p.id) : '', { placeholder: POS.fmtCant(ex), 'data-i': i, 'aria-label': 'Existencia real de ' + p.nombre });
          const marcarDif = () => {
            const c = cambios.has(p.id);
            tr.classList.toggle('inv-camb', c);
            difc.textContent = '';
            if (c) { const dd = r2(cambios.get(p.id) - ex); difc.append(h('span', { class: dd > 0 ? 'inv-mas' : 'inv-menos' }, (dd > 0 ? '+' : '') + POS.fmtCant(dd))); }
          };
          inp.addEventListener('input', () => {
            const v = inp.value.trim();
            if (v === '' || !/\d/.test(v) || r2(v) === ex) cambios.delete(p.id); else cambios.set(p.id, r2(v));
            marcarDif(); cuenta.textContent = String(cambios.size);
          });
          marcarDif();
          tr.append(h('td', { class: 'inv-cod' }, p.id), h('td', null, p.nombre), h('td', { class: 'num' }, POS.fmtCant(ex) + (p.unidad && p.unidad !== 'pza' ? ' ' + p.unidad : '')), h('td', { class: 'num' }, inp), difc);
          frag.append(tr);
        });
        tbody.textContent = '';
        if (visibles.length) tbody.append(frag);
        else tbody.append(h('tr', null, h('td', { colspan: 5, class: 'vacio' }, 'No hay productos inventariables aquí.')));
        info.textContent = visibles.length > VER ? 'Mostrando ' + VER + ' de ' + miles(visibles.length) + ': elige un departamento o filtra.' : miles(visibles.length) + ' productos';
      };
      tbody.addEventListener('keydown', (e) => {
        if (e.target.tagName !== 'INPUT') return;
        const paso = e.key === 'ArrowDown' || (e.key === 'Enter' && !e.ctrlKey) ? 1 : e.key === 'ArrowUp' ? -1 : 0;
        if (!paso) return;
        e.preventDefault();
        const inps = tbody.querySelectorAll('input');
        const i = +e.target.dataset.i + paso;
        if (inps[i]) { inps[i].focus(); inps[i].select(); }
      });
      selD.addEventListener('change', () => { pintar(); const f = tbody.querySelector('input'); if (f) f.focus(); });
      filtro.addEventListener('input', POS.debounce(pintar, 150));
      filtro.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); const f = tbody.querySelector('input'); if (f) f.focus(); } });

      async function guardar() {
        if (ocupado) return;
        if (!cambios.size) { err.textContent = 'No has cambiado ninguna existencia.'; return; }
        if (!(await POS.ui.confirmar('Se ajustará la existencia de ' + cambios.size + ' producto' + (cambios.size === 1 ? '' : 's') + '. ¿Continuar?', { si: 'Guardar conteo', titulo: 'Conteo rápido' }))) return;
        ocupado = true;
        const ids = [...cambios.keys()];
        const nota = motivo.value.trim() || 'Conteo físico';
        try {
          for (let k = 0; k < ids.length; k += LOTE) {
            const lote = ids.slice(k, k + LOTE);
            await POS.db.tx(['productos', 'movimientos', 'outbox'], 'readwrite', async (t) => {
              const fecha = POS.ahora();
              for (const id of lote) {
                const q = await t.get('productos', id);
                if (!q) continue;
                const v = cambios.get(id), d = r2(v - n(q.existencia));
                if (d === 0) continue;
                q.existencia = v; q.actualizado = fecha;
                await t.put('productos', q);
                await registrarMov(t, { dia: fecha.slice(0, 10), fecha, productoId: id, nombre: q.nombre, cant: d, tipo: 'ajuste', ref: '', costo: n(q.costo), nota, existenciaDespues: v });
                await POS.db.encolar('producto', q, t);
                guardados++;
              }
            });
            await ceder();
          }
        } catch (e) { ocupado = false; err.textContent = e.message; return; }
        POS.emit('producto-cambio');
        POS.ui.aviso('Conteo guardado: ' + guardados + ' producto' + (guardados === 1 ? '' : 's') + ' ajustado' + (guardados === 1 ? '' : 's'));
        m.cerrar();
      }

      const cuerpo = h('div', null,
        h('div', { class: 'inv-filtros' }, selD, filtro),
        h('div', { class: 'inv-cnt-tabla' }, h('table', { class: 'tabla' },
          h('thead', null, h('tr', null, h('th', null, 'Código'), h('th', null, 'Producto'), h('th', { class: 'num' }, 'Sistema'), h('th', { class: 'num' }, 'Real (contado)'), h('th', { class: 'num' }, 'Dif.'))), tbody)),
        h('div', { class: 'inv-fila-tot' }, info, h('span', null, 'Cambios por guardar: ', cuenta)),
        h('div', { class: 'grid2', style: { marginTop: '6px' } }, POS.ui.campo('Motivo (queda en el kardex)', motivo), h('p', { class: 'muted', style: { fontSize: '13px', margin: 0, alignSelf: 'end' } }, 'Deja vacío lo que no contaste. Enter o ↓ pasa al siguiente. Solo se guardan los que cambiaron.')),
        err,
        h('div', { class: 'acciones' },
          h('button', { type: 'button', onclick: () => m.cerrarSeguro() }, 'Cancelar'),
          h('button', { type: 'button', class: 'primario', onclick: () => guardar() }, 'Guardar conteo ', h('kbd', null, 'Ctrl+Enter'))));
      cuerpo.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.ctrlKey) { e.preventDefault(); guardar(); } });
      pintar();
      const m = modalFijo(cuerpo, { titulo: 'Conteo rápido de inventario', ancho: '900px', alCerrar: () => resolve(guardados) }, () => cambios.size > 0, () => ocupado);
      enfocar(tbody.querySelector('input') || filtro);
    });
  }

  // ---------- Kardex ----------
  async function kardex(prodOId) {
    estilos();
    const id = idDe(prodOId);
    const p = await POS.db.get('productos', id);
    if (!p) { POS.ui.aviso('No se encontró el producto.', 'error'); return; }
    const movs = await POS.db.where('movimientos', 'productoId', id);
    movs.sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')) || (b.id || 0) - (a.id || 0));
    let ent = 0, sal = 0;
    for (const mv of movs) { const c = n(mv.cant); if (c > 0) ent += c; else sal -= c; }
    const VER = 1000;
    const tabla = POS.ui.tabla([
      { t: 'Fecha', v: (mv) => POS.fechaBonita(mv.fecha) },
      { t: 'Tipo', v: (mv) => h('span', { class: 'pill' + (mv.tipo === 'entrada' ? ' ok' : mv.tipo === 'ajuste' ? ' warn' : '') }, TIPOS[mv.tipo] || mv.tipo || '') },
      { t: 'Referencia', v: (mv) => mv.ref || '' },
      { t: 'Nota', v: (mv) => mv.nota || '' },
      { t: 'Cantidad', clase: 'num', v: (mv) => { const c = n(mv.cant); return h('span', { class: c > 0 ? 'inv-mas' : 'inv-menos' }, (c > 0 ? '+' : '') + POS.fmtCant(c)); } },
      { t: 'Existencia después', clase: 'num', v: (mv) => POS.fmtCant(n(mv.existenciaDespues)) },
      { t: 'Costo', clase: 'num', v: (mv) => (mv.costo != null ? POS.fmt(mv.costo) : '') }
    ], movs.slice(0, VER), { vacio: 'Este producto aún no tiene movimientos.' });
    const cuerpo = h('div', null,
      h('div', { class: 'inv-resumen' },
        h('div', { class: 'inv-kpi' }, h('span', null, p.id), h('b', { style: { fontSize: '16px' } }, p.nombre)),
        h('div', { class: 'inv-kpi' }, h('span', null, 'Existencia actual'), h('b', null, POS.fmtCant(n(p.existencia)) + (p.unidad && p.unidad !== 'pza' ? ' ' + p.unidad : ''))),
        h('div', { class: 'inv-kpi' }, h('span', null, 'Entradas'), h('b', { class: 'inv-mas' }, '+' + POS.fmtCant(ent))),
        h('div', { class: 'inv-kpi' }, h('span', null, 'Salidas'), h('b', { class: 'inv-menos' }, '−' + POS.fmtCant(sal)))),
      h('div', { class: 'inv-kdx' }, tabla),
      movs.length > VER ? h('p', { class: 'muted' }, 'Se muestran los ' + VER + ' movimientos más recientes de ' + miles(movs.length) + '.') : null,
      h('div', { class: 'acciones' },
        p.inventariable !== false ? h('button', { type: 'button', onclick: () => { m.cerrar(); ajustar(p.id); } }, 'Ajustar existencia') : null,
        h('button', { type: 'button', onclick: () => { m.cerrar(); editar(p.id); } }, 'Editar producto'),
        h('button', { type: 'button', class: 'primario', onclick: () => m.cerrar() }, 'Cerrar')));
    const m = POS.ui.modal(cuerpo, { titulo: 'Kardex — movimientos del producto', ancho: '980px' });
    enfocar(cuerpo.querySelector('button.primario'), false);
  }

  // ---------- Exportar a CSV ----------
  const csvCampo = (v) => { const s = v == null ? '' : String(v); return /[",;\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  // Códigos largos solo numéricos o con ceros a la izquierda: ="..." para que Excel no los convierta a 7.5E+12.
  const csvCodigo = (c) => (/^\d{11,}$/.test(c) || /^0\d+$/.test(c) ? '="' + c + '"' : c);
  async function exportarCSV() {
    const todos = (await POS.db.all('productos')).sort((a, b) => coll.compare(a.nombre || '', b.nombre || ''));
    const cab = ['Código', 'Descripción', 'Marca', 'Departamento', 'Unidad', 'Tipo de Venta', 'Precio Costo', 'Precio Venta', 'Precio Mayoreo', 'Mayoreo Desde',
      'Existencia', 'Inv. Mínimo', 'Valor Inventario', 'Usa Inventario', 'Claves Alternas', 'Activo', 'Actualizado'];
    const lineas = [cab.map(csvCampo).join(',')];
    for (const p of todos) {
      lineas.push([
        csvCodigo(String(p.id)), p.nombre, p.marca, p.depto, p.unidad || 'pza', p.granel ? 'Granel' : 'Unidad',
        r2(p.costo), r2(p.precio), r2(p.mayoreo), n(p.mayoreoDesde), n(p.existencia), n(p.minimo), r2(valorInv(p)),
        p.inventariable === false ? 'No' : 'Sí', (p.claves || []).join(', '), p.activo === false ? 'No' : 'Sí', p.actualizado || ''
      ].map(csvCampo).join(','));
    }
    const blob = new Blob(['﻿' + lineas.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: 'inventario-biorganics-' + POS.hoy() + '.csv', style: { display: 'none' } });
    document.body.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
    POS.ui.aviso('Inventario exportado: ' + miles(todos.length) + ' productos');
    return lineas.length - 1;
  }

  // ======================================================================
  // ---------- Importador de eleventa / Excel / CSV ----------
  // ======================================================================
  const CAMPOS = [
    ['id', 'Código'], ['nombre', 'Descripción'], ['costo', 'Precio costo'], ['precio', 'Precio venta'], ['mayoreo', 'Precio mayoreo'],
    ['mayoreoDesde', 'Mayoreo desde (cant.)'], ['existencia', 'Existencia'], ['minimo', 'Inv. mínimo'], ['depto', 'Departamento'],
    ['tipo', 'Tipo de venta (Unidad/Granel)'], ['unidad', 'Unidad (pza/kg/lt)'], ['marca', 'Marca'], ['inventariable', 'Usa inventario (S/N)'],
    ['claves', 'Claves alternas'], ['activo', 'Activo (S/N)']
  ];
  const NOMBRE_CAMPO = Object.fromEntries(CAMPOS);
  // Encabezados reconocidos (normalizados: minúsculas, sin acentos ni signos).
  const ALIAS = {
    id: ['codigo', 'clave', 'codigo de barras', 'codigo barras', 'cod barras', 'cod de barras', 'cod', 'sku', 'clave producto', 'clave del producto', 'codigo producto', 'codigo del producto', 'id'],
    nombre: ['descripcion', 'producto', 'nombre', 'articulo', 'descripcion del producto', 'descripcion producto', 'nombre del producto', 'nombre producto'],
    costo: ['precio costo', 'costo', 'p costo', 'precio de costo', 'costo unitario', 'precio compra', 'precio de compra', 'ultimo costo', 'costo promedio'],
    precio: ['precio venta', 'precio', 'p venta', 'precio menudeo', 'precio de venta', 'precio al publico', 'precio publico', 'menudeo', 'precio 1', 'pv'],
    mayoreo: ['precio mayoreo', 'mayoreo', 'p mayoreo', 'precio de mayoreo', 'precio 2'],
    mayoreoDesde: ['mayoreo desde', 'cantidad mayoreo', 'cant mayoreo', 'mayoreo a partir de', 'minimo mayoreo'],
    existencia: ['existencia', 'existencias', 'inventario', 'cantidad', 'stock', 'inv actual', 'inventario actual', 'existencia actual', 'cant'],
    minimo: ['inv minimo', 'inventario minimo', 'minimo', 'min', 'inv min', 'existencia minima', 'stock minimo', 'inv minima'],
    depto: ['departamento', 'depto', 'dpto', 'categoria', 'linea', 'familia', 'grupo'],
    tipo: ['tipo de venta', 'se vende', 'tipo venta', 'se vende por', 'venta por', 'tipo'],
    unidad: ['unidad', 'unidad de medida', 'um', 'u m', 'medida'],
    marca: ['marca', 'fabricante', 'laboratorio'],
    inventariable: ['usa inventario', 'inventariable', 'maneja inventario', 'control de inventario', 'controla inventario', 'utiliza inventario'],
    claves: ['claves alternas', 'clave alterna', 'claves', 'codigos alternos', 'codigo alterno'],
    activo: ['activo', 'estatus', 'status']
  };
  const EXACTO = new Map();
  const PREFIJOS = [];
  for (const [campo, lista] of Object.entries(ALIAS)) for (const a of lista) { if (!EXACTO.has(a)) EXACTO.set(a, campo); PREFIJOS.push([a, campo]); }
  PREFIJOS.sort((a, b) => b[0].length - a[0].length);
  const normEnc = (v) => POS.norm(v).replace(/[^a-z0-9]+/g, ' ').trim();
  // → {campo, exacto} o null
  function campoDeEncabezado(txt) {
    const s = normEnc(txt);
    if (!s) return null;
    if (EXACTO.has(s)) return { campo: EXACTO.get(s), exacto: true };
    for (const [a, campo] of PREFIJOS) if (s.startsWith(a + ' ')) return { campo, exacto: false };
    return null;
  }
  // Fila de encabezados: la primera (de las primeras 30) con ≥3 celdas de texto reconocidas.
  function detectarEncabezados(filas) {
    let mejor = -1, mejorN = 0;
    const lim = Math.min(filas.length, 30);
    for (let r = 0; r < lim; r++) {
      const f = filas[r] || [];
      let k = 0;
      for (const v of f) if (typeof v === 'string' && v.trim() && campoDeEncabezado(v)) k++;
      if (k >= 3) return r;
      if (k > mejorN) { mejor = r; mejorN = k; }
    }
    if (mejor >= 0) return mejor;
    const r = filas.findIndex((f) => f && f.some((v) => v !== '' && v != null));
    return r < 0 ? 0 : r;
  }
  // Mapeo propuesto: arreglo (por columna) con el campo o ''. Primero coincidencias exactas, luego por prefijo.
  function proponerMapeo(encabezados) {
    const map = encabezados.map(() => '');
    const usados = new Set();
    const res = encabezados.map((e) => (typeof e === 'string' || typeof e === 'number' ? campoDeEncabezado(String(e)) : null));
    for (const pasada of [true, false]) {
      res.forEach((r, c) => {
        if (!r || r.exacto !== pasada || map[c] || usados.has(r.campo)) return;
        map[c] = r.campo; usados.add(r.campo);
      });
    }
    return map;
  }

  // --- Conversión de celdas ---
  const texto = (v) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
  // coma=true: formato "1.234,50" (coma decimal, punto de miles).
  const numero = (v, coma) => {
    if (typeof v === 'number') return isFinite(v) ? v : undefined;
    if (typeof v === 'boolean') return undefined;
    const s = String(v == null ? '' : v).trim();
    if (!s || !/\d/.test(s)) return undefined;
    if (coma) { const x = parseFloat(s.replace(/[$\s]/g, '').replace(/\./g, '').replace(',', '.')); return isFinite(x) ? x : undefined; }
    return POS.num(s);
  };
  const RX_EU = [/^-?\d{1,3}(\.\d{3})*,\d{1,2}$/, /^-?\d+,\d{1,2}$/];
  const RX_US = [/^-?\d{1,3}(,\d{3})+(\.\d+)?$/, /^-?\d+\.\d+$/];
  // Por columna: ¿la coma es separador decimal? (sep ';' sin señales de formato 1,234.50, o valores tipo 12,50 / 1.234,50)
  function detectarDecimales(filas, filaEnc, sep) {
    const ancho = Math.max(0, ...filas.slice(filaEnc, filaEnc + 200).map((f) => f.length));
    const out = [];
    for (let c = 0; c < ancho; c++) {
      let eu = 0, us = 0, conComa = 0;
      for (let r = filaEnc + 1; r < Math.min(filas.length, filaEnc + 1001); r++) {
        const v = (filas[r] || [])[c];
        if (typeof v !== 'string' || !v) continue;
        const s = v.replace(/[$\s]/g, '');
        if (!/^-?[\d.,]+$/.test(s)) continue;
        if (s.includes(',')) conComa++;
        if (RX_EU.some((x) => x.test(s))) eu++;
        else if (RX_US.some((x) => x.test(s))) us++;
      }
      out.push(eu > us || (sep === ';' && us === 0 && conComa > 0));
    }
    return out;
  }
  function limpiarCodigo(v) {
    if (typeof v === 'number') return isFinite(v) ? (Number.isInteger(v) ? v.toFixed(0) : String(v)) : '';
    let s = String(v == null ? '' : v).trim();
    s = s.replace(/^="(.*)"$/, '$1').replace(/^'/, '').trim();
    if (/^\d+\.0+$/.test(s)) s = s.replace(/\.0+$/, '');
    return s.replace(/\s+/g, ' ');
  }
  const siNo = (v) => {
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v !== 0;
    const s = POS.norm(v).replace(/[^a-z0-9]/g, '');
    if (!s) return undefined;
    return !/^(n|no|0|false|falso|f|inactivo|baja|ninguno)$/.test(s);
  };
  const tipoVenta = (v) => {
    const s = POS.norm(v).replace(/[^a-z0-9 ]/g, '').trim();
    if (!s) return null;
    if (/^g$|granel|^(kg|kgs|kilo|kilos|kilogramos?)$/.test(s)) return { granel: true, unidad: /kg|kilo/.test(s) ? 'kg' : null };
    if (/^(l|lt|lts|litros?)$/.test(s)) return { granel: true, unidad: 'lt' };
    return { granel: false, unidad: null }; // Unidad / Paquete / U / P / Pieza
  };
  const unidadDe = (v) => {
    const s = POS.norm(v).replace(/[^a-z]/g, '');
    if (!s) return null;
    if (/^(kg|kgs|kilo|kilos|kilogramos?)$/.test(s)) return 'kg';
    if (/^(l|lt|lts|litros?)$/.test(s)) return 'lt';
    return 'pza';
  };

  function interpretar(fila, mapeo, decComa) {
    const d = {};
    for (let c = 0; c < mapeo.length; c++) {
      const campo = mapeo[c];
      if (!campo) continue;
      const v = fila[c];
      if (v === '' || v == null) continue;
      switch (campo) {
        case 'id': { const x = limpiarCodigo(v); if (x) d.id = x; break; }
        case 'nombre': case 'marca': case 'depto': { const x = texto(v); if (x) d[campo] = x; break; }
        case 'costo': case 'precio': case 'mayoreo': case 'mayoreoDesde': case 'existencia': case 'minimo': { const x = numero(v, decComa && decComa[c]); if (x !== undefined) d[campo] = r2(x); break; }
        case 'tipo': { const x = tipoVenta(v); if (x) { d.granel = x.granel; if (x.unidad) d.unidadTipo = x.unidad; } break; }
        case 'unidad': { const x = unidadDe(v); if (x) d.unidad = x; break; }
        case 'inventariable': case 'activo': { const x = siNo(v); if (x !== undefined) d[campo] = x; break; }
        case 'claves': { const x = String(v).split(/[,;|]/).map((s) => s.trim()).filter(Boolean); if (x.length) d.claves = x; break; }
      }
    }
    return d;
  }

  const BASE = () => ({ id: '', nombre: '', marca: '', depto: '', unidad: 'pza', granel: false, costo: 0, precio: 0, mayoreo: 0, mayoreoDesde: 0, existencia: 0, minimo: 0, inventariable: true, claves: [], activo: true });
  function combinar(antes, d, op) {
    const p = antes ? Object.assign({}, antes) : Object.assign(BASE(), { id: d.id });
    for (const k of ['nombre', 'marca', 'depto', 'minimo', 'mayoreoDesde', 'inventariable', 'activo']) if (d[k] !== undefined) p[k] = d[k];
    if (d.claves) p.claves = [...new Set([...(p.claves || []), ...d.claves])].filter((c) => c !== p.id);
    if (!antes || op.precios) for (const k of ['costo', 'precio', 'mayoreo']) if (d[k] !== undefined) p[k] = d[k];
    if ((!antes || op.existencias) && d.existencia !== undefined) p.existencia = d.existencia;
    if (d.granel !== undefined) {
      p.granel = d.granel;
      if (d.granel) {
        if (d.unidadTipo) p.unidad = d.unidadTipo;
        else if (!p.unidad || p.unidad === 'pza') p.unidad = /\b(lt|lts|litros?)\b/.test(POS.norm(p.nombre)) ? 'lt' : 'kg';
      } else p.unidad = 'pza';
    }
    if (d.unidad) p.unidad = d.unidad;
    return p;
  }
  const CMP_NUM = ['costo', 'precio', 'mayoreo', 'mayoreoDesde', 'existencia', 'minimo'];
  const CMP_TXT = ['nombre', 'marca', 'depto', 'unidad'];
  const CMP_BOOL = ['granel', 'inventariable', 'activo'];
  function diferencias(a, b) {
    const out = [];
    for (const k of CMP_TXT) if (String(a[k] || '') !== String(b[k] || '')) out.push(k);
    for (const k of CMP_NUM) if (r2(a[k]) !== r2(b[k])) out.push(k);
    for (const k of CMP_BOOL) if ((a[k] !== false && a[k] !== undefined ? !!a[k] : false) !== (b[k] !== false && b[k] !== undefined ? !!b[k] : false)) out.push(k);
    if ((a.claves || []).join('|') !== (b.claves || []).join('|')) out.push('claves');
    return out;
  }
  const ETIQ = { nombre: 'descripción', marca: 'marca', depto: 'depto', unidad: 'unidad', costo: 'costo', precio: 'precio', mayoreo: 'mayoreo', mayoreoDesde: 'mayoreo desde', existencia: 'existencia', minimo: 'mínimo', granel: 'granel', inventariable: 'inventario', activo: 'activo', claves: 'claves' };

  // Analiza todas las filas: estado 'nuevo' | 'actualiza' | 'igual' | 'error'.
  function analizar(filas, filaEnc, mapeo, existentes, op, offset = 0) {
    const items = [];
    const vistos = new Map();
    const c = { nuevo: 0, actualiza: 0, igual: 0, error: 0, generar: 0, existencias: 0 };
    for (let r = filaEnc + 1; r < filas.length; r++) {
      const f = filas[r];
      if (!f || !f.some((v) => v !== '' && v != null)) continue;
      const d = interpretar(f, mapeo, op.decComa);
      if (!d.id && (!d.nombre || /^(total|suma|gran total)\b/i.test(d.nombre))) continue; // renglones de totales, notas o vacíos
      const num = r + 1 + offset;
      const antes = d.id ? existentes.get(d.id) || null : null;
      let motivo = '';
      if (!d.id && !op.generar) motivo = 'Sin código';
      else if (d.id && vistos.has(d.id)) motivo = 'Código repetido (ya viene en la fila ' + vistos.get(d.id) + ')';
      else if (!antes && !d.nombre) motivo = 'Sin descripción';
      if (d.id && !vistos.has(d.id)) vistos.set(d.id, num);
      let estado = 'error', p = null, cambios = [];
      if (!motivo) {
        p = combinar(antes, d, op);
        if (!antes) { estado = 'nuevo'; if (!d.id) c.generar++; }
        else { cambios = diferencias(antes, p); estado = cambios.length ? 'actualiza' : 'igual'; if (cambios.includes('existencia')) c.existencias++; }
      }
      c[estado]++;
      items.push({ fila: num, d, p, antes, estado, motivo, cambios });
    }
    return { items, c };
  }

  // --- Lectura de archivos ---
  function decodificar(b) {
    if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b);
    if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b);
    let t = null;
    try { t = new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (e) { t = null; }
    if (t === null || t.includes('�')) t = new TextDecoder('windows-1252').decode(b);
    return t.replace(/^﻿/, '');
  }
  function detectarSep(txt) {
    const lineas = txt.slice(0, 20000).split(/\r?\n/).filter((l) => l.trim()).slice(0, 15);
    const cuenta = { ',': 0, ';': 0, '\t': 0, '|': 0 };
    for (const l of lineas) {
      let q = false;
      for (const ch of l) { if (ch === '"') q = !q; else if (!q && ch in cuenta) cuenta[ch]++; }
    }
    let mejor = ',', max = 0;
    for (const [s, k] of Object.entries(cuenta)) if (k > max) { max = k; mejor = s; }
    return mejor;
  }
  function parseCSV(txt) {
    txt = String(txt || '').replace(/^﻿/, '');
    const sep = detectarSep(txt);
    const filas = [];
    let fila = [], campo = '', q = false, i = 0, inicio = true;
    const L = txt.length;
    while (i < L) {
      const ch = txt[i];
      if (q) {
        if (ch === '"') { if (txt[i + 1] === '"') { campo += '"'; i += 2; continue; } q = false; i++; continue; }
        campo += ch; i++; continue;
      }
      if (ch === '"' && inicio) { q = true; inicio = false; i++; continue; }
      if (ch === sep) { fila.push(campo); campo = ''; inicio = true; i++; continue; }
      if (ch === '\r') { i++; continue; }
      if (ch === '\n') { fila.push(campo); filas.push(fila); fila = []; campo = ''; inicio = true; i++; continue; }
      campo += ch; inicio = false; i++;
    }
    if (campo !== '' || fila.length) { fila.push(campo); filas.push(fila); }
    for (const f of filas) for (let k = 0; k < f.length; k++) f[k] = f[k].trim();
    filas.sep = sep;
    return filas;
  }

  let xlsxProm = null;
  function cargarXLSX() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    if (!xlsxProm) xlsxProm = new Promise((ok, mal) => {
      const s = document.createElement('script');
      s.src = XLSX_URL; s.async = true; s.crossOrigin = 'anonymous';
      s.onload = () => (window.XLSX ? ok(window.XLSX) : mal(new Error('El lector de Excel no se cargó bien.')));
      s.onerror = () => {
        xlsxProm = null; s.remove();
        mal(new Error('No se pudo cargar el lector de Excel (la primera vez necesita internet). Sin internet: abre el archivo en Excel, "Guardar como" → "CSV UTF-8 (delimitado por comas)" e impórtalo aquí.'));
      };
      document.head.append(s);
    });
    return xlsxProm;
  }
  function hojaAFilas(XLSX, ws) {
    if (!ws || !ws['!ref']) return { filas: [], offset: 0 };
    const rg = XLSX.utils.decode_range(ws['!ref']);
    if (rg.e.r - rg.s.r > 20000) rg.e.r = rg.s.r + 20000;
    if (rg.e.c - rg.s.c > 60) rg.e.c = rg.s.c + 60;
    const filas = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '', blankrows: true, range: rg });
    for (const f of filas) for (let k = 0; k < f.length; k++) if (typeof f[k] === 'string') f[k] = f[k].trim();
    while (filas.length && !filas[filas.length - 1].some((v) => v !== '' && v != null)) filas.pop();
    return { filas, offset: rg.s.r };
  }
  // → { hojas:[nombres], leer(i) → {filas, offset} }
  async function leerLibro(file) {
    const b = new Uint8Array(await file.arrayBuffer());
    if (!b.length) throw new Error('El archivo está vacío.');
    const ext = (String(file.name || '').split('.').pop() || '').toLowerCase();
    const esZip = b[0] === 0x50 && b[1] === 0x4b;
    const esOle = b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0;
    if (!esZip && !esOle) {
      const txt = decodificar(b);
      if (!/^\s*</.test(txt) || ext === 'csv' || ext === 'txt' || ext === 'tsv') {
        const filas = parseCSV(txt);
        return { hojas: ['Hoja 1'], leer: () => ({ filas, offset: 0, sep: filas.sep }) };
      }
    }
    if (!['xlsx', 'xls', 'xlsm', 'ods', 'htm', 'html'].includes(ext) && !esZip && !esOle) throw new Error('Formato no reconocido. Usa .xlsx, .xls o .csv.');
    const XLSX = await cargarXLSX();
    await ceder();
    const wb = XLSX.read(b, { type: 'array' });
    const cache = {};
    return { hojas: wb.SheetNames.slice(), leer: (i) => cache[i] || (cache[i] = hojaAFilas(XLSX, wb.Sheets[wb.SheetNames[i]])) };
  }

  // --- Aplicar la importación ---
  async function aplicarImportacion(items, op, existentesIds, nombreArchivo, progreso) {
    const aplicar = items.filter((i) => i.estado === 'nuevo' || i.estado === 'actualiza');
    const sinCodigo = aplicar.filter((i) => !i.d.id);
    if (sinCodigo.length) {
      const ocupados = new Set(existentesIds);
      for (const i of items) if (i.d.id) ocupados.add(i.d.id);
      const cods = await reservarCodigos(sinCodigo.length, ocupados);
      sinCodigo.forEach((it, k) => { it.d.id = cods[k]; });
    }
    const res = { nuevos: 0, actualizados: 0, movimientos: 0, total: aplicar.length, ids: items.filter((i) => i.estado !== 'error' && i.d.id).map((i) => i.d.id) };
    // Movimientos al kardex de Sheets solo si son pocos (≤200) para no saturar la cola.
    const conMov = aplicar.filter((it) => it.p && it.p.inventariable !== false && r2(n(it.p.existencia) - (it.antes ? n(it.antes.existencia) : 0)) !== 0).length;
    const subirMovs = conMov <= LOTE;
    res.movsSubidos = subirMovs;
    const nota = 'Importación' + (nombreArchivo ? ' de ' + nombreArchivo : '');
    for (let k = 0; k < aplicar.length; k += LOTE) {
      const lote = aplicar.slice(k, k + LOTE);
      const parcial = { nuevos: 0, actualizados: 0, movimientos: 0 };
      await POS.db.tx(['productos', 'movimientos', 'outbox'], 'readwrite', async (t) => {
        const fecha = POS.ahora(), dia = fecha.slice(0, 10);
        for (const it of lote) {
          const antes = (await t.get('productos', it.d.id)) || null;
          const p = combinar(antes, it.d, op);
          if (antes && !diferencias(antes, p).length) continue;
          if (!p.nombre) continue;
          p.actualizado = fecha;
          await t.put('productos', p);
          const dif = r2(n(p.existencia) - (antes ? n(antes.existencia) : 0));
          if (dif !== 0 && p.inventariable !== false) {
            await registrarMov(t, { dia, fecha, productoId: p.id, nombre: p.nombre, cant: dif, tipo: 'importacion', ref: '', costo: n(p.costo), nota, existenciaDespues: n(p.existencia) }, subirMovs);
            parcial.movimientos++;
          }
          await POS.db.encolar('producto', p, t);
          if (antes) parcial.actualizados++; else parcial.nuevos++;
        }
      });
      res.nuevos += parcial.nuevos; res.actualizados += parcial.actualizados; res.movimientos += parcial.movimientos;
      if (progreso) progreso(Math.min(aplicar.length, k + lote.length), aplicar.length);
      await ceder();
    }
    POS.emit('producto-cambio');
    return res;
  }

  // --- Interfaz del importador ---
  async function importador() {
    estilos();
    let sepArchivo, ocupado = false, libro = null, hoja = 0, filas = [], offset = 0, filaEnc = 0, mapeo = [], an = null, existentes = new Map(), archivo = '';
    const op = { existencias: true, precios: true, generar: false };

    const inpArchivo = h('input', { type: 'file', accept: '.xlsx,.xls,.csv,.txt,.xlsm,.ods' });
    const zona = h('div', { class: 'inv-imp-drop' },
      h('p', null, h('b', null, 'En eleventa exporta tu catálogo de productos a Excel'), ' y elige aquí el archivo (.xlsx, .xls o .csv).'),
      inpArchivo,
      h('p', { class: 'muted' }, 'También puedes arrastrarlo a este recuadro. Nada se guarda hasta que presiones "Importar".'));
    const estado = h('div');
    const paso2 = h('div', { hidden: true });
    const cuerpo = h('div', { class: 'inv-imp' }, zona, estado, paso2);
    const m = modalFijo(cuerpo, { titulo: 'Importar productos de eleventa / Excel', ancho: '1120px' }, () => false, () => ocupado);

    inpArchivo.addEventListener('change', () => { if (inpArchivo.files[0]) abrir(inpArchivo.files[0]); });
    zona.addEventListener('dragover', (e) => { e.preventDefault(); zona.classList.add('on'); });
    zona.addEventListener('dragleave', () => zona.classList.remove('on'));
    zona.addEventListener('drop', (e) => { e.preventDefault(); zona.classList.remove('on'); const f = e.dataTransfer.files[0]; if (f) abrir(f); });

    async function abrir(file) {
      if (ocupado) return;
      archivo = file.name || '';
      paso2.hidden = true;
      estado.textContent = '';
      estado.append(h('p', { class: 'muted' }, 'Leyendo ' + archivo + '…'));
      await ceder();
      try {
        libro = await leerLibro(file);
        existentes = new Map((await POS.db.all('productos')).map((p) => [p.id, p]));
        estado.textContent = '';
        zona.classList.add('chica');
        elegirHoja(0);
      } catch (e) {
        console.error(e);
        estado.textContent = '';
        estado.append(h('p', { class: 'err' }, e.message || String(e)));
      }
    }
    function elegirHoja(i) {
      hoja = i;
      let sep;
      ({ filas, offset, sep } = libro.leer(i));
      sepArchivo = sep;
      filaEnc = detectarEncabezados(filas);
      mapeo = proponerMapeo(filas[filaEnc] || []);
      recalcular();
    }
    function recalcular() {
      op.decComa = detectarDecimales(filas, filaEnc, sepArchivo);
      an = analizar(filas, filaEnc, mapeo, existentes, op, offset);
      pintarPaso2();
    }

    function pintarPaso2() {
      paso2.hidden = false;
      paso2.textContent = '';
      const enc = filas[filaEnc] || [];
      const ancho = Math.max(enc.length, ...filas.slice(filaEnc, filaEnc + 50).map((f) => f.length));
      while (mapeo.length < ancho) mapeo.push('');
      // Cabecera: hoja y fila de encabezados
      const selHoja = libro.hojas.length > 1 ? POS.ui.campo('Hoja', h('select', { onchange: (e) => elegirHoja(+e.target.value) }, libro.hojas.map((nm, i) => h('option', { value: i, selected: i === hoja }, nm)))) : null;
      const inpEnc = h('input', { type: 'number', min: 1, max: Math.max(1, filas.length), value: filaEnc + 1, style: { width: '90px' } });
      inpEnc.addEventListener('change', () => { const v = Math.max(1, Math.min(filas.length, Math.round(n(inpEnc.value)) || 1)); filaEnc = v - 1; mapeo = proponerMapeo(filas[filaEnc] || []); recalcular(); });
      paso2.append(h('div', { class: 'inv-imp-cab' },
        h('div', null, h('b', null, archivo), h('div', { class: 'muted', style: { fontSize: '13px' } }, miles(Math.max(0, filas.length - filaEnc - 1)) + ' renglones bajo los encabezados')),
        selHoja, POS.ui.campo('Encabezados en la fila', inpEnc)));

      // Mapeo de columnas
      const ejemplo = (c) => { for (let r = filaEnc + 1; r < Math.min(filas.length, filaEnc + 40); r++) { const v = (filas[r] || [])[c]; if (v !== '' && v != null) return String(v); } return ''; };
      const grid = h('div', { class: 'inv-map' });
      for (let c = 0; c < ancho; c++) {
        const cabTxt = texto(enc[c]);
        const ej = ejemplo(c);
        if (!cabTxt && !ej) continue;
        const sel = h('select', { 'aria-label': 'Columna ' + (c + 1) },
          h('option', { value: '' }, '— No importar —'),
          CAMPOS.map(([k, t]) => h('option', { value: k, selected: mapeo[c] === k }, t)));
        sel.addEventListener('change', () => {
          const v = sel.value;
          if (v) mapeo = mapeo.map((x) => (x === v ? '' : x));
          mapeo[c] = v;
          recalcular();
        });
        grid.append(h('div', { class: 'inv-map-c' + (mapeo[c] ? ' on' : '') },
          h('b', { title: cabTxt }, cabTxt || 'Columna ' + (c + 1)), sel, h('small', { title: ej }, ej ? 'Ej.: ' + ej : '(vacía)')));
      }
      paso2.append(h('h3', null, 'Columnas'), h('p', { class: 'muted', style: { margin: '2px 0', fontSize: '13px' } }, 'Revisa qué dato trae cada columna del archivo. Corrige con las listas si algo no cuadra.'), grid);
      const NUMS = ['costo', 'precio', 'mayoreo', 'mayoreoDesde', 'existencia', 'minimo'];
      const colsComa = mapeo.map((k, i) => (NUMS.includes(k) && op.decComa[i] ? texto(enc[i]) || 'Columna ' + (i + 1) : '')).filter(Boolean);
      if (colsComa.length) paso2.append(h('p', { class: 'muted', style: { fontSize: '13px', margin: '2px 0' } }, 'Decimales con coma detectados (12,50 = 12.50) en: ' + colsComa.join(', ') + '.'));
      const falta = [];
      if (!mapeo.includes('id') && !op.generar) falta.push('Código');
      if (!mapeo.includes('nombre')) falta.push('Descripción');
      if (falta.length) paso2.append(h('div', { class: 'inv-aviso' }, 'Falta asignar la columna de: ' + falta.join(' y ') + '.'));

      // Opciones
      const ops = h('div', { class: 'inv-imp-ops' });
      const opc = (k, txt) => { const c = casilla(txt, op[k], { onchange: (e) => { op[k] = e.target.checked; recalcular(); } }); ops.append(c.el); };
      opc('existencias', 'Actualizar existencias con las del archivo');
      opc('precios', 'Actualizar precios (costo, venta y mayoreo)');
      opc('generar', 'Generar código BIO-… a los que no traen código');
      paso2.append(ops);

      // Resumen
      const c = an.c;
      const errores = an.items.filter((i) => i.estado === 'error');
      paso2.append(h('div', { class: 'inv-imp-res' },
        h('span', { class: 'pill ok' }, miles(c.nuevo) + ' nuevos'),
        h('span', { class: 'pill warn' }, miles(c.actualiza) + ' se actualizan'),
        h('span', { class: 'pill' }, miles(c.igual) + ' sin cambios'),
        h('span', { class: 'pill' + (c.error ? ' mal' : '') }, miles(c.error) + ' con errores'),
        c.generar ? h('span', { class: 'muted' }, '(' + miles(c.generar) + ' recibirán código BIO-…)') : null,
        op.existencias && c.existencias ? h('span', { class: 'muted' }, '· a ' + miles(c.existencias) + ' productos ya existentes se les cambia la existencia') : null));

      // Vista previa
      const prev = an.items.slice(0, 10);
      const est2 = (it) => {
        if (it.estado === 'error') return h('span', { class: 'pill mal' }, it.motivo);
        if (it.estado === 'nuevo') return h('span', { class: 'pill ok' }, it.d.id ? 'Nuevo' : 'Nuevo (código BIO)');
        if (it.estado === 'igual') return h('span', { class: 'pill' }, 'Sin cambios');
        return h('span', null, h('span', { class: 'pill warn' }, 'Actualiza'), h('small', null, it.cambios.map((k) => ETIQ[k] || k).join(', ')));
      };
      const val = (it, k) => (it.p ? it.p[k] : it.d[k]);
      paso2.append(h('h3', { style: { marginTop: '6px' } }, 'Vista previa (primeros 10 renglones ya interpretados)'),
        h('div', { class: 'inv-prev' }, POS.ui.tabla([
          { t: 'Fila', clase: 'num', v: (it) => it.fila },
          { t: 'Código', v: (it) => h('span', { class: 'inv-cod' }, it.d.id || '—') },
          { t: 'Descripción', v: (it) => val(it, 'nombre') || '' },
          { t: 'Depto.', v: (it) => val(it, 'depto') || '' },
          { t: 'Costo', clase: 'num', v: (it) => (val(it, 'costo') != null ? POS.fmt(val(it, 'costo')) : '') },
          { t: 'Precio', clase: 'num', v: (it) => (val(it, 'precio') != null ? POS.fmt(val(it, 'precio')) : '') },
          { t: 'Mayoreo', clase: 'num', v: (it) => (n(val(it, 'mayoreo')) > 0 ? POS.fmt(val(it, 'mayoreo')) : '') },
          { t: 'Exist.', clase: 'num', v: (it) => (val(it, 'existencia') != null ? POS.fmtCant(n(val(it, 'existencia'))) : '') },
          { t: 'Mín.', clase: 'num', v: (it) => (val(it, 'minimo') != null ? POS.fmtCant(n(val(it, 'minimo'))) : '') },
          { t: 'Venta', v: (it) => { const p = it.p || {}; return p.granel ? 'Granel (' + (p.unidad || 'kg') + ')' : it.p ? 'Unidad' : ''; } },
          { t: 'Estado', v: est2 }
        ], prev, { vacio: 'No se encontraron productos debajo de los encabezados.' })));

      if (errores.length) {
        paso2.append(h('details', null, h('summary', null, 'Ver renglones con error (' + miles(errores.length) + '; no se importan)'),
          h('ul', null, errores.slice(0, 300).map((it) => h('li', null, 'Fila ' + it.fila + ': ' + it.motivo + (it.d.nombre ? ' — ' + it.d.nombre : it.d.id ? ' — ' + it.d.id : ''))))));
      }

      const total = c.nuevo + c.actualiza;
      const prog = h('progress', { class: 'inv-prog', max: 1, value: 0, hidden: true });
      const progTxt = h('div', { class: 'muted' });
      const btnImp = h('button', { type: 'button', class: 'primario', disabled: !total || falta.length > 0 }, total ? 'Importar ' + miles(total) + ' producto' + (total === 1 ? '' : 's') : 'Nada que importar');
      const btnCan = h('button', { type: 'button', onclick: () => m.cerrarSeguro() }, 'Cancelar');
      paso2.append(h('div', { class: 'inv-imp-pie' }, prog, progTxt, h('div', { class: 'acciones' }, btnCan, btnImp)));

      btnImp.addEventListener('click', async () => {
        if (ocupado) return;
        if (op.existencias && c.existencias) {
          const ok = await POS.ui.confirmar('Se reemplazará la existencia de ' + miles(c.existencias) + ' producto' + (c.existencias === 1 ? '' : 's') + ' que ya tienes, con la del archivo (queda registrado en el kardex). ¿Continuar?', { si: 'Sí, importar', titulo: 'Actualizar existencias' });
          if (!ok) return;
        }
        ocupado = true;
        btnImp.disabled = true; btnCan.disabled = true;
        for (const x of paso2.querySelectorAll('select, input')) x.disabled = true;
        inpArchivo.disabled = true;
        prog.hidden = false;
        const t0 = performance.now();
        try {
          const res = await aplicarImportacion(an.items, Object.assign({}, op), [...existentes.keys()], archivo, (hechos, de) => {
            prog.value = de ? hechos / de : 1;
            progTxt.textContent = 'Importando… ' + miles(hechos) + ' de ' + miles(de);
          });
          const seg = ((performance.now() - t0) / 1000).toFixed(1);
          ocupado = false;
          paso2.textContent = '';
          paso2.append(h('div', { class: 'tarjeta' },
            h('h3', null, 'Importación terminada'),
            h('p', null, miles(res.nuevos) + ' productos nuevos, ' + miles(res.actualizados) + ' actualizados, ' + miles(res.movimientos) + ' movimientos de existencia registrados' + (c.error ? ', ' + miles(c.error) + ' renglones con error no se importaron' : '') + '. (' + seg + ' s)'),
            h('p', { class: 'muted' }, 'Los productos se subirán a Google Sheets poco a poco cuando haya internet.')),
            notaMayoreo(res),
            h('div', { class: 'acciones' }, h('button', { type: 'button', class: 'primario', onclick: () => m.cerrar() }, 'Listo')));
          enfocar(paso2.querySelector('button.primario'), false);
          POS.ui.aviso('Importación lista: ' + miles(res.nuevos) + ' nuevos, ' + miles(res.actualizados) + ' actualizados', 'ok', 5000);
          m.resultado = res;
        } catch (e) {
          console.error(e);
          ocupado = false;
          btnCan.disabled = false;
          progTxt.textContent = '';
          progTxt.append(h('span', { class: 'err' }, 'Error al importar: ' + (e.message || e) + '. Lo que ya se guardó se queda; puedes volver a importar el mismo archivo y solo se aplicará lo que falte.'));
          POS.emit('producto-cambio');
        }
      });
    }
    // Si el archivo trae mayoreo pero no "mayoreo desde", ofrece ponerlo general a los importados con mayoreo.
    function notaMayoreo(res) {
      if (!mapeo.includes('mayoreo')) return null;
      const conMay = an.items.filter((it) => it.p && n(it.p.mayoreo) > 0 && !n(it.p.mayoreoDesde));
      if (!conMay.length) return null;
      const inp = numInp('', { placeholder: 'Ej. 6', style: { width: '110px' }, 'aria-label': 'Mayoreo desde general' });
      const msg = h('span', { class: 'muted' });
      const btn = h('button', { type: 'button', class: 'chico secundario' }, 'Aplicar a ' + miles(conMay.length) + ' productos');
      btn.addEventListener('click', async () => {
        const v = r2(inp.value);
        if (!(v > 0)) { msg.textContent = 'Escribe una cantidad mayor a cero.'; return inp.focus(); }
        btn.disabled = true; inp.disabled = true;
        const ids = new Set(res.ids || []);
        const lista = conMay.map((it) => it.d.id).filter((id) => id && ids.has(id));
        let hechos = 0;
        try {
          for (let k = 0; k < lista.length; k += LOTE) {
            const lote = lista.slice(k, k + LOTE);
            await POS.db.tx(['productos', 'outbox'], 'readwrite', async (t) => {
              const fecha = POS.ahora();
              for (const id of lote) {
                const q = await t.get('productos', id);
                if (!q || !(n(q.mayoreo) > 0) || n(q.mayoreoDesde) === v) continue;
                q.mayoreoDesde = v; q.actualizado = fecha;
                await t.put('productos', q);
                await POS.db.encolar('producto', q, t);
                hechos++;
              }
            });
            await ceder();
          }
        } catch (e) { msg.textContent = 'Error: ' + e.message; btn.disabled = false; inp.disabled = false; return; }
        POS.emit('producto-cambio');
        msg.textContent = 'Listo: mayoreo desde ' + POS.fmtCant(v) + ' en ' + miles(hechos) + ' productos.';
      });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); btn.click(); } });
      return h('div', { class: 'inv-aviso', style: { marginTop: '10px' } },
        h('p', { style: { margin: '0 0 6px' } }, "El mayoreo solo se aplica a clientes marcados como mayoreo. Si quieres que aplique por cantidad, captura 'Mayoreo desde' en cada producto o aquí:"),
        h('div', { class: 'inv-checks', style: { alignItems: 'center' } }, inp, btn, msg));
    }
    return m;
  }

  // ---------- Registro ----------
  POS.pantalla('inventario', { titulo: 'Inventario', tecla: 'F2', icono: '📦', montar, mostrar, atajos });
  POS.inventario = {
    editar, elegirProducto, entrada, ajustar, conteo, kardex, importar: importador, exportarCSV,
    // Para pruebas y para otros módulos:
    _imp: { detectarDecimales, numero, parseCSV, decodificar, detectarEncabezados, proponerMapeo, campoDeEncabezado, interpretar, analizar, combinar, aplicarImportacion, leerLibro, cargarXLSX, reservarCodigos }
  };
})();
