# Punto de venta Biorganics — especificación técnica

App web instalable (PWA) para Windows (Chrome/Edge), pensada para una compu vieja.
Funciona 100% sin internet; cuando hay internet sincroniza con Google Sheets
(vía el conector Apps Script que ya existe) y con la app Finanzas.

Publicada en GitHub Pages: `https://lilghost99.github.io/prueba/pos/`

## Reglas para quien escriba código aquí

- **Vanilla JS, sin frameworks, sin build.** Archivos `.js` clásicos (no módulos ES)
  cargados con `<script defer>` en `index.html`. Todo cuelga del global `POS`.
- Cada archivo envuelto en `(() => { ... })();` para no ensuciar el global.
- Español de México en toda la interfaz. Montos en pesos: `POS.fmt(n)` → `$1,234.50`.
- **Ligero**: nada de animaciones pesadas, nada de librerías salvo SheetJS (solo en el importador,
  cargado bajo demanda). Debe ir fluido en una PC con 4 GB de RAM.
- **Nunca `innerHTML` con datos** (nombres de productos, clientes, notas): usar `POS.h()` o `textContent`.
  Se permite `innerHTML` solo con plantillas fijas sin datos.
- Teclado primero: la caja se usa con lector de código de barras (teclea el código + Enter)
  y con teclas F, como eleventa. Todo botón importante tiene atajo.
- Sin `alert/confirm/prompt`: usar `POS.ui.confirmar()`, `POS.ui.pedir()`, `POS.ui.aviso()`.
- Fechas: siempre hora local de México. `POS.hoy()` → `'2026-12-14'`, `POS.ahora()` → `'2026-12-14 15:30:05'`.
- Dinero: redondear a centavos con `POS.r2(n)`.

## Archivos

| Archivo | Responsable | Qué hace |
|---|---|---|
| `index.html` | base | Shell: barra lateral, contenedor de pantallas, carga scripts |
| `css/pos.css` | base | Estilos y tokens de diseño |
| `js/core.js` | base | `POS` global, utilidades, router, UI (modales, avisos, tabla) |
| `js/db.js` | base | IndexedDB, autoguardado, folios, cola de sincronización |
| `js/sync.js` | base | Envía la cola al conector Apps Script cuando hay internet |
| `sw.js` | base | Service worker: caché de la app para uso sin internet |
| `js/ventas.js` | agente A | Pantalla de cobro (la principal) |
| `js/inventario.js` | agente B | Productos, existencias, entradas, ajustes, importador eleventa |
| `js/clientes.js` | agente C | Clientes, crédito (fiado), abonos, precios especiales |
| `js/cotizaciones.js` | agente D | Cotizaciones, convertir a venta |
| `js/print.js` | agente D | Ticket 58 mm, cotización tamaño carta, estado de cuenta |
| `js/corte.js` | agente E | Corte de caja, entradas/salidas de efectivo, reportes del día, historial de ventas, cancelaciones |
| `js/ajustes.js` | base | Datos del negocio, conexión, respaldo/restaurar |
| `/home/claude/pos-backend/Codigo.gs` (FUERA del repo: lleva el PIN) | agente F | Conector Apps Script v2 (extiende el actual) |
| `../finanzas/index.html` | agente F | Vistas nuevas en la app Finanzas |

## Registro de pantallas

```js
POS.pantalla('ventas', {
  titulo: 'Ventas', tecla: 'F1', icono: '🛒',   // icono es texto, se muestra en la barra lateral
  montar(el) { /* construye la pantalla dentro de el (una vez) */ },
  mostrar() { /* cada vez que se entra; enfocar el input principal */ },
  atajos(e) { /* opcional: teclas propias mientras la pantalla está activa (no hay modal abierto); return true si lo manejó */ }
});
POS.ir('inventario');            // navegar (también por hash #inventario)
POS.on('producto-cambio', fn);   // bus de eventos simple: POS.emit(nombre, datos)
```

Eventos estándar: `producto-cambio`, `cliente-cambio`, `venta-hecha` (detalle: venta),
`venta-cancelada`, `cotizacion-a-venta` (detalle: cotización), `sync-estado` ({pendientes, enLinea, error}).

## Base de datos (IndexedDB `biorganics-pos`, versión 1)

API en `POS.db` (todas devuelven Promise):

