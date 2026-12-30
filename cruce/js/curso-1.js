/* Curso, unidades 1 a 6.
   terms: [inglés, español, definición sencilla en inglés, frase en inglés, frase en español]
   quiz:  [pregunta, respuesta correcta, [incorrectas], explicación]
   fix:   [frase con ___, correcta, [incorrectas], traducción o nota]
   talk:  diálogo; "who" 0 = la otra persona, 1 = tú (tú eliges la respuesta) */
window.CURSO = [
{
  id: 'u1', place: 'Pachuca', title: 'Primer contacto', en: 'First contact', level: 'A2',
  guide: [
    ['How a deal starts', 'A buyer in the U.S. sends an inquiry. You answer with a quote. If the buyer agrees, they send a purchase order (PO). The PO is the start of the paper trail: every other document should match it.',
     'Un comprador en EE. UU. manda una solicitud de información. Tú contestas con una cotización. Si le late, te manda una orden de compra (PO). De ahí arranca todo el papeleo: los demás documentos deben coincidir con ella.'],
    ['Be direct', 'American buyers like short emails. Say who you are, what you offer, and what you need. Use "please" and "thank you", but skip the long greetings.',
     'A los compradores gringos les gustan los correos cortos. Di quién eres, qué ofreces y qué necesitas. Usa "please" y "thank you", pero sáltate los saludos larguísimos.'],
    ['False friend: "actually"', '"Actually" means "en realidad", not "actualmente". For "actualmente" say "currently".',
     '"Actually" quiere decir "en realidad". Para "actualmente" se usa "currently".']
  ],
  terms: [
    ['supplier','proveedor','a company that sells goods to another company','Our supplier is in Monterrey.','Nuestro proveedor está en Monterrey.'],
    ['buyer','comprador','the person or company that purchases goods','The buyer is in Texas.','El comprador está en Texas.'],
    ['goods','mercancía','products that are bought and sold','The goods are ready to ship.','La mercancía está lista para enviarse.'],
    ['quote','cotización','a document that says how much something will cost','Please send me a quote.','Por favor mándame una cotización.'],
    ['purchase order','orden de compra','a document from the buyer that confirms what they want to buy','We received your purchase order.','Recibimos su orden de compra.'],
    ['inquiry','solicitud de información','a message that asks about a product or price','Thank you for your inquiry.','Gracias por su solicitud de información.'],
    ['lead time','tiempo de entrega','the time between the order and the delivery','The lead time is three weeks.','El tiempo de entrega es de tres semanas.'],
    ['sample','muestra','one piece sent so the buyer can check the quality','Can you send us a sample?','¿Nos puede mandar una muestra?'],
    ['wholesale','al mayoreo','selling large quantities, usually to other businesses','We only sell wholesale.','Solo vendemos al mayoreo.'],
    ['currently','actualmente','now, at this time','We currently export to Texas.','Actualmente exportamos a Texas.'],
    ['to ship','enviar','to send goods to another place','We ship every Friday.','Enviamos todos los viernes.'],
    ['minimum order','pedido mínimo','the smallest quantity you can buy','Our minimum order is 500 units.','Nuestro pedido mínimo es de 500 piezas.']
  ],
  fix: [
    ['We ___ avocados to the United States every week.','export',['exports','exporting','are export'],'Con "we" el verbo va sin -s: we export, she exports.'],
    ['___ you send me a quote by Friday?','Could',['Do','Are','Did'],'"Could you…?" es la forma amable de pedir algo.'],
    ['I look forward to ___ from you.','hearing',['hear','heard','hears'],'Después de "look forward to" va el verbo con -ing. Clásico cierre de correo.'],
    ['Our company ___ in Pachuca, Mexico.','is based',['bases','is base','based is'],'"To be based in" = tener sede en.']
  ],
  quiz: [
    ['¿Qué documento manda el comprador para confirmar que sí quiere comprar?','Purchase order (PO)',['Quote','Packing list','Bill of lading'],'La cotización la mandas tú; la orden de compra la manda el comprador.'],
    ['Tu cliente escribe: "What is your lead time?" ¿Qué quiere saber?','Cuánto tardas en entregar desde que te piden',['Quién es el líder de tu equipo','A qué hora abres','Cuánto cuesta el flete'],'"Lead time" es el tiempo entre el pedido y la entrega.'],
    ['¿Cómo dices "Actualmente exportamos a Texas"?','We currently export to Texas.',['We actually export to Texas.','We are actual exporting to Texas.','We exported currently Texas.'],'"Actually" es "en realidad". Es de los falsos amigos más comunes.']
  ],
  talk: { title: 'Te escribe un comprador de Houston', lines: [
    [0,'Hi, I found your company online. Do you export to the United States?','Hola, encontré tu empresa en internet. ¿Exportan a Estados Unidos?'],
    [1,'Yes, we do. We currently ship to Texas every week.',['Yes, we are. We ship actually to Texas.','Yes, I export. Texas every week is.'],'Sí. Actualmente enviamos a Texas cada semana.'],
    [0,'Great. What is your minimum order?','Excelente. ¿Cuál es su pedido mínimo?'],
    [1,'Our minimum order is 500 units.',['Our order minimal are 500 units.','We have 500 years minimum.'],'Nuestro pedido mínimo es de 500 piezas.'],
    [0,'Sounds good. Could you send me a quote?','Suena bien. ¿Me podrías mandar una cotización?'],
    [1,'Of course. I will send it today.',['Of course. I send it yesterday.','Of course. I will to send it.'],'Claro. Te la mando hoy.']
  ]}
},
{
  id: 'u2', place: 'Querétaro', title: 'Precio y negociación', en: 'Price and negotiation', level: 'A2',
  guide: [
    ['What is inside a price', 'A price means nothing without three things: the currency, the quantity, and the Incoterm. "$5" is not a price. "USD 5.00 per unit, FCA Querétaro, for 1,000 units" is a price.',
     'Un precio no dice nada sin tres cosas: la moneda, la cantidad y el Incoterm. "$5" no es un precio. "USD 5.00 por pieza, FCA Querétaro, por 1,000 piezas" sí lo es.'],
    ['Payment terms', '"Net 30" means the buyer pays 30 days after the invoice date. New customers often pay a deposit first. A letter of credit is safer, but it costs more and has more paperwork.',
     '"Net 30" quiere decir que el comprador paga 30 días después de la fecha de factura. A clientes nuevos se les suele pedir anticipo. La carta de crédito es más segura, pero cuesta más y lleva más papeleo.'],
    ['Say no without closing the door', 'Try "I\'m afraid we can\'t go lower than…" or "What if you order 2,000 units?". You refuse, and you also offer a way forward.',
     'Prueba "I\'m afraid we can\'t go lower than…" o "What if you order 2,000 units?". Dices que no, pero dejas una salida.']
  ],
  terms: [
    ['discount','descuento','a lower price than normal','We can offer a five percent discount.','Podemos ofrecer un descuento del cinco por ciento.'],
    ['invoice','factura','a document that asks for payment','The invoice is attached.','La factura va adjunta.'],
    ['payment terms','condiciones de pago','the rules about when and how to pay','What are your payment terms?','¿Cuáles son sus condiciones de pago?'],
    ['down payment','anticipo','money you pay before you receive the goods','We need a thirty percent down payment.','Necesitamos un anticipo del treinta por ciento.'],
    ['wire transfer','transferencia bancaria','money sent from one bank to another','Please pay by wire transfer.','Por favor pague por transferencia bancaria.'],
    ['letter of credit','carta de crédito','a promise from a bank to pay the seller','The bank issued a letter of credit.','El banco emitió una carta de crédito.'],
    ['profit margin','margen de ganancia','the part of the price that is profit','Our profit margin is small.','Nuestro margen de ganancia es pequeño.'],
    ['exchange rate','tipo de cambio','the price of one currency in another currency','The exchange rate changed today.','El tipo de cambio cambió hoy.'],
    ['agreement','acuerdo','when two sides say yes to the same thing','We reached an agreement.','Llegamos a un acuerdo.'],
    ['deadline','fecha límite','the last day to do something','The deadline is Monday.','La fecha límite es el lunes.'],
    ['to negotiate','negociar','to talk until both sides agree','We need to negotiate the price.','Necesitamos negociar el precio.'],
    ['overdue','vencido','late, not paid on time','Your invoice is overdue.','Su factura está vencida.']
  ],
  fix: [
    ['If you order 2,000 units, we ___ give you a discount.','can',['could have','would','are'],'Primer condicional: oferta real. If + presente, luego can o will.'],
    ["I'm afraid we can't go ___ than five dollars.",'lower',['low','lowest','more low'],'Comparativo corto: low, lower. "I\'m afraid" suaviza el no.'],
    ['The invoice is due ___ March 15.','on',['in','at','the'],'Con días y fechas va "on". Con meses va "in".'],
    ['We ___ your payment yet.',"haven't received",["didn't received","don't receive","not received"],'Con "yet" se usa present perfect: haven\'t + participio.']
  ],
  quiz: [
    ['El cliente propone "Net 30". ¿Cuándo te paga?','30 días después de la fecha de factura',['30 días antes de recibir','El 30 de cada mes','Con 30% de anticipo'],'"Net" y un número son los días de crédito que corren desde la factura.'],
    ['¿Qué le falta a "The price is $8 per unit"?','La moneda clara (USD o MXN) y el Incoterm',['El nombre del vendedor','El color del producto','Nada, está completo'],'"$" sirve para dólares y para pesos. En comercio siempre pon USD o MXN.'],
    ['¿Quién se compromete a pagarle al vendedor en una letter of credit?','El banco, si los documentos cumplen',['La aduana','El transportista','El agente aduanal'],'Por eso los documentos deben estar perfectos: el banco paga contra papeles.']
  ],
  talk: { title: 'Te piden rebaja', lines: [
    [0,'We like your product, but the price is too high.','Nos gusta tu producto, pero el precio está muy alto.'],
    [1,'I understand. What price are you looking for?',['I understand you. How much money you have?','No. The price is the price.'],'Entiendo. ¿Qué precio están buscando?'],
    [0,'We were hoping for four dollars per unit.','Esperábamos cuatro dólares por pieza.'],
    [1,"I'm afraid we can't go lower than five, but we can offer free samples.",["I am afraid of four dollars.","We can't more low, sorry you."],'Me temo que no podemos bajar de cinco, pero podemos ofrecer muestras gratis.'],
    [0,'What if we order 5,000 units?','¿Y si pedimos 5,000 piezas?'],
    [1,'In that case, we can give you a ten percent discount.',['In that case, we gave you discount yesterday.','In the case we can to give ten discount.'],'En ese caso, les podemos dar un diez por ciento de descuento.']
  ]}
},
{
  id: 'u3', place: 'San Luis Potosí', title: 'Incoterms', en: 'Incoterms 2020', level: 'B1',
  guide: [
    ['What Incoterms decide', 'Incoterms answer three questions: Who pays for transport? Who has the risk if the goods are damaged? Who clears customs? They do not decide price, payment, or who owns the goods.',
     'Los Incoterms contestan tres preguntas: ¿quién paga el transporte?, ¿quién carga con el riesgo si se daña la mercancía? y ¿quién hace el despacho? No deciden el precio, ni el pago, ni la propiedad.'],
    ['From easy to hard for the seller', 'EXW is the least work for the seller. DDP is the most: the seller even pays the import duties. The other nine are in the middle.',
     'EXW es donde menos hace el vendedor. DDP es donde más: hasta paga los impuestos de importación. Los otros nueve quedan en medio.'],
    ['Watch out: American "FOB"', 'In the U.S., people say "FOB origin" or "FOB destination" for domestic trucks. That comes from U.S. law, not from Incoterms. If a U.S. buyer says FOB, ask: "Do you mean FOB Incoterms 2020?"',
     'En EE. UU. dicen "FOB origin" o "FOB destination" hasta para camiones nacionales. Eso viene de su ley comercial, no de los Incoterms. Si un comprador te dice FOB, pregunta: "Do you mean FOB Incoterms 2020?"'],
    ['For trucks to Laredo', 'FCA, CPT, CIP, DAP, DPU and DDP work with any transport. FOB, FAS, CFR and CIF are only for ships.',
     'FCA, CPT, CIP, DAP, DPU y DDP sirven para cualquier transporte. FOB, FAS, CFR y CIF son solo para barco.']
  ],
  terms: [
    ['freight','flete','the cost of transporting goods','Who pays the freight?','¿Quién paga el flete?'],
    ['carrier','transportista','the company that moves the goods','The carrier picks up the goods at noon.','El transportista recoge la mercancía al mediodía.'],
    ['risk','riesgo','the chance that something bad happens','The risk passes to the buyer.','El riesgo pasa al comprador.'],
    ['insurance','seguro','protection that pays if goods are lost or damaged','The seller pays for the insurance.','El vendedor paga el seguro.'],
    ['Ex Works','en fábrica (EXW)','the buyer collects the goods at the seller\'s place','The price is Ex Works.','El precio es en fábrica.'],
    ['Free Carrier','franco transportista (FCA)','the seller hands the goods to the buyer\'s carrier, cleared for export','We quoted Free Carrier Monterrey.','Cotizamos franco transportista Monterrey.'],
    ['Delivered Duty Paid','entregado con derechos pagados (DDP)','the seller delivers and pays import duties','They want Delivered Duty Paid.','Quieren entregado con derechos pagados.'],
    ['to load','cargar','to put goods on a truck or ship','They load the truck at night.','Cargan el camión de noche.'],
    ['to unload','descargar','to take goods off a truck or ship','We unload the containers at the dock.','Descargamos los contenedores en el andén.'],
    ['warehouse','almacén','a building where goods are kept','The goods are in the warehouse.','La mercancía está en el almacén.'],
    ['port of loading','puerto de carga','the port where goods go on the ship','The port of loading is Veracruz.','El puerto de carga es Veracruz.'],
    ['to deliver','entregar','to take goods to the agreed place','We deliver to your warehouse.','Entregamos en su almacén.']
  ],
  fix: [
    ['The seller is responsible ___ export clearance under FCA.','for',['of','to','from'],'"Responsible for", nunca "responsible of".'],
    ['The risk ___ to the buyer when the goods are loaded on the ship.','passes',['pass','passing','is pass'],'Así se describe FOB. "The risk" es singular: passes.'],
    ['Under DDP, the import duties ___ by the seller.','are paid',['paid','are pay','pays'],'Voz pasiva: are + participio. Vas a verla en todos los contratos.'],
    ['We prefer FCA ___ the goods travel by truck.','because',['because of','due','despite'],'"Because" + oración; "because of" + sustantivo.']
  ],
  quiz: [
    ['¿En cuál Incoterm el vendedor hace menos?','EXW',['DDP','CIF','DAP'],'El comprador recoge en la fábrica y se encarga de casi todo.'],
    ['¿En cuál el vendedor paga también los impuestos de importación?','DDP',['DAP','CPT','FCA'],'La "D" de "duty paid". Vender DDP a EE. UU. exige saber muy bien cuánto te van a cobrar.'],
    ['Mandas un tráiler de Monterrey a Dallas. ¿Cuál NO deberías usar?','FOB',['FCA','DAP','CPT'],'FOB, FAS, CFR y CIF son solo para transporte marítimo o fluvial.'],
    ['En FCA, ¿quién hace el despacho de exportación?','El vendedor',['El comprador','El transportista','CBP'],'Es una gran ventaja sobre EXW, donde le toca al comprador extranjero.'],
    ['Un comprador de Chicago te dice "FOB origin". ¿Qué haces?','Preguntar si habla de Incoterms 2020 o del FOB de EE. UU.',['Dar por hecho que hay barco','Cotizar DDP','Ignorarlo'],'En EE. UU. "FOB" se usa para camiones y no significa lo mismo que en Incoterms.']
  ],
  talk: { title: 'Aclarar el Incoterm', lines: [
    [0,'Can you quote FOB?','¿Puedes cotizar FOB?'],
    [1,'Sure. Do you mean FOB Incoterms 2020? The goods will travel by truck.',['Sure. FOB is always for trucks.','Yes, I mean you FOB.'],'Claro. ¿Te refieres a FOB Incoterms 2020? La mercancía va por camión.'],
    [0,'Oh, I mean we will pick up the goods in Mexico.','Ah, me refiero a que nosotros recogemos en México.'],
    [1,'Then I suggest FCA. We will clear the goods for export.',['Then I suggest CIF. The ship is ready.','Then I suggest you to FCA.'],'Entonces sugiero FCA. Nosotros hacemos el despacho de exportación.'],
    [0,'And who pays the freight?','¿Y quién paga el flete?'],
    [1,'You do. Your carrier picks up the goods at our plant.',['You are. The carrier pay it.','Nobody pays the freight.'],'Ustedes. Su transportista recoge en nuestra planta.']
  ]}
},
{
  id: 'u4', place: 'Saltillo', title: 'Documentos', en: 'Shipping documents', level: 'B1',
  guide: [
    ['The basic set', 'Commercial invoice: what it is and how much it costs. Packing list: how it is packed. Bill of lading: the contract with the carrier. Certification of origin: where it was made.',
     'Factura comercial: qué es y cuánto cuesta. Lista de empaque: cómo va empacado. Bill of lading: el contrato con el transportista. Certificación de origen: dónde se hizo.'],
    ['Everything must match', 'If the invoice says 100 boxes and the packing list says 98, expect a delay. Officers look for differences between documents.',
     'Si la factura dice 100 cajas y la lista de empaque dice 98, prepárate para el retraso. Los oficiales buscan justo esas diferencias.'],
    ['Names by transport', 'Ship: ocean bill of lading (B/L). Plane: air waybill (AWB). Truck: truck bill of lading. In Mexico, trucks also need the Carta Porte supplement.',
     'Barco: ocean bill of lading (B/L). Avión: air waybill (AWB). Camión: truck bill of lading. En México el camión además lleva el complemento Carta Porte.'],
    ['Describe it well', '"Parts" is a bad description. "Steel hinges for wooden doors, 10 cm" is a good one. A good description says what it is, what it is made of, and what it is for.',
     '"Parts" es mala descripción. "Steel hinges for wooden doors, 10 cm" es buena: dice qué es, de qué está hecho y para qué sirve.']
  ],
  terms: [
    ['commercial invoice','factura comercial','the main document with price and description of the goods','The commercial invoice shows the value.','La factura comercial muestra el valor.'],
    ['packing list','lista de empaque','a document that says what is in each box','The packing list shows forty boxes.','La lista de empaque muestra cuarenta cajas.'],
    ['bill of lading','conocimiento de embarque','the transport contract and receipt from the carrier','I need a copy of the bill of lading.','Necesito una copia del conocimiento de embarque.'],
    ['air waybill','guía aérea','the transport document for air cargo','Please send me the air waybill number.','Por favor mándame el número de guía aérea.'],
    ['certification of origin','certificación de origen','a document that proves where goods were made','The certification of origin has a mistake.','La certificación de origen tiene un error.'],
    ['gross weight','peso bruto','the weight of the goods plus the packaging','The gross weight is 900 kilos.','El peso bruto es de 900 kilos.'],
    ['net weight','peso neto','the weight of the goods without packaging','The net weight is 850 kilos.','El peso neto es de 850 kilos.'],
    ['shipper','embarcador','the person or company that sends the goods','The shipper signed the document.','El embarcador firmó el documento.'],
    ['consignee','consignatario','the person or company that receives the goods','The consignee is in San Antonio.','El consignatario está en San Antonio.'],
    ['attached','adjunto','sent together with an email','Please find the documents attached.','Le envío los documentos adjuntos.'],
    ['mistake','error','something that is wrong','There is a mistake on the invoice.','Hay un error en la factura.'],
    ['to match','coincidir','to be the same as something else','The weights must match.','Los pesos deben coincidir.']
  ],
  fix: [
    ['The documents ___ sent yesterday.','were',['was','are','did'],'Voz pasiva en pasado, plural: were sent.'],
    ['There ___ a difference between the invoice and the packing list.','is',['are','have','has'],'"Hay" = there is (singular) o there are (plural). Nunca "have".'],
    ['Please ___ the corrected invoice as soon as possible.','send',['to send','sending','sends'],'Después de "please" va el verbo solito.'],
    ['The gross weight is ___ than the net weight.','higher',['high','more high','highest'],'Bruto siempre es igual o mayor que neto, porque incluye el empaque.']
  ],
  quiz: [
    ['¿Cuál documento es contrato de transporte y recibo de la mercancía a la vez?','Bill of lading',['Packing list','Commercial invoice','Purchase order'],'El marítimo negociable además funciona como título de la mercancía.'],
    ['¿Cuál es la mejor descripción para una factura comercial?','Cotton T-shirts for men, knitted, 180 g',['Clothes','Merchandise','T-shirts, various'],'Qué es, de qué está hecho y para quién o para qué.'],
    ['En un embarque de exportación, ¿quién es el consignee?','Quien recibe la mercancía',['Quien la envía','Quien la transporta','El banco'],'Shipper envía, carrier transporta, consignee recibe.'],
    ['Net weight 850 kg, gross weight 900 kg. ¿Cuánto pesa el empaque?','50 kg',['1,750 kg','850 kg','No se puede saber'],'Gross menos net = tara.']
  ],
  talk: { title: 'Un error en la factura', lines: [
    [0,'Hi, there is a problem with your documents.','Hola, hay un problema con tus documentos.'],
    [1,"I'm sorry to hear that. What is the problem?",["I'm sorry to hear you. What problem have?","That is not my problem."],'Lamento escuchar eso. ¿Cuál es el problema?'],
    [0,'The invoice says 100 boxes, but the packing list says 98.','La factura dice 100 cajas, pero la lista de empaque dice 98.'],
    [1,'The correct number is 98. I will send a corrected invoice in ten minutes.',['The correct number is both.','The number correct are 98, I sended it.'],'El número correcto es 98. Mando la factura corregida en diez minutos.'],
    [0,'Please do. The truck is waiting at the bridge.','Por favor. El camión está esperando en el puente.'],
    [1,'Understood. Please let me know when you receive it.',['Understood. Please let me to know you.','Okay, wait me tomorrow.'],'Entendido. Avísame cuando la recibas, por favor.']
  ]}
},
{
  id: 'u5', place: 'Monterrey', title: 'Logística y demoras', en: 'Logistics and delays', level: 'B1',
  guide: [
    ['Who does what', 'The carrier moves the goods. The freight forwarder organizes the transport. The customs broker handles customs. One company may do two of these jobs, but they are different jobs.',
     'El carrier mueve la mercancía. El freight forwarder organiza el transporte. El customs broker ve la aduana. Una empresa puede hacer dos de esas cosas, pero son trabajos distintos.'],
    ['Demurrage and detention', 'Demurrage: your full container stays inside the port too long. Detention: you keep the container outside the port too long. Both start after the "free time" ends, and both grow every day.',
     'Demurrage: el contenedor lleno se queda de más dentro del puerto. Detention: te quedas de más con el contenedor fuera del puerto. Los dos corren cuando se acaba el tiempo libre y crecen cada día.'],
    ['FTL or LTL, FCL or LCL', 'Full truckload (FTL): the whole truck is yours. Less than truckload (LTL): you share it. For containers: FCL and LCL.',
     'FTL: el camión completo es tuyo. LTL: lo compartes. En contenedores se dice FCL y LCL.'],
    ['Grammar: how to say "si hubiera"', 'If + had + participle, would have + participle. "If you had sent the documents, we would have crossed yesterday."',
     'If + had + participio, would have + participio. "Si hubieras mandado los documentos, habríamos cruzado ayer."']
  ],
  terms: [
    ['freight forwarder','agente de carga','a company that organizes transport for you','The freight forwarder booked the ship.','El agente de carga reservó el barco.'],
    ['shipment','embarque','goods that are sent together','The shipment arrives on Tuesday.','El embarque llega el martes.'],
    ['delay','retraso','when something happens later than planned','There is a two-day delay.','Hay un retraso de dos días.'],
    ['demurrage','demoras','a fee when a container stays too long at the port','We had to pay demurrage.','Tuvimos que pagar demoras.'],
    ['free time','días libres','days you can use the container with no extra charge','We have five days of free time.','Tenemos cinco días libres.'],
    ['full truckload','camión completo','one shipment that uses the whole truck','We need a full truckload.','Necesitamos un camión completo.'],
    ['pallet','tarima','a flat base used to move boxes','Each pallet has forty boxes.','Cada tarima tiene cuarenta cajas.'],
    ['forklift','montacargas','a small vehicle that lifts pallets','The forklift is broken.','El montacargas está descompuesto.'],
    ['to track','rastrear','to follow where a shipment is','You can track the container online.','Puede rastrear el contenedor en línea.'],
    ['on time','a tiempo','not late','The truck arrived on time.','El camión llegó a tiempo.'],
    ['to pick up','recoger','to collect goods from a place','The truck will pick up the pallets.','El camión va a recoger las tarimas.'],
    ['supply chain','cadena de suministro','all the steps from raw material to customer','Our supply chain starts in Mexico.','Nuestra cadena de suministro empieza en México.']
  ],
  fix: [
    ['If the supplier ___ us the documents on time, we wouldn\'t have had to pay the demurrage.','had sent',['has sent','would have sent','sent'],'Tercer condicional: If + had + participio. Es la frase del reel.'],
    ['If we had booked earlier, we ___ missed the ship.',"wouldn't have",["won't have","hadn't","didn't"],'La segunda parte lleva would have o wouldn\'t have + participio.'],
    ['The container ___ at the port since Monday.','has been',['is','was','were'],'Empezó el lunes y sigue ahí: present perfect con since.'],
    ['The truck is stuck ___ the border.','at',['on','to','of'],'"At the border" = en la frontera.']
  ],
  quiz: [
    ['Tu contenedor lleno lleva 9 días dentro de la terminal y tenías 5 libres. ¿Qué te cobran?','Demurrage por 4 días',['Detention por 9 días','Demurrage por 9 días','Nada'],'Demurrage es dentro del puerto y corre después de los días libres.'],
    ['Ya sacaste el contenedor, pero lo regresas vacío tarde. ¿Qué te cobran?','Detention',['Demurrage','Freight','Duty'],'Fuera del puerto = detention.'],
    ['Mandas solo 4 tarimas a Dallas por tierra. ¿Qué servicio pides?','LTL',['FTL','FCL','FOB'],'Less than truckload: compartes el camión y pagas tu parte.'],
    ['¿Quién organiza el transporte pero no necesariamente es dueño de los camiones?','Freight forwarder',['Carrier','Consignee','Customs officer'],'El forwarder arma la ruta; el carrier la mueve.']
  ],
  talk: { title: 'El embarque viene tarde', lines: [
    [0,'Where is our shipment? It was due yesterday.','¿Dónde está nuestro embarque? Debía llegar ayer.'],
    [1,'I apologize for the delay. The truck is stuck at the border.',['I apologize the delay. The truck has stuck.','Sorry, but I am not the truck.'],'Me disculpo por el retraso. El camión está atorado en la frontera.'],
    [0,'When will it arrive?','¿Cuándo va a llegar?'],
    [1,'It should arrive tomorrow before noon.',['It should arrived tomorrow.','It arrives maybe never.'],'Debería llegar mañana antes del mediodía.'],
    [0,'We may have to stop our production line.','Puede que tengamos que parar la línea de producción.'],
    [1,'I understand how serious this is. I will send you an update every two hours.',['I understand. Good luck with that.','I will to update you each two hours ago.'],'Entiendo lo serio que es. Te mando una actualización cada dos horas.']
  ]}
},
{
  id: 'u6', place: 'Nuevo Laredo', title: 'Cruzar la frontera', en: 'Crossing the border', level: 'B1',
  guide: [
    ['Two customs, two declarations', 'Your goods leave Mexico with a pedimento. They enter the U.S. with an entry. A Mexican customs broker (agente aduanal) does the first one. A U.S. licensed customs broker does the second one.',
     'La mercancía sale de México con un pedimento y entra a EE. UU. con un entry. El primero lo hace el agente aduanal mexicano; el segundo, un customs broker con licencia de EE. UU.'],
    ['Three trucks to cross', 'At Laredo it is common to see three drivers: one brings the trailer to Nuevo Laredo, a "transfer" crosses the bridge (this is called drayage), and a U.S. carrier takes it north.',
     'En Laredo es común ver tres operadores: uno trae la caja a Nuevo Laredo, un "transfer" cruza el puente (eso es drayage) y un transportista de EE. UU. la lleva al norte.'],
    ['Before the truck arrives', 'The carrier sends an electronic manifest (eManifest) to CBP at least one hour before arrival, or 30 minutes with the FAST program. No manifest, no crossing.',
     'El transportista manda un manifiesto electrónico (eManifest) a CBP al menos una hora antes de llegar, o 30 minutos con el programa FAST. Sin manifiesto no se cruza.'],
    ['Trusted companies', 'C-TPAT is the U.S. program for secure companies. Members can get fewer inspections. The Mexican version is OEA.',
     'C-TPAT es el programa de EE. UU. para empresas seguras: sus miembros pueden tener menos revisiones. La versión mexicana es OEA.']
  ],
  terms: [
    ['customs','aduana','the government office that controls goods at the border','The goods are still in customs.','La mercancía sigue en la aduana.'],
    ['customs broker','agente aduanal','a licensed person who clears goods through customs','Our customs broker is in Laredo.','Nuestro agente aduanal está en Laredo.'],
    ['border','frontera','the line between two countries','The truck crossed the border.','El camión cruzó la frontera.'],
    ['truck driver','operador de camión','the person who drives the truck','The truck driver has the papers.','El operador del camión tiene los papeles.'],
    ['trailer','remolque','the part of the truck that carries the goods','The trailer is empty.','El remolque está vacío.'],
    ['seal','sello','a numbered lock that shows nobody opened the door','The seal number is wrong.','El número de sello está mal.'],
    ['inspection','inspección','when officers check the goods','The truck was sent to inspection.','Mandaron el camión a inspección.'],
    ['officer','oficial','a person who works for customs','The officer asked for the invoice.','El oficial pidió la factura.'],
    ['drayage','acarreo corto','moving a trailer a short distance, like across the bridge','Drayage across the bridge is expensive.','El acarreo por el puente es caro.'],
    ['to clear customs','despachar en aduana','to finish the customs process','The goods cleared customs this morning.','La mercancía se despachó en aduana esta mañana.'],
    ['to declare','declarar','to tell customs what you are bringing','You must declare the real value.','Debe declarar el valor real.'],
    ['on hold','detenido','stopped until something is solved','The shipment is on hold.','El embarque está detenido.']
  ],
  fix: [
    ['You ___ declare the real value of the goods.','must',["don't must",'must to','can to'],'"Must" va directo con el verbo, sin "to".'],
    ['The truck was sent ___ secondary inspection.','to',['at','in','for'],'"Sent to". "Secondary inspection" es la revisión a fondo.'],
    ['How long ___ it take to clear customs?','does',['do','is','has'],'Pregunta en presente con "it": does.'],
    ['The driver has to ___ the seal before leaving.','check',['checking','checks','checked'],'"Has to" + verbo en forma base.']
  ],
  quiz: [
    ['¿Quién hace la declaración de importación ante CBP en EE. UU.?','Un licensed customs broker, o el propio importador',['El agente aduanal mexicano','El operador del camión','El SAT'],'La patente mexicana no sirve allá. En EE. UU. el broker necesita licencia de CBP.'],
    ['¿Cómo se llama el tramo corto que cruza el tráiler por el puente?','Drayage',['Demurrage','Detention','Duty'],'En la frontera también le dicen "transfer".'],
    ['¿Qué programa de EE. UU. es equivalente al OEA mexicano?','C-TPAT',['IMMEX','USMCA','HTSUS'],'IMMEX es mexicano y es otra cosa: importar temporalmente para producir.'],
    ['El sello del tráiler no coincide con el del documento. ¿Qué puede pasar?','Que lo manden a revisión',['Nada, es decorativo','Que bajen el arancel','Que den más días libres'],'Un sello distinto sugiere que alguien abrió la caja.']
  ],
  talk: { title: 'En el puente', lines: [
    [0,'Good morning. What are you carrying?','Buenos días. ¿Qué lleva?'],
    [1,'Auto parts. Here are the documents.',['Parts of car auto. Take.','I am carrying to Texas.'],'Autopartes. Aquí están los documentos.'],
    [0,'The seal number does not match the manifest.','El número de sello no coincide con el manifiesto.'],
    [1,'Let me call our customs broker. We will fix it right away.',['It is not matter. Let me pass.','Let me to call at the broker of us.'],'Déjeme llamar a nuestro agente aduanal. Lo arreglamos de inmediato.'],
    [0,'Please go to secondary inspection.','Pase a revisión secundaria, por favor.'],
    [1,'Understood. How long does it usually take?',['Understood. How much long is it takes?','Understood. What hour is the inspection long?'],'Entendido. ¿Cuánto suele tardar?']
  ]}
}
];
