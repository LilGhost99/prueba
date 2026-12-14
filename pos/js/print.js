// Impresión: ticket 58/80 mm (venta, abono, corte) y hojas tamaño carta (cotización, estado de cuenta).
// Mecanismo: llena #impresion (solo visible en @media print), ajusta @page y llama window.print().
(() => {
  const h = (...a) => POS.h(...a);
  const fmt = (n) => POS.fmt(n);
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  // ---------- Utilidades ----------
  const fechaLarga = (s) => {
    const [y, m, d] = String(s || POS.hoy()).slice(0, 10).split('-');
    return (+d) + ' de ' + MESES[+m - 1] + ' de ' + y;
  };
  const sumarDias = (dia, n) => {
    const [y, m, d] = String(dia).slice(0, 10).split('-').map(Number);
    return POS.hoy(new Date(y, m - 1, d + (Number(n) || 0)));
  };
  const lineas = (txt) => String(txt || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const UNIDADES = { pza: 'PZA', kg: 'KG', lt: 'LT', l: 'LT', servicio: 'SERV' };
  const unidadTxt = (u) => UNIDADES[String(u || 'pza').toLowerCase()] || String(u || '').toUpperCase();

  // Número a letras (español de México): 2500.5 -> "DOS MIL QUINIENTOS PESOS 50/100 M.N."
  const U = ['', 'UN', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE', 'DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE',
    'DIECISÉIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE', 'VEINTE', 'VEINTIÚN', 'VEINTIDÓS', 'VEINTITRÉS', 'VEINTICUATRO', 'VEINTICINCO',
    'VEINTISÉIS', 'VEINTISIETE', 'VEINTIOCHO', 'VEINTINUEVE'];
  const D = ['', '', '', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
  const C = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];
  const menorMil = (x) => {
    if (x === 100) return 'CIEN';
    const c = Math.floor(x / 100), r = x % 100;
    let s = C[c];
    if (r) s += (s ? ' ' : '') + (r < 30 ? U[r] : D[Math.floor(r / 10)] + (r % 10 ? ' Y ' + U[r % 10] : ''));
    return s;
  };
  const entero = (x) => {
    if (x === 0) return 'CERO';
    const partes = [];
    const mill = Math.floor(x / 1e6), miles = Math.floor((x % 1e6) / 1000), r = x % 1000;
    if (mill) partes.push(mill === 1 ? 'UN MILLÓN' : menorMil(mill % 1000) + ' MILLONES');
    if (miles) partes.push(miles === 1 ? 'MIL' : menorMil(miles) + ' MIL');
    if (r) partes.push(menorMil(r));
    let s = partes.join(' ');
    if (mill && !miles && !r) s += ' DE';
    return s;
  };
  const enLetras = (n) => {
    const v = Math.abs(POS.r2(n));
    let e = Math.floor(v);
    let cent = Math.round((v - e) * 100);
    if (cent === 100) { e += 1; cent = 0; }
    return entero(e) + (e === 1 ? ' PESO ' : ' PESOS ') + String(cent).padStart(2, '0') + '/100 M.N.';
  };

  // ---------- Estilos (se inyectan una vez) ----------
  const CSS = `
#impresion.pr-medir{display:block!important;position:fixed;left:-3000px;top:0;visibility:hidden;pointer-events:none}
#impresion{-webkit-print-color-adjust:exact;print-color-adjust:exact}
#impresion.pr-pdf{display:block!important;position:fixed;left:-10000px;top:0;width:192mm;background:#fff;pointer-events:none}
#impresion.pr-pdf .pr-carta{min-height:0}
/* ----- Ticket térmico ----- */
#impresion .pr-tk{width:var(--tk-w,46mm);margin:0 0 0 var(--tk-ml,6mm);padding:2mm 2mm 5mm;font:600 12px/1.3 "Segoe UI",Arial,Helvetica,sans-serif;color:#000;background:#fff;overflow-wrap:anywhere}
#impresion.pr-80 .pr-tk{width:72mm;padding:2mm 3mm 5mm}
#impresion .pr-tk *{color:#000!important;background:transparent!important;box-shadow:none!important}
#impresion .pr-logo{display:block;margin:0 auto 1mm;width:13mm;height:13mm}
#impresion .pr-c{text-align:center}
#impresion .pr-neg{font-size:14px;font-weight:800;letter-spacing:.3px}
#impresion .pr-chico{font-size:11px}
#impresion .pr-tit{text-align:center;font-size:13px;font-weight:800;margin:1mm 0}
#impresion .pr-hr{border:0;border-top:1px dashed #000;margin:1.5mm 0;height:0}
#impresion .pr-hr2{border:0;border-top:2px solid #000;margin:1.5mm 0;height:0}
#impresion .pr-fila{display:flex;justify-content:space-between;align-items:baseline;gap:2mm}
#impresion .pr-fila>:first-child{flex:1 1 auto;overflow-wrap:anywhere}
#impresion .pr-fila>:last-child{flex:none;white-space:nowrap;text-align:right}
#impresion .pr-it{margin:0 0 1.2mm;break-inside:avoid}
#impresion .pr-it-n{font-weight:700;overflow-wrap:anywhere}
#impresion .pr-total{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;font-size:19px;font-weight:800;line-height:1.15;margin:1mm 0}
#impresion .pr-total>:last-child{margin-left:auto;white-space:nowrap}
#impresion .pr-marca{border:2px solid #000;text-align:center;font-size:16px;font-weight:800;letter-spacing:2px;margin:1.5mm 0;padding:.8mm 1mm}
#impresion .pr-firma{margin:14mm 3mm 0;border-top:1px solid #000;padding-top:1mm;text-align:center;font-size:11px}
#impresion .pr-nota{font-size:11px;margin-top:1mm;white-space:pre-wrap}
#impresion .pr-sec{font-weight:800;margin-top:1.5mm;border-bottom:1px solid #000}
#impresion .pr-b{font-weight:800}
/* ----- Hoja carta ----- */
#impresion .pr-carta{--v:#1A4E2B;--vc:#B4E6AA;--vx:#eef7ea;font:10pt/1.35 "Segoe UI",Arial,Helvetica,sans-serif;color:#1d2420;background:#fff;min-height:250mm;display:flex;flex-direction:column}
#impresion .pr-carta *{box-sizing:border-box}
#impresion .pr-cab{display:flex;align-items:center;gap:5mm;padding-bottom:2.5mm;border-bottom:3px solid var(--v)}
#impresion .pr-cab img{width:18mm;height:18mm;border-radius:3mm;flex:none}
#impresion .pr-cab-n{flex:1}
#impresion .pr-cab-n b{display:block;font-size:20pt;line-height:1.05;color:var(--v);letter-spacing:.5px}
#impresion .pr-cab-n small{display:block;color:#4d5a51;font-size:9pt;margin-top:1mm}
#impresion .pr-doc{text-align:right;flex:none}
#impresion .pr-doc b{display:block;background:var(--v);color:#fff;font-size:14pt;letter-spacing:2px;padding:1.5mm 5mm;border-radius:2mm}
#impresion .pr-doc span{display:block;margin-top:1.5mm;font-size:11pt;font-weight:700;color:var(--v)}
#impresion .pr-acento{height:1.5mm;background:var(--vc);margin-bottom:4mm}
#impresion .pr-lugar{text-align:right;margin:0 0 3mm}
#impresion .pr-dest{margin-bottom:3mm}
#impresion .pr-dest p{margin:0}
#impresion .pr-dest .pr-at{font-weight:700;font-size:11pt;text-transform:uppercase}
#impresion .pr-intro{margin:0 0 2mm}
#impresion .pr-tabla{width:100%;border-collapse:collapse;font-size:9.5pt}
#impresion .pr-tabla th{background:var(--v);color:#fff;font-weight:600;text-align:left;padding:1.6mm 2.5mm;font-size:9pt;text-transform:uppercase;letter-spacing:.3px}
#impresion .pr-tabla td{padding:1.1mm 2.5mm;border-bottom:1px solid #d6e6d0;vertical-align:top}
#impresion .pr-tabla tbody tr:nth-child(even) td{background:var(--vx)}
#impresion .pr-tabla tr{break-inside:avoid}
#impresion .pr-tabla .pr-n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
#impresion .pr-tabla .pr-cc{text-align:center;white-space:nowrap}
#impresion .pr-tabla tfoot td{border:0;background:none;padding-top:2mm}
#impresion .pr-tot{display:flex;justify-content:flex-end;margin-top:2mm}
#impresion .pr-tot>div{display:flex;align-items:center;gap:6mm;background:var(--v);color:#fff;padding:1.5mm 5mm;border-radius:2mm;font-size:13pt;font-weight:700}
#impresion .pr-tot>div span:first-child{letter-spacing:2px;font-size:11pt}
#impresion .pr-letra{text-align:right;font-size:9pt;color:#4d5a51;margin-top:1.5mm;font-weight:600}
#impresion .pr-cond{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin-top:4mm;break-inside:avoid}
#impresion .pr-cond>div{border:1px solid #cfe3c8;border-left:4px solid var(--v);border-radius:1.5mm;padding:1.5mm 3mm;background:var(--vx)}
#impresion .pr-cond small,#impresion .pr-bloq small{display:block;font-size:8pt;text-transform:uppercase;letter-spacing:.5px;color:#4d5a51;font-weight:700}
#impresion .pr-cond b{font-size:10.5pt}
#impresion .pr-notas{margin-top:3mm;white-space:pre-wrap;break-inside:avoid}
#impresion .pr-bloqs{display:grid;grid-template-columns:repeat(2,1fr);gap:5mm;margin-top:4mm;break-inside:avoid}
#impresion .pr-bloq{border-top:2px solid var(--vc);padding-top:1.5mm;font-size:9pt;line-height:1.3;white-space:pre-wrap}
#impresion .pr-bloq.pr-solo{grid-column:1/-1}
#impresion .pr-pie{margin-top:auto;padding-top:4mm}
#impresion .pr-pie div{background:var(--v);color:#fff;text-align:center;font-weight:700;letter-spacing:3px;padding:1.5mm;border-radius:1.5mm;font-size:10pt}
#impresion .pr-pie small{display:block;text-align:center;color:#4d5a51;font-size:8pt;margin-top:1.5mm}
#impresion .pr-marca-c{border:2px solid #b3261e;color:#b3261e;font-weight:800;text-align:center;letter-spacing:3px;padding:1.5mm;margin-bottom:4mm}
#impresion .pr-ficha{display:grid;grid-template-columns:repeat(2,1fr);gap:1.5mm 8mm;margin-bottom:5mm;padding:3mm 4mm;background:var(--vx);border-radius:2mm}
#impresion .pr-ficha p{margin:0}
#impresion .pr-ficha small{color:#4d5a51;font-weight:700;font-size:8pt;text-transform:uppercase;margin-right:2mm}
#impresion .pr-saldo{display:flex;justify-content:flex-end;margin-top:4mm;break-inside:avoid}
#impresion .pr-saldo>div{border:2px solid var(--v);border-radius:2mm;padding:2.5mm 6mm;text-align:right}
#impresion .pr-saldo small{display:block;font-size:8.5pt;font-weight:700;letter-spacing:1px;color:var(--v)}
#impresion .pr-saldo b{font-size:18pt;color:var(--v)}
`;
  function estilos() {
    if (!document.getElementById('pr-estilos')) document.head.append(h('style', { id: 'pr-estilos' }, CSS));
  }
  function ponerPagina(regla) {
    let s = document.getElementById('pr-page');
    if (!s) { s = h('style', { id: 'pr-page' }); document.head.append(s); }
    s.textContent = regla;
  }

  async function esperarImagenes(zona) {
    const imgs = [...zona.querySelectorAll('img')];
    await Promise.all(imgs.map((img) => new Promise((ok) => {
      if (img.complete && img.naturalWidth) return ok();
      const t = setTimeout(ok, 3000);
      img.addEventListener('load', () => { clearTimeout(t); ok(); }, { once: true });
      img.addEventListener('error', () => { clearTimeout(t); img.remove(); ok(); }, { once: true });
    })));
  }

  // Alto del contenido en mm (para que la hoja del ticket mida lo mismo que el ticket y no salgan hojas en blanco).
  function medirMM(zona) {
    zona.classList.add('pr-medir');
    const px = zona.firstElementChild ? zona.firstElementChild.getBoundingClientRect().height : 0;
    zona.classList.remove('pr-medir');
    return Math.max(40, Math.ceil(px * 25.4 / 96) + 3);
  }

  // ---------- PDF descargado (hojas carta) ----------
  const PDF_URL = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
  let pdfProm = null;
  function cargarPDF() {
    if (window.html2pdf) return Promise.resolve(window.html2pdf);
    if (!pdfProm) pdfProm = new Promise((ok, mal) => {
      const s = document.createElement('script');
      s.src = PDF_URL; s.async = true; s.crossOrigin = 'anonymous';
      s.onload = () => (window.html2pdf ? ok(window.html2pdf) : mal(new Error('sin html2pdf')));
      s.onerror = () => { pdfProm = null; s.remove(); mal(new Error('No se pudo cargar el generador de PDF (la primera vez necesita internet).')); };
      document.head.append(s);
    });
    return pdfProm;
  }
  async function descargarPDF(zona, nodo, titulo) {
    const lib = await cargarPDF();
    // html2pdf copia la hoja a su propio contenedor; le pasamos los mismos estilos.
    if (!document.getElementById('pr-estilos-pdf')) document.head.append(h('style', { id: 'pr-estilos-pdf' }, CSS.split('#impresion').join('.html2pdf__container')));
    zona.classList.add('pr-pdf');
    try {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const nombre = (titulo || 'Documento').replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim() + '.pdf';
      await lib().set({
        margin: 12, filename: nombre,
        image: { type: 'jpeg', quality: 0.96 },
        html2canvas: { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false },
        jsPDF: { unit: 'mm', format: 'letter', orientation: 'portrait' },
        pagebreak: { mode: ['css', 'legacy'], avoid: ['tr', '.pr-tot', '.pr-cond', '.pr-bloqs'] }
      }).from(nodo).save();
      POS.ui && POS.ui.aviso('PDF descargado: ' + nombre + ' (carpeta Descargas)', 'ok', 5000);
      return true;
    } finally { zona.classList.remove('pr-pdf'); }
  }

  // ---------- Motor de impresión (en cola, una a la vez) ----------
  let cola = Promise.resolve();
  let turno = 0;
  function imprimirDoc(nodo, formato, titulo) {
    const tarea = cola.then(() => hacer(nodo, formato, titulo)).catch((e) => { console.error('Impresión:', e); return false; });
    cola = tarea;
    return tarea;
  }
  async function hacer(nodo, formato, titulo) {
    estilos();
    const zona = document.getElementById('impresion');
    if (!zona) return false;
    const mio = ++turno;
    zona.textContent = '';
    zona.className = 'pr-' + formato;
    zona.append(nodo);
    await esperarImagenes(zona);
    if (formato !== 'carta') {
      // Ancho imprimible y corrimiento configurables (Ajustes → Impresión): cada impresora térmica tiene su margen.
      const papel = formato === '80' ? 80 : 58;
      const w = Math.min(papel, Math.max(30, Number(await POS.db.cfg('ticketImprimible', formato === '80' ? 72 : 46)) || 46));
      const x = Number(await POS.db.cfg('ticketCorrer', 0)) || 0;
      zona.style.setProperty('--tk-w', w + 'mm');
      zona.style.setProperty('--tk-ml', Math.max(0, (papel - w) / 2 + x) + 'mm');
      zona.style.setProperty('zoom', String((Number(await POS.db.cfg('ticketEscala', 100)) || 100) / 100));
    } else { zona.style.removeProperty('--tk-w'); zona.style.removeProperty('--tk-ml'); zona.style.removeProperty('zoom'); }
    if (formato === 'carta') {
      // Cotizaciones y estados de cuenta: se descargan como PDF (la impresora del local es de tickets).
      try {
        const ok = await descargarPDF(zona, nodo, titulo);
        if (mio === turno) { zona.textContent = ''; zona.className = ''; }
        return ok;
      } catch (e) {
        console.warn('PDF:', e);
        POS.ui && POS.ui.aviso('No se pudo generar el PDF (' + (e.message || e) + '). Se abre la impresión: elige "Guardar como PDF".', 'error', 7000);
      }
    }
    if (formato === 'carta') ponerPagina('@page{size:letter;margin:12mm}');
    else ponerPagina('@page{size:' + (formato === '80' ? 80 : 58) + 'mm ' + medirMM(zona) + 'mm;margin:0}');
    const tituloAntes = document.title;
    if (titulo) document.title = titulo;   // Chrome usa el título como nombre sugerido del PDF
    let avisar;
    const despues = new Promise((ok) => { avisar = ok; });
    const alTerminar = () => avisar();
    window.addEventListener('afterprint', alTerminar, { once: true });
    try { window.print(); } catch (e) { console.warn('No se pudo abrir la impresión', e); }
    // En Chrome print() se bloquea hasta cerrar el diálogo; afterprint llega al cerrar.
    await Promise.race([despues, new Promise((ok) => setTimeout(ok, 800))]);
    document.title = tituloAntes;
    // Limpia el contenido cuando termine de verdad (o a los 60 s), salvo que ya haya otra impresión.
    const limpiar = () => { if (mio === turno && zona.firstChild === nodo) { zona.textContent = ''; zona.className = ''; } };
    despues.then(() => setTimeout(limpiar, 300));
    setTimeout(() => { window.removeEventListener('afterprint', alTerminar); limpiar(); }, 60000);
    return true;
  }

  async function negocio() {
    const n = (await POS.db.cfg('negocio', null)) || {};
    return { nombre: 'BIORGANICS HIDALGO', direccion: '', telefono: '', rfc: '', mensaje: '', ...n };
  }
  async function formatoTicket() {
    return Number(await POS.db.cfg('ticketAncho', 58)) === 80 ? '80' : '58';
  }

  // ---------- Piezas del ticket ----------
  const fila = (izq, der, clase) => h('div', { class: 'pr-fila' + (clase ? ' ' + clase : '') }, h('span', null, izq), h('span', null, der));
  const hr = () => h('div', { class: 'pr-hr' });
  const hr2 = () => h('div', { class: 'pr-hr2' });
  function encabezadoTicket(n, conLogo = true) {
    return [
      conLogo && n.logoTicket !== false ? logoBN() : null,
      h('div', { class: 'pr-c pr-neg' }, n.nombre || 'BIORGANICS HIDALGO'),
      n.direccion ? h('div', { class: 'pr-c pr-chico' }, n.direccion) : null,
      n.telefono ? h('div', { class: 'pr-c pr-chico' }, 'Tel. ' + n.telefono) : null,
      n.rfc ? h('div', { class: 'pr-c pr-chico' }, 'RFC: ' + n.rfc) : null
    ];
  }
  // Logo en blanco y negro (solo contorno) para que la térmica no imprima un cuadro negro.
  function logoBN() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('class', 'pr-logo');
    const hoja = document.createElementNS(ns, 'path');
    hoja.setAttribute('d', 'M50 6 C80 22 88 60 50 94 C12 60 20 22 50 6 Z');
    hoja.setAttribute('fill', 'none'); hoja.setAttribute('stroke', '#000'); hoja.setAttribute('stroke-width', '6');
    const t = document.createElementNS(ns, 'text');
    t.setAttribute('x', '50'); t.setAttribute('y', '66'); t.setAttribute('text-anchor', 'middle');
    t.setAttribute('font-size', '46'); t.setAttribute('font-weight', '700'); t.setAttribute('font-family', 'Arial, sans-serif');
    t.textContent = '$';
    svg.append(hoja, t);
    return svg;
  }
  const LETRA = { mayoreo: 'M', especial: 'E' };

  async function construirTicket(venta, op = {}) {
    const n = await negocio();
    const caja = venta.usuario || (await POS.db.cfg('caja', 'Caja 1'));
    const pg = venta.pago || {};
    const items = venta.items || [];
    const cancelada = venta.estado === 'cancelada';
    const letras = new Set();
    const cuerpo = items.map((it) => {
      const l = LETRA[it.nivel] || '';
      if (l) letras.add(it.nivel);
      const importe = it.importe != null ? it.importe : POS.r2(POS.num(it.cant) * POS.num(it.precio));
      return h('div', { class: 'pr-it' },
        h('div', { class: 'pr-it-n' }, it.nombre || it.id || ''),
        fila(POS.fmtCant(it.cant) + ' ' + (it.unidad || 'pza') + ' x ' + fmt(it.precio) + (l ? ' ' + l : ''), fmt(importe)));
    });

    const pagos = [];
    const efectivo = POS.num(pg.efectivo), recibido = POS.num(pg.recibido);
    if (efectivo > 0 || recibido > 0) {
      pagos.push(fila('Efectivo recibido', fmt(recibido || efectivo)));
      pagos.push(fila('Cambio', fmt(pg.cambio || 0)));
    }
    if (POS.num(pg.tarjeta) > 0) pagos.push(fila('Tarjeta', fmt(pg.tarjeta)));
    if (POS.num(pg.transferencia) > 0) pagos.push(fila('Transferencia', fmt(pg.transferencia)));
    if (POS.num(pg.credito) > 0) pagos.push(fila('A crédito', fmt(pg.credito), 'pr-b'));

    // Venta a crédito: saldo del cliente y firma.
    let credito = null;
    if (POS.num(pg.credito) > 0) {
      let cli = null;
      if (venta.clienteId) { try { cli = await POS.db.get('clientes', venta.clienteId); } catch (e) {} }
      const partes = [hr(), h('div', { class: 'pr-sec' }, 'CRÉDITO')];
      if (venta.saldoAnterior != null && venta.saldoNuevo != null) {
        partes.push(fila('Saldo anterior', fmt(venta.saldoAnterior)), fila('Saldo actual', fmt(venta.saldoNuevo), 'pr-b'));
      } else if (cli && !op.copia && !cancelada) {
        partes.push(fila('Saldo anterior', fmt(POS.num(cli.saldo) - POS.num(pg.credito))), fila('Saldo actual', fmt(cli.saldo), 'pr-b'));
      } else if (cli) {
        partes.push(fila('Saldo al ' + POS.fechaBonita(POS.ahora()), fmt(cli.saldo), 'pr-b'));
      }
      if (!cancelada) partes.push(h('div', { class: 'pr-firma' }, 'Firma de conformidad', venta.clienteNombre ? h('div', null, venta.clienteNombre) : null));
      credito = partes;
    }

    const leyenda = [...letras].map((k) => (k === 'mayoreo' ? 'M = precio de mayoreo' : 'E = precio especial')).join(' · ');

    return h('div', { class: 'pr-tk' },
      encabezadoTicket(n),
      op.titulo ? h('div', { class: 'pr-marca' }, op.titulo) : null,
      cancelada ? h('div', { class: 'pr-marca' }, 'CANCELADA') : null,
      op.copia ? h('div', { class: 'pr-marca' }, 'COPIA') : null,
      hr(),
      fila('Folio', venta.id || '—', 'pr-b'),
      fila('Fecha', POS.fechaBonita(venta.fecha)),
      fila('Caja', caja),
      venta.clienteNombre ? h('div', null, 'Cliente: ' + venta.clienteNombre) : null,
      venta.cotizacionId ? h('div', { class: 'pr-chico' }, 'Cotización: ' + venta.cotizacionId) : null,
      hr(),
      cuerpo,
      hr(),
      fila('Artículos', POS.fmtCant(venta.articulos != null ? venta.articulos : items.reduce((a, i) => a + POS.num(i.cant), 0))),
      h('div', { class: 'pr-total' }, h('span', null, 'TOTAL'), h('span', null, fmt(venta.total))),
      pagos,
      credito,
      cancelada ? [hr(), h('div', { class: 'pr-nota' }, 'Cancelada: ' + POS.fechaBonita(venta.canceladaEn) + (venta.motivo ? '\nMotivo: ' + venta.motivo : ''))] : null,
      venta.nota ? h('div', { class: 'pr-nota' }, 'Nota: ' + venta.nota) : null,
      leyenda ? h('div', { class: 'pr-nota' }, leyenda) : null,
      hr(),
      n.mensaje ? h('div', { class: 'pr-c' }, n.mensaje) : null,
      op.copia ? h('div', { class: 'pr-c pr-chico' }, 'Reimpreso ' + POS.fechaBonita(POS.ahora())) : null);
  }

  // ---------- API pública ----------
  async function ticket(venta, op = {}) {
    try {
      if (!venta) return false;
      return imprimirDoc(await construirTicket(venta, op || {}), await formatoTicket(), 'Ticket ' + (venta.id || ''));
    } catch (e) { console.error(e); POS.ui && POS.ui.aviso('No se pudo imprimir el ticket', 'error'); return false; }
  }

  async function abono(ab, cliente, op = {}) {
    try {
      if (!ab) return false;
      const n = await negocio();
      const caja = await POS.db.cfg('caja', 'Caja 1');
      const monto = POS.num(ab.monto);
      let nuevo, anterior;
      if (ab.saldoNuevo != null) { nuevo = POS.num(ab.saldoNuevo); anterior = ab.saldoAnterior != null ? POS.num(ab.saldoAnterior) : nuevo + monto; }
      else if (cliente) { nuevo = POS.num(cliente.saldo); anterior = POS.r2(nuevo + monto); }  // el cliente llega ya con el abono aplicado
      const formas = { efectivo: 'Efectivo', tarjeta: 'Tarjeta', transferencia: 'Transferencia' };
      const doc = h('div', { class: 'pr-tk' },
        encabezadoTicket(n),
        h('div', { class: 'pr-tit' }, 'COMPROBANTE DE ABONO'),
        op && op.copia ? h('div', { class: 'pr-marca' }, 'COPIA') : null,
        hr(),
        fila('Folio', ab.id || '—', 'pr-b'),
        fila('Fecha', POS.fechaBonita(ab.fecha)),
        fila('Caja', caja),
        h('div', null, 'Cliente: ' + (ab.clienteNombre || (cliente && cliente.nombre) || '')),
        hr(),
        anterior != null ? fila('Saldo anterior', fmt(anterior)) : null,
        h('div', { class: 'pr-total' }, h('span', null, 'ABONO'), h('span', null, fmt(monto))),
        fila('Pago con', formas[ab.forma] || ab.forma || 'Efectivo'),
        nuevo != null ? [hr2(), fila('Saldo nuevo', fmt(nuevo), 'pr-b')] : null,
        ab.nota ? h('div', { class: 'pr-nota' }, 'Nota: ' + ab.nota) : null,
        hr(),
        h('div', { class: 'pr-c' }, '¡Gracias por su pago!'));
      return imprimirDoc(doc, await formatoTicket(), 'Abono ' + (ab.id || ''));
    } catch (e) { console.error(e); POS.ui && POS.ui.aviso('No se pudo imprimir el abono', 'error'); return false; }
  }

  async function corte(k) {
    try {
      if (!k) return false;
      const n = await negocio();
      const caja = await POS.db.cfg('caja', 'Caja 1');
      const v = k.ventas || {}, a = k.abonos || {};
      const dif = POS.num(k.diferencia);
      const doc = h('div', { class: 'pr-tk' },
        encabezadoTicket(n, false),
        h('div', { class: 'pr-tit' }, 'CORTE DE CAJA'),
        hr(),
        fila('Folio', k.id || '—', 'pr-b'),
        fila('Caja', caja),
        fila('Desde', POS.fechaBonita(k.desde)),
        fila('Hasta', POS.fechaBonita(k.hasta || k.fecha)),
        h('div', { class: 'pr-sec' }, 'VENTAS'),
        fila('Núm. de ventas', String(v.num || 0)),
        fila('Canceladas', String(v.canceladas || 0)),
        fila('Efectivo', fmt(v.efectivo)),
        fila('Tarjeta', fmt(v.tarjeta)),
        fila('Transferencia', fmt(v.transferencia)),
        fila('Crédito', fmt(v.credito)),
        fila('Total vendido', fmt(v.total), 'pr-b'),
        h('div', { class: 'pr-sec' }, 'ABONOS DE CLIENTES'),
        fila('Efectivo', fmt(a.efectivo)),
        fila('Tarjeta', fmt(a.tarjeta)),
        fila('Transferencia', fmt(a.transferencia)),
        h('div', { class: 'pr-sec' }, 'EFECTIVO EN CAJA'),
        fila('Fondo inicial', fmt(k.fondo)),
        fila('+ Ventas efectivo', fmt(v.efectivo)),
        fila('+ Abonos efectivo', fmt(a.efectivo)),
        fila('+ Entradas', fmt(k.entradas)),
        fila('− Salidas', fmt(k.salidas)),
        hr2(),
        fila('Esperado', fmt(k.esperado), 'pr-b'),
        fila('Contado', fmt(k.contado), 'pr-b'),
        h('div', { class: 'pr-total' }, h('span', null, dif > 0.004 ? 'SOBRANTE' : dif < -0.004 ? 'FALTANTE' : 'DIFERENCIA'), h('span', null, fmt(dif))),
        k.nota ? h('div', { class: 'pr-nota' }, 'Nota: ' + k.nota) : null,
        h('div', { class: 'pr-firma' }, 'Entregó'),
        h('div', { class: 'pr-firma' }, 'Recibió'),
        h('div', { class: 'pr-c pr-chico', style: { marginTop: '3mm' } }, 'Impreso ' + POS.fechaBonita(POS.ahora())));
      return imprimirDoc(doc, await formatoTicket(), 'Corte ' + (k.id || ''));
    } catch (e) { console.error(e); POS.ui && POS.ui.aviso('No se pudo imprimir el corte', 'error'); return false; }
  }

  // ---------- Hojas carta ----------
  function cabeceraCarta(n, titulo, folio) {
    const sub = [n.direccion, n.telefono ? 'Tel. ' + n.telefono : ''].filter(Boolean).join(' · ');
    return [
      h('div', { class: 'pr-cab' },
        h('img', { src: 'icon-192.png', alt: '' }),
        h('div', { class: 'pr-cab-n' }, h('b', null, 'BIORGANICS HIDALGO'), sub ? h('small', null, sub) : null),
        h('div', { class: 'pr-doc' }, h('b', null, titulo), folio ? h('span', null, 'No. ' + folio) : null)),
      h('div', { class: 'pr-acento' })
    ];
  }
  const lugar = (n) => n.lugar || 'Zempoala, Hidalgo';
  function bloquesNegocio(n) {
    const cont = lineas(n.contacto), fis = lineas(n.datosFiscales);
    if (!cont.length && !fis.length) return null;
    const solo = !(cont.length && fis.length);
    return h('div', { class: 'pr-bloqs' },
      cont.length ? h('div', { class: 'pr-bloq' + (solo ? ' pr-solo' : '') }, h('small', null, 'Contacto'), cont.join('\n')) : null,
      fis.length ? h('div', { class: 'pr-bloq' + (solo ? ' pr-solo' : '') }, h('small', null, 'Datos fiscales'), fis.join('\n')) : null);
  }
  const pie = (txt) => h('div', { class: 'pr-pie' }, h('div', null, 'BIORGANICS HIDALGO'), txt ? h('small', null, txt) : null);

  async function cotizacion(c) {
    try {
      if (!c) return false;
      const n = await negocio();
      let cli = null;
      if (c.clienteId) { try { cli = await POS.db.get('clientes', c.clienteId); } catch (e) {} }
      const items = c.items || [];
      const total = c.total != null ? c.total : POS.r2(items.reduce((a, i) => a + POS.num(i.importe), 0));
      const dias = Number(c.vigenciaDias) || 0;
      const dia = c.dia || POS.hoy();
      const nombreCli = c.clienteNombre || (cli && cli.nombre) || '';
      const datosCli = cli ? [cli.rfc ? 'RFC: ' + cli.rfc : '', cli.telefono ? 'Tel. ' + cli.telefono : '', cli.direccion || ''].filter(Boolean).join(' · ') : '';
      const filas = items.map((it) => h('tr', null,
        h('td', { class: 'pr-cc' }, POS.fmtCant(it.cant)),
        h('td', { class: 'pr-cc' }, unidadTxt(it.unidad)),
        h('td', null, it.nombre || ''),
        h('td', { class: 'pr-n' }, fmt(it.precio)),
        h('td', { class: 'pr-n' }, fmt(it.importe != null ? it.importe : POS.num(it.cant) * POS.num(it.precio)))));
      const doc = h('div', { class: 'pr-carta' },
        cabeceraCarta(n, 'COTIZACIÓN', c.id),
        c.estado === 'vendida' ? h('div', { class: 'pr-marca-c' }, 'VENDIDA' + (c.ventaId ? ' · ' + c.ventaId : '')) : null,
        h('p', { class: 'pr-lugar' }, lugar(n) + ', a ' + fechaLarga(dia)),
        h('div', { class: 'pr-dest' },
          h('p', { class: 'pr-at' }, 'Atención: ' + (c.atencion || 'A QUIEN CORRESPONDA')),
          nombreCli ? h('p', null, h('b', null, 'Cliente: '), nombreCli) : null,
          datosCli ? h('p', { style: { fontSize: '9.5pt', color: '#4d5a51' } }, datosCli) : null),
        h('p', { class: 'pr-intro' }, 'Por medio de la presente ponemos a su consideración la siguiente cotización:'),
        h('table', { class: 'pr-tabla' },
          h('thead', null, h('tr', null,
            h('th', { class: 'pr-cc', style: { width: '13mm' } }, 'Cant.'),
            h('th', { class: 'pr-cc', style: { width: '18mm' } }, 'Unidad'),
            h('th', null, 'Descripción'),
            h('th', { class: 'pr-n', style: { width: '30mm', textAlign: 'right' } }, 'Precio unitario'),
            h('th', { class: 'pr-n', style: { width: '30mm', textAlign: 'right' } }, 'Importe'))),
          h('tbody', null, filas.length ? filas : h('tr', null, h('td', { colspan: 5, style: { textAlign: 'center' } }, 'Sin conceptos')))),
        h('div', { class: 'pr-tot' }, h('div', null, h('span', null, 'TOTAL'), h('span', null, fmt(total)))),
        h('div', { class: 'pr-letra' }, '(' + enLetras(total) + ')'),
        h('div', { class: 'pr-cond' },
          h('div', null, h('small', null, 'Condiciones de pago'), h('b', null, c.condiciones || 'CONTADO ANTICIPADO')),
          h('div', null, h('small', null, 'Tiempo de entrega'), h('b', null, c.entrega || 'A CONVENIR')),
          h('div', null, h('small', null, 'Vigencia'), h('b', null, dias ? dias + ' días' : '—'),
            dias ? h('div', { style: { fontSize: '9pt' } }, 'Hasta el ' + fechaLarga(sumarDias(dia, dias))) : null)),
        c.notas ? h('div', { class: 'pr-notas' }, h('b', null, 'Notas: '), c.notas) : null,
        bloquesNegocio(n),
        pie(''));
      const titulo = 'Cotizacion ' + (c.id || '') + (nombreCli ? ' ' + nombreCli : (c.atencion && c.atencion !== 'A QUIEN CORRESPONDA' ? ' ' + c.atencion : ''));
      return imprimirDoc(doc, 'carta', titulo.replace(/[\\/:*?"<>|]/g, ' ').trim());
    } catch (e) { console.error(e); POS.ui && POS.ui.aviso('No se pudo preparar la cotización', 'error'); return false; }
  }

  async function estadoCuenta(cliente, renglones) {
    try {
      if (!cliente) return false;
      const n = await negocio();
      const rs = renglones || [];
      const cargos = POS.r2(rs.reduce((a, r) => a + POS.num(r.cargo), 0));
      const abonos = POS.r2(rs.reduce((a, r) => a + POS.num(r.abono), 0));
      const saldo = cliente.saldo != null ? POS.num(cliente.saldo) : (rs.length ? POS.num(rs[rs.length - 1].saldo) : 0);
      const dato = (et, v) => (v ? h('p', null, h('small', null, et), v) : null);
      const filas = rs.map((r) => h('tr', null,
        h('td', { style: { whiteSpace: 'nowrap' } }, POS.fechaBonita(r.fecha)),
        h('td', null, r.concepto || ''),
        h('td', { class: 'pr-n' }, POS.num(r.cargo) ? fmt(r.cargo) : ''),
        h('td', { class: 'pr-n' }, POS.num(r.abono) ? fmt(r.abono) : ''),
        h('td', { class: 'pr-n' }, fmt(r.saldo))));
      const doc = h('div', { class: 'pr-carta' },
        cabeceraCarta(n, 'ESTADO DE CUENTA', null),
        h('p', { class: 'pr-lugar' }, lugar(n) + ', a ' + fechaLarga(POS.hoy())),
        h('div', { class: 'pr-ficha' },
          dato('Cliente', cliente.nombre || ''),
          dato('Número', cliente.id || ''),
          dato('Teléfono', cliente.telefono),
          dato('RFC', cliente.rfc),
          dato('Dirección', cliente.direccion),
          cliente.limite ? dato('Límite de crédito', fmt(cliente.limite)) : null),
        h('table', { class: 'pr-tabla' },
          h('thead', null, h('tr', null,
            h('th', { style: { width: '32mm' } }, 'Fecha'), h('th', null, 'Concepto'),
            h('th', { style: { width: '27mm', textAlign: 'right' } }, 'Cargo'),
            h('th', { style: { width: '27mm', textAlign: 'right' } }, 'Abono'),
            h('th', { style: { width: '29mm', textAlign: 'right' } }, 'Saldo'))),
          h('tbody', null, filas.length ? filas : h('tr', null, h('td', { colspan: 5, style: { textAlign: 'center' } }, 'Sin movimientos en el periodo'))),
          rs.length ? h('tfoot', null, h('tr', null, h('td', null), h('td', { style: { textAlign: 'right', fontWeight: '700' } }, 'Totales'),
            h('td', { class: 'pr-n', style: { fontWeight: '700' } }, fmt(cargos)), h('td', { class: 'pr-n', style: { fontWeight: '700' } }, fmt(abonos)), h('td'))) : null),
        h('div', { class: 'pr-saldo' }, h('div', null, h('small', null, 'SALDO A LA FECHA'), h('b', null, fmt(saldo)))),
        bloquesNegocio(n),
        pie('Fecha de emisión: ' + fechaLarga(POS.hoy()) + ' · ' + POS.ahora().slice(11, 16) + ' h'));
      return imprimirDoc(doc, 'carta', ('Estado de cuenta ' + (cliente.nombre || '')).replace(/[\\/:*?"<>|]/g, ' ').trim());
    } catch (e) { console.error(e); POS.ui && POS.ui.aviso('No se pudo preparar el estado de cuenta', 'error'); return false; }
  }

  async function prueba() {
    const ahora = POS.ahora();
    const venta = {
      id: 'PRUEBA', dia: ahora.slice(0, 10), fecha: ahora, clienteNombre: '', estado: 'ok',
      items: [
        { id: '1', nombre: 'Producto de prueba con un nombre largo para revisar el ajuste de línea', cant: 2, unidad: 'pza', precio: 125.5, nivel: 'menudeo', importe: 251 },
        { id: '2', nombre: 'Fertilizante a granel', cant: 1.5, unidad: 'kg', precio: 80, nivel: 'mayoreo', importe: 120 }
      ],
      articulos: 3.5, total: 371, pago: { efectivo: 371, tarjeta: 0, transferencia: 0, credito: 0, recibido: 500, cambio: 129 }, nota: ''
    };
    return imprimirDoc(await construirTicket(venta, { titulo: 'TICKET DE PRUEBA' }), await formatoTicket(), 'Ticket de prueba');
  }

  window.POS = window.POS || {};
  POS.imprimir = { ticket, abono, cotizacion, estadoCuenta, corte, prueba, enLetras, fechaLarga };
})();