```js
POS.db.get(store, id)            // registro o undefined
POS.db.all(store)                // arreglo completo
POS.db.put(store, obj)           // inserta/actualiza (obj.id requerido salvo stores autoIncrement)
POS.db.del(store, id)
POS.db.where(store, indice, valor)       // por índice exacto
POS.db.rango(store, indice, desde, hasta) // IDBKeyRange.bound
POS.db.tx(stores, 'readwrite', async (t) => { ... })  // t.get/put/del/all/where/rango, atómico.
                                 // ¡Dentro de tx SOLO operaciones de t! Un await de otra cosa (fetch, setTimeout, POS.db.get sin t) cierra la transacción.
POS.db.folio(tipo)               // 'V' venta, 'C' cotización, 'A' abono, 'K' corte → 'V-000123' (consecutivo persistente)
POS.db.cfg(key) / POS.db.setCfg(key, val)   // configuración
POS.db.encolar(accion, datos, t?)  // agrega a outbox; dentro de una tx pasa t (y la tx debe incluir 'outbox')
```

### Stores

**productos** — keyPath `id` (= código de barras o clave de eleventa). Índices: `nombre`, `depto`.
```js
{ id:'7501234567890', nombre:'Green Guano 1 L', depto:'Nutrición Vegetal', marca:'Biorganics',
  unidad:'pza'|'kg'|'lt', granel:false,           // granel: se vende por fracción (kg/lt)
  costo:120, precio:250, mayoreo:220, mayoreoDesde:6,   // mayoreo se aplica si cant >= mayoreoDesde (0 = no aplica auto)
  existencia:14, minimo:3, inventariable:true,     // inventariable=false: servicios, no descuenta
  claves:['GG1L','GREEN1'],                       // claves alternas que también encuentran el producto
  activo:true, actualizado:'2026-12-14 10:00:00' }
```

**clientes** — keyPath `id` ('CL-0001'). Índice: `nombre`.
```js
{ id, nombre, telefono, rfc, direccion, notas,
  credito:true, limite:5000, saldo:1250.50,       // saldo = lo que debe
  precios:{ '7501234567890': 230 },               // precio especial por producto
  nivel:'menudeo'|'mayoreo',                       // nivel de precio por defecto del cliente
  actualizado }
```

**ventas** — keyPath `id` (folio 'V-000123'). Índices: `fecha` (string 'YYYY-MM-DD HH:mm:ss'), `dia` ('YYYY-MM-DD'), `clienteId`, `corteId`.
```js
{ id, dia, fecha, usuario:'Caja 1', clienteId:null|'CL-0001', clienteNombre:'',
  items:[{ id:'750…', nombre, cant:2, unidad:'pza', precio:250, nivel:'menudeo'|'mayoreo'|'especial'|'manual',
           importe:500, costo:120 }],
  articulos:2, total:500,
  pago:{ efectivo:500, tarjeta:0, transferencia:0, credito:0, recibido:500, cambio:0 },
  estado:'ok'|'cancelada', canceladaEn:null, motivo:'', corteId:null|'K-000004',
  cotizacionId:null, nota:'' }
```

**movimientos** (inventario) — autoIncrement. Índices: `productoId`, `dia`.
```js
{ dia, fecha, productoId, nombre, cant:+5|-2, tipo:'venta'|'cancelacion'|'entrada'|'ajuste'|'importacion',
  ref:'V-000123'|'', costo, nota, existenciaDespues }
```

**abonos** — keyPath `id` ('A-000010'). Índices: `clienteId`, `dia`.
```js
{ id, dia, fecha, clienteId, clienteNombre, monto, forma:'efectivo'|'tarjeta'|'transferencia', nota, corteId }
```

**cotizaciones** — keyPath `id` ('C-000005'). Índice: `dia`.
```js
{ id, dia, fecha, clienteId, clienteNombre, atencion:'A QUIEN CORRESPONDA',
  items:[ …igual que venta… ], total, vigenciaDias:15, condiciones:'CONTADO ANTICIPADO', notas,
  estado:'abierta'|'vendida'|'vencida', ventaId:null }
```

**caja** (entradas y salidas de efectivo de la caja, no ventas) — keyPath `id` (autoIncrement). Índice `dia`.
```js
{ dia, fecha, tipo:'entrada'|'salida', monto, concepto, corteId }
```

