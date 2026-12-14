// Clientes: lista, alta/edición, crédito (fiado), abonos, estado de cuenta y precios especiales.
// Expone POS.clientes.{elegir, abonar, ficha, editar, estadoCuenta, calcularEstado, todos}.
(() => {
  const POS = window.POS;
  const h = POS.h;

  // ---------- Estilos propios (prefijo cl-) ----------
  const css = `
.cl-resumen{display:flex;gap:10px;flex-wrap:wrap}
.cl-res{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 16px;display:flex;flex-direction:column;gap:2px;min-width:170px}
.cl-res b{font-size:24px;font-variant-numeric:tabular-nums;line-height:1.1}
.cl-res small{color:var(--mut);font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.02em}
.cl-res.cl-cobrar b{color:var(--rojo)}
.cl-buscar{width:340px}
.cl-chk{display:flex;align-items:center;gap:6px;font-weight:600;white-space:nowrap}
.cl-chk input{width:18px;min-height:18px;height:18px;margin:0}
.cl-orden{width:auto}
.cl-lista{flex:1;overflow:auto;padding:0;min-height:120px}
.cl-lista .tabla td{padding:6px 10px}
.cl-nom{font-weight:600}
.cl-sub{display:block;font-size:12px;color:var(--mut);font-weight:400}
.cl-rojo{color:var(--rojo);font-weight:700}
.cl-verde{color:var(--ok);font-weight:700}
.cl-pie{font-size:12px;color:var(--mut);padding:6px 10px}
.cl-ficha-cab{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:12px}
.cl-ficha-cab h3{font-size:20px;margin-right:auto}
.cl-ficha-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:12px}
.cl-datos{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:14px;align-content:start}
.cl-datos dt{color:var(--mut);font-weight:600}
.cl-datos dd{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
.cl-saldo{text-align:right}
.cl-saldo small{display:block;color:var(--mut);font-weight:600}
.cl-saldo .grande{margin:4px 0 6px}
.cl-saldo .grande.cl-rojo{color:var(--rojo)}
.cl-sec{margin-top:16px}
.cl-sec-cab{display:flex;align-items:center;gap:8px;margin-bottom:8px}
.cl-sec-cab h3{margin-right:auto}
.cl-precio-in{width:110px;min-height:34px;padding:4px 8px;text-align:right}
.cl-elegir-lista{max-height:52vh;overflow:auto;border:1px solid var(--line);border-radius:var(--r);margin-top:8px}
.cl-op{display:flex;align-items:center;gap:10px;padding:8px 12px;border-bottom:1px solid #edf1eb;cursor:pointer}
.cl-op:last-child{border-bottom:0}
.cl-op.sel{background:var(--gx);box-shadow:inset 4px 0 0 var(--g)}
.cl-op .cl-op-n{flex:1;min-width:0}
.cl-op .cl-op-n b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cl-op .num{font-weight:700}
.cl-ayuda{font-size:12px;color:var(--mut);margin-top:6px}
.cl-ayuda kbd{background:#eef2ec}
.cl-aviso{background:var(--warnbg);color:var(--warn);border-radius:8px;padding:6px 10px;font-size:13px;margin-bottom:8px}
.cl-edo{max-height:56vh;overflow:auto;border:1px solid var(--line);border-radius:var(--r)}
.cl-edo .tabla td{font-size:14px}
.cl-edo tr.cl-ini td{background:#f7f9f5;font-style:italic}
.cl-edo td:first-child{white-space:nowrap}
.cl-abono-info{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:12px}
.cl-monto{font-size:26px;font-weight:700;text-align:right;min-height:52px}
.cl-despues{font-size:14px;color:var(--mut);margin-top:8px;text-align:right}
.cl-fila-monto{display:flex;gap:8px;align-items:stretch}
.cl-fila-monto button{white-space:nowrap}
.cl-btn-k kbd{margin-left:6px}
button.primario.cl-btn-k kbd{background:rgba(255,255,255,.2)}
`;
  document.head.append(h('style', { id: 'cl-estilos' }, css));

  // ---------- Datos ----------
  let cache = null;
  const todos = async () => { if (!cache) cache = await POS.db.all('clientes'); return cache; };
  const refrescadores = new Set();
  POS.on('cliente-cambio', () => {
    cache = null;
    for (const f of [...refrescadores]) { try { Promise.resolve(f()).catch((e) => console.error(e)); } catch (e) { console.error(e); } }
  });

  const idDeFolio = (f) => 'CL-' + String(parseInt(String(f).replace(/\D/g, ''), 10) || 0).padStart(4, '0');
  const saldoDe = (c) => POS.r2(POS.num(c && c.saldo));
  const limiteDe = (c) => POS.r2(POS.num(c && c.limite));
  // Rojo: debe y no tiene crédito, o tiene límite (>0) y lo rebasa. Límite 0 = sin límite.
  const excede = (c) => { const s = saldoDe(c); if (s <= 0.005) return false; if (!c.credito) return true; const l = limiteDe(c); return l > 0 && s > l + 0.005; };
  const disponible = (c) => { if (!c.credito) return null; const l = limiteDe(c); return l > 0 ? POS.r2(l - saldoDe(c)) : Infinity; };
  const textoLimite = (c) => !c.credito ? '—' : (limiteDe(c) > 0 ? POS.fmt(limiteDe(c)) : 'Sin límite');
  const nivelTxt = (c) => (c.nivel === 'mayoreo' ? 'Mayoreo' : 'Menudeo');

  const textoBusq = new WeakMap();
  function hayEn(c) {
    let t = textoBusq.get(c);
    if (!t) {
      const tel = String(c.telefono || '');
      t = POS.norm([c.nombre, c.rfc, c.id, tel, tel.replace(/\D/g, '')].join(' '));
      textoBusq.set(c, t);
    }
    return t;
  }
  // Filtra y ordena: primero los que empiezan con el texto, luego alfabético.
  function filtrar(lista, texto, op = {}) {
    const pal = POS.norm(texto).split(/\s+/).filter(Boolean);
    const dig = String(texto || '').replace(/\D/g, '');
    const q = POS.norm(texto);
    let res = lista.filter((c) => {
      if (c.activo === false) return false;
      if (op.soloCredito && !c.credito) return false;
      if (op.conSaldo && saldoDe(c) <= 0.005) return false;
      if (!pal.length) return true;
      const t = hayEn(c);
      if (pal.every((w) => t.includes(w))) return true;
      return dig.length >= 3 && String(c.telefono || '').replace(/\D/g, '').includes(dig);
    });
    const porNombre = (a, b) => String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es', { sensitivity: 'base' });
    if (op.orden === 'saldo') res.sort((a, b) => saldoDe(b) - saldoDe(a) || porNombre(a, b));
    else if (q) {
      const pref = (c) => (POS.norm(c.nombre).startsWith(q) ? 0 : 1);
      res.sort((a, b) => pref(a) - pref(b) || porNombre(a, b));
    } else res.sort(porNombre);
    return res;
  }

  const enCampo = (el) => !!el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
  const btnK = (texto, tecla, attrs = {}) => h('button', Object.assign({}, attrs, { class: 'cl-btn-k' + (attrs.class ? ' ' + attrs.class : '') }), texto, tecla ? h('kbd', null, tecla) : null);
  // POS.ui.modal enfoca el primer elemento en orden del documento (suele ser la ×); enfocamos a mano.
  const enfocar = (n) => setTimeout(() => { if (n && n.isConnected) { n.focus(); n.select && n.tagName === 'INPUT' && n.select(); } }, 0);

  async function imprimirSeguro(fn, ...args) {
    try { await fn(...args); } catch (e) { console.error(e); POS.ui.aviso('No se pudo imprimir: ' + (e.message || e), 'error'); }
  }

  // ---------- Alta / edición ----------
  // editar(id|null, {nombre}) → Promise<cliente|null>
  async function editar(idOCliente, pre = {}) {
    const id = idOCliente && typeof idOCliente === 'object' ? idOCliente.id : idOCliente;
    const actual = id ? await POS.db.get('clientes', id) : null;
    if (id && !actual) { POS.ui.aviso('No existe el cliente ' + id, 'error'); return null; }
    const esNuevo = !actual;
    const v = actual || { nombre: pre.nombre || '', telefono: '', rfc: '', direccion: '', notas: '', nivel: 'menudeo', credito: false, limite: 0 };

    return new Promise((resolver) => {
      let resultado = null;
      const f = {
        nombre: h('input', { value: v.nombre || '', maxlength: 120, autofocus: true, autocomplete: 'off' }),
        telefono: h('input', { value: v.telefono || '', type: 'tel', maxlength: 40, autocomplete: 'off' }),
        rfc: h('input', { value: v.rfc || '', maxlength: 13, autocomplete: 'off', style: { textTransform: 'uppercase' } }),
        direccion: h('input', { value: v.direccion || '', maxlength: 200, autocomplete: 'off' }),
        notas: h('textarea', { maxlength: 1000 }, v.notas || ''),
        nivel: h('select', null,
          h('option', { value: 'menudeo', selected: v.nivel !== 'mayoreo' }, 'Menudeo (precio normal)'),
          h('option', { value: 'mayoreo', selected: v.nivel === 'mayoreo' }, 'Mayoreo (siempre precio de mayoreo)')),
        credito: h('input', { type: 'checkbox', checked: !!v.credito }),
        limite: h('input', { value: v.limite ? String(v.limite) : '', inputmode: 'decimal', placeholder: '0 = sin límite', autocomplete: 'off' }),
        saldoIni: esNuevo ? h('input', { value: '', inputmode: 'decimal', placeholder: '0.00', autocomplete: 'off' }) : null
      };
      const syncCredito = () => { f.limite.disabled = !f.credito.checked; };
      f.credito.addEventListener('change', syncCredito);
      syncCredito();
      const err = h('div', { class: 'err' });
      const bGuardar = btnK(esNuevo ? 'Guardar cliente' : 'Guardar cambios', 'Ctrl+Enter', { class: 'primario', onclick: () => guardar() });

      const cuerpo = h('div', null,
        h('div', { class: 'grid2' },
          h('div', { style: { gridColumn: '1 / -1' } }, POS.ui.campo('Nombre *', f.nombre)),
          POS.ui.campo('Teléfono', f.telefono),
          POS.ui.campo('RFC', f.rfc),
          h('div', { style: { gridColumn: '1 / -1' } }, POS.ui.campo('Dirección', f.direccion)),
          POS.ui.campo('Nivel de precio', f.nivel),
          h('div', null,
            h('label', { class: 'cl-chk', style: { minHeight: '40px', marginTop: '18px' } }, f.credito, 'Le damos crédito (fiado)')),
          POS.ui.campo('Límite de crédito', f.limite, 'Deja 0 para no poner límite.'),
          esNuevo ? POS.ui.campo('Saldo que ya debe (de eleventa)', f.saldoIni, 'Opcional. Para pasar deudas que ya existen.') : h('div'),
          h('div', { style: { gridColumn: '1 / -1' } }, POS.ui.campo('Notas', f.notas))),
        err,
        h('div', { class: 'acciones' }, h('button', { onclick: () => m.cerrar() }, 'Cancelar'), bGuardar));

      cuerpo.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && (e.ctrlKey || (e.target.tagName === 'INPUT' && e.target.type !== 'checkbox'))) { e.preventDefault(); e.stopPropagation(); guardar(); }
      });
      cuerpo.addEventListener('input', () => { err.textContent = ''; });

      let guardando = false;
      async function guardar() {
        if (guardando) return;
        const nombre = f.nombre.value.trim().replace(/\s+/g, ' ');
        if (!nombre) { err.textContent = 'Escribe el nombre del cliente.'; f.nombre.focus(); return; }
        const limTxt = f.limite.value.trim();
        const limite = POS.r2(POS.num(limTxt));
        if (limTxt && !(limite >= 0 && /\d/.test(limTxt))) { err.textContent = 'El límite de crédito debe ser un número.'; f.limite.focus(); return; }
        let saldoIni = 0;
        if (f.saldoIni) {
          const t = f.saldoIni.value.trim();
          saldoIni = POS.r2(POS.num(t));
          if (t && (!/\d/.test(t) || saldoIni < 0)) { err.textContent = 'El saldo inicial debe ser un número positivo.'; f.saldoIni.focus(); return; }
        }
        const rfc = f.rfc.value.trim().toUpperCase().replace(/[\s-]/g, '');
        guardando = true; bGuardar.disabled = true;
        try {
          // Avisos suaves (no bloquean)
          const lista = await todos();
          const n = POS.norm(nombre);
          const dup = lista.find((c) => c.id !== (actual && actual.id) && POS.norm(c.nombre) === n);
          if (dup && !(await POS.ui.confirmar('Ya existe un cliente llamado "' + dup.nombre + '" (' + dup.id + '). ¿Guardar de todos modos?', { si: 'Guardar', titulo: 'Nombre repetido' }))) return;
          if (rfc && !/^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/.test(rfc) && !(await POS.ui.confirmar('El RFC "' + rfc + '" no parece válido (12 o 13 caracteres). ¿Guardar así?', { si: 'Guardar así', titulo: 'RFC' }))) return;

          const datos = {
            nombre, telefono: f.telefono.value.trim(), rfc, direccion: f.direccion.value.trim(), notas: f.notas.value.trim(),
            nivel: f.nivel.value === 'mayoreo' ? 'mayoreo' : 'menudeo', credito: f.credito.checked, limite: f.credito.checked ? limite : POS.r2(POS.num(v.limite))
          };
          const fecha = POS.ahora();
          let guardado;
          await POS.db.tx(['clientes', 'outbox', 'config'], 'readwrite', async (t) => {
            let c;
            if (esNuevo) {
              let nid;
              // Evita chocar con clientes restaurados de otra compu (el consecutivo local puede ir atrás).
              do { nid = idDeFolio(await POS.db.folio('CL', t)); } while (await t.get('clientes', nid));
              c = { id: nid, saldo: saldoIni, precios: {}, activo: true, creado: fecha };
              if (saldoIni) { c.saldoInicial = saldoIni; c.saldoInicialFecha = fecha; }
            } else {
              c = await t.get('clientes', actual.id); // releer: el saldo pudo cambiar mientras se editaba
              if (!c) throw new Error('El cliente ya no existe');
            }
            Object.assign(c, datos, { actualizado: fecha });
            if (!c.precios) c.precios = {};
            await t.put('clientes', c);
            await POS.db.encolar('cliente', c, t);
            guardado = c;
          });
          resultado = guardado;
          POS.emit('cliente-cambio', guardado);
          POS.ui.aviso(esNuevo ? 'Cliente ' + guardado.nombre + ' dado de alta' : 'Cambios guardados');
          m.cerrar();
        } catch (e) {
          console.error(e);
          err.textContent = 'No se pudo guardar: ' + (e.message || e);
        } finally { guardando = false; bGuardar.disabled = false; }
      }

      const m = POS.ui.modal(cuerpo, { titulo: esNuevo ? 'Nuevo cliente' : 'Editar cliente · ' + actual.id, ancho: '640px', alCerrar: () => resolver(resultado) });
      enfocar(f.nombre);
    });
  }

  // ---------- Elegir cliente (para la caja) ----------
  // elegir({soloCredito, texto}) → Promise<cliente|null|undefined>.
  // null = eligió "Público en general"; undefined = canceló (Esc). Ambos son falsy.
  function elegir(op = {}) {
    return new Promise(async (resolver) => {
      let resultado;
      let lista = [];
      try { lista = await todos(); } catch (e) { console.error(e); }
      const conPublico = !op.soloCredito;
      const inp = h('input', { placeholder: 'Nombre, teléfono o RFC…', autocomplete: 'off', autofocus: true, value: op.texto || '' });
      const cont = h('div', { class: 'cl-elegir-lista', role: 'listbox' });
      let opciones = [];
      let sel = 0;

      function dibujar() {
        const res = filtrar(lista, inp.value, { soloCredito: op.soloCredito }).slice(0, 60);
        opciones = (conPublico ? [null] : []).concat(res);
        sel = conPublico && inp.value.trim() && res.length ? 1 : 0;
        cont.textContent = '';
        if (!opciones.length) cont.append(h('div', { class: 'vacio' }, op.soloCredito ? 'Ningún cliente con crédito coincide. Insert = nuevo cliente.' : 'Sin coincidencias.'));
        opciones.forEach((c, i) => {
          let fila;
          if (c === null) {
            fila = h('div', { class: 'cl-op', role: 'option' }, h('span', { 'aria-hidden': 'true' }, '🧾'), h('div', { class: 'cl-op-n' }, h('b', null, 'Público en general'), h('span', { class: 'cl-sub' }, 'Venta de contado sin cliente')));
          } else {
            const s = saldoDe(c);
            const disp = disponible(c);
            fila = h('div', { class: 'cl-op', role: 'option' },
              h('div', { class: 'cl-op-n' }, h('b', null, c.nombre), h('span', { class: 'cl-sub' }, [c.telefono, c.rfc, c.id].filter(Boolean).join(' · '))),
              c.nivel === 'mayoreo' ? h('span', { class: 'pill warn' }, 'Mayoreo') : null,
              !c.credito ? h('span', { class: 'pill' }, 'Contado')
                : disp !== Infinity && disp < 0 ? h('span', { class: 'pill mal' }, 'Crédito · límite rebasado')
                  : h('span', { class: 'pill ok' }, 'Crédito' + (disp === Infinity ? '' : ' · disp. ' + POS.fmt(disp))),
              h('span', { class: 'num ' + (excede(c) ? 'cl-rojo' : s > 0.005 ? '' : 'muted'), style: { minWidth: '96px' } }, s > 0.005 ? 'Debe ' + POS.fmt(s) : (s < -0.005 ? 'A favor ' + POS.fmt(-s) : 'Sin saldo')));
          }
          fila.addEventListener('mousedown', (e) => e.preventDefault());
          fila.addEventListener('click', () => { sel = i; elegirSel(); });
          cont.append(fila);
        });
        marcar();
      }
      function marcar() {
        [...cont.children].forEach((n, i) => { n.classList.toggle('sel', i === sel); n.setAttribute && n.setAttribute('aria-selected', i === sel ? 'true' : 'false'); });
        const n = cont.children[sel];
        n && n.scrollIntoView && n.scrollIntoView({ block: 'nearest' });
      }
      function elegirSel() {
        if (!opciones.length) return;
        resultado = opciones[sel] || null;
        m.cerrar(resultado);
      }
      async function nuevo() {
        const texto = inp.value.trim();
        const c = await editar(null, { nombre: /\d{3}/.test(texto) ? '' : texto });
        if (c) {
          if (op.soloCredito && !c.credito) { POS.ui.aviso('El cliente se guardó, pero no tiene crédito activado', 'error', 4000); lista = await todos(); dibujar(); inp.focus(); return; }
          resultado = c; m.cerrar();
        } else inp.focus();
      }
      inp.addEventListener('input', dibujar);
      inp.addEventListener('keydown', (e) => {
        if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Enter', 'Insert'].includes(e.key)) e.stopPropagation(); // que no llegue a la pantalla de atrás
        const n = opciones.length;
        if (e.key === 'ArrowDown') { e.preventDefault(); if (n) { sel = Math.min(n - 1, sel + 1); marcar(); } }
        else if (e.key === 'ArrowUp') { e.preventDefault(); if (n) { sel = Math.max(0, sel - 1); marcar(); } }
        else if (e.key === 'PageDown') { e.preventDefault(); if (n) { sel = Math.min(n - 1, sel + 8); marcar(); } }
        else if (e.key === 'PageUp') { e.preventDefault(); if (n) { sel = Math.max(0, sel - 8); marcar(); } }
        else if (e.key === 'Enter') { e.preventDefault(); elegirSel(); }
        else if (e.key === 'Insert') { e.preventDefault(); nuevo(); }
      });
      const cuerpo = h('div', null, inp, cont,
        h('div', { class: 'acciones', style: { justifyContent: 'space-between', alignItems: 'center' } },
          h('div', { class: 'cl-ayuda' }, h('kbd', null, '↑↓'), ' moverse · ', h('kbd', null, 'Enter'), ' elegir · ', h('kbd', null, 'Esc'), ' cancelar'),
          btnK('Nuevo cliente', 'Insert', { class: 'secundario', onclick: nuevo })));
      const m = POS.ui.modal(cuerpo, { titulo: op.soloCredito ? 'Cliente para crédito' : 'Elegir cliente', ancho: '680px', alCerrar: () => resolver(resultado) });
      dibujar();
      setTimeout(() => { inp.focus(); inp.select(); }, 0);
    });
  }

  // ---------- Abono ----------
  // abonar(clienteId) → Promise<abono|null>
  async function abonar(clienteId) {
    const c0 = await POS.db.get('clientes', clienteId);
    if (!c0) { POS.ui.aviso('No existe el cliente', 'error'); return null; }
    return new Promise((resolver) => {
      let resultado = null;
      const saldo = saldoDe(c0);
      const monto = h('input', { class: 'cl-monto', inputmode: 'decimal', placeholder: '0.00', autocomplete: 'off', autofocus: true });
      const forma = h('select', null, h('option', { value: 'efectivo' }, 'Efectivo'), h('option', { value: 'tarjeta' }, 'Tarjeta'), h('option', { value: 'transferencia' }, 'Transferencia'));
      const nota = h('input', { maxlength: 200, autocomplete: 'off', placeholder: 'Opcional' });
      const despues = h('div', { class: 'cl-despues' });
      const err = h('div', { class: 'err' });
      const bOk = btnK('Registrar abono', 'Enter', { class: 'primario', onclick: () => registrar() });
      const calc = () => {
        const v = POS.r2(POS.num(monto.value));
        const d = POS.r2(saldo - v);
        despues.textContent = v > 0 ? (d >= 0 ? 'Saldo después del abono: ' + POS.fmt(d) : 'Quedaría saldo a favor: ' + POS.fmt(-d)) : '';
        err.textContent = '';
      };
      monto.addEventListener('input', calc);
      const cuerpo = h('div', null,
        h('div', { class: 'cl-abono-info' },
          h('div', null, h('b', null, c0.nombre), h('span', { class: 'cl-sub' }, c0.id)),
          h('div', { class: 'cl-saldo' }, h('small', null, 'Debe'), h('b', { class: saldo > 0.005 ? 'cl-rojo' : 'cl-verde', style: { fontSize: '22px' } }, POS.fmt(saldo)))),
        POS.ui.campo('Monto del abono', h('div', { class: 'cl-fila-monto' }, monto,
          saldo > 0.005 ? h('button', { class: 'secundario', type: 'button', title: 'Liquidar todo el saldo', onclick: () => { monto.value = String(saldo); calc(); monto.focus(); } }, 'Todo') : null)),
        despues,
        h('div', { class: 'grid2', style: { marginTop: '10px' } }, POS.ui.campo('Forma de pago', forma), POS.ui.campo('Nota', nota)),
        err,
        h('div', { class: 'acciones' }, h('button', { onclick: () => m.cerrar() }, 'Cancelar'), bOk));
      cuerpo.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && (e.ctrlKey || (e.target.tagName !== 'BUTTON' && e.target.tagName !== 'SELECT'))) { e.preventDefault(); e.stopPropagation(); registrar(); }
      });

      let ocupado = false;
      async function registrar() {
        if (ocupado) return;
        const v = POS.r2(POS.num(monto.value));
        if (!(v > 0) || !/\d/.test(monto.value)) { err.textContent = 'Escribe el monto del abono.'; monto.focus(); return; }
        ocupado = true; bOk.disabled = true;
        try {
          if (v > saldo + 0.005) {
            const txt = saldo > 0.005
              ? 'El abono (' + POS.fmt(v) + ') es mayor que lo que debe (' + POS.fmt(saldo) + '). Quedaría un saldo a favor de ' + POS.fmt(v - saldo) + '. ¿Registrarlo así?'
              : 'Este cliente no debe nada. El abono de ' + POS.fmt(v) + ' quedaría como saldo a favor. ¿Registrarlo así?';
            if (!(await POS.ui.confirmar(txt, { si: 'Registrar', titulo: 'Abono mayor al saldo' }))) { monto.focus(); return; }
          }
          if (POS.corte && typeof POS.corte.asegurarAbierto === 'function') {
            if (!(await POS.corte.asegurarAbierto())) { err.textContent = 'Abre el turno de caja para registrar abonos.'; return; }
          }
          const fecha = POS.ahora();
          let abono, cliente, saldoAnterior;
          await POS.db.tx(['abonos', 'clientes', 'outbox', 'config'], 'readwrite', async (t) => {
            cliente = await t.get('clientes', clienteId);
            if (!cliente) throw new Error('El cliente ya no existe');
            const id = await POS.db.folio('A', t);
            abono = { id, dia: fecha.slice(0, 10), fecha, clienteId: cliente.id, clienteNombre: cliente.nombre, monto: v, forma: forma.value, nota: nota.value.trim(), corteId: null };
            await t.put('abonos', abono);
            saldoAnterior = POS.r2(POS.num(cliente.saldo));
            cliente.saldo = POS.r2(saldoAnterior - v);
            cliente.actualizado = fecha;
            await t.put('clientes', cliente);
            await POS.db.encolar('abono', abono, t);
            await POS.db.encolar('cliente', cliente, t);
          });
          resultado = abono;
          m.cerrar();
          POS.emit('cliente-cambio', cliente);
          POS.emit('abono-hecho', abono);
          POS.ui.aviso('Abono ' + abono.id + ' por ' + POS.fmt(v) + ' registrado. Saldo: ' + POS.fmt(cliente.saldo), 'ok', 4000);
          if (POS.imprimir && typeof POS.imprimir.abono === 'function') {
            const auto = await POS.db.cfg('imprimirAuto', true);
            if (auto || (await POS.ui.confirmar('¿Imprimir comprobante del abono?', { si: 'Imprimir', no: 'No', titulo: 'Comprobante' })))
              await imprimirSeguro(POS.imprimir.abono, Object.assign({}, abono, { saldoAnterior, saldoNuevo: cliente.saldo }), cliente);
          }
        } catch (e) {
          console.error(e);
          err.textContent = 'No se pudo registrar: ' + (e.message || e);
        } finally { ocupado = false; bOk.disabled = false; }
      }
      const m = POS.ui.modal(cuerpo, { titulo: 'Registrar abono', ancho: '480px', alCerrar: () => resolver(resultado) });
      setTimeout(() => monto.focus(), 0);
    });
  }

  // ---------- Estado de cuenta ----------
  const resumenItems = (items) => {
    const xs = (items || []).map((i) => i.nombre + (POS.num(i.cant) !== 1 ? ' ×' + POS.fmtCant(i.cant) : ''));
    return xs.length > 3 ? xs.slice(0, 3).join(', ') + ' y ' + (xs.length - 3) + ' más' : xs.join(', ');
  };
  const FORMAS = { efectivo: 'efectivo', tarjeta: 'tarjeta', transferencia: 'transferencia' };

  // calcularEstado(clienteId) → {cliente, renglones:[{fecha, concepto, cargo, abono, saldo, tipo, ref}], calculado, registrado, cuadra}
  async function calcularEstado(clienteId) {
    const [cliente, ventas, abonos] = await Promise.all([
      POS.db.get('clientes', clienteId), POS.db.where('ventas', 'clienteId', clienteId), POS.db.where('abonos', 'clienteId', clienteId)]);
    if (!cliente) throw new Error('No existe el cliente');
    const movs = [];
    const si = POS.r2(POS.num(cliente.saldoInicial));
    if (si) movs.push({ fecha: cliente.saldoInicialFecha || cliente.creado || '', o: 0, tipo: 'inicial', ref: '', concepto: 'Saldo inicial', cargo: si > 0 ? si : 0, abono: si < 0 ? -si : 0 });
    for (const v of ventas) {
      const cr = POS.r2(POS.num(v.pago && v.pago.credito));
      if (v.estado === 'cancelada' || !(cr > 0)) continue; // canceladas no cuentan
      const parcial = cr + 0.005 < POS.num(v.total) ? ' (total ' + POS.fmt(v.total) + ', pagó ' + POS.fmt(POS.num(v.total) - cr) + ')' : '';
      movs.push({ fecha: v.fecha || v.dia || '', o: 1, tipo: 'venta', ref: v.id, concepto: 'Venta ' + v.id + ' · ' + resumenItems(v.items) + parcial, cargo: cr, abono: 0 });
    }
    for (const a of abonos) {
      if (a.estado === 'cancelado') continue;
      movs.push({ fecha: a.fecha || a.dia || '', o: 2, tipo: 'abono', ref: a.id, concepto: 'Abono ' + a.id + ' (' + (FORMAS[a.forma] || a.forma || 'efectivo') + ')' + (a.nota ? ' · ' + a.nota : ''), cargo: 0, abono: POS.r2(POS.num(a.monto)) });
    }
    movs.sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : a.o - b.o));
    let s = 0;
    const renglones = movs.map((m) => { s = POS.r2(s + m.cargo - m.abono); return { fecha: m.fecha, concepto: m.concepto, cargo: m.cargo, abono: m.abono, saldo: s, tipo: m.tipo, ref: m.ref }; });
    const registrado = saldoDe(cliente);
    return { cliente, renglones, calculado: s, registrado, cuadra: Math.abs(s - registrado) < 0.01 };
  }

  async function estadoCuenta(clienteId) {
    let d;
    try { d = await calcularEstado(clienteId); } catch (e) { POS.ui.aviso(e.message, 'error'); return; }
    const { cliente, renglones } = d;
    const cargos = POS.r2(renglones.reduce((a, r) => a + r.cargo, 0));
    const abonosT = POS.r2(renglones.reduce((a, r) => a + r.abono, 0));
    const tabla = POS.ui.tabla([
      { t: 'Fecha', v: (r) => POS.fechaBonita(r.fecha) },
      { t: 'Concepto', v: (r) => r.concepto },
      { t: 'Cargo', clase: 'num', v: (r) => (r.cargo ? POS.fmt(r.cargo) : '') },
      { t: 'Abono', clase: 'num', v: (r) => (r.abono ? POS.fmt(r.abono) : '') },
      { t: 'Saldo', clase: 'num', v: (r) => h('b', null, POS.fmt(r.saldo)) }
    ], renglones, { vacio: 'Este cliente no tiene movimientos de crédito.' });
    renglones.forEach((r, i) => { if (r.tipo === 'inicial') tabla.tBodies[0].rows[i].classList.add('cl-ini'); });
    const imprimir = () => {
      if (POS.imprimir && typeof POS.imprimir.estadoCuenta === 'function')
        imprimirSeguro(POS.imprimir.estadoCuenta, cliente, renglones.map((r) => ({ fecha: r.fecha, concepto: r.concepto, cargo: r.cargo, abono: r.abono, saldo: r.saldo })));
      else POS.ui.aviso('La impresión todavía no está disponible', 'error');
    };
    const cuerpo = h('div', null,
      !d.cuadra ? h('div', { class: 'cl-aviso', role: 'note' },
        'Ojo: el saldo registrado (' + POS.fmt(d.registrado) + ') no coincide con la suma de movimientos (' + POS.fmt(d.calculado) + '). ' +
        'Puede venir de movimientos hechos en otra computadora o antes de usar este sistema.') : null,
      h('div', { class: 'cl-abono-info' },
        h('div', null, h('b', null, cliente.nombre), h('span', { class: 'cl-sub' }, [cliente.id, cliente.telefono].filter(Boolean).join(' · '))),
        h('div', { class: 'cl-saldo' }, h('small', null, 'Saldo actual'), h('b', { class: d.registrado > 0.005 ? 'cl-rojo' : 'cl-verde', style: { fontSize: '22px' } }, POS.fmt(d.registrado)))),
      h('div', { class: 'cl-edo' }, tabla),
      h('div', { class: 'cl-pie' }, 'Cargos: ' + POS.fmt(cargos) + ' · Abonos: ' + POS.fmt(abonosT) + ' · ' + renglones.length + ' movimientos'),
      h('div', { class: 'acciones' },
        h('button', { onclick: () => m.cerrar() }, 'Cerrar'),
        btnK('Descargar PDF', 'Ctrl+P', { class: 'primario', autofocus: true, onclick: imprimir })));
    cuerpo.addEventListener('keydown', (e) => { if (e.ctrlKey && (e.key === 'p' || e.key === 'P')) { e.preventDefault(); e.stopPropagation(); imprimir(); } });
    const m = POS.ui.modal(cuerpo, { titulo: 'Estado de cuenta', ancho: '920px' });
    enfocar(cuerpo.querySelector('button.primario'));
    setTimeout(() => { const w = cuerpo.querySelector('.cl-edo'); if (w) w.scrollTop = w.scrollHeight; }, 0); // lo más reciente a la vista
    return d;
  }

  // ---------- Ventas del cliente ----------
  async function ventasCliente(clienteId) {
    const c = await POS.db.get('clientes', clienteId);
    const ventas = (await POS.db.where('ventas', 'clienteId', clienteId)).sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
    const tot = POS.r2(ventas.filter((v) => v.estado !== 'cancelada').reduce((a, v) => a + POS.num(v.total), 0));
    const tabla = POS.ui.tabla([
      { t: 'Folio', v: (v) => v.id },
      { t: 'Fecha', v: (v) => POS.fechaBonita(v.fecha) },
      { t: 'Productos', v: (v) => resumenItems(v.items) },
      { t: 'Total', clase: 'num', v: (v) => POS.fmt(v.total) },
      { t: 'A crédito', clase: 'num', v: (v) => (POS.num(v.pago && v.pago.credito) > 0 ? POS.fmt(v.pago.credito) : '—') },
      { t: 'Estado', v: (v) => (v.estado === 'cancelada' ? h('span', { class: 'pill mal' }, 'Cancelada') : h('span', { class: 'pill ok' }, 'OK')) }
    ], ventas, { vacio: 'Este cliente no tiene ventas registradas.', alClic: (v) => detalleVenta(v) });
    const cuerpo = h('div', null,
      h('div', { class: 'cl-pie', style: { padding: '0 0 8px' } }, (c ? c.nombre + ' · ' : '') + ventas.length + ' ventas · ' + POS.fmt(tot) + ' vendido (sin canceladas)'),
      h('div', { class: 'cl-edo' }, tabla),
      h('div', { class: 'acciones' }, h('button', { autofocus: true, onclick: () => m.cerrar() }, 'Cerrar')));
    const m = POS.ui.modal(cuerpo, { titulo: 'Ventas del cliente', ancho: '920px' });
    enfocar(cuerpo.querySelector('[autofocus]'));
  }
  function detalleVenta(v) {
    const tabla = POS.ui.tabla([
      { t: 'Cant', clase: 'num', v: (i) => POS.fmtCant(i.cant) + ' ' + (i.unidad || '') },
      { t: 'Producto', v: (i) => i.nombre },
      { t: 'Precio', clase: 'num', v: (i) => POS.fmt(i.precio) },
      { t: 'Nivel', v: (i) => i.nivel || '' },
      { t: 'Importe', clase: 'num', v: (i) => POS.fmt(i.importe) }
    ], v.items || []);
    const pg = v.pago || {};
    const formas = ['efectivo', 'tarjeta', 'transferencia', 'credito'].filter((k) => POS.num(pg[k]) > 0).map((k) => (k === 'credito' ? 'crédito' : k) + ' ' + POS.fmt(pg[k])).join(' · ');
    const cuerpo = h('div', null,
      h('p', { class: 'muted', style: { marginTop: 0 } }, POS.fechaBonita(v.fecha) + ' · ' + (v.usuario || '') + (v.estado === 'cancelada' ? ' · CANCELADA ' + (v.motivo ? '(' + v.motivo + ')' : '') : '')),
      tabla,
      h('p', { class: 'num', style: { fontSize: '18px' } }, h('b', null, 'Total ' + POS.fmt(v.total))),
      h('p', { class: 'muted num' }, formas),
      h('div', { class: 'acciones' },
        h('button', { onclick: () => m.cerrar() }, 'Cerrar'),
        POS.imprimir && typeof POS.imprimir.ticket === 'function'
          ? h('button', { class: 'primario', onclick: () => imprimirSeguro(POS.imprimir.ticket, v, { copia: true }) }, 'Reimprimir ticket') : null));
    const m = POS.ui.modal(cuerpo, { titulo: 'Venta ' + v.id, ancho: '720px' });
    enfocar(cuerpo.querySelector('.acciones button:last-child'));
  }

  // ---------- Precios especiales ----------
  async function guardarPrecio(clienteId, productoId, precio) {
    let c;
    await POS.db.tx(['clientes', 'outbox'], 'readwrite', async (t) => {
      c = await t.get('clientes', clienteId);
      if (!c) throw new Error('El cliente ya no existe');
      c.precios = Object.assign({}, c.precios);
      if (precio == null) delete c.precios[productoId]; else c.precios[productoId] = POS.r2(precio);
      c.actualizado = POS.ahora();
      await t.put('clientes', c);
      await POS.db.encolar('cliente', c, t);
    });
    POS.emit('cliente-cambio', c);
    return c;
  }

  // Buscador propio de productos (si inventario.js no expone elegirProducto).
  function elegirProductoPropio(texto = '') {
    return new Promise((resolver) => {
      let resultado = null, opciones = [], sel = 0;
      const inp = h('input', { placeholder: 'Nombre, marca o código…', autocomplete: 'off', value: texto, autofocus: true });
      const cont = h('div', { class: 'cl-elegir-lista' });
      const dibujar = async () => {
        const q = inp.value;
        const res = await POS.buscarProductos(q, 40);
        if (q !== inp.value) return;
        opciones = res; sel = 0; cont.textContent = '';
        if (!res.length) cont.append(h('div', { class: 'vacio' }, 'Sin productos que coincidan.'));
        res.forEach((p, i) => {
          const f = h('div', { class: 'cl-op' },
            h('div', { class: 'cl-op-n' }, h('b', null, p.nombre), h('span', { class: 'cl-sub' }, [p.id, p.marca, p.depto].filter(Boolean).join(' · '))),
            POS.num(p.mayoreo) > 0 ? h('span', { class: 'muted', style: { fontSize: '13px' } }, 'May. ' + POS.fmt(p.mayoreo)) : null,
            h('span', { class: 'num' }, POS.fmt(p.precio)));
          f.addEventListener('mousedown', (e) => e.preventDefault());
          f.addEventListener('click', () => { resultado = p; m.cerrar(); });
          cont.append(f);
        });
        mark();
      };
      const mark = () => { [...cont.children].forEach((n, i) => n.classList.toggle('sel', i === sel)); const n = cont.children[sel]; n && n.scrollIntoView({ block: 'nearest' }); };
      inp.addEventListener('input', POS.debounce(dibujar, 80));
      inp.addEventListener('keydown', (e) => {
        if (['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) e.stopPropagation();
        if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(opciones.length - 1, sel + 1); mark(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
        else if (e.key === 'Enter') { e.preventDefault(); if (opciones[sel]) { resultado = opciones[sel]; m.cerrar(); } }
      });
      const m = POS.ui.modal(h('div', null, inp, cont,
        h('div', { class: 'cl-ayuda' }, h('kbd', null, '↑↓'), ' moverse · ', h('kbd', null, 'Enter'), ' elegir · ', h('kbd', null, 'Esc'), ' cancelar')),
        { titulo: 'Elegir producto', ancho: '640px', alCerrar: () => resolver(resultado) });
      enfocar(inp);
      dibujar();
    });
  }

  async function agregarPrecio(clienteId) {
    const prod = POS.inventario && typeof POS.inventario.elegirProducto === 'function'
      ? await POS.inventario.elegirProducto('') : await elegirProductoPropio('');
    if (!prod) return;
    const c = await POS.db.get('clientes', clienteId);
    const previo = c && c.precios && c.precios[prod.id];
    const sug = previo != null ? previo : (POS.num(prod.mayoreo) > 0 ? prod.mayoreo : prod.precio);
    const txt = await POS.ui.pedir('Precio especial para ' + prod.nombre + ' (normal ' + POS.fmt(prod.precio) + (POS.num(prod.mayoreo) > 0 ? ', mayoreo ' + POS.fmt(prod.mayoreo) : '') + ')',
      { valor: String(POS.r2(sug)), numerico: true, min: 0.01, titulo: 'Precio especial', si: 'Guardar' });
    if (txt == null) return;
    try { await guardarPrecio(clienteId, prod.id, POS.num(txt)); POS.ui.aviso('Precio especial guardado'); }
    catch (e) { POS.ui.aviso('No se pudo guardar: ' + e.message, 'error'); }
  }

  // ---------- Ficha del cliente ----------
  function ficha(clienteId) {
    return new Promise((resolver) => {
      const cuerpo = h('div');
      let cerrado = false;
      const refrescar = async () => {
        if (cerrado) return;
        const c = await POS.db.get('clientes', clienteId);
        if (!c) { cuerpo.textContent = 'El cliente ya no existe.'; return; }
        const foco = document.activeElement && cuerpo.contains(document.activeElement) ? document.activeElement.getAttribute('data-k') : null;
        cuerpo.textContent = '';
        cuerpo.append(await construir(c));
        const f = foco && cuerpo.querySelector('[data-k="' + foco + '"]');
        if (f) f.focus();
      };
      const construir = async (c) => {
        const s = saldoDe(c);
        const disp = disponible(c);
        const prods = await POS.cacheProductos();
        const porId = new Map(prods.map((p) => [p.id, p]));
        const precios = Object.entries(c.precios || {}).map(([pid, precio]) => ({ pid, precio, p: porId.get(pid) }))
          .sort((a, b) => String(a.p ? a.p.nombre : a.pid).localeCompare(String(b.p ? b.p.nombre : b.pid), 'es'));
        const dato = (k, val) => (val ? [h('dt', null, k), h('dd', null, val)] : null);
        const tablaPrecios = POS.ui.tabla([
          { t: 'Producto', v: (r) => (r.p ? h('span', null, r.p.nombre, h('span', { class: 'cl-sub' }, r.pid)) : h('span', { class: 'muted' }, r.pid + ' (producto no encontrado)')) },
          { t: 'Normal', clase: 'num', v: (r) => (r.p ? POS.fmt(r.p.precio) : '—') },
          { t: 'Mayoreo', clase: 'num', v: (r) => (r.p && POS.num(r.p.mayoreo) > 0 ? POS.fmt(r.p.mayoreo) : '—') },
          { t: 'Especial', clase: 'num', v: (r) => {
            const inp = h('input', { class: 'cl-precio-in', inputmode: 'decimal', value: String(POS.r2(r.precio)), 'data-k': 'p-' + r.pid, 'aria-label': 'Precio especial' });
            const guardar = async () => {
              const v = POS.r2(POS.num(inp.value));
              if (!(v > 0)) { inp.value = String(POS.r2(r.precio)); POS.ui.aviso('El precio debe ser mayor a cero', 'error'); return; }
              if (v === POS.r2(r.precio)) return;
              r.precio = v;
              try { await guardarPrecio(c.id, r.pid, v); POS.ui.aviso('Precio actualizado'); } catch (e) { POS.ui.aviso(e.message, 'error'); }
            };
            inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); guardar(); } });
            inp.addEventListener('change', guardar);
            return inp;
          } },
          { t: 'Ahorro', clase: 'num', v: (r) => {
            if (!r.p || !(POS.num(r.p.precio) > 0)) return '';
            const d = POS.r2(POS.num(r.p.precio) - r.precio);
            return h('span', { class: d < 0 ? 'cl-rojo' : 'muted' }, (d < 0 ? '+' + POS.fmt(-d) : POS.fmt(d)) + ' (' + Math.round((d / POS.num(r.p.precio)) * 100) + '%)');
          } },
          { t: '', v: (r) => h('button', { class: 'chico', title: 'Quitar precio especial', onclick: async () => {
            if (!(await POS.ui.confirmar('¿Quitar el precio especial de ' + (r.p ? r.p.nombre : r.pid) + '?', { si: 'Quitar', peligro: true }))) return;
            try { await guardarPrecio(c.id, r.pid, null); POS.ui.aviso('Precio especial quitado'); } catch (e) { POS.ui.aviso(e.message, 'error'); }
          } }, 'Quitar') }
        ], precios, { vacio: 'Sin precios especiales. Se cobra según su nivel (' + nivelTxt(c).toLowerCase() + ').' });

        return h('div', null,
          h('div', { class: 'cl-ficha-cab' },
            h('h3', null, c.nombre, h('span', { class: 'cl-sub' }, c.id + (c.creado ? ' · alta ' + POS.fechaBonita(c.creado.slice(0, 10)) : ''))),
            h('span', { class: 'pill' + (c.nivel === 'mayoreo' ? ' warn' : '') }, nivelTxt(c)),
            c.credito ? h('span', { class: 'pill ok' }, 'Con crédito') : h('span', { class: 'pill' }, 'Sin crédito')),
          h('div', { class: 'cl-ficha-grid' },
            h('div', { class: 'tarjeta' },
              h('dl', { class: 'cl-datos', style: { margin: 0 } },
                dato('Teléfono', c.telefono), dato('RFC', c.rfc), dato('Dirección', c.direccion), dato('Notas', c.notas),
                !(c.telefono || c.rfc || c.direccion || c.notas) ? h('dd', { class: 'muted', style: { gridColumn: '1 / -1' } }, 'Sin datos de contacto. Usa Editar para agregarlos.') : null)),
            h('div', { class: 'tarjeta cl-saldo' },
              h('small', null, s < -0.005 ? 'Saldo a favor' : 'Debe'),
              h('div', { class: 'grande' + (excede(c) ? ' cl-rojo' : '') }, POS.fmt(Math.abs(s))),
              h('div', { class: 'muted' }, 'Límite: ' + textoLimite(c)),
              c.credito ? h('div', { class: disp !== Infinity && disp < 0 ? 'cl-rojo' : 'cl-verde' },
                'Disponible: ' + (disp === Infinity ? 'sin límite' : (disp < 0 ? 'límite rebasado por ' + POS.fmt(-disp) : POS.fmt(disp)))) : null)),
          h('div', { class: 'acciones' },
            btnK('Registrar abono', 'A', { class: 'primario', 'data-k': 'abono', autofocus: true, onclick: () => abonar(c.id) }),
            btnK('Estado de cuenta', 'E', { 'data-k': 'edo', onclick: () => estadoCuenta(c.id) }),
            btnK('Ventas del cliente', 'V', { 'data-k': 'ventas', onclick: () => ventasCliente(c.id) }),
            btnK('Editar', 'M', { 'data-k': 'editar', onclick: () => editar(c.id) })),
          h('div', { class: 'cl-sec' },
            h('div', { class: 'cl-sec-cab' }, h('h3', null, 'Precios especiales'),
              btnK('Agregar producto', 'P', { class: 'secundario chico', 'data-k': 'agregar', onclick: () => agregarPrecio(c.id) })),
            h('div', { class: 'cl-edo', style: { maxHeight: '34vh' } }, tablaPrecios)));
      };
      cuerpo.addEventListener('keydown', (e) => {
        if (enCampo(e.target) || e.ctrlKey || e.altKey || e.metaKey) return;
        const k = e.key.toLowerCase();
        const acc = { a: () => abonar(clienteId), e: () => estadoCuenta(clienteId), v: () => ventasCliente(clienteId), m: () => editar(clienteId), p: () => agregarPrecio(clienteId) }[k];
        if (acc) { e.preventDefault(); e.stopPropagation(); acc(); }
      });
      refrescadores.add(refrescar);
      const m = POS.ui.modal(cuerpo, { titulo: 'Ficha del cliente', ancho: '880px', alCerrar: () => { cerrado = true; refrescadores.delete(refrescar); resolver(); } });
      refrescar().then(() => { const b = cuerpo.querySelector('[data-k="abono"]'); b && b.focus(); });
    });
  }

  // ---------- Pantalla ----------
  let ui = null; // referencias de la pantalla montada
  const estado = { lista: [], sel: 0, conSaldo: false, orden: 'nombre' };
  const MAX_FILAS = 300;

  function montar(el) {
    const buscar = h('input', { class: 'cl-buscar', type: 'search', placeholder: 'Buscar nombre, teléfono o RFC… (Ctrl+F)', autocomplete: 'off', 'aria-label': 'Buscar cliente' });
    const chk = h('input', { type: 'checkbox' });
    const orden = h('select', { class: 'cl-orden', 'aria-label': 'Ordenar' }, h('option', { value: 'nombre' }, 'Ordenar por nombre'), h('option', { value: 'saldo' }, 'Ordenar por saldo'));
    const resumen = h('div', { class: 'cl-resumen' });
    const cont = h('div', { class: 'tarjeta cl-lista' });
    el.append(
      h('div', { class: 'barra' }, h('h1', null, 'Clientes'), buscar,
        h('label', { class: 'cl-chk', title: 'Alt+S' }, chk, 'Con saldo'), orden,
        h('button', { class: 'secundario', onclick: () => importarExcel() }, 'Importar de Excel'),
        btnK('Nuevo cliente', 'Insert', { class: 'primario', onclick: () => nuevoDesdePantalla() })),
      resumen, cont);
    buscar.addEventListener('input', () => { estado.sel = 0; dibujarLista(); });
    chk.addEventListener('change', () => { estado.conSaldo = chk.checked; estado.sel = 0; dibujarLista(); });
    orden.addEventListener('change', () => { estado.orden = orden.value; estado.sel = 0; dibujarLista(); });
    ui = { el, buscar, chk, orden, resumen, cont };
    refrescadores.add(() => { if (ui && !ui.el.hidden) cargar(); });
  }

  // ---------- Importar clientes de Excel (eleventa) ----------
  const CAMPOS_CL = [
    ['nombre', /^(nombre|cliente|nombre del cliente|razon social)/],
    ['telefono', /^(tel|celular|whats)/],
    ['direccion', /^(direc|domic)/],
    ['rfc', /^rfc/],
    ['credito', /^(credito|tiene credito|fiado)/],
    ['limite', /^(limite)/],
    ['saldo', /^(saldo|debe|adeudo)/],
    ['notas', /^(notas|observ)/]
  ];
  function importarExcel() {
    const inp = h('input', { type: 'file', accept: '.xlsx,.xls,.csv' });
    const info = h('div', { class: 'muted', style: { margin: '10px 0' } }, 'Elige el archivo de clientes (por ejemplo "Clientes de eleventa.xlsx").');
    const bOk = h('button', { class: 'primario', disabled: true }, 'Importar');
    const m = POS.ui.modal(h('div', null, inp, info, h('div', { class: 'acciones' }, h('button', { onclick: () => m.cerrar() }, 'Cerrar'), bOk)), { titulo: 'Importar clientes', ancho: '560px' });
    let nuevos = [];
    inp.addEventListener('change', async () => {
      bOk.disabled = true; nuevos = [];
      const file = inp.files && inp.files[0]; if (!file) return;
      info.textContent = 'Leyendo…';
      try {
        const libro = await POS.inventario._imp.leerLibro(file);
        let i = libro.hojas.findIndex((n) => /client/i.test(n)); if (i < 0) i = 0;
        const { filas } = libro.leer(i);
        const hi = filas.findIndex((f) => f.some((v) => /^(nombre|cliente)/.test(POS.norm(String(v)))));
        if (hi < 0) throw new Error('No encontré una columna "Nombre" o "Cliente" en la hoja "' + libro.hojas[i] + '".');
        const col = {};
        filas[hi].forEach((v, k) => { const n = POS.norm(String(v)); const c = CAMPOS_CL.find(([key, re]) => col[key] == null && re.test(n)); if (c) col[c[0]] = k; });
        const lista = await todos();
        const ya = new Set(lista.map((c) => POS.norm(c.nombre)));
        let repetidos = 0;
        for (const f of filas.slice(hi + 1)) {
          const g = (k) => (col[k] == null ? '' : String(f[col[k]] == null ? '' : f[col[k]]).trim());
          const nombre = g('nombre').replace(/\s+/g, ' ');
          if (!nombre || /^total$/i.test(nombre)) continue;
          const n = POS.norm(nombre);
          if (ya.has(n)) { repetidos++; continue; }
          ya.add(n);
          const saldo = Math.max(0, POS.r2(POS.num(g('saldo'))));
          const cr = POS.norm(g('credito'));
          nuevos.push({ nombre, telefono: g('telefono'), direccion: g('direccion'), rfc: g('rfc').toUpperCase().replace(/[\s-]/g, ''), notas: g('notas'),
            credito: col.credito != null ? /^(s|si|1|true|x)/.test(cr) : saldo > 0, limite: Math.max(0, POS.r2(POS.num(g('limite')))), saldo });
        }
        const tot = nuevos.reduce((a, c) => a + c.saldo, 0);
        info.textContent = nuevos.length + ' clientes nuevos' + (tot ? ' (deben ' + POS.fmt(tot) + ' en total)' : '') + (repetidos ? '. ' + repetidos + ' ya estaban y no se tocan.' : '.');
        bOk.textContent = 'Importar ' + nuevos.length + ' clientes';
        bOk.disabled = !nuevos.length;
      } catch (e) { console.error(e); info.textContent = 'No se pudo leer: ' + (e.message || e); }
    });
    bOk.onclick = async () => {
      if (!nuevos.length) return;
      bOk.disabled = true; info.textContent = 'Guardando…';
      try {
        const fecha = POS.ahora();
        await POS.db.tx(['clientes', 'outbox', 'config'], 'readwrite', async (t) => {
          for (const d of nuevos) {
            let nid;
            do { nid = idDeFolio(await POS.db.folio('CL', t)); } while (await t.get('clientes', nid));
            const c = { id: nid, nombre: d.nombre, telefono: d.telefono, rfc: d.rfc, direccion: d.direccion, notas: d.notas, nivel: 'menudeo',
              credito: d.credito, limite: d.limite, saldo: d.saldo, precios: {}, activo: true, creado: fecha, actualizado: fecha };
            if (d.saldo) { c.saldoInicial = d.saldo; c.saldoInicialFecha = fecha; }
            await t.put('clientes', c);
            await POS.db.encolar('cliente', c, t);
          }
        });
        POS.emit('cliente-cambio');
        POS.ui.aviso(nuevos.length + ' clientes importados');
        m.cerrar();
      } catch (e) { console.error(e); info.textContent = 'No se pudo guardar: ' + (e.message || e); bOk.disabled = false; }
    };
  }

  async function cargar() {
    const lista = await todos();
    dibujarResumen(lista);
    dibujarLista();
  }

  function dibujarResumen(lista) {
    const activos = lista.filter((c) => c.activo !== false);
    const conSaldo = activos.filter((c) => saldoDe(c) > 0.005);
    const porCobrar = POS.r2(conSaldo.reduce((a, c) => a + saldoDe(c), 0));
    const rebasan = activos.filter(excede).length;
    ui.resumen.textContent = '';
    ui.resumen.append(
      h('div', { class: 'cl-res cl-cobrar' }, h('small', null, 'Total por cobrar'), h('b', null, POS.fmt(porCobrar))),
      h('div', { class: 'cl-res' }, h('small', null, 'Clientes con saldo'), h('b', null, String(conSaldo.length))),
      h('div', { class: 'cl-res' }, h('small', null, 'Rebasan su límite'), h('b', { class: rebasan ? 'cl-rojo' : '' }, String(rebasan))),
      h('div', { class: 'cl-res' }, h('small', null, 'Clientes'), h('b', null, String(activos.length))));
  }

  async function dibujarLista() {
    if (!ui) return;
    const lista = await todos();
    estado.lista = filtrar(lista, ui.buscar.value, { conSaldo: estado.conSaldo, orden: estado.orden });
    if (estado.sel >= estado.lista.length) estado.sel = Math.max(0, estado.lista.length - 1);
    const filas = estado.lista.slice(0, MAX_FILAS);
    const tabla = POS.ui.tabla([
      { t: 'Nombre', v: (c) => h('span', { class: 'cl-nom' }, c.nombre, c.rfc ? h('span', { class: 'cl-sub' }, c.rfc) : null) },
      { t: 'Teléfono', v: (c) => c.telefono || '' },
      { t: 'Precio', v: (c) => h('span', { class: 'pill' + (c.nivel === 'mayoreo' ? ' warn' : '') }, nivelTxt(c)) },
      { t: 'Crédito', v: (c) => (c.credito ? h('span', { class: 'pill ok' }, 'Sí') : h('span', { class: 'muted' }, 'No')) },
      { t: 'Límite', clase: 'num', v: (c) => textoLimite(c) },
      { t: 'Saldo', clase: 'num', v: (c) => { const s = saldoDe(c); return h('span', { class: excede(c) ? 'cl-rojo' : s < -0.005 ? 'cl-verde' : s > 0.005 ? '' : 'muted' }, s < -0.005 ? 'A favor ' + POS.fmt(-s) : POS.fmt(s)); } }
    ], filas, {
      vacio: ui.buscar.value.trim() || estado.conSaldo ? 'Ningún cliente coincide.' : 'Aún no hay clientes. Presiona Insert para dar de alta el primero.',
      alClic: (c, i) => { estado.sel = i; marcarSel(); ficha(c.id); }
    });
    ui.cont.textContent = '';
    ui.cont.append(tabla);
    if (estado.lista.length > MAX_FILAS) ui.cont.append(h('div', { class: 'cl-pie' }, 'Mostrando ' + MAX_FILAS + ' de ' + estado.lista.length + '. Escribe en la búsqueda para encontrar los demás.'));
    marcarSel();
  }

  function marcarSel() {
    if (!ui) return;
    const tb = ui.cont.querySelector('tbody');
    if (!tb || !estado.lista.length) return;
    [...tb.rows].forEach((r, i) => r.classList.toggle('sel', i === estado.sel));
    const r = tb.rows[estado.sel];
    r && r.scrollIntoView({ block: 'nearest' });
  }

  async function nuevoDesdePantalla() {
    const c = await editar(null);
    if (c) ficha(c.id);
  }

  function atajos(e) {
    if (!ui || e.defaultPrevented) return false; // p. ej. el Enter que cerró un modal
    const act = document.activeElement;
    const enBuscar = act === ui.buscar;
    if (e.ctrlKey && !e.altKey && (e.key === 'f' || e.key === 'F')) { ui.buscar.focus(); ui.buscar.select(); return true; }
    if (e.key === '/' && !enCampo(act)) { ui.buscar.focus(); ui.buscar.select(); return true; }
    if (e.key === 'Insert') { nuevoDesdePantalla(); return true; }
    if (e.altKey && (e.key === 's' || e.key === 'S')) { ui.chk.checked = !ui.chk.checked; ui.chk.dispatchEvent(new Event('change')); return true; }
    const libre = enBuscar || !act || act === document.body || (ui.el.contains(act) && !enCampo(act) && act.tagName !== 'BUTTON');
    if (!libre) return false;
    const n = Math.min(estado.lista.length, MAX_FILAS);
    if (e.key === 'ArrowDown' && n) { estado.sel = Math.min(n - 1, estado.sel + 1); marcarSel(); return true; }
    if (e.key === 'ArrowUp' && n) { estado.sel = Math.max(0, estado.sel - 1); marcarSel(); return true; }
    if (e.key === 'PageDown' && n) { estado.sel = Math.min(n - 1, estado.sel + 10); marcarSel(); return true; }
    if (e.key === 'PageUp' && n) { estado.sel = Math.max(0, estado.sel - 10); marcarSel(); return true; }
    if (e.key === 'Enter' && estado.lista[estado.sel]) { ficha(estado.lista[estado.sel].id); return true; }
    if (e.key === 'Escape' && enBuscar && ui.buscar.value) { ui.buscar.value = ''; estado.sel = 0; dibujarLista(); return true; }
    return false;
  }

  POS.pantalla('clientes', {
    titulo: 'Clientes', tecla: 'F3', icono: '👥',
    montar,
    mostrar() { cargar().catch((e) => console.error(e)); setTimeout(() => ui && ui.buscar.focus(), 0); },
    atajos
  });

  POS.clientes = { elegir, abonar, ficha, editar, estadoCuenta, calcularEstado, ventas: ventasCliente, todos, excede, disponible };
})();
