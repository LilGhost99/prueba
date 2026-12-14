// Corte de caja: turno (apertura con fondo), entradas/salidas de efectivo, corte, historial de ventas,
// cancelaciones, reportes por rango y cortes anteriores.
(() => {
  const POS = window.POS;
  const h = POS.h, r2 = POS.r2, fmt = POS.fmt, num = POS.num;
  const TOPE = '￿'; // límite superior para rangos de texto en índices
  const FORMAS = [['efectivo', 'Efectivo'], ['tarjeta', 'Tarjeta'], ['transferencia', 'Transferencia'], ['credito', 'Crédito']];
  const CLASES_SALIDA = [
    ['retiro', 'Retiro de efectivo (dueño / depósito al banco)'],
    ['proveedor', 'Pago a proveedor'],
    ['gasto', 'Gasto (luz, gasolina, comida, papelería…)'],
    ['otro', 'Otro']
  ];
  const DENOM = [[1000, 'b'], [500, 'b'], [200, 'b'], [100, 'b'], [50, 'b'], [20, 'b'], [10, 'm'], [5, 'm'], [2, 'm'], [1, 'm'], [0.5, 'm']];

  // ---------- Estilos ----------
  const CSS = `
.co-tabs{display:flex;gap:4px;background:#e6ece3;padding:4px;border-radius:12px;flex-wrap:wrap}
.co-tabs button{border:0;background:none;min-height:38px;color:var(--mut)}
.co-tabs button.on{background:#fff;color:var(--g);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.co-tabs kbd{margin-left:6px;font-weight:500}
.co-sec{display:flex;flex-direction:column;gap:12px}
.co-sec[hidden]{display:none}
.co-info{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.co-info .co-txt{margin-right:auto;font-size:15px}
.co-info kbd{margin-left:6px}
.co-banner{background:var(--warnbg);color:var(--warn);border:1px solid #f0d58f;border-radius:10px;padding:10px 14px;font-weight:600}
.co-turno{display:grid;grid-template-columns:minmax(300px,380px) 1fr;gap:12px;align-items:start}
.co-kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px}

.co-kpis7{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.co-kpis7 .co-kpi.fuerte b,.co-kpis7 .co-kpi b{font-size:22px}
.co-kpi{background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 14px}
.co-kpi small{display:block;color:var(--mut);font-size:13px;font-weight:600}
.co-kpi b{display:block;font-size:24px;font-variant-numeric:tabular-nums;line-height:1.25}
.co-kpi em{display:block;font-style:normal;font-size:12px;color:var(--mut)}
.co-kpi.fuerte{border-color:#c9e2c1;background:var(--gx)}
.co-kpi.fuerte b{font-size:30px;color:var(--g)}
.co-flujo{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
.co-flujo td{padding:6px 2px;border-bottom:1px solid #edf1eb}
.co-flujo td:last-child{text-align:right;white-space:nowrap;font-weight:600}
.co-flujo tr.tot td{border-top:2px solid var(--g);border-bottom:0;padding-top:10px;font-size:17px;font-weight:700;color:var(--g)}
.co-flujo tr.tot td:last-child{font-size:30px}
.co-flujo .menos td:last-child{color:var(--rojo)}
.co-fin{background:#eef4fb;color:#22508f;border:1px solid #cfdff3;border-radius:10px;padding:8px 12px;font-size:14px;font-weight:600;margin:8px 0 0}
.co-card-t{font-size:15px;margin:0 0 8px;color:var(--g)}
.co-cerrada{display:flex;flex-direction:column;align-items:center;gap:12px;padding:40px 20px;text-align:center}
.co-dif{font-size:22px;font-weight:700;padding:10px 14px;border-radius:10px;text-align:center}
.co-dif.ok{background:var(--okbg);color:var(--ok)}
.co-dif.sobra{background:#e3ecfa;color:#22508f}
.co-dif.falta{background:var(--rojobg);color:var(--rojo)}
.co-flujo tr.tot td.co-txt-ok,.co-flujo tr.tot td.co-txt-sobra,.co-flujo tr.tot td.co-txt-falta{font-size:22px}
.co-flujo tr.tot td.co-txt-sobra{color:#22508f}.co-flujo tr.tot td.co-txt-falta{color:var(--rojo)}
.co-txt-ok{color:var(--ok);font-weight:700}.co-txt-sobra{color:#22508f;font-weight:700}.co-txt-falta{color:var(--rojo);font-weight:700}
.co-monto{font-size:26px;font-weight:700;text-align:right;font-variant-numeric:tabular-nums}
.co-den{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px;margin-top:8px}
.co-den-f{display:grid;grid-template-columns:62px 80px 1fr;align-items:center;gap:6px;font-variant-numeric:tabular-nums}
.co-den-f span:first-child{font-weight:600}
.co-den-f input{min-height:34px;padding:4px 8px;text-align:right}
.co-den-f span:last-child{text-align:right;color:var(--mut)}
.co-den-h{grid-column:1/-1;font-size:12px;font-weight:700;color:var(--mut);text-transform:uppercase;margin-top:4px}
.co-modal-cols{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.co-cols2{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}
.co-barras{display:flex;flex-direction:column;gap:5px}
.co-bf{display:grid;grid-template-columns:130px 1fr 112px;gap:8px;align-items:center;font-size:14px}
.co-bf>span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.co-bf>span:last-child{text-align:right;font-variant-numeric:tabular-nums;font-weight:600}
.co-bt{background:#eef2ec;height:16px;border-radius:5px;overflow:hidden}
.co-br{height:100%;background:var(--g2);border-radius:5px}
.co-pp{display:inline-flex;gap:3px;flex-wrap:wrap}
.co-p-efectivo{background:var(--okbg)!important;color:var(--ok)!important}
.co-p-tarjeta{background:#e3ecfa!important;color:#22508f!important}
.co-p-transferencia{background:#efe6f8!important;color:#5b3290!important}
.co-p-credito{background:var(--warnbg)!important;color:var(--warn)!important}
.co-filtros{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap}
.co-filtros .campo{width:auto}
.co-filtros input,.co-filtros select{width:auto;min-width:140px}
.co-sec .tabla th.num,.co-tabla-chica th.num{text-align:right}
.co-cancelada td{color:var(--mut);text-decoration:line-through}
.co-cancelada td:last-child,.co-cancelada td:nth-last-child(2){text-decoration:none}
.co-det{display:grid;grid-template-columns:repeat(3,1fr);gap:4px 16px;margin-bottom:10px;font-size:14px}
.co-det b{display:block;font-size:12px;color:var(--mut)}
.co-tot-venta{display:flex;justify-content:flex-end;gap:24px;margin-top:10px;font-variant-numeric:tabular-nums}
.co-nota{font-size:13px;color:var(--mut);margin-top:6px}
.co-tabla-chica td,.co-tabla-chica th{padding:5px 8px;font-size:14px}
`;
  document.head.append(h('style', { id: 'co-estilos' }, CSS));

  // ---------- Utilidades locales ----------
  const aFecha = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const masDias = (s, n) => { const d = aFecha(s); d.setDate(d.getDate() + n); return POS.hoy(d); };
  const pad6 = (n) => String(n).padStart(6, '0');
  const utilidadItem = (it) => num(it.importe) - num(it.costo) * num(it.cant);
  const pct = (a, b) => (b > 0 ? (a / b) * 100 : 0);
  const fmtPct = (n) => (Math.round(n * 10) / 10).toLocaleString('es-MX') + ' %';
  const kpi = (titulo, valor, nota, clase) => h('div', { class: 'co-kpi' + (clase ? ' ' + clase : '') }, h('small', null, titulo), h('b', null, valor), nota ? h('em', null, nota) : null);
  const btnK = (texto, tecla, op) => h('button', op, texto, tecla ? h('kbd', null, tecla) : null);
  const difClase = (d) => (Math.abs(d) < 0.005 ? 'ok' : d > 0 ? 'sobra' : 'falta');
  const difTexto = (d) => (Math.abs(d) < 0.005 ? 'Cuadra exacto' : d > 0 ? 'Sobrante ' + fmt(d) : 'Faltante ' + fmt(-d));
  function pillsPago(pago) {
    const p = pago || {};
    return h('span', { class: 'co-pp' }, FORMAS.filter(([k]) => num(p[k]) > 0).map(([k, t]) => h('span', { class: 'pill co-p-' + k, title: fmt(p[k]) }, t)));
  }
  function barras(filas, op = {}) {
    // filas: [{t, v, nota}] — barras HTML con ancho en % del máximo.
    const max = Math.max(0, ...filas.map((f) => f.v));
    if (!filas.length) return h('div', { class: 'vacio' }, op.vacio || 'Sin datos');
    return h('div', { class: 'co-barras' }, filas.map((f) => h('div', { class: 'co-bf', title: f.t + ': ' + (op.fmt || fmt)(f.v) + (f.nota ? ' · ' + f.nota : '') },
      h('span', null, f.t),
      h('div', { class: 'co-bt' }, h('div', { class: 'co-br', style: { width: (max > 0 && f.v > 0 ? Math.max(0.5, (f.v / max) * 100) : 0).toFixed(1) + '%' } })),
      h('span', null, (op.fmt || fmt)(f.v)))));
  }
  const tarjeta = (titulo, ...hijos) => h('div', { class: 'tarjeta' }, titulo ? h('h3', { class: 'co-card-t' }, titulo) : null, ...hijos);

  // ---------- Cálculo del turno ----------
  // acc: POS.db o la envoltura t de una transacción (ambos tienen rango()).
  // Toma ventas/abonos/caja sin corteId desde el DÍA en que abrió el turno (no solo desde la hora):
  // así un abono o movimiento hecho entre un corte y la apertura del siguiente turno ese mismo día no se pierde.
  async function calcular(acc, ab) {
    let dia0 = String(ab.desde).slice(0, 10);
    // También desde el día del último corte cerrado: así entra lo que se registró con la caja cerrada
    // (p. ej. una devolución) aunque el turno se abra otro día.
    const uc = await ultimoCorteDia(acc);
    if (uc && uc < dia0) dia0 = uc;
    const [vs, as, cs] = await Promise.all([
      acc.rango('ventas', 'dia', dia0, TOPE),
      acc.rango('abonos', 'dia', dia0, TOPE),
      acc.rango('caja', 'dia', dia0, TOPE)
    ]);
    const R = {
      desde: ab.desde, fondo: r2(ab.fondo),
      ventas: { total: 0, efectivo: 0, tarjeta: 0, transferencia: 0, credito: 0, num: 0, canceladas: 0, canceladasTotal: 0 },
      abonos: { efectivo: 0, tarjeta: 0, transferencia: 0, total: 0, num: 0 },
      entradas: 0, salidas: 0, devoluciones: 0, utilidad: 0, costoSinCapturar: 0,
      movimientos: [], registros: { ventas: [], abonos: [], caja: [] }
    };
    for (const v of vs) {
      if (v.corteId) continue;
      R.registros.ventas.push(v);
      if (v.estado === 'cancelada') { R.ventas.canceladas++; R.ventas.canceladasTotal += num(v.total); continue; }
      R.ventas.num++;
      R.ventas.total += num(v.total);
      for (const [k] of FORMAS) R.ventas[k] += num(v.pago && v.pago[k]);
      for (const it of v.items || []) { R.utilidad += utilidadItem(it); if (!num(it.costo)) R.costoSinCapturar++; }
    }
    for (const a of as) {
      if (a.corteId) continue;
      R.registros.abonos.push(a);
      const f = ['efectivo', 'tarjeta', 'transferencia'].includes(a.forma) ? a.forma : 'efectivo';
      R.abonos[f] += num(a.monto); R.abonos.total += num(a.monto); R.abonos.num++;
    }
    for (const c of cs) {
      if (c.corteId) continue;
      R.registros.caja.push(c);
      if (c.tipo === 'entrada') R.entradas += num(c.monto); else R.salidas += num(c.monto);
      if (c.ventaId) R.devoluciones += num(c.devolucion);
    }
    R.movimientos = R.registros.caja.slice().sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
    for (const k of Object.keys(R.ventas)) R.ventas[k] = r2(R.ventas[k]);
    for (const k of Object.keys(R.abonos)) R.abonos[k] = r2(R.abonos[k]);
    R.entradas = r2(R.entradas); R.salidas = r2(R.salidas); R.devoluciones = r2(R.devoluciones); R.utilidad = r2(R.utilidad);
    R.esperado = r2(R.fondo + R.ventas.efectivo + R.abonos.efectivo + R.entradas - R.salidas);
    // Lo cobrado de verdad en el turno (base de caja / flujo): ventas pagadas con efectivo, tarjeta o transferencia
    // + abonos cobrados (cualquier forma) − devoluciones de ventas de cortes anteriores canceladas en este turno.
    // El crédito NO entra: todavía no se cobra; cuenta como ingreso cuando el cliente abona. Así no se cuenta dos veces.
    R.cobrado = r2(R.ventas.efectivo + R.ventas.tarjeta + R.ventas.transferencia + R.abonos.total - R.devoluciones);
    return R;
  }

  const abierto = () => POS.db.cfg('corteAbierto', null);

  // Día del último corte cerrado (config 'ultimoCorte'; si no está, se busca una vez en el store cortes).
  async function ultimoCorteDia(acc) {
    const r = await acc.get('config', 'ultimoCorte');
    if (r && r.value && r.value.dia) return r.value.dia;
    const cs = await acc.all('cortes');
    let d = '';
    for (const c of cs) if (c.dia > d) d = c.dia;
    return d || null;
  }

  // Texto de lo que se anota en Finanzas al cerrar el turno.
  function textoFinanzas(R, enviar) {
    if (!enviar) return 'No se anota en Finanzas (el envío del corte está desactivado en Ajustes).';
    const como = '(ventas de contado + abonos − devoluciones; el fiado se cuenta cuando lo abonan)';
    if (R.cobrado < 0) return 'Se anota en Finanzas como gasto: ' + fmt(-R.cobrado) + ' de devoluciones ' + como;
    return 'Se anota en Finanzas: ' + fmt(R.cobrado) + ' cobrado ' + como;
  }

  // ---------- Abrir caja ----------
  function modalAbrir(nota) {
    return new Promise((ok) => {
      (async () => {
        const def = await POS.db.cfg('ultimoFondo', 0);
        let r = false, ocupado = false;
        const inp = h('input', { type: 'text', inputmode: 'decimal', class: 'co-monto', value: String(r2(def || 0)), autofocus: true });
        const err = h('div', { class: 'err' });
        const aceptar = async () => {
          if (ocupado) return;
          const txt = inp.value.trim();
          const v = num(txt);
          if (!/\d/.test(txt) || v < 0) { err.textContent = 'Escribe el efectivo con que empieza la caja (puede ser 0).'; return; }
          ocupado = true;
          try {
            const ya = await abierto();
            if (!ya) {
              await POS.db.setCfg('corteAbierto', { desde: POS.ahora(), fondo: r2(v) });
              await POS.db.setCfg('ultimoFondo', r2(v));
              POS.ui.aviso('Caja abierta con fondo de ' + fmt(v));
            }
            r = true; m.cerrar();
            POS.emit('turno-cambio');
          } catch (e) { ocupado = false; err.textContent = 'No se pudo abrir la caja: ' + e.message; }
        };
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); aceptar(); } });
        inp.addEventListener('input', () => { err.textContent = ''; });
        const m = POS.ui.modal(h('div', null,
          nota ? h('p', { class: 'muted', style: { marginTop: 0 } }, nota) : null,
          h('p', { style: { marginTop: 0 } }, 'Cuenta el efectivo con que empieza la caja (fondo para dar cambio).'),
          POS.ui.campo('Fondo inicial', inp, 'Por defecto, el último fondo que se usó.'), err,
          h('div', { class: 'acciones' },
            h('button', { onclick: () => m.cerrar() }, 'Cancelar'),
            h('button', { class: 'primario', onclick: aceptar }, 'Abrir caja'))),
        { titulo: 'Abrir caja', ancho: '440px', alCerrar: () => ok(r) });
        setTimeout(() => { inp.focus(); inp.select(); }, 0);
      })().catch((e) => { console.error(e); ok(false); });
    });
  }

  let abriendo = null;
  const asegurarAbierto = () => {
    if (abriendo) return abriendo;
    abriendo = (async () => ((await abierto()) ? true : modalAbrir()))().finally(() => { abriendo = null; });
    return abriendo;
  };

  // ---------- Entradas y salidas de efectivo ----------
  async function modalMovimiento(tipo) {
    if (!(await asegurarAbierto())) return;
    const esSalida = tipo === 'salida';
    const monto = h('input', { type: 'text', inputmode: 'decimal', class: 'co-monto', placeholder: '0.00', autofocus: true });
    const concepto = h('input', { type: 'text', maxlength: '120', placeholder: esSalida ? 'Ej. Pago a Agroquímicos del Centro, factura 123' : 'Ej. Cambio que trajo el dueño' });
    const clase = h('select', null, CLASES_SALIDA.map(([k, t]) => h('option', { value: k }, t)));
    const chk = h('input', { type: 'checkbox', style: { width: '20px', minHeight: '20px' } });
    const chkAyuda = h('small', { class: 'muted', style: { display: 'block', marginLeft: '28px' } });
    const chkL = h('div', null, h('label', { style: { display: 'flex', gap: '8px', alignItems: 'center', marginTop: '10px' } }, chk, 'Registrar también en Finanzas como gasto'), chkAyuda);
    const ajustarChk = () => {
      const puede = ['proveedor', 'gasto'].includes(clase.value);
      // Pago a proveedor: desmarcada, porque la entrada de mercancía (inventario) ya anota la compra en Finanzas.
      chk.disabled = !puede; chk.checked = clase.value === 'gasto'; chkL.style.opacity = puede ? '1' : '.5';
      chkAyuda.textContent = clase.value === 'proveedor' ? 'Márcala solo si no registraste la entrada de mercancía.' : '';
    };
    clase.addEventListener('change', ajustarChk);
    ajustarChk();
    const err = h('div', { class: 'err' });
    let ocupado = false;
    const guardar = async () => {
      if (ocupado) return;
      const v = r2(num(monto.value));
      const c = concepto.value.trim();
      if (!(v > 0)) { err.textContent = 'Escribe un monto mayor a cero.'; monto.focus(); return; }
      if (!c) { err.textContent = 'Escribe el concepto (para qué es el dinero).'; concepto.focus(); return; }
      ocupado = true;
      try {
        if (esSalida) {
          const ab = await abierto();
          const R = ab ? await calcular(POS.db, ab) : null;
          if (R && v > R.esperado + 0.005 && !(await POS.ui.confirmar('La salida (' + fmt(v) + ') es mayor que el efectivo que debería haber en caja (' + fmt(R.esperado) + '). ¿Registrarla de todos modos?', { si: 'Sí, registrar' }))) { ocupado = false; return; }
        }
        const fecha = POS.ahora();
        const cl = esSalida ? clase.value : 'entrada';
        const reg = { dia: fecha.slice(0, 10), fecha, tipo, monto: v, concepto: c, clase: cl, corteId: null };
        const aFinanzas = esSalida && chk.checked && !chk.disabled;
        await POS.db.tx(['caja', 'outbox', 'config'], 'readwrite', async (t) => {
          reg.folio = await POS.db.folio('S', t); // 'S-000001': no se repite al reinstalar (va en el respaldo)
          reg.id = await t.put('caja', reg);
          if (aFinanzas) {
            await POS.db.encolar('finanzas', {
              clave: 'pos-' + reg.folio, fecha: reg.dia, tipo: 'gasto', monto: v,
              concepto: (cl === 'proveedor' ? 'Pago a proveedor: ' : 'Gasto: ') + c + ' (caja POS)'
            }, t);
          }
        });
        m.cerrar();
        POS.ui.aviso((esSalida ? 'Salida' : 'Entrada') + ' de ' + fmt(v) + ' registrada' + (aFinanzas ? ' (y enviada a Finanzas)' : ''));
        POS.emit('turno-cambio');
      } catch (e) { ocupado = false; err.textContent = 'No se pudo guardar: ' + e.message; }
    };
    for (const i of [monto, concepto]) i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); guardar(); } });
    const m = POS.ui.modal(h('div', null,
      h('p', { class: 'muted', style: { marginTop: 0 } }, esSalida
        ? 'Dinero que sale de la caja y que no es una venta: retiros, pagos a proveedores, gastos.'
        : 'Dinero que entra a la caja y que no es una venta ni un abono: por ejemplo, más cambio.'),
      h('div', { class: 'grid2' }, POS.ui.campo('Monto', monto), esSalida ? POS.ui.campo('Tipo de salida', clase) : h('span')),
      h('div', { style: { marginTop: '10px' } }, POS.ui.campo('Concepto', concepto)),
      esSalida ? chkL : null,
      err,
      h('div', { class: 'acciones' },
        h('button', { onclick: () => m.cerrar() }, 'Cancelar'),
        h('button', { class: 'primario', onclick: guardar }, esSalida ? 'Registrar salida' : 'Registrar entrada'))),
    { titulo: esSalida ? 'Salida de efectivo' : 'Entrada de efectivo', ancho: '560px' });
  }

  // ---------- Hacer corte ----------
  async function modalCorte() {
    const ab = await abierto();
    if (!ab) { POS.ui.aviso('No hay caja abierta.', 'info'); return; }
    // Se lee ANTES de abrir la transacción (dentro de la tx solo puede haber operaciones de t).
    const enviarFin = await POS.db.cfg('enviarCorteFinanzas', true);
    const R = await calcular(POS.db, ab);

    const contado = h('input', { type: 'text', inputmode: 'decimal', class: 'co-monto', placeholder: '0.00', autofocus: true });
    const nota = h('textarea', { placeholder: 'Opcional: por qué sobra o falta, quién hizo el corte…', maxlength: '300', style: { minHeight: '56px' } });
    const dif = h('div', { class: 'co-dif ok' }, 'Escribe el efectivo contado');
    const err = h('div', { class: 'err' });
    const cuentas = {};
    const subt = {};
    const den = h('div', { class: 'co-den', hidden: true });
    den.append(h('div', { class: 'co-den-h' }, 'Billetes'));
    const filas = (tipo) => DENOM.filter(([, t]) => t === tipo).map(([d]) => {
      const i = h('input', { type: 'text', inputmode: 'numeric', placeholder: '0', 'aria-label': 'Cantidad de ' + (tipo === 'b' ? 'billetes' : 'monedas') + ' de ' + fmt(d) });
      const s = h('span', null, '');
      cuentas[d] = i; subt[d] = s;
      i.addEventListener('input', sumarDen);
      i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); const l = Object.values(cuentas); const k = l.indexOf(i); (l[k + 1] || contado).focus(); } });
      return h('div', { class: 'co-den-f' }, h('span', null, d < 1 ? '50¢' : '$' + d), i, s);
    });
    den.append(...filas('b'), h('div', { class: 'co-den-h' }, 'Monedas'), ...filas('m'));
    function sumarDen() {
      let t = 0;
      for (const [d] of DENOM) {
        const n = Math.max(0, Math.floor(num(cuentas[d].value)));
        subt[d].textContent = n ? fmt(n * d) : '';
        t += n * d;
      }
      contado.value = String(r2(t));
      actualizar();
    }
    const btnDen = h('button', { class: 'secundario chico', type: 'button', onclick: () => { den.hidden = !den.hidden; btnDen.textContent = den.hidden ? 'Contar por billetes y monedas' : 'Ocultar conteo'; if (!den.hidden) cuentas[1000].focus(); } }, 'Contar por billetes y monedas');
    function actualizar() {
      err.textContent = '';
      if (!/\d/.test(contado.value)) { dif.className = 'co-dif ok'; dif.textContent = 'Escribe el efectivo contado'; return; }
      const d = r2(num(contado.value) - R.esperado);
      dif.className = 'co-dif ' + difClase(d);
      dif.textContent = difTexto(d);
    }
    contado.addEventListener('input', actualizar);
    contado.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); confirmar(); } });

    let ocupado = false;
    async function confirmar() {
      if (ocupado) return;
      if (!/\d/.test(contado.value) || num(contado.value) < 0) { err.textContent = 'Cuenta el efectivo de la caja y escribe el total (puede ser 0).'; contado.focus(); return; }
      ocupado = true; btnOk.disabled = true;
      try {
        const corte = await cerrarCaja(ab, r2(num(contado.value)), nota.value.trim(), enviarFin, leerDen());
        m.cerrar();
        POS.ui.aviso('Corte ' + corte.id + ' guardado. ' + difTexto(corte.diferencia), corte.diferencia < -0.005 ? 'error' : 'ok', 5000);
        try { if (POS.imprimir && POS.imprimir.corte) await POS.imprimir.corte(corte); } catch (e) { console.error(e); POS.ui.aviso('No se pudo imprimir el corte', 'error'); }
        if (await POS.ui.confirmar('Corte ' + corte.id + ' guardado. Debía haber ' + fmt(corte.esperado) + ' y se contaron ' + fmt(corte.contado) + ' (' + difTexto(corte.diferencia).toLowerCase() + '). ¿Abrir el siguiente turno ahora?', { titulo: 'Corte hecho', si: 'Abrir siguiente turno', no: 'Ahora no' })) await modalAbrir();
      } catch (e) {
        console.error(e);
        ocupado = false; btnOk.disabled = false;
        err.textContent = 'No se pudo hacer el corte: ' + e.message;
      }
    }
    function leerDen() {
      const o = {};
      for (const [d] of DENOM) { const n = Math.floor(num(cuentas[d].value)); if (n > 0) o[d] = n; }
      return Object.keys(o).length ? o : null;
    }
    const fila = (t, v, cl) => h('tr', { class: cl || null }, h('td', null, t), h('td', null, v));
    const btnOk = h('button', { class: 'primario', onclick: confirmar }, 'Cerrar caja y guardar corte');
    const m = POS.ui.modal(h('div', null,
      h('div', { class: 'co-modal-cols' },
        h('div', null,
          h('h3', { class: 'co-card-t' }, 'Efectivo que debe haber'),
          h('table', { class: 'co-flujo' }, h('tbody', null,
            fila('Fondo inicial', fmt(R.fondo)),
            fila('+ Ventas en efectivo', fmt(R.ventas.efectivo)),
            fila('+ Abonos en efectivo', fmt(R.abonos.efectivo)),
            fila('+ Entradas', fmt(R.entradas)),
            fila('− Salidas', fmt(R.salidas), 'menos'),
            fila('Esperado en caja', fmt(R.esperado), 'tot'))),
          h('p', { class: 'co-fin' }, textoFinanzas(R, enviarFin)),
          h('p', { class: 'co-nota' }, 'Turno desde ' + POS.fechaBonita(R.desde) + ' · ' + R.ventas.num + ' ventas · total vendido ' + fmt(R.ventas.total) +
            (R.ventas.canceladas ? ' · ' + R.ventas.canceladas + (R.ventas.canceladas === 1 ? ' cancelada' : ' canceladas') : ''))),
        h('div', null,
          POS.ui.campo('Efectivo contado', contado),
          h('div', { style: { margin: '8px 0' } }, btnDen),
          dif)),
      den,
      h('div', { style: { marginTop: '10px' } }, POS.ui.campo('Nota', nota)),
      err,
      h('div', { class: 'acciones' }, h('button', { onclick: () => m.cerrar() }, 'Cancelar'), btnOk)),
    { titulo: 'Hacer corte (cerrar caja)', ancho: '760px', fijo: true });
  }

  // Cierra el turno en UNA transacción. Recalcula dentro de la tx para incluir cualquier venta de último segundo.
  async function cerrarCaja(ab, contado, nota, enviarFin, denominaciones) {
    let corte;
    const caja = await POS.db.cfg('caja', 'Caja 1');
    await POS.db.tx(['ventas', 'abonos', 'caja', 'cortes', 'config', 'outbox'], 'readwrite', async (t) => {
      const cur = await t.get('config', 'corteAbierto');
      const abT = cur && cur.value;
      if (!abT || abT.desde !== ab.desde) throw new Error('Este turno ya se cerró (¿otra ventana?).');
      const S = await calcular(t, abT);
      const id = await POS.db.folio('K', t);
      const hasta = POS.ahora();
      corte = {
        id, dia: hasta.slice(0, 10), fecha: hasta, desde: abT.desde, hasta, caja,
        fondo: S.fondo,
        ventas: { total: S.ventas.total, efectivo: S.ventas.efectivo, tarjeta: S.ventas.tarjeta, transferencia: S.ventas.transferencia, credito: S.ventas.credito, num: S.ventas.num, canceladas: S.ventas.canceladas },
        abonos: { efectivo: S.abonos.efectivo, tarjeta: S.abonos.tarjeta, transferencia: S.abonos.transferencia },
        entradas: S.entradas, salidas: S.salidas,
        esperado: S.esperado, contado, diferencia: r2(contado - S.esperado), nota: nota || '',
        // extras (no rompen el modelo): utilidad bruta estimada, lo cobrado (base de Finanzas), devoluciones, detalle de caja y conteo
        utilidad: S.utilidad, cobrado: S.cobrado, devoluciones: S.devoluciones,
        // Detalle de caja (incluye devoluciones con ventaId): así viajan al conector dentro de la acción 'corte'.
        movimientosCaja: S.movimientos.map((c) => ({ folio: c.folio || '', fecha: c.fecha, tipo: c.tipo, clase: c.clase || '', monto: c.monto, concepto: c.concepto, ventaId: c.ventaId || '', devolucion: c.devolucion || 0 })),
        denominaciones: denominaciones || null
      };
      await t.put('cortes', corte);
      for (const v of S.registros.ventas) { v.corteId = id; await t.put('ventas', v); }
      for (const a of S.registros.abonos) { a.corteId = id; await t.put('abonos', a); }
      for (const c of S.registros.caja) { c.corteId = id; await t.put('caja', c); }
      await t.put('config', { key: 'corteAbierto', value: null });
      await t.put('config', { key: 'ultimoCorte', value: { id, dia: corte.dia, hasta } });
      await POS.db.encolar('corte', corte, t);
      // A Finanzas va lo COBRADO en el turno: ventas en efectivo + tarjeta + transferencia (no el crédito, que aún no
      // se cobra) + abonos cobrados en cualquier forma − devoluciones de ventas de cortes anteriores. Así el crédito se
      // cuenta una sola vez: cuando el cliente paga. Si las devoluciones superan lo cobrado (cobrado < 0), se anota
      // la diferencia como gasto para que la devolución no se pierda en Finanzas.
      if (enviarFin && S.cobrado > 0) {
        await POS.db.encolar('finanzas', { clave: 'pos-' + id, fecha: corte.dia, tipo: 'venta', monto: S.cobrado, concepto: 'Corte ' + id }, t);
      } else if (enviarFin && S.cobrado < 0) {
        await POS.db.encolar('finanzas', { clave: 'pos-' + id, fecha: corte.dia, tipo: 'gasto', monto: r2(-S.cobrado), concepto: 'Devoluciones ' + id }, t);
      }
    });
    POS.emit('turno-cambio');
    POS.emit('corte-hecho', corte);
    return corte;
  }

  // Si se cancela una venta que ya estaba en un corte cerrado, el dinero se devuelve del turno actual:
  // se registra una salida de efectivo (devolución) para que el siguiente corte cuadre.
  async function registrarDevolucion(v) {
    if (!v || !v.corteId || !v.pago) return;
    const ef = r2(v.pago.efectivo);
    const otro = r2(num(v.pago.tarjeta) + num(v.pago.transferencia));
    if (ef + otro <= 0) return;
    const fecha = POS.ahora();
    // Atómica: folio S y registro juntos; no duplica si ya existe una devolución de esa venta.
    // Viaja al conector dentro del 'corte' (salidas + movimientosCaja) y a Finanzas restando de lo cobrado
    // (o como gasto 'Devoluciones K-…' si el turno queda negativo). La cancelación en sí ya se encola en core.js.
    await POS.db.tx(['caja', 'config'], 'readwrite', async (t) => {
      const ya = (await t.rango('caja', 'dia', fecha.slice(0, 10), TOPE)).some((c) => c.ventaId === v.id);
      if (ya) return;
      const folio = await POS.db.folio('S', t);
      await t.put('caja', {
        folio, dia: fecha.slice(0, 10), fecha, tipo: 'salida', monto: ef, clase: 'devolucion',
        concepto: 'Devolución por cancelación de ' + v.id + (otro > 0 ? ' (tarjeta/transferencia ' + fmt(otro) + ', fuera de caja)' : ''),
        ventaId: v.id, devolucion: r2(ef + otro), corteId: null
      });
    });
  }

  // ---------- Detalle de venta ----------
  async function detalleVenta(v) {
    const p = v.pago || {};
    const util = r2((v.items || []).reduce((a, it) => a + utilidadItem(it), 0));
    const cuerpo = h('div', null,
      h('div', { class: 'co-det' },
        h('div', null, h('b', null, 'Fecha'), POS.fechaBonita(v.fecha)),
        h('div', null, h('b', null, 'Cliente'), v.clienteNombre || 'Público en general'),
        h('div', null, h('b', null, 'Estado'), v.estado === 'cancelada' ? h('span', { class: 'pill mal' }, 'Cancelada') : h('span', { class: 'pill ok' }, 'Vigente'),
          v.corteId ? h('span', { class: 'muted' }, ' · corte ' + v.corteId) : h('span', { class: 'muted' }, ' · turno abierto')),
        v.cotizacionId ? h('div', null, h('b', null, 'Cotización'), v.cotizacionId) : null,
        v.usuario ? h('div', null, h('b', null, 'Caja'), v.usuario) : null),
      POS.ui.tabla([
        { t: 'Cant.', v: (i) => POS.fmtCant(i.cant) + ' ' + (i.unidad || ''), clase: 'num' },
        { t: 'Producto', v: (i) => h('span', null, i.nombre, i.nivel && i.nivel !== 'menudeo' ? h('span', { class: 'pill', style: { marginLeft: '6px' } }, i.nivel) : null) },
        { t: 'Precio', v: (i) => fmt(i.precio), clase: 'num' },
        { t: 'Importe', v: (i) => fmt(i.importe), clase: 'num' }
      ], v.items || [], { clase: 'co-tabla-chica' }),
      h('div', { class: 'co-tot-venta' },
        h('div', null, FORMAS.filter(([k]) => num(p[k]) > 0).map(([k, t]) => h('div', null, t + ': ', h('b', null, fmt(p[k])))),
          num(p.cambio) > 0 ? h('div', { class: 'muted' }, 'Recibido ' + fmt(p.recibido) + ' · cambio ' + fmt(p.cambio)) : null),
        h('div', { style: { textAlign: 'right' } }, h('div', { class: 'muted' }, 'Total'), h('div', { style: { fontSize: '26px', fontWeight: 700 } }, fmt(v.total)),
          h('div', { class: 'muted', style: { fontSize: '13px' } }, 'Utilidad est. ' + fmt(util)))),
      v.nota ? h('p', { class: 'co-nota' }, 'Nota: ' + v.nota) : null,
      v.estado === 'cancelada' ? h('p', { class: 'co-nota error' }, 'Cancelada el ' + POS.fechaBonita(v.canceladaEn) + (v.motivo ? ' — motivo: ' + v.motivo : '')) : null,
      h('div', { class: 'acciones' },
        v.estado !== 'cancelada' ? h('button', { class: 'peligro', onclick: () => cancelarFlujo(v, m) }, 'Cancelar venta') : null,
        h('button', { onclick: () => reimprimir(v) }, 'Reimprimir ticket'),
        h('button', { class: 'primario', onclick: () => m.cerrar() }, 'Cerrar')));
    const m = POS.ui.modal(cuerpo, { titulo: 'Venta ' + v.id, ancho: '720px' });
  }

  async function reimprimir(v) {
    if (!(POS.imprimir && POS.imprimir.ticket)) { POS.ui.aviso('La impresión no está disponible', 'error'); return; }
    try { await POS.imprimir.ticket(v, { copia: true }); } catch (e) { POS.ui.aviso('No se pudo imprimir: ' + e.message, 'error'); }
  }

  async function cancelarFlujo(v, m) {
    const p = v.pago || {};
    const ef = r2(p.efectivo);
    let texto = '¿Cancelar la venta ' + v.id + ' por ' + fmt(v.total) + '? Se regresan las existencias al inventario';
    if (num(p.credito) > 0) texto += ' y se restan ' + fmt(p.credito) + ' del saldo de ' + (v.clienteNombre || 'el cliente');
    texto += '.';
    if (v.corteId) {
      texto += ' OJO: esta venta ya está en el corte ' + v.corteId + ' (cerrado). La cancelación afectará el SIGUIENTE corte' +
        (ef > 0 ? ': se registrará una salida de ' + fmt(ef) + ' de la caja como devolución.' : '.');
    } else if (ef > 0) texto += ' Devuelve ' + fmt(ef) + ' en efectivo al cliente.';
    if (!(await POS.ui.confirmar(texto, { titulo: 'Cancelar venta', si: 'Sí, cancelar venta', no: 'No', peligro: true }))) return;
    if (v.corteId && ef > 0 && !(await asegurarAbierto())) return;
    const motivo = await POS.ui.pedir('Motivo de la cancelación', { titulo: 'Cancelar ' + v.id, placeholder: 'Ej. el cliente devolvió el producto', si: 'Cancelar venta' });
    if (motivo == null) return;
    try {
      await POS.cancelarVenta(v.id, motivo);
      m && m.cerrar();
      POS.ui.aviso('Venta ' + v.id + ' cancelada');
    } catch (e) { POS.ui.aviso(e.message, 'error'); }
  }

  // ---------- Detalle de corte ----------
  function detalleCorte(c) {
    const fila = (t, v, cl) => h('tr', { class: cl || null }, h('td', null, t), h('td', null, v));
    const V = c.ventas || {}, A = c.abonos || {};
    const cuerpo = h('div', null,
      h('p', { class: 'muted', style: { marginTop: 0 } }, 'Turno del ' + POS.fechaBonita(c.desde) + ' al ' + POS.fechaBonita(c.hasta) + (c.caja ? ' · ' + c.caja : '')),
      h('div', { class: 'co-modal-cols' },
        h('div', null, h('h3', { class: 'co-card-t' }, 'Efectivo'),
          h('table', { class: 'co-flujo' }, h('tbody', null,
            fila('Fondo inicial', fmt(c.fondo)),
            fila('+ Ventas en efectivo', fmt(V.efectivo)),
            fila('+ Abonos en efectivo', fmt(A.efectivo)),
            fila('+ Entradas', fmt(c.entradas)),
            fila('− Salidas', fmt(c.salidas), 'menos'),
            fila('Esperado', fmt(c.esperado)),
            fila('Contado', fmt(c.contado)),
            h('tr', { class: 'tot' }, h('td', null, 'Diferencia'), h('td', { class: 'co-txt-' + difClase(c.diferencia) }, difTexto(c.diferencia)))))),
        h('div', null, h('h3', { class: 'co-card-t' }, 'Ventas'),
          h('table', { class: 'co-flujo' }, h('tbody', null,
            fila('Total vendido (' + (V.num || 0) + ' ventas)', fmt(V.total)),
            fila('Efectivo', fmt(V.efectivo)), fila('Tarjeta', fmt(V.tarjeta)), fila('Transferencia', fmt(V.transferencia)), fila('Crédito (fiado)', fmt(V.credito)),
            fila('Canceladas', String(V.canceladas || 0)),
            fila('Abonos tarjeta / transf.', fmt(num(A.tarjeta) + num(A.transferencia))),
            c.utilidad != null ? fila('Utilidad estimada', fmt(c.utilidad)) : null,
            c.cobrado != null ? fila('Cobrado (a Finanzas)', fmt(c.cobrado)) : null)))),
      (c.movimientosCaja || []).length ? h('div', { style: { marginTop: '10px' } }, h('h3', { class: 'co-card-t' }, 'Entradas y salidas'),
        POS.ui.tabla([
          { t: 'Hora', v: (x) => String(x.fecha).slice(11, 16) },
          { t: 'Tipo', v: (x) => h('span', { class: 'pill ' + (x.tipo === 'entrada' ? 'ok' : 'warn') }, x.tipo) },
          { t: 'Concepto', v: (x) => x.concepto },
          { t: 'Monto', v: (x) => fmt(x.monto), clase: 'num' }
        ], c.movimientosCaja, { clase: 'co-tabla-chica' })) : null,
      c.nota ? h('p', { class: 'co-nota' }, 'Nota: ' + c.nota) : null,
      h('div', { class: 'acciones' },
        h('button', { onclick: async () => { m.cerrar(); await irVentasDeCorte(c); } }, 'Ver ventas de este corte'),
        h('button', { onclick: async () => { if (!(POS.imprimir && POS.imprimir.corte)) return POS.ui.aviso('La impresión no está disponible', 'error'); try { await POS.imprimir.corte(c); } catch (e) { POS.ui.aviso(e.message, 'error'); } } }, 'Reimprimir corte'),
        h('button', { class: 'primario', onclick: () => m.cerrar() }, 'Cerrar')));
    const m = POS.ui.modal(cuerpo, { titulo: 'Corte ' + c.id, ancho: '760px' });
  }

  // ---------- Pantalla ----------
  const SECC = [['turno', 'Turno actual'], ['ventas', 'Ventas'], ['reportes', 'Reportes'], ['cortes', 'Cortes anteriores']];
  let raiz = null, seccion = 'turno';
  const els = {}, tabs = {};
  const sucio = { turno: true, ventas: true, reportes: true, cortes: true };
  const visible = () => POS.pantallaActual() === 'corte' && raiz && !raiz.hidden;

  function irSeccion(s) {
    seccion = s;
    for (const [k] of SECC) { els[k].hidden = k !== s; tabs[k].classList.toggle('on', k === s); }
    refrescar(s, true);
  }
  function refrescar(s, forzar) {
    if (!raiz) return;
    if (s && !forzar && !sucio[s]) return;
    sucio[s] = false;
    const f = { turno: pintarTurno, ventas: pintarVentas, reportes: pintarReportes, cortes: pintarCortes }[s];
    f && f().catch((e) => { console.error(e); POS.ui.aviso('Error: ' + e.message, 'error'); });
  }
  function marcar(...ss) {
    for (const s of ss) sucio[s] = true;
    if (visible() && sucio[seccion]) refrescar(seccion, true);
  }

  // ---- Turno actual ----
  let pintando = 0;
  async function pintarTurno() {
    const yo = ++pintando;
    const el = els.turno;
    const ab = await abierto();
    if (!ab) {
      if (yo !== pintando) return;
      el.textContent = '';
      const ult = (await POS.db.all('cortes')).sort((a, b) => (a.id < b.id ? 1 : -1))[0];
      el.append(tarjeta(null, h('div', { class: 'co-cerrada' },
        h('div', { style: { fontSize: '42px' } }, '🔒'),
        h('h2', null, 'La caja está cerrada'),
        h('p', { class: 'muted', style: { margin: 0 } }, 'Abre la caja con el fondo inicial para empezar a vender. Ventas también la abre al cobrar.'),
        ult ? h('p', { class: 'muted', style: { margin: 0 } }, 'Último corte: ' + ult.id + ' · ' + POS.fechaBonita(ult.fecha) + ' · ' + difTexto(ult.diferencia).toLowerCase()) : null,
        h('button', { class: 'primario', onclick: () => modalAbrir() }, 'Abrir caja'))));
      return;
    }
    const R = await calcular(POS.db, ab);
    const enviarFin = await POS.db.cfg('enviarCorteFinanzas', true);
    if (yo !== pintando) return;
    el.textContent = '';
    if (String(ab.desde).slice(0, 10) < POS.hoy()) {
      el.append(h('div', { class: 'co-banner' }, 'Este turno se abrió el ' + POS.fechaBonita(ab.desde) + ' y no se ha hecho el corte. Haz el corte para cerrar ese día y abre un turno nuevo.'));
    }
    el.append(h('div', { class: 'co-info' },
      h('span', { class: 'co-txt' }, 'Turno abierto desde ', h('b', null, POS.fechaBonita(ab.desde)), ' · fondo ' + fmt(R.fondo)),
      btnK('Entrada de efectivo', 'F6', { class: 'secundario', onclick: () => modalMovimiento('entrada') }),
      btnK('Salida de efectivo', 'F9', { class: 'secundario', onclick: () => modalMovimiento('salida') }),
      btnK('Hacer corte (cerrar caja)', 'F12', { class: 'primario', onclick: () => modalCorte() })));
    const fila = (t, v, cl) => h('tr', { class: cl || null }, h('td', null, t), h('td', null, v));
    const margen = pct(R.utilidad, R.ventas.total);
    el.append(h('div', { class: 'co-turno' },
      tarjeta('Efectivo en caja',
        h('table', { class: 'co-flujo' }, h('tbody', null,
          fila('Fondo inicial', fmt(R.fondo)),
          fila('+ Ventas en efectivo', fmt(R.ventas.efectivo)),
          fila('+ Abonos en efectivo', fmt(R.abonos.efectivo)),
          fila('+ Entradas', fmt(R.entradas)),
          fila('− Salidas', fmt(R.salidas), 'menos'),
          fila('Debe haber en caja', fmt(R.esperado), 'tot')))),
      h('div', { class: 'co-kpis' },
        kpi('Total vendido', fmt(R.ventas.total), R.ventas.num + ' venta' + (R.ventas.num === 1 ? '' : 's') + (R.ventas.canceladas ? ' · ' + R.ventas.canceladas + ' cancelada' + (R.ventas.canceladas === 1 ? '' : 's') : ''), 'fuerte'),
        kpi('Utilidad estimada', fmt(R.utilidad), 'margen ' + fmtPct(margen) + (R.costoSinCapturar ? ' · ' + R.costoSinCapturar + ' renglón(es) sin costo' : ''), 'fuerte'),
        kpi('Efectivo', fmt(R.ventas.efectivo), 'ya sin el cambio'),
        kpi('Tarjeta', fmt(R.ventas.tarjeta)),
        kpi('Transferencia', fmt(R.ventas.transferencia)),
        kpi('Crédito (fiado)', fmt(R.ventas.credito), 'por cobrar'),
        kpi('Abonos cobrados', fmt(R.abonos.total), R.abonos.num ? 'efectivo ' + fmt(R.abonos.efectivo) + ' · otros ' + fmt(R.abonos.tarjeta + R.abonos.transferencia) : 'sin abonos'),
        kpi('Ticket promedio', fmt(R.ventas.num ? R.ventas.total / R.ventas.num : 0)))));
    el.append(h('div', { class: 'co-fin' }, textoFinanzas(R, enviarFin)));
    el.append(tarjeta('Entradas y salidas de efectivo del turno',
      POS.ui.tabla([
        { t: 'Hora', v: (x) => POS.fechaBonita(x.fecha) },
        { t: 'Tipo', v: (x) => h('span', { class: 'pill ' + (x.tipo === 'entrada' ? 'ok' : 'warn') }, x.tipo === 'entrada' ? 'Entrada' : (CLASES_SALIDA.find(([k]) => k === x.clase) || [0, x.clase === 'devolucion' ? 'Devolución' : 'Salida'])[1].split(' (')[0]) },
        { t: 'Concepto', v: (x) => x.concepto },
        { t: 'Monto', v: (x) => (x.tipo === 'entrada' ? '+' : '−') + fmt(x.monto), clase: 'num' }
      ], R.movimientos, { vacio: 'Sin entradas ni salidas en este turno', clase: 'co-tabla-chica' })));
  }

  // ---- Ventas ----
  const VS = { modo: 'dia', d1: null, d2: null, filtro: 'todas' };
  let ventasUI = null;
  function construirVentas() {
    const modo = h('select', null, h('option', { value: 'dia' }, 'Un día'), h('option', { value: 'rango' }, 'Rango de fechas'));
    const d1 = h('input', { type: 'date', value: POS.hoy() });
    const d2 = h('input', { type: 'date', value: POS.hoy() });
    const c2 = POS.ui.campo('Hasta', d2);
    const filtro = h('select', null, h('option', { value: 'todas' }, 'Todas'), h('option', { value: 'ok' }, 'Solo vigentes'), h('option', { value: 'cancelada' }, 'Solo canceladas'));
    const folio = h('input', { type: 'search', placeholder: 'Folio, ej. 123 o V-000123', style: { minWidth: '210px' } });
    const resumen = h('div', { class: 'muted' });
    const lista = h('div');
    const ajustar = () => { c2.hidden = modo.value !== 'rango'; c2.style.display = modo.value !== 'rango' ? 'none' : ''; };
    const leer = () => { VS.modo = modo.value; VS.d1 = d1.value || POS.hoy(); VS.d2 = VS.modo === 'rango' ? (d2.value || VS.d1) : VS.d1; VS.filtro = filtro.value; pintarVentas(); };
    modo.addEventListener('change', () => { ajustar(); leer(); });
    for (const x of [d1, d2, filtro]) x.addEventListener('change', leer);
    folio.addEventListener('keydown', async (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const q = folio.value.trim().toUpperCase().replace(/\s/g, '');
      if (!q) return;
      const m = q.match(/^(?:V-?)?(\d+)$/);
      const id = m ? 'V-' + pad6(+m[1]) : q;
      const v = await POS.db.get('ventas', id);
      if (v) { folio.select(); detalleVenta(v); } else POS.ui.aviso('No existe la venta ' + id, 'error');
    });
    ajustar();
    els.ventas.append(
      h('div', { class: 'co-filtros' },
        POS.ui.campo('Ver', modo), POS.ui.campo('Fecha', d1), c2, POS.ui.campo('Estado', filtro),
        h('span', { style: { flex: 1 } }),
        POS.ui.campo('Buscar folio (Enter)', folio)),
      resumen, lista);
    ventasUI = { modo, d1, d2, filtro, folio, resumen, lista };
  }
  async function pintarVentas() {
    if (!ventasUI) construirVentas();
    const U = ventasUI;
    const d1 = VS.d1 || U.d1.value || POS.hoy();
    let d2 = VS.modo === 'rango' ? (VS.d2 || U.d2.value || d1) : d1;
    const [a, b] = d1 <= d2 ? [d1, d2] : [d2, d1];
    const todas = await POS.db.rango('ventas', 'dia', a, b);
    todas.sort((x, y) => (x.fecha < y.fecha ? 1 : x.fecha > y.fecha ? -1 : x.id < y.id ? 1 : -1));
    const filas = todas.filter((v) => VS.filtro === 'todas' || (VS.filtro === 'cancelada' ? v.estado === 'cancelada' : v.estado !== 'cancelada'));
    const ok = todas.filter((v) => v.estado !== 'cancelada');
    const tot = r2(ok.reduce((s, v) => s + num(v.total), 0));
    U.resumen.textContent = ok.length + ' venta' + (ok.length === 1 ? '' : 's') + ' vigente' + (ok.length === 1 ? '' : 's') + ' por ' + fmt(tot) +
      ' · ' + (todas.length - ok.length) + ' cancelada' + (todas.length - ok.length === 1 ? '' : 's') + (filas.length > 500 ? ' · mostrando las 500 más recientes' : '');
    const MUCHOS = a !== b;
    const t = POS.ui.tabla([
      { t: 'Folio', v: (v) => v.id },
      { t: MUCHOS ? 'Fecha' : 'Hora', v: (v) => (MUCHOS ? POS.fechaBonita(v.fecha) : String(v.fecha).slice(11, 16)) },
      { t: 'Cliente', v: (v) => v.clienteNombre || 'Público en general' },
      { t: 'Artículos', v: (v) => POS.fmtCant(v.articulos), clase: 'num' },
      { t: 'Total', v: (v) => fmt(v.total), clase: 'num' },
      { t: 'Forma de pago', v: (v) => pillsPago(v.pago) },
      { t: 'Estado', v: (v) => (v.estado === 'cancelada' ? h('span', { class: 'pill mal', title: v.motivo || '' }, 'Cancelada') : h('span', { class: 'pill ok' }, v.corteId ? 'En ' + v.corteId : 'Turno abierto')) }
    ], filas.slice(0, 500), { alClic: (v) => detalleVenta(v), vacio: 'No hay ventas en esas fechas' });
    for (const [i, tr] of [...t.tBodies[0].rows].entries()) if (filas[i] && filas[i].estado === 'cancelada') tr.classList.add('co-cancelada');
    U.lista.textContent = '';
    U.lista.append(t);
  }
  async function irVentasDeCorte(c) {
    if (!ventasUI) construirVentas();
    const a = String(c.desde).slice(0, 10), b = String(c.hasta).slice(0, 10);
    ventasUI.modo.value = 'rango'; ventasUI.d1.value = a; ventasUI.d2.value = b; ventasUI.filtro.value = 'todas';
    ventasUI.modo.dispatchEvent(new Event('change'));
    irSeccion('ventas');
  }

  // ---- Reportes ----
  const RS = { d1: POS.hoy(), d2: POS.hoy() };
  let repUI = null, repDatos = null;
  function atajoRango(k) {
    const hoy = POS.hoy();
    const d = aFecha(hoy);
    if (k === 'hoy') return [hoy, hoy];
    if (k === 'ayer') { const a = masDias(hoy, -1); return [a, a]; }
    if (k === 'semana') { const dow = (d.getDay() + 6) % 7; return [masDias(hoy, -dow), hoy]; } // semana de lunes a hoy
    if (k === 'mes') return [hoy.slice(0, 8) + '01', hoy];
    if (k === 'mespasado') { const ini = new Date(d.getFullYear(), d.getMonth() - 1, 1); const fin = new Date(d.getFullYear(), d.getMonth(), 0); return [POS.hoy(ini), POS.hoy(fin)]; }
    return [hoy, hoy];
  }
  function construirReportes() {
    const d1 = h('input', { type: 'date', value: RS.d1 });
    const d2 = h('input', { type: 'date', value: RS.d2 });
    const leer = () => { RS.d1 = d1.value || POS.hoy(); RS.d2 = d2.value || RS.d1; if (RS.d1 > RS.d2) [RS.d1, RS.d2] = [RS.d2, RS.d1]; pintarReportes(); };
    d1.addEventListener('change', leer); d2.addEventListener('change', leer);
    const at = [['hoy', 'Hoy'], ['ayer', 'Ayer'], ['semana', 'Esta semana'], ['mes', 'Este mes'], ['mespasado', 'Mes pasado']].map(([k, t]) =>
      h('button', { class: 'chico', onclick: () => { const [a, b] = atajoRango(k); d1.value = a; d2.value = b; leer(); } }, t));
    const cont = h('div', { class: 'co-sec' });
    els.reportes.append(
      h('div', { class: 'co-filtros' },
        POS.ui.campo('Desde', d1), POS.ui.campo('Hasta', d2),
        h('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', paddingBottom: '4px' } }, at),
        h('span', { style: { flex: 1 } }),
        h('button', { class: 'secundario', onclick: () => elegirExport() }, 'Exportar a CSV')),
      cont);
    repUI = { d1, d2, cont };
  }
  let repTurno = 0;
  async function pintarReportes() {
    if (!repUI) construirReportes();
    const yo = ++repTurno;
    const { d1, d2 } = RS;
    const [vs, abs, clientes, prods] = await Promise.all([
      POS.db.rango('ventas', 'dia', d1, d2), POS.db.rango('abonos', 'dia', d1, d2), POS.db.all('clientes'), POS.cacheProductos()
    ]);
    if (yo !== repTurno) return;
    const deptoDe = new Map(prods.map((p) => [p.id, p.depto || '']));
    const D = { total: 0, num: 0, util: 0, costo: 0, sinCosto: 0, canc: 0, cancTotal: 0, formas: { efectivo: 0, tarjeta: 0, transferencia: 0, credito: 0 }, dias: new Map(), prods: new Map(), deptos: new Map(), ventas: vs };
    for (const v of vs) {
      if (v.estado === 'cancelada') { D.canc++; D.cancTotal += num(v.total); continue; }
      D.num++; D.total += num(v.total);
      for (const k of Object.keys(D.formas)) D.formas[k] += num(v.pago && v.pago[k]);
      D.dias.set(v.dia, (D.dias.get(v.dia) || 0) + num(v.total));
      for (const it of v.items || []) {
        const u = utilidadItem(it);
        D.util += u; D.costo += num(it.costo) * num(it.cant);
        if (!num(it.costo)) D.sinCosto++;
        const p = D.prods.get(it.id) || { id: it.id, nombre: it.nombre, unidad: it.unidad || 'pza', cant: 0, importe: 0, util: 0, costo: 0 };
        p.cant += num(it.cant); p.importe += num(it.importe); p.util += u; p.costo += num(it.costo) * num(it.cant);
        D.prods.set(it.id, p);
        const dp = deptoDe.get(it.id) || 'Sin departamento';
        D.deptos.set(dp, (D.deptos.get(dp) || 0) + num(it.importe));
      }
    }
    const abonosTot = r2(abs.reduce((s, a) => s + num(a.monto), 0));
    const conSaldo = clientes.filter((c) => num(c.saldo) > 0.005);
    const porCobrar = r2(conSaldo.reduce((s, c) => s + num(c.saldo), 0));
    repDatos = D;
    const margen = pct(D.util, D.total);
    const C = repUI.cont;
    C.textContent = '';
    C.append(h('div', { class: 'co-kpis co-kpis7' },
      kpi('Total vendido', fmt(D.total), d1 === d2 ? POS.fechaBonita(d1) : POS.fechaBonita(d1) + ' – ' + POS.fechaBonita(d2), 'fuerte'),
      kpi('Utilidad bruta', fmt(D.util), 'precio − costo', 'fuerte'),
      kpi('Margen', fmtPct(margen), D.sinCosto ? D.sinCosto + ' renglón(es) sin costo capturado: la utilidad sale inflada' : 'sobre lo vendido'),
      kpi('Número de ventas', String(D.num), D.canc ? D.canc + ' cancelada(s) por ' + fmt(D.cancTotal) : 'sin cancelaciones'),
      kpi('Ticket promedio', fmt(D.num ? D.total / D.num : 0)),
      kpi('Abonos cobrados', fmt(abonosTot), abs.length + ' abono(s) en el periodo'),
      kpi('Cuentas por cobrar', fmt(porCobrar), conSaldo.length + ' cliente(s) con saldo · al día de hoy')));
    // Ventas por día (o por mes si el rango es largo)
    const dias = [];
    const largo = (aFecha(d2) - aFecha(d1)) / 864e5 > 62;
    if (largo) {
      const porMes = new Map();
      for (const [d, v] of D.dias) porMes.set(d.slice(0, 7), (porMes.get(d.slice(0, 7)) || 0) + v);
      const M = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
      for (const k of [...porMes.keys()].sort()) dias.push({ t: M[+k.slice(5) - 1] + ' ' + k.slice(0, 4), v: r2(porMes.get(k)) });
    } else {
      const DS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
      for (let d = d1; d <= d2; d = masDias(d, 1)) dias.push({ t: DS[aFecha(d).getDay()] + ' ' + POS.fechaBonita(d), v: r2(D.dias.get(d) || 0) });
    }
    const formas = FORMAS.map(([k, t]) => ({ t, v: r2(D.formas[k]), nota: fmtPct(pct(D.formas[k], D.total)) }));
    const deptos = [...D.deptos].map(([t, v]) => ({ t, v: r2(v) })).sort((a, b) => b.v - a.v);
    const prods20 = (campo) => [...D.prods.values()].sort((a, b) => b[campo] - a[campo]).slice(0, 20);
    const tablaProd = (lista, campo) => POS.ui.tabla([
      { t: '#', v: (p, i) => String(i + 1), clase: 'num' },
      { t: 'Producto', v: (p) => p.nombre },
      { t: 'Cantidad', v: (p) => POS.fmtCant(p.cant) + ' ' + p.unidad, clase: 'num' },
      { t: 'Importe', v: (p) => fmt(p.importe), clase: 'num' },
      { t: 'Utilidad', v: (p) => fmt(p.util), clase: 'num' }
    ], lista, { vacio: 'Sin ventas', clase: 'co-tabla-chica' });
    C.append(
      h('div', { class: 'co-cols2' },
        tarjeta('Ventas por forma de pago', barras(formas)),
        tarjeta('Ventas por departamento', barras(deptos, { vacio: 'Sin ventas' }))),
      tarjeta(largo ? 'Ventas por mes' : 'Ventas por día', barras(dias, { vacio: 'Sin ventas' })),
      h('div', { class: 'co-cols2' },
        tarjeta('Top 20 productos por importe', tablaProd(prods20('importe'))),
        tarjeta('Top 20 productos por cantidad', tablaProd(prods20('cant')))));
  }

  // ---- CSV ----
  function csvCampo(v, texto) {
    if (v == null) return '';
    let s = String(v);
    if (texto && /^[=+\-@\t\r]/.test(s)) s = "'" + s; // evita que Excel lo tome como fórmula
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function descargarCSV(nombre, cab, filas) {
    const lineas = [cab.map((c) => csvCampo(c, true)).join(',')];
    for (const f of filas) lineas.push(f.map((x) => csvCampo(x, typeof x === 'string')).join(','));
    const blob = new Blob(['﻿' + lineas.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: nombre, style: { display: 'none' } });
    document.body.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 2000);
  }
  function elegirExport() {
    if (!repDatos) return;
    const m = POS.ui.modal(h('div', null,
      h('p', { style: { marginTop: 0 } }, 'Periodo: ' + POS.fechaBonita(RS.d1) + (RS.d1 !== RS.d2 ? ' a ' + POS.fechaBonita(RS.d2) : '') + '. Se abre en Excel.'),
      h('div', { class: 'acciones', style: { justifyContent: 'stretch' } },
        h('button', { class: 'primario', style: { flex: 1 }, onclick: () => { exportarVentas(); m.cerrar(); } }, 'Ventas (una fila por venta)'),
        h('button', { class: 'secundario', style: { flex: 1 }, onclick: () => { exportarProductos(); m.cerrar(); } }, 'Productos vendidos'))),
    { titulo: 'Exportar a CSV', ancho: '480px' });
  }
  const nombreArchivo = (base) => base + '_' + RS.d1 + (RS.d1 !== RS.d2 ? '_a_' + RS.d2 : '') + '.csv';
  function exportarVentas() {
    if (!repDatos) return;
    const filas = repDatos.ventas.slice().sort((a, b) => (a.fecha < b.fecha ? -1 : 1)).map((v) => {
      const costo = r2((v.items || []).reduce((s, it) => s + num(it.costo) * num(it.cant), 0));
      const p = v.pago || {};
      return [v.id, v.fecha, v.dia, v.clienteNombre || 'Público en general', r2(v.articulos), r2(v.total), r2(p.efectivo), r2(p.tarjeta), r2(p.transferencia), r2(p.credito),
        costo, r2(num(v.total) - costo), v.estado === 'cancelada' ? 'Cancelada' : 'Vigente', v.motivo || '', v.corteId || '', v.usuario || ''];
    });
    descargarCSV(nombreArchivo('ventas'), ['Folio', 'Fecha', 'Día', 'Cliente', 'Artículos', 'Total', 'Efectivo', 'Tarjeta', 'Transferencia', 'Crédito', 'Costo', 'Utilidad', 'Estado', 'Motivo cancelación', 'Corte', 'Caja'], filas);
  }
  async function exportarProductos() {
    if (!repDatos) return;
    const prods = await POS.cacheProductos();
    const dep = new Map(prods.map((p) => [p.id, p.depto || '']));
    const filas = [...repDatos.prods.values()].sort((a, b) => b.importe - a.importe).map((p) =>
      [p.id, p.nombre, dep.get(p.id) || '', p.unidad, r2(p.cant), r2(p.importe), r2(p.costo), r2(p.util), p.importe > 0 ? r2(pct(p.util, p.importe)) : 0]);
    descargarCSV(nombreArchivo('productos_vendidos'), ['Código', 'Producto', 'Departamento', 'Unidad', 'Cantidad', 'Importe', 'Costo', 'Utilidad', 'Margen %'], filas);
  }

  // ---- Cortes anteriores ----
  async function pintarCortes() {
    const lista = (await POS.db.all('cortes')).sort((a, b) => (a.id < b.id ? 1 : -1));
    const el = els.cortes;
    el.textContent = '';
    const falt = r2(lista.reduce((s, c) => s + Math.min(0, num(c.diferencia)), 0));
    el.append(h('div', { class: 'muted' }, lista.length + ' corte(s)' + (lista.length ? ' · faltantes acumulados ' + fmt(-falt) : '')),
      POS.ui.tabla([
        { t: 'Folio', v: (c) => c.id },
        { t: 'Fecha', v: (c) => POS.fechaBonita(c.fecha) },
        { t: 'Turno desde', v: (c) => POS.fechaBonita(c.desde) },
        { t: 'Vendido', v: (c) => fmt(c.ventas && c.ventas.total), clase: 'num' },
        { t: 'Esperado', v: (c) => fmt(c.esperado), clase: 'num' },
        { t: 'Contado', v: (c) => fmt(c.contado), clase: 'num' },
        { t: 'Diferencia', v: (c) => h('span', { class: 'co-txt-' + difClase(c.diferencia) }, Math.abs(c.diferencia) < 0.005 ? '$0.00' : (c.diferencia > 0 ? '+' : '−') + fmt(Math.abs(c.diferencia))), clase: 'num' }
      ], lista, { alClic: (c) => detalleCorte(c), vacio: 'Todavía no hay cortes' }));
  }

  // ---------- Registro ----------
  POS.pantalla('corte', {
    titulo: 'Corte y reportes', tecla: 'F7', icono: '📊',
    montar(el) {
      raiz = el;
      const barTabs = h('div', { class: 'co-tabs', role: 'tablist' });
      SECC.forEach(([k, t], i) => {
        tabs[k] = h('button', { role: 'tab', onclick: () => irSeccion(k), title: t + ' (Alt+' + (i + 1) + ')' }, t, h('kbd', null, 'Alt+' + (i + 1)));
        barTabs.append(tabs[k]);
        els[k] = h('div', { class: 'co-sec', hidden: true });
      });
      el.append(h('div', { class: 'barra' }, h('h1', null, 'Corte y reportes'), barTabs), ...SECC.map(([k]) => els[k]));
    },
    mostrar() { irSeccion(seccion); },
    atajos(e) {
      if (e.altKey && /^[1-4]$/.test(e.key)) { irSeccion(SECC[+e.key - 1][0]); return true; }
      if (seccion === 'turno') {
        if (e.key === 'F6') { modalMovimiento('entrada'); return true; }
        if (e.key === 'F9') { modalMovimiento('salida'); return true; }
        if (e.key === 'F12') { modalCorte(); return true; }
      }
      return false;
    }
  });

  // ---------- Eventos ----------
  POS.on('venta-hecha', () => marcar('turno', 'ventas', 'reportes'));
  POS.on('venta-cancelada', (v) => {
    registrarDevolucion(v).catch((e) => console.error(e)).finally(() => { POS.emit('turno-cambio'); marcar('turno', 'ventas', 'reportes'); });
  });
  POS.on('turno-cambio', () => marcar('turno', 'ventas'));
  POS.on('corte-hecho', () => marcar('turno', 'ventas', 'cortes'));
  POS.on('cliente-cambio', () => marcar('reportes', 'turno'));
  POS.on('listo', async () => {
    try {
      const ab = await abierto();
      if (ab && String(ab.desde).slice(0, 10) < POS.hoy()) {
        POS.ui.aviso('Hay un turno de caja abierto desde el ' + POS.fechaBonita(ab.desde) + '. Haz el corte pendiente en Corte y reportes (F7).', 'info', 12000);
      }
    } catch (e) { console.error(e); }
  });

  // ---------- Interfaz pública ----------
  POS.corte = {
    asegurarAbierto,
    // Resumen del turno abierto (o null si la caja está cerrada):
    // {desde, fondo, ventas:{total,efectivo,tarjeta,transferencia,credito,num,canceladas,canceladasTotal},
    //  abonos:{efectivo,tarjeta,transferencia,total,num}, entradas, salidas, devoluciones, utilidad, esperado, cobrado, movimientos, registros}
    turno: async () => { const ab = await abierto(); return ab ? calcular(POS.db, ab) : null; },
    abrir: () => modalAbrir(),
    hacerCorte: () => modalCorte(),
    entrada: () => modalMovimiento('entrada'),
    salida: () => modalMovimiento('salida')
  };
})();