**cortes** — keyPath `id` ('K-000004'). Índice `dia`.
```js
{ id, dia, fecha, desde, hasta, fondo, ventas:{ total, efectivo, tarjeta, transferencia, credito, num, canceladas },
  abonos:{ efectivo, tarjeta, transferencia }, entradas, salidas,
  esperado, contado, diferencia, nota }
```
Corte abierto: `POS.db.cfg('corteAbierto')` = `{ desde:'2026-12-14 08:00:00', fondo:500 }` o null.

**borradores** — keyPath `id`. Autoguardado de tickets en curso (`'t1'`, `'t2'`, … hasta 5 tickets abiertos a la vez, como eleventa).
```js
{ id:'t1', nombre:'Ticket 1', clienteId, items:[…], actualizado }
```

**outbox** — keyPath `id` autoIncrement. `{ accion, datos, creado, intentos, error }`

**config** — keyPath `key`. Claves: `negocio` ({nombre, direccion, telefono, rfc, mensaje}), `caja` ('Caja 1'),
`api` (URL del conector), `pin`, `ticketAncho` (58), `imprimirAuto` (true), `enviarCorteFinanzas` (true),
`folios` ({V:123, C:5, A:10, K:4}), `corteAbierto`.

## Reglas de negocio

- **Precio de un renglón**: si el cliente tiene precio especial para el producto → `especial`;
  si no, si `cliente.nivel==='mayoreo'` o (`mayoreoDesde>0` y `cant>=mayoreoDesde`) → `mayoreo`;
  si no → `menudeo` (`precio`). El cajero puede cambiar el precio a mano (`manual`).
  Función compartida: `POS.precioPara(producto, cant, cliente) → {precio, nivel}` (en core.js).
- **Vender** (`POS.vender(borrador, pago)` en core.js, usada por ventas.js y cotizaciones.js):
  en UNA transacción guarda la venta, descuenta existencias de inventariables (permite negativo pero avisa),
  registra movimientos, suma `pago.credito` al saldo del cliente, borra el borrador, encola `venta`.
  Emite `venta-hecha`. Devuelve la venta.
- **Cancelar venta**: estado `cancelada`, regresa existencias, resta crédito del saldo, encola `cancelacion`.
- **Crédito**: solo con cliente con `credito:true`; avisar si rebasa `limite` (permitir con confirmación).
- **Corte**: `esperado = fondo + ventas efectivo + abonos efectivo + entradas − salidas`.
  Al cerrar: guarda corte, marca `corteId` en ventas/abonos/caja del periodo, encola `corte`,
  y si `enviarCorteFinanzas` encola `finanzas` con el total vendido para que aparezca en la app Finanzas.

## Sincronización

`POS.db.encolar(accion, datos)` → outbox. `sync.js` cada 20 s (y al volver internet) manda en lotes de hasta 20:
`POST api` con `Content-Type: text/plain`, cuerpo `{ pin, action:'pos_lote', items:[{id, accion, datos}] }`.
Respuesta `{ ok:true, hechos:[ids] }` → borra esos ids de outbox. Errores → `intentos++`, reintenta luego.

Acciones: `venta`, `cancelacion`, `producto` (alta/cambio, incluye existencia), `existencia` ({id, existencia}),
`cliente`, `abono`, `cotizacion`, `corte`, `finanzas` ({fecha, monto, concepto:'Corte POS K-000004'}),
`movimiento`.

Restaurar en otra compu: `GET api?pin=…&action=pos_snapshot` → `{ ok, productos:[…], clientes:[…] }`.

Indicador en la barra lateral: 🟢 En línea · 🟡 N pendientes · ⚪ Sin internet (se sigue vendiendo).

## Diseño

Verde Biorganics `#1A4E2B`, verde claro `#B4E6AA`, acento ámbar `#e8a317`. Fuente del sistema (Segoe UI en Windows)
para no depender de internet. Pantalla objetivo 1366×768. Barra lateral izquierda angosta con las pantallas
y su tecla. Total de la venta en grande. Botones de 44 px mínimo. Tema claro (caja de mostrador con luz).

## Ya implementado en core.js (usar, no reescribir)

