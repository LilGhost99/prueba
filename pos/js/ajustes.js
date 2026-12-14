// Ajustes: datos del negocio, conexión con Google, impresión, respaldo y restauración.
(() => {
  const { h } = POS;
  const VERSION_APP = '1.0';

  const css = document.createElement('style');
  css.textContent = `
  .aj-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(380px,1fr));gap:14px;align-items:start}
  .aj-grid .tarjeta h2{margin-bottom:10px}
  .aj-fila{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px}
  .aj-check{display:flex;gap:8px;align-items:center;margin-top:10px;font-size:15px}
  .aj-check input{width:20px;min-height:20px}
  .aj-out{font-size:13px;max-height:180px;overflow:auto;margin-top:8px}
  .aj-out div{padding:4px 0;border-bottom:1px solid #eef2ec}
  .aj-ayuda{font-size:14px;color:var(--mut);margin:6px 0 0;padding-left:18px}
  .aj-ayuda li{margin:3px 0}
  code{background:#eef2ec;padding:1px 5px;border-radius:4px;font-size:13px}
  `;
  document.head.append(css);

  let raiz;
  const inp = (valor, extra = {}) => h('input', { value: valor ?? '', ...extra });

  async function dibujar() {
    raiz.textContent = '';
    const negocio = (await POS.db.cfg('negocio', {})) || {};
    const caja = await POS.db.cfg('caja', 'Caja 1');
    const pin = await POS.db.cfg('pin', '');
    const api = await POS.db.cfg('api', '');
    const ancho = await POS.db.cfg('ticketAncho', 58);
    const auto = await POS.db.cfg('imprimirAuto', true);
    const corteFin = await POS.db.cfg('enviarCorteFinanzas', true);

    raiz.append(h('div', { class: 'barra' }, h('h1', null, 'Ajustes'), h('span', { class: 'muted' }, 'Versión ' + VERSION_APP)));
    const grid = h('div', { class: 'aj-grid' });
    raiz.append(grid);

    // --- Negocio ---
    const f = {
      nombre: inp(negocio.nombre), direccion: inp(negocio.direccion), telefono: inp(negocio.telefono), rfc: inp(negocio.rfc),
      mensaje: inp(negocio.mensaje), lugar: inp(negocio.lugar || 'Zempoala, Hidalgo'), contacto: h('textarea', null, negocio.contacto || ''), datosFiscales: h('textarea', null, negocio.datosFiscales || ''),
      caja: inp(caja)
    };
    grid.append(h('div', { class: 'tarjeta' }, h('h2', null, 'Datos del negocio (ticket y cotizaciones)'),
      h('div', { class: 'grid2' }, POS.ui.campo('Nombre', f.nombre), POS.ui.campo('Nombre de esta caja', f.caja)),
      POS.ui.campo('Dirección', f.direccion),
      h('div', { class: 'grid2' }, POS.ui.campo('Teléfono', f.telefono), POS.ui.campo('RFC', f.rfc)),
      h('div', { class: 'grid2' }, POS.ui.campo('Mensaje al final del ticket', f.mensaje), POS.ui.campo('Lugar (para cotizaciones)', f.lugar)),
      POS.ui.campo('Contacto (cotizaciones)', f.contacto, 'Ej. nombre y celular de quien atiende'),
      POS.ui.campo('Datos fiscales y bancarios (cotizaciones)', f.datosFiscales, 'Opcional. Aparece en las cotizaciones impresas.'),
      h('div', { class: 'acciones' }, h('button', { class: 'primario', onclick: async () => {
        await POS.db.setCfg('negocio', { ...((await POS.db.cfg('negocio', {})) || {}), lugar: f.lugar.value.trim(), nombre: f.nombre.value.trim(), direccion: f.direccion.value.trim(), telefono: f.telefono.value.trim(), rfc: f.rfc.value.trim(), mensaje: f.mensaje.value.trim(), contacto: f.contacto.value.trim(), datosFiscales: f.datosFiscales.value.trim() });
        await POS.db.setCfg('caja', f.caja.value.trim() || 'Caja 1');
        pintarCaja();
        POS.ui.aviso('Datos guardados');
      } }, 'Guardar'))));

    // --- Conexión ---
    const fPin = inp(pin, { type: 'password', inputmode: 'numeric', autocomplete: 'off' });
    const fApi = inp(api, { placeholder: 'Vacío = conector de la familia (ya configurado)' });
    const res = h('div', { class: 'muted', style: { marginTop: '8px' } });
    const salida = h('div', { class: 'aj-out' });
    grid.append(h('div', { class: 'tarjeta' }, h('h2', null, 'Conexión con Google Sheets'),
      h('p', { class: 'muted', style: { margin: '0 0 8px' } }, 'Todo se guarda primero en esta compu. Cuando hay internet se sube solo a la hoja de Google y a la app Finanzas.'),
      POS.ui.campo('PIN de la familia', fPin),
      POS.ui.campo('Link del conector (opcional)', fApi),
      h('div', { class: 'aj-fila' },
        h('button', { class: 'primario', onclick: async () => {
          await POS.db.setCfg('pin', fPin.value.trim());
          await POS.db.setCfg('api', fApi.value.trim());
          res.textContent = 'Probando…';
          try {
            const j = await POS.sync.probar(fApi.value.trim() || POS.sync.API_FIJA, fPin.value.trim());
            if (!j.ok) res.textContent = j.error === 'pin' ? '❌ PIN incorrecto.' : '❌ El conector respondió con error.';
            else if (j.version >= 2) res.textContent = '✅ Conectado. Conector versión ' + j.version + '.';
            else res.textContent = '⚠️ Conectado, pero el conector es la versión anterior: falta actualizarlo para que la caja suba las ventas (ver instrucciones).';
          } catch (e) { res.textContent = '⚪ Sin internet o el link no responde. Se guardó; la caja sigue funcionando sin internet.'; }
          POS.sync.correr();
        } }, 'Guardar y probar'),
        h('button', { onclick: async () => { await POS.sync.correr(); verCola(salida); } }, 'Sincronizar ahora'),
        h('button', { onclick: () => verCola(salida) }, 'Ver pendientes')),
      res, salida));

    // --- Impresión ---
    const fAncho = h('select', null, h('option', { value: '58', selected: ancho == 58 }, '58 mm (rollo como el de la terminal Clip)'), h('option', { value: '80', selected: ancho == 80 }, '80 mm'));
    const fAuto = h('input', { type: 'checkbox', checked: !!auto });
    const fImp = inp(await POS.db.cfg('ticketImprimible', ancho == 80 ? 72 : 46), { type: 'number', min: 30, max: 80, step: 1 });
    const fCorrer = inp(await POS.db.cfg('ticketCorrer', 0), { type: 'number', min: -10, max: 10, step: 1 });
    const fEscala = inp(await POS.db.cfg('ticketEscala', 100), { type: 'number', min: 60, max: 120, step: 5 });
    const fLogo = h('input', { type: 'checkbox', checked: negocio.logoTicket !== false });
    const fCorte = h('input', { type: 'checkbox', checked: !!corteFin });
    grid.append(h('div', { class: 'tarjeta' }, h('h2', null, 'Impresión y finanzas'),
      POS.ui.campo('Ancho del ticket', fAncho),
      h('div', { class: 'grid3' }, POS.ui.campo('Ancho impreso (mm)', fImp, 'Si se corta a la derecha, bájalo'), POS.ui.campo('Correr (mm)', fCorrer, '− izquierda · + derecha'), POS.ui.campo('Tamaño de letra (%)', fEscala)),
      h('label', { class: 'aj-check' }, fLogo, 'Logo en el ticket'),
      h('label', { class: 'aj-check' }, fAuto, 'Imprimir ticket automáticamente al cobrar'),
      h('label', { class: 'aj-check' }, fCorte, 'Al hacer el corte, anotarlo solo en la app Finanzas como venta del día'),
      h('p', { class: 'muted', style: { fontSize: '13px' } }, 'Mientras usen eleventa en paralelo, ya no anoten a mano el "Corte del día" en Finanzas cuando el corte venga de esta caja, para no contarlo doble.'),
      h('div', { class: 'aj-fila' },
        h('button', { class: 'primario', onclick: async () => {
          await POS.db.setCfg('ticketAncho', Number(fAncho.value));
          await POS.db.setCfg('ticketImprimible', Number(fImp.value) || 46);
          await POS.db.setCfg('ticketCorrer', Number(fCorrer.value) || 0);
          await POS.db.setCfg('ticketEscala', Number(fEscala.value) || 100);
          await POS.db.setCfg('negocio', { ...((await POS.db.cfg('negocio', {})) || {}), logoTicket: fLogo.checked });
          await POS.db.setCfg('imprimirAuto', fAuto.checked);
          await POS.db.setCfg('enviarCorteFinanzas', fCorte.checked);
          POS.ui.aviso('Guardado');
        } }, 'Guardar'),
        h('button', { onclick: async () => {
          await POS.db.setCfg('ticketAncho', Number(fAncho.value));
          await POS.db.setCfg('ticketImprimible', Number(fImp.value) || 46);
          await POS.db.setCfg('ticketCorrer', Number(fCorrer.value) || 0);
          await POS.db.setCfg('ticketEscala', Number(fEscala.value) || 100);
          await POS.db.setCfg('negocio', { ...((await POS.db.cfg('negocio', {})) || {}), logoTicket: fLogo.checked });
          if (POS.imprimir && POS.imprimir.prueba) POS.imprimir.prueba(); else POS.ui.aviso('La impresión aún no está lista', 'error');
        } }, 'Imprimir ticket de prueba')),
      h('details', { style: { marginTop: '10px' } }, h('summary', null, 'Imprimir directo sin que salga la ventana de impresión'),
        h('ol', { class: 'aj-ayuda' },
          h('li', null, 'En Windows, pon la impresora de tickets como "Predeterminada" (Configuración → Impresoras).'),
          h('li', null, 'Clic derecho en el acceso directo de la caja → Propiedades.'),
          h('li', null, 'Al final del campo "Destino" agrega un espacio y ', h('code', null, '--kiosk-printing'), '.'),
          h('li', null, 'Cierra Chrome por completo y ábrelo desde ese acceso directo.')))));

    // --- Respaldo ---
    const archivo = h('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' } });
    archivo.addEventListener('change', async () => {
      const fl = archivo.files[0]; archivo.value = '';
      if (!fl) return;
      try {
        const json = JSON.parse(await fl.text());
        const ok = await POS.ui.confirmar('Esto REEMPLAZA todos los datos de esta compu con los del respaldo del ' + (json.fecha || '?') + '. ¿Continuar?', { si: 'Restaurar', peligro: true });
        if (!ok) return;
        await POS.db.restaurar(json);
        POS.ui.aviso('Respaldo restaurado. Recargando…');
        setTimeout(() => location.reload(), 900);
      } catch (e) { POS.ui.aviso('No se pudo leer el respaldo: ' + e.message, 'error', 5000); }
    });
    grid.append(h('div', { class: 'tarjeta' }, h('h2', null, 'Respaldo'),
      h('p', { class: 'muted', style: { margin: '0 0 8px' } }, 'Las ventas ya se suben a Google, pero conviene sacar un respaldo completo cada semana (a una USB o a tu Drive).'),
      h('div', { class: 'aj-fila' },
        h('button', { class: 'primario', onclick: descargarRespaldo }, 'Descargar respaldo'),
        h('button', { onclick: () => archivo.click() }, 'Restaurar desde archivo'),
        h('button', { onclick: restaurarGoogle }, 'Traer productos y clientes de Google')),
      archivo,
      h('p', { class: 'muted', style: { fontSize: '13px', marginTop: '10px' } }, '"Traer de Google" sirve para instalar la caja en otra compu: baja los productos y clientes que ya están en la hoja.')));

    // --- Instalar ---
    grid.append(h('div', { class: 'tarjeta' }, h('h2', null, 'Instalar como programa'),
      h('ol', { class: 'aj-ayuda' },
        h('li', null, 'Abre esta página en Chrome o Edge.'),
        h('li', null, 'En la barra de direcciones toca el ícono de instalar (una pantallita con flecha) o menú ⋮ → "Instalar Caja Biorganics".'),
        h('li', null, 'Queda un ícono en el escritorio y abre en su propia ventana, aunque no haya internet.')),
      h('p', { class: 'muted', style: { fontSize: '13px' } }, 'Los datos viven en esta compu dentro de Chrome. No borres los "datos de sitios" del navegador, o se pierde lo que no se haya subido.')));

    pintarCaja();
  }

  async function verCola(el) {
    const cola = await POS.db.all('outbox');
    el.textContent = '';
    if (!cola.length) { el.append(h('div', null, '✅ No hay nada pendiente por subir.')); return; }
    el.append(h('div', null, h('b', null, cola.length + ' pendientes')));
    for (const i of cola.slice(0, 50)) {
      el.append(h('div', null, i.creado + ' · ' + i.accion + (i.datos && i.datos.id ? ' ' + i.datos.id : '') + (i.intentos ? ' · intentos ' + i.intentos : '') + (i.error ? ' · ' + i.error : '')));
    }
  }

  async function descargarRespaldo() {
    const datos = await POS.db.respaldo();
    const blob = new Blob([JSON.stringify(datos)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: 'respaldo-caja-biorganics-' + POS.hoy() + '.json' });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    await POS.db.setCfg('ultimoRespaldo', POS.ahora());
    POS.ui.aviso('Respaldo descargado');
  }

  async function restaurarGoogle() {
    // Primero se sube lo pendiente: si no, lo de Google estaría atrasado respecto a esta caja.
    const pendientes = await POS.db.count('outbox');
    if (pendientes) {
      POS.ui.aviso('Antes de traer datos de Google hay que subir lo pendiente (' + pendientes + '). Conéctate a internet y usa "Sincronizar ahora"; si algo no sube, revisa "Ver pendientes".', 'error', 8000);
      return;
    }
    const ok = await POS.ui.confirmar('Se bajan los productos y clientes de la hoja de Google y se ajustan los folios para no repetir números. Las ventas no se tocan. ¿Continuar?', { si: 'Traer de Google' });
    if (!ok) return;
    try {
      POS.ui.aviso('Descargando…', 'info');
      const j = await POS.sync.snapshot();
      const prods = j.productos || [], clis = j.clientes || [];
      // Folios: seguir después del mayor (el de aquí o el de Google) para no repetir V-000001, etc.
      const remotos = j.folios || {};
      await POS.db.tx(['config'], 'readwrite', async (t) => {
        const r = await t.get('config', 'folios');
        const f = (r && r.value) || {};
        for (const k of Object.keys(remotos)) {
          const n = Number(remotos[k]) || 0;
          if (n > (Number(f[k]) || 0)) f[k] = n;
        }
        await t.put('config', { key: 'folios', value: f });
      });
      // Existencias y saldos: los de aquí no se reemplazan salvo que se confirme.
      const locP = new Map((await POS.db.all('productos')).map((p) => [p.id, p]));
      const locC = new Map((await POS.db.all('clientes')).map((c) => [c.id, c]));
      const difP = prods.filter((p) => locP.has(p.id) && POS.r2(locP.get(p.id).existencia) !== POS.r2(p.existencia));
      const difC = clis.filter((c) => locC.has(c.id) && POS.r2(locC.get(c.id).saldo) !== POS.r2(c.saldo));
      let usarRemotos = false;
      if (difP.length || difC.length) {
        const partes = [];
        if (difP.length) partes.push(difP.length + ' producto' + (difP.length === 1 ? '' : 's') + ' con existencia distinta');
        if (difC.length) partes.push(difC.length + ' cliente' + (difC.length === 1 ? '' : 's') + ' con saldo distinto');
        usarRemotos = await POS.ui.confirmar('En esta caja hay ' + partes.join(' y ') + ' a lo que dice Google. ¿Reemplazar también existencias y saldos con los de Google? Si no estás seguro, conserva los de aquí.',
          { titulo: 'Existencias y saldos', si: 'Usar los de Google', no: 'Conservar los de aquí', peligro: true });
      }
      const mezclar = (remoto, local, campo) => (local && !usarRemotos ? { ...remoto, [campo]: local[campo] } : remoto);
      for (let i = 0; i < prods.length; i += 200) {
        await POS.db.tx(['productos'], 'readwrite', async (t) => { for (const p of prods.slice(i, i + 200)) await t.put('productos', mezclar(p, locP.get(p.id), 'existencia')); });
        await new Promise((r) => setTimeout(r));
      }
      await POS.db.tx(['clientes'], 'readwrite', async (t) => { for (const c of clis) await t.put('clientes', mezclar(c, locC.get(c.id), 'saldo')); });
      POS.emit('producto-cambio'); POS.emit('cliente-cambio');
      POS.ui.aviso(prods.length + ' productos y ' + clis.length + ' clientes traídos de Google' + ((difP.length || difC.length) && !usarRemotos ? ' (se conservaron las existencias y saldos de aquí)' : ''));
    } catch (e) { POS.ui.aviso('No se pudo: ' + e.message, 'error', 5000); }
  }

  async function pintarCaja() {
    const el = POS.$('#caja-nombre');
    if (el) el.textContent = await POS.db.cfg('caja', 'Caja 1');
  }

  POS.pantalla('ajustes', {
    titulo: 'Ajustes', tecla: 'F8', icono: '⚙️',
    montar(el) { raiz = el; dibujar(); },
    mostrar() { dibujar(); }
  });
  POS.on('listo', async () => {
    pintarCaja();
    if (!(await POS.db.cfg('pin', ''))) POS.ui.aviso('Falta poner el PIN en Ajustes (F8) para subir las ventas a Google.', 'info', 7000);
  });
})();