`POS.r2, fmt, fmtCant, num, hoy, ahora, fechaBonita, norm, h, $, $$, debounce, on, emit, pantalla, ir, pantallaActual`,
`POS.ui.aviso(texto, 'ok'|'error'|'info')`, `POS.ui.modal(nodo, {titulo, ancho, alCerrar, fijo (no se cierra con clic afuera), sinEsc (tampoco con Esc)}) → {el, cerrar}`,
`POS.ui.confirmar(texto, {si, no, peligro, titulo}) → Promise<bool>`, `POS.ui.pedir(texto, {valor, numerico, min, tipo, titulo, requerido}) → Promise<string|null>`,
`POS.ui.tabla(columnas, filas, {alClic, vacio, clase})`, `POS.ui.campo(etiqueta, control, ayuda)`,
`POS.precioPara(prod, cant, cliente)`, `POS.buscarCodigo(codigo)`, `POS.buscarProductos(texto, limite)`, `POS.cacheProductos()`,
`POS.vender(borrador, pago)`, `POS.cancelarVenta(id, motivo)`.

Clases CSS disponibles (css/pos.css): `.primario .peligro .secundario .chico` en botones, `.acciones` (fila de botones a la derecha),
`.grid2 .grid3` (rejillas de formulario), `.campo` (label con span+input), `.tabla`, `.num` (alinear a la derecha),
`.tarjeta` (caja blanca con borde), `.barra` (fila de herramientas arriba de una pantalla), `.pill`, `.pill.ok/.mal/.warn`,
`.err` (texto de error rojo), `.muted`, `.grande` (número grande), `.vacio`.
Cada pantalla vive en `<section class="pantalla">` que ocupa todo el alto disponible; usa flex column internamente.

## Impresión (js/print.js) — interfaz que usan los demás

```js
POS.imprimir.ticket(venta, {copia:false})        // ticket 58 mm (o 80 si config ticketAncho=80)
POS.imprimir.abono(abono, cliente)               // comprobante de abono 58 mm
POS.imprimir.cotizacion(cotizacion)              // hoja carta, con logo, para guardar como PDF o imprimir
POS.imprimir.estadoCuenta(cliente, renglones)    // carta: renglones [{fecha, concepto, cargo, abono, saldo}]
POS.imprimir.corte(corte)                        // 58 mm
```
Todas devuelven Promise y no fallan si no hay impresora (el navegador abre su diálogo).
Implementación: llenar `#impresion` con el contenido, poner `@page` según el formato y llamar `window.print()`.
Con Chrome abierto con `--kiosk-printing` imprime directo sin diálogo.

## Teclas globales (no usar F5 ni F11: el navegador las usa)

F1 Ventas · F2 Inventario · F3 Clientes · F4 Cotizaciones · F7 Corte y reportes · F8 Ajustes.
En Ventas: F6 cliente · F9 tickets abiertos · F10 buscar producto · F12 o Ctrl+Enter cobrar · Supr borrar renglón ·
`+`/`-` cantidad del renglón · `3*` antes del código = cantidad 3 · flechas para moverse en el ticket · Esc cancelar/cerrar.

## Interfaces entre módulos

- `POS.corte.asegurarAbierto()` (corte.js) → Promise<bool>: si no hay turno abierto pide el fondo inicial y lo abre. Ventas lo llama antes de cobrar.
- `POS.corte.turno()` (corte.js) → resumen del turno abierto (para mostrar en otras pantallas si hace falta).
- `POS.clientes.elegir({soloCredito})` (clientes.js) → Promise<cliente|null> modal de búsqueda de cliente (null = público en general / cancelado).
- `POS.inventario.elegirProducto(textoInicial)` (inventario.js) → Promise<producto|null> modal de búsqueda de producto
  (lista filtrable con flechas y Enter, muestra existencia y precio). Lo usan ventas y cotizaciones.
- `POS.inventario.editar(productoOId)` (inventario.js) → abre el formulario de producto.
- Evento `cotizacion-a-venta` (detalle: cotización) → ventas.js la carga en un ticket nuevo con `cotizacionId` y cliente.
- Acción de sincronización `finanzas`: `{ clave:'pos-K-000004', fecha:'2026-12-14', tipo:'venta'|'compra'|'gasto', monto, concepto }`
  → el conector agrega UNA fila en Movimientos de la app Finanzas (no duplica si la clave ya existe).
