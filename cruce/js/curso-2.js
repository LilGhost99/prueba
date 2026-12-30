/* Curso, unidades 7 a 12. Mismo formato que curso-1.js.
   Datos de EE. UU. revisados el 30 de diciembre de 2026 (ver FUENTES al final). */
window.CURSO.push(
{
  id: 'u7', place: 'Laredo, Texas', title: 'Importar en EE. UU.', en: 'U.S. customs entry', level: 'B2',
  guide: [
    ['CBP and the importer of record', 'U.S. Customs and Border Protection (CBP) controls imports. The importer of record (IOR) is legally responsible: correct value, correct code, correct origin. The law calls this "reasonable care".',
     'CBP controla las importaciones. El importer of record (IOR) es el responsable legal de que el valor, la fracción y el origen estén bien. La ley le llama "reasonable care".'],
    ['Formal or informal entry', 'As a general rule, shipments worth more than $2,500 need a formal entry and a customs bond. A bond is a guarantee that CBP will get its money.',
     'Por regla general, los embarques de más de 2,500 dólares llevan entry formal y un customs bond, que es la fianza que le garantiza a CBP que va a cobrar.'],
    ['The timeline', 'Entry: within 15 calendar days after arrival. Entry summary (Form 7501) and estimated duties: within 10 working days after entry. Later, CBP closes the file. This is called liquidation.',
     'Entry: dentro de los 15 días naturales después de la llegada. Entry summary (forma 7501) y pago estimado: dentro de los 10 días hábiles después del entry. Después CBP cierra el expediente, y a eso le llaman liquidation.'],
    ['By ship: ISF "10+2"', 'For ocean cargo, the Importer Security Filing goes to CBP at least 24 hours before the goods are loaded on the ship, not before they arrive.',
     'En carga marítima, el ISF se manda a CBP al menos 24 horas antes de que la mercancía se cargue al barco, no antes de que llegue.'],
    ['The $800 exemption is suspended', 'Before, packages of $800 or less could enter without duty (de minimis). CBP suspended this indefinitely in 2026. If you want to sell online to the U.S., every package now needs an entry.',
     'Antes, los paquetes de 800 dólares o menos entraban sin pagar (de minimis). CBP lo suspendió indefinidamente en 2026. Si quieres vender en línea a EE. UU., ahora cada paquete necesita su entry.']
  ],
  terms: [
    ['importer of record','importador responsable','the person or company legally responsible for the import','Who is the importer of record?','¿Quién es el importador responsable?'],
    ['customs bond','fianza aduanal','a guarantee that duties will be paid','You need a customs bond.','Necesita una fianza aduanal.'],
    ['entry summary','resumen de entrada','the form with final details and duties, CBP Form 7501','The entry summary is due on Friday.','El resumen de entrada vence el viernes.'],
    ['duty','arancel','a tax on imported goods','The duty is five percent.','El arancel es del cinco por ciento.'],
    ['fee','cuota','money you pay for a service','There is a processing fee.','Hay una cuota de procesamiento.'],
    ['value','valor','how much the goods are worth','The declared value is too low.','El valor declarado es demasiado bajo.'],
    ['to file','presentar','to send an official document','The broker will file the entry today.','El agente va a presentar la entrada hoy.'],
    ['reasonable care','cuidado razonable','the legal duty to give correct information to customs','Importers must use reasonable care.','Los importadores deben actuar con cuidado razonable.'],
    ['penalty','multa','money you pay for breaking a rule','The penalty was very high.','La multa fue muy alta.'],
    ['records','registros','documents that you keep','Keep your records for five years.','Guarde sus registros por cinco años.'],
    ['to release','liberar','to let the goods leave customs','CBP released the shipment.','CBP liberó el embarque.'],
    ['to comply with','cumplir con','to follow a rule or law','We must comply with the law.','Debemos cumplir con la ley.']
  ],
  fix: [
    ['The entry summary must ___ within 10 working days.','be filed',['file','filed','be file'],'Modal + be + participio: must be filed. Lenguaje típico de CBP.'],
    ['Importers must comply ___ U.S. law.','with',['to','of','for'],'"Comply with", siempre.'],
    ['___ the goods arrive, the broker files the entry.','Once',['During','Until','While of'],'"Once" = una vez que.'],
    ['You are required ___ records for five years.','to keep',['keep','keeping','for keep'],'"Be required to" + verbo.']
  ],
  quiz: [
    ['¿Quién responde legalmente si el valor declarado está mal?','El importer of record',['El operador del camión','El banco','El consulado'],'Contratar broker ayuda, pero no quita la responsabilidad del importador.'],
    ['Embarque comercial de 9,000 dólares. Por regla general, ¿qué necesita?','Formal entry y customs bond',['Nada, entra libre','Solo la factura','Informal entry sin fianza'],'Pasa de los 2,500 dólares, así que es entry formal con fianza.'],
    ['¿Cuándo se manda el ISF?','24 horas antes de cargar en el barco',['24 horas antes de llegar a EE. UU.','Cuando llega el barco','10 días después'],'Es el error clásico: se cuenta desde la carga en origen.'],
    ['Vas a vender playeras de 30 dólares en línea a clientes de EE. UU. ¿Qué pasa con el de minimis?','Está suspendido: cada paquete necesita entry y puede pagar',['Entran sin impuestos por ser menos de 800','Solo aplica a ropa','Basta con declararlas como regalo'],'CBP suspendió la exención indefinidamente en 2026. Declarar "gift" una venta es declarar en falso.'],
    ['¿Qué es "liquidation" para CBP?','El cierre definitivo del cálculo de impuestos',['Una venta de remate','La quiebra del importador','La destrucción de mercancía'],'Otro falso amigo: aquí no tiene nada que ver con ofertas.']
  ],
  talk: { title: 'Llamada con tu broker', lines: [
    [0,'We received your documents. Who is the importer of record?','Recibimos tus documentos. ¿Quién es el importador responsable?'],
    [1,'Our customer in Texas is the importer of record.',['The importer is recording in Texas.','Is our customer who import the record.'],'Nuestro cliente en Texas es el importador responsable.'],
    [0,'Do they have a customs bond?','¿Tienen fianza aduanal?'],
    [1,'Yes, they have a continuous bond.',['Yes, they are a continuous bond.','Yes, James Bond.'],'Sí, tienen una fianza continua.'],
    [0,'Good. The value looks low. Can you confirm it?','Bien. El valor se ve bajo. ¿Lo puedes confirmar?'],
    [1,'Yes, the value is correct. I can send you the proof of payment.',['Put a different value, it is the same.','Yes, the value have correct.'],'Sí, el valor es correcto. Te puedo mandar el comprobante de pago.']
  ]}
},
{
  id: 'u8', place: 'San Antonio', title: 'Clasificación', en: 'Tariff classification', level: 'B2',
  guide: [
    ['Same first six digits', 'The first six digits of the Harmonized System (HS) are the same in both countries. After that, each country adds its own. The U.S. uses 10 digits (HTSUS). Mexico uses 8 digits plus 2 of NICO.',
     'Los primeros seis dígitos del Sistema Armonizado son iguales en los dos países. Después cada quien agrega los suyos. EE. UU. usa 10 (HTSUS). México usa 8 más 2 de NICO.'],
    ['How to read a code', '2 digits: chapter. 4 digits: heading. 6 digits: subheading. In 0804.40, chapter 08 is fruit, heading 0804 includes avocados, and subheading 0804.40 is avocados.',
     '2 dígitos: capítulo. 4 dígitos: partida. 6 dígitos: subpartida. En 0804.40, el capítulo 08 es fruta, la partida 0804 incluye aguacate y la subpartida 0804.40 es aguacate.'],
    ['Not sure? Look for a ruling', 'CBP publishes its past decisions in a free database called CROSS (rulings.cbp.gov). You can also ask for a binding ruling: an official answer for your product.',
     'CBP publica sus decisiones pasadas en una base gratuita que se llama CROSS (rulings.cbp.gov). También puedes pedir un binding ruling: la respuesta oficial para tu producto.'],
    ['Words that decide a code', '"Of cotton", "knitted", "not elsewhere specified" (NESOI), "whether or not". These small words change the code and the duty.',
     '"Of cotton", "knitted", "not elsewhere specified" (NESOI), "whether or not". Esas palabritas cambian la fracción y el arancel.']
  ],
  terms: [
    ['heading','partida','the first four digits of a tariff code','Read the text of the heading first.','Lea primero el texto de la partida.'],
    ['subheading','subpartida','the first six digits of a tariff code','The subheading has six digits.','La subpartida tiene seis dígitos.'],
    ['chapter','capítulo','the first two digits of a tariff code','Fruit is in chapter eight.','La fruta está en el capítulo ocho.'],
    ['tariff schedule','tarifa arancelaria','the official list of codes and duties','Check the tariff schedule online.','Consulte la tarifa arancelaria en línea.'],
    ['ruling','resolución','an official decision from customs','We found a ruling for this product.','Encontramos una resolución para este producto.'],
    ['made of','hecho de','says what material something is','The table is made of wood.','La mesa está hecha de madera.'],
    ['steel','acero','a strong metal made from iron','These screws are made of steel.','Estos tornillos están hechos de acero.'],
    ['fabric','tela','material used to make clothes','What fabric is this shirt?','¿De qué tela es esta camisa?'],
    ['knitted','de punto','made by joining loops of yarn, like a T-shirt','This is a knitted cotton shirt.','Esta es una camisa de punto de algodón.'],
    ['raw material','materia prima','basic material used to make products','We import the raw material.','Importamos la materia prima.'],
    ['finished product','producto terminado','a product that is ready to sell','The finished product goes to Ohio.','El producto terminado va a Ohio.'],
    ['to classify','clasificar','to find the correct tariff code','It is hard to classify this machine.','Es difícil clasificar esta máquina.']
  ],
  fix: [
    ['This shirt is made ___ cotton.','of',['from the','by','in'],'"Made of" para el material; "made in" para el país; "made by" para quién lo hizo.'],
    ['The code depends ___ the material.','on',['of','in','from'],'"Depend on", nunca "depend of".'],
    ['The product is used ___ cut metal.','to',['for','of','by'],'"Used to cut" o "used for cutting".'],
    ['The machine, ___ was made in Puebla, weighs two tons.','which',['who','what','where'],'"Which" para cosas; "who" para personas.']
  ],
  quiz: [
    ['¿Cuántos dígitos de la fracción son iguales en México y en EE. UU.?','Los primeros 6',['Los primeros 2','Los 10','Ninguno'],'El Sistema Armonizado es internacional hasta la subpartida.'],
    ['¿Cuántos dígitos lleva un código completo del HTSUS?','10',['6','8','12'],'Seis del SA más cuatro propios de EE. UU.'],
    ['¿Dónde buscas cómo clasificó CBP un producto parecido al tuyo?','CROSS',['ACE','C-TPAT','VUCEM'],'CROSS: Customs Rulings Online Search System. Es gratis.'],
    ['En el HTSUS lees "NESOI". ¿Qué quiere decir?','No especificado en otra parte',['Nueva fracción','Exento de arancel','Solo para EE. UU.'],'Not elsewhere specified or included: es el "los demás".'],
    ['¿En qué capítulo está el aguacate?','08, frutas',['07, hortalizas','20, preparaciones','15, grasas'],'Subpartida 0804.40. Para la tarifa el aguacate es fruta.']
  ],
  talk: { title: 'Describir tu producto', lines: [
    [0,'What exactly is this product?','¿Qué es exactamente este producto?'],
    [1,'It is a kitchen knife made of stainless steel.',['It is a knife of the kitchen in steel.','It is a thing for cutting things.'],'Es un cuchillo de cocina de acero inoxidable.'],
    [0,'What is the handle made of?','¿De qué es el mango?'],
    [1,'The handle is made of wood.',['The handle is made from the tree by hand.','The handle makes of wood.'],'El mango es de madera.'],
    [0,'Is it sold alone or as a set?','¿Se vende solo o en juego?'],
    [1,'It is sold as a set of three knives.',['It sells it in three.','They sold three sets yesterday.'],'Se vende en juego de tres cuchillos.']
  ]}
},
{
  id: 'u9', place: 'Dallas', title: 'T-MEC y origen', en: 'USMCA and origin', level: 'B2',
  guide: [
    ['Same treaty, different name', 'T-MEC in Mexico, USMCA in the U.S., CUSMA in Canada. Use "USMCA" with American customers.',
     'T-MEC en México, USMCA en EE. UU., CUSMA en Canadá. Con clientes gringos di "USMCA".'],
    ['Made in Mexico is not enough', 'A product must follow the rules of origin. If you use parts from Asia, they usually need a tariff shift (the code changes during production) or enough regional value content (RVC).',
     'No basta con que esté hecho en México: debe cumplir la regla de origen. Si usas partes de Asia, normalmente necesitan un salto arancelario (que cambie la fracción al producir) o suficiente valor de contenido regional (VCR).'],
    ['The certification of origin', 'There is no official form. It needs nine data elements, and the importer, the exporter or the producer can sign it. One document can cover shipments for up to 12 months (blanket period).',
     'No hay formato oficial. Lleva nueve datos mínimos y la puede firmar el importador, el exportador o el productor. Una sola puede cubrir embarques hasta por 12 meses (blanket period).'],
    ['Why it matters now', 'At the end of 2026, Mexican goods that qualify and claim USMCA avoid the extra 10% Section 301 duty and the merchandise processing fee. Section 232 duties (steel, aluminum, vehicles and others) can still apply.',
     'Al cierre de 2026, la mercancía mexicana que califica y reclama T-MEC se libra del 10% extra de la Section 301 y de la cuota de procesamiento (MPF). Los aranceles de la Section 232 (acero, aluminio, vehículos y otros) sí pueden aplicar.'],
    ['The treaty is under review', 'In the July 2026 joint review, the U.S. did not agree to extend the treaty for 16 more years. It is still in force, with a review every year. This changes fast: check before you quote.',
     'En la revisión conjunta de julio de 2026, EE. UU. no aceptó extender el tratado otros 16 años. Sigue vigente, con revisión cada año. Esto cambia rápido: revisa antes de cotizar.']
  ],
  terms: [
    ['trade agreement','tratado comercial','a deal between countries about buying and selling','USMCA is a trade agreement.','El T-MEC es un tratado comercial.'],
    ['rules of origin','reglas de origen','rules that decide where a product is from','The rules of origin are strict.','Las reglas de origen son estrictas.'],
    ['to qualify','calificar','to meet the conditions','Does your product qualify for USMCA?','¿Su producto califica para el T-MEC?'],
    ['duty-free','libre de arancel','with no import tax','Our goods enter duty-free.','Nuestra mercancía entra libre de arancel.'],
    ['country of origin','país de origen','the country where goods were made','What is the country of origin?','¿Cuál es el país de origen?'],
    ['regional value content','valor de contenido regional','the part of the value that comes from North America','The regional value content is sixty percent.','El valor de contenido regional es del sesenta por ciento.'],
    ['tariff shift','salto arancelario','when materials change code after production','The parts meet the tariff shift rule.','Las partes cumplen la regla de salto arancelario.'],
    ['producer','productor','the company that makes the goods','The producer signed the certification.','El productor firmó la certificación.'],
    ['to claim','reclamar','to officially ask for a benefit','The importer can claim the benefit.','El importador puede reclamar el beneficio.'],
    ['proof','prueba','information that shows something is true','Customs asked for proof of origin.','La aduana pidió prueba de origen.'],
    ['audit','auditoría','an official check of your documents','We are ready for an audit.','Estamos listos para una auditoría.'],
    ['valid','vigente','accepted and not expired','The certification is valid for one year.','La certificación está vigente por un año.']
  ],
  fix: [
    ['If the product doesn\'t qualify, the importer ___ pay the duty.','will have to',['would had to','has','will has to'],'Primer condicional: If + presente, will + verbo.'],
    ['The certification is valid ___ twelve months.','for',['since','during of','in'],'"For" + duración; "since" + punto de inicio.'],
    ['These parts ___ in China and assembled in Mexico.','were made',['made','are make','was made'],'Pasiva en plural: were made.'],
    ['Unless you have the certification, you ___ claim USMCA.',"can't",['can',"couldn't have","don't can"],'"Unless" = a menos que. Ya trae la negación, así que cuidado.']
  ],
  quiz: [
    ['Ensamblas en México con partes de Asia. ¿Tu producto es T-MEC automáticamente?','No, debe cumplir su regla de origen',['Sí, porque se hizo en México','Sí, si lo vendes en dólares','No, nunca puede'],'Depende de la regla de su fracción: salto arancelario, valor regional o las dos.'],
    ['¿Quién puede certificar el origen en el T-MEC?','Importador, exportador o productor',['Solo CBP','Solo el SAT','Solo la Secretaría de Economía'],'Es una novedad frente al TLCAN: el importador también puede.'],
    ['¿Cuántos datos mínimos lleva la certificación?','9',['3','15','27'],'No hay formato oficial, pero esos nueve no pueden faltar.'],
    ['Exportas perfiles de acero que sí califican T-MEC. ¿Puedes pagar algo extra en EE. UU.?','Sí, por la Section 232',['No, el T-MEC quita todo','Solo si van por barco','Solo IVA'],'La 232 aplica aunque la mercancía sea originaria. Es de los temas que México sigue negociando.'],
    ['¿Cómo le dicen al T-MEC en Estados Unidos?','USMCA',['CUSMA','NAFTA 2020','FTAA'],'NAFTA fue el anterior, el TLCAN.']
  ],
  talk: { title: 'El cliente pregunta por el origen', lines: [
    [0,'Does your product qualify for USMCA?','¿Tu producto califica para el T-MEC?'],
    [1,'Yes, it does. We make it in Mexico with regional materials.',['Yes, it qualify because Mexico is near.','Yes, everything qualifies always.'],'Sí. Lo hacemos en México con materiales de la región.'],
    [0,'Can you send us a certification of origin?','¿Nos puedes mandar una certificación de origen?'],
    [1,'Of course. It will cover all shipments for twelve months.',['Of course. It cover since twelve months.','Of course, but it is a secret.'],'Claro. Va a cubrir todos los embarques por doce meses.'],
    [0,'What happens if there is an audit?','¿Qué pasa si hay una auditoría?'],
    [1,'We keep all our records, so we can prove the origin.',['We throw the records, so no problem.','We are keep records for proof you.'],'Guardamos todos nuestros registros, así que podemos probar el origen.']
  ]}
},
{
  id: 'u10', place: 'Oklahoma City', title: 'Cuánto cuesta de verdad', en: 'Landed cost', level: 'B2',
  guide: [
    ['What landed cost means', 'Landed cost is the total cost to put the product in the customer\'s warehouse: product, freight, insurance, duty, fees, broker and delivery.',
     'Landed cost es lo que cuesta de verdad poner el producto en la bodega del cliente: producto, flete, seguro, arancel, cuotas, broker y entrega.'],
    ['MPF: the CBP processing fee', '0.3464% of the value for formal entries. From October 2026 to September 2027, the minimum is $34.58 and the maximum is $670.86. USMCA goods don\'t pay it if you claim it.',
     '0.3464% del valor en entries formales. De octubre de 2026 a septiembre de 2027 el mínimo es 34.58 y el máximo 670.86 dólares. Si reclamas T-MEC no se paga.'],
    ['HMF: only by ship', 'The harbor maintenance fee is 0.125% of the value. It applies to ocean cargo, not to trucks or planes.',
     'El harbor maintenance fee es 0.125% del valor. Aplica a carga marítima, no a camión ni avión.'],
    ['Value in the U.S. is usually FOB', 'In the U.S., the customs value normally excludes international freight and insurance. In Mexico, the customs value includes them. That is why the same product can have a different base.',
     'En EE. UU. el valor en aduana normalmente excluye flete y seguro internacionales. En México sí se incluyen. Por eso el mismo producto puede tener otra base.'],
    ['No VAT in the U.S.', 'The U.S. does not charge VAT on imports. States have a sales tax, usually paid by the final customer.',
     'EE. UU. no cobra IVA a la importación. Los estados cobran sales tax, que normalmente paga el cliente final.']
  ],
  terms: [
    ['landed cost','costo total puesto en destino','the total cost to bring a product to your door','Calculate the landed cost first.','Primero calcule el costo total puesto en destino.'],
    ['tax','impuesto','money you pay to the government','The price does not include tax.','El precio no incluye impuestos.'],
    ['sales tax','impuesto sobre ventas','a U.S. state tax paid by the final customer','Texas has a sales tax.','Texas tiene un impuesto sobre ventas.'],
    ['rate','tasa','a percentage or price for something','The duty rate is six percent.','La tasa de arancel es del seis por ciento.'],
    ['fuel surcharge','cargo por combustible','extra money for diesel or gas','The carrier added a fuel surcharge.','El transportista agregó un cargo por combustible.'],
    ['hidden costs','costos ocultos','costs you do not see at first','Watch out for hidden costs.','Cuidado con los costos ocultos.'],
    ['profit','ganancia','money you keep after paying costs','We made a small profit.','Tuvimos una pequeña ganancia.'],
    ['loss','pérdida','money you lose','We sold it at a loss.','Lo vendimos con pérdida.'],
    ['budget','presupuesto','a plan for how to use money','We have a small budget.','Tenemos un presupuesto pequeño.'],
    ['estimate','estimación','a calculation that is not exact','This is only an estimate.','Esto es solo una estimación.'],
    ['to increase','aumentar','to go up','Freight prices will increase.','Los precios del flete van a aumentar.'],
    ['per unit','por pieza','for each one','The cost is two dollars per unit.','El costo es de dos dólares por pieza.']
  ],
  fix: [
    ['The fee is calculated ___ the value of the goods.','on',['in','at','to'],'También oirás "based on the value".'],
    ['Freight costs ___ by 10% last year.','increased',['increase','have increase','were increase'],'"Last year" pide pasado simple.'],
    ['How ___ is the duty?','much',['many','long','more'],'"How much" para dinero e incontables; "how many" para contables.'],
    ['The price is $4.50 per unit, not ___ freight.','including',['include','included of','includes'],'"Not including freight" = sin incluir flete.']
  ],
  quiz: [
    ['Entry formal de 5,000 dólares, sin T-MEC. ¿Cuánto es el MPF?','34.58, el mínimo',['17.32','670.86','500'],'0.3464% da 17.32, pero queda por debajo del mínimo, así que se paga 34.58.'],
    ['Entry de 300,000 dólares, sin T-MEC. ¿Cuánto es el MPF?','670.86, el máximo',['1,039.20','34.58','300'],'0.3464% da 1,039.20, pero hay tope.'],
    ['Tu mercancía cruza por Laredo en tráiler. ¿Pagas HMF?','No, es solo para carga marítima',['Sí, 0.125%','Sí, 0.3464%','Solo si es comida'],'Harbor = puerto marítimo.'],
    ['¿EE. UU. cobra IVA al importar?','No',['Sí, 16%','Sí, 8%','Solo en Texas'],'Existe el sales tax estatal, pero normalmente se cobra en la venta final.'],
    ['¿Qué suele quedar fuera del valor en aduana de EE. UU. pero dentro del de México?','El flete y seguro internacionales',['El precio pagado','Los moldes','Las regalías'],'EE. UU. parte de una base tipo FOB; México, de una tipo CIF.']
  ],
  talk: { title: 'Explicar tu precio', lines: [
    [0,'Why is the final cost higher than your quote?','¿Por qué el costo final es más alto que tu cotización?'],
    [1,'The quote does not include duty and freight.',['The quote no include nothing.','Because yes, it is higher.'],'La cotización no incluye arancel ni flete.'],
    [0,'Can you give me the landed cost?','¿Me puedes dar el costo total puesto en destino?'],
    [1,'Sure. It is about six dollars per unit, delivered to Dallas.',['Sure. It is landing six dollars.','It is about six dollar by each units.'],'Claro. Son como seis dólares por pieza, entregado en Dallas.'],
    [0,'Is that the final number?','¿Ese es el número final?'],
    [1,'It is an estimate. The duty rate may change.',['It is a estimate. The duty can to change.','It is final, forever.'],'Es una estimación. La tasa del arancel puede cambiar.']
  ]}
},
{
  id: 'u11', place: 'Kansas City', title: 'Reglas del producto', en: 'Product rules', level: 'B2',
  guide: [
    ['CBP is not alone', 'Other agencies also decide if your product can enter. They are called partner government agencies (PGAs). FDA: food, cosmetics, medicine. USDA: plants, meat, wood. FCC: electronics that use radio. CPSC: toys and consumer products.',
     'CBP no decide solo. Hay otras autoridades, las PGA. FDA: alimentos, cosméticos y medicinas. USDA: plantas, carne y madera. FCC: electrónicos con radio. CPSC: juguetes y productos de consumo.'],
    ['Food needs three things', 'The food facility must be registered with FDA. FDA needs prior notice before the food arrives. And the U.S. importer must verify the foreign supplier (FSVP), with some exceptions.',
     'Para comida: la planta debe estar registrada ante FDA, hay que dar aviso previo (prior notice) antes de que llegue y el importador de EE. UU. debe verificar al proveedor extranjero (FSVP), con algunas excepciones.'],
    ['The "Made in Mexico" mark', 'Most foreign products must show the country of origin in English, in a place the customer can see. It must last until the customer gets it.',
     'Casi todo producto extranjero debe llevar el país de origen en inglés, en un lugar visible para el cliente, y la marca debe aguantar hasta que le llegue.'],
    ['Wood pallets: ISPM 15', 'Wood packaging must be treated and have the IPPC stamp. Without it, your whole shipment can be sent back.',
     'El empaque de madera debe ir tratado y con el sello IPPC. Sin él te pueden regresar todo el embarque.'],
    ['It works like NOMs', 'In Mexico you think about NOMs. In the U.S., think about agencies: first ask "Which agency regulates my product?"',
     'En México piensas en NOM. En EE. UU. piensa en agencias: lo primero es preguntar qué agencia regula tu producto.']
  ],
  terms: [
    ['label','etiqueta','the paper on a product with information','The label must be in English.','La etiqueta debe estar en inglés.'],
    ['requirement','requisito','something you must do or have','What are the requirements?','¿Cuáles son los requisitos?'],
    ['standard','norma','an official rule about quality or safety','The toy meets the safety standard.','El juguete cumple la norma de seguridad.'],
    ['food safety','inocuidad alimentaria','rules that keep food safe to eat','Food safety is very important.','La inocuidad alimentaria es muy importante.'],
    ['prior notice','aviso previo','a message to FDA before food arrives','Food shipments need prior notice.','Los embarques de comida necesitan aviso previo.'],
    ['ingredients','ingredientes','what a food is made with','List all the ingredients.','Enliste todos los ingredientes.'],
    ['expiration date','fecha de caducidad','the last day a product is good','Check the expiration date.','Revise la fecha de caducidad.'],
    ['laboratory test','prueba de laboratorio','a check done by a lab','We need a laboratory test.','Necesitamos una prueba de laboratorio.'],
    ['permit','permiso','an official paper that lets you do something','This plant needs a permit.','Esta planta necesita un permiso.'],
    ['to refuse','rechazar','to say no and not accept','FDA refused the shipment.','La FDA rechazó el embarque.'],
    ['packaging','empaque','the material around a product','The packaging is damaged.','El empaque está dañado.'],
    ['recall','retiro del mercado','when a company takes a bad product back','There was a recall of the product.','Hubo un retiro del producto del mercado.']
  ],
  fix: [
    ['Food ___ without prior notice can be refused.','imported',['importing','import','is imported'],'Participio como adjetivo: comida importada sin aviso.'],
    ['The label ___ show the country of origin.','has to',['have to','has','must to'],'"The label" es singular: has to.'],
    ['We are not allowed ___ this product without a permit.','to sell',['sell','selling','for sell'],'"Be allowed to" = tener permitido.'],
    ['___ the product is safe, FDA can ask for more tests.','Even if',['Because','So that','Unless of'],'"Even if" = aunque, incluso si.']
  ],
  quiz: [
    ['Quieres exportar salsa a Texas. ¿Qué agencia ves primero?','FDA',['FCC','CPSC','C-TPAT'],'FDA regula la mayoría de los alimentos. Carne, aves y algunos huevos van con USDA.'],
    ['¿Qué necesita la comida antes de llegar?','Prior notice a la FDA',['Un ISF aunque vaya en camión','Una carta de crédito','Sello del SAT'],'Sin aviso previo la pueden rechazar en la frontera.'],
    ['Tus tarimas de madera no traen el sello IPPC. ¿Qué puede pasar?','Que regresen el embarque',['Nada, son tarimas','Que cobren HMF','Que suba el arancel'],'La norma internacional es ISPM 15, igual que la NOM-144 en México.'],
    ['¿Qué agencia revisa una bocina Bluetooth?','FCC',['FDA','USDA','TTB'],'Todo lo que emite radiofrecuencia pasa por FCC.'],
    ['¿Quién regula el tequila que entra a EE. UU.?','TTB, además de FDA',['Solo FCC','CPSC','Nadie, es libre'],'TTB (Alcohol and Tobacco Tax and Trade Bureau) aprueba la etiqueta de bebidas alcohólicas.']
  ],
  talk: { title: 'Vender comida en EE. UU.', lines: [
    [0,'We want to sell your hot sauce. Are you registered with FDA?','Queremos vender tu salsa. ¿Están registrados ante la FDA?'],
    [1,'Yes, our facility is registered.',['Yes, our facility is registering of FDA.','Yes, my name is registered.'],'Sí, nuestra planta está registrada.'],
    [0,'Is the label in English?','¿La etiqueta está en inglés?'],
    [1,'Not yet. We are working on the new label.',['Not already. The label works.','No, but customers can use a translator.'],'Todavía no. Estamos trabajando en la nueva etiqueta.'],
    [0,'We also need a laboratory test.','También necesitamos una prueba de laboratorio.'],
    [1,'No problem. We can send you the results next week.',['No problem. We sent you the results next week.','No problem. The laboratory is a test.'],'Sin problema. Les podemos mandar los resultados la próxima semana.']
  ]}
},
{
  id: 'u12', place: 'Chicago', title: 'Problemas y soluciones', en: 'Problems and solutions', level: 'B2',
  guide: [
    ['Give bad news early', 'Three steps: say the problem, say what you are doing, say when you will write again. "The shipment is on hold. Our broker is sending the missing document. I will update you at 3 p.m."',
     'Tres pasos: di el problema, di qué estás haciendo y di cuándo vuelves a escribir.'],
    ['"I am sorry" and "I apologize"', '"Sorry" is personal. "We apologize for the delay" is more formal and better for a customer. Then move to the solution fast.',
     '"Sorry" es más personal. "We apologize for the delay" es más formal y queda mejor con un cliente. Después pasa rápido a la solución.'],
    ['Hypotheticals in business', 'Real: "If you pay today, we will ship tomorrow." Imaginary: "If we had more trucks, we would ship today." Past, too late: "If you had paid, we would have shipped."',
     'Real: si pagas hoy, enviamos mañana. Imaginario: si tuviéramos más camiones, enviaríamos hoy. Pasado, ya ni modo: si hubieras pagado, habríamos enviado.'],
    ['CBP letters', 'CF-28 is a request for information: CBP has questions. CF-29 is a notice of action: CBP is changing something. Never ignore them, and check the date to answer.',
     'La CF-28 pide información: CBP tiene dudas. La CF-29 avisa una acción: CBP va a cambiar algo. Nunca las ignores y fíjate en la fecha para contestar.']
  ],
  terms: [
    ['claim','reclamación','a request for money because something went wrong','We sent a claim to the carrier.','Mandamos una reclamación al transportista.'],
    ['damaged','dañado','broken or in bad condition','Ten boxes were damaged.','Diez cajas venían dañadas.'],
    ['missing','faltante','not there when it should be','Two pallets are missing.','Faltan dos tarimas.'],
    ['refund','reembolso','money that is given back','The customer wants a refund.','El cliente quiere un reembolso.'],
    ['replacement','reposición','a new product that takes the place of a bad one','We will send a replacement.','Vamos a mandar una reposición.'],
    ['apology','disculpa','words that say you are sorry','Please accept our apology.','Por favor acepte nuestra disculpa.'],
    ['to solve','resolver','to find the answer to a problem','We will solve the problem today.','Vamos a resolver el problema hoy.'],
    ['update','actualización','new information about something','I will send you an update.','Le voy a mandar una actualización.'],
    ['to dispute','impugnar','to say officially that something is not correct','We want to dispute this charge.','Queremos impugnar este cargo.'],
    ['on behalf of','en nombre de','speaking for another person or company','I am writing on behalf of our team.','Escribo en nombre de nuestro equipo.'],
    ['to avoid','evitar','to stop something before it happens','We can avoid extra costs.','Podemos evitar costos extra.'],
    ['root cause','causa raíz','the real reason for a problem','We found the root cause.','Encontramos la causa raíz.']
  ],
  fix: [
    ['If we had checked the seal, we would have ___ the inspection.','avoided',['avoid','avoiding','avoids'],'Would have + participio.'],
    ['If I ___ you, I would call the broker first.','were',['am','be','been'],'Para dar consejo: "If I were you". Sí, "were" con "I".'],
    ['We apologize ___ the delay.','for',['of','by','about to'],'"Apologize for" + sustantivo o verbo con -ing.'],
    ['The boxes ___ damaged during transport.','were',['was','did','have'],'Pasiva en pasado plural.']
  ],
  quiz: [
    ['CBP te manda una CF-28. ¿Qué es?','Una solicitud de información',['Una multa','La liberación de la carga','Una devolución de impuestos'],'Contesta a tiempo y con pruebas. Ignorarla suele acabar en una CF-29.'],
    ['Diez cajas llegaron rotas. ¿Qué haces primero?','Tomar fotos y anotarlo en el documento de entrega',['Tirar las cajas','Firmar sin decir nada','Esperar un mes'],'Sin anotación en el bill of lading, el reclamo al transportista se complica.'],
    ['¿Cuál suena más profesional para un cliente?','We apologize for the delay. The new arrival date is May 4.',['Sorry sorry, the truck is bad.','It is not our fault.','Wait please, we do not know.'],'Disculpa corta y dato concreto.'],
    ['¿Qué significa "If you had paid, we would have shipped"?','No pagaste, por eso no enviamos',['Si pagas, enviamos','Pagaste y enviamos','Vamos a enviar mañana'],'Tercer condicional: habla de un pasado que ya no se puede cambiar.']
  ],
  talk: { title: 'Salvar al cliente', lines: [
    [0,'Ten boxes arrived damaged. We are not happy.','Llegaron diez cajas dañadas. No estamos contentos.'],
    [1,'We apologize for this. Could you send us some photos?',['We apologize you. Send photos of you.','That happens. It is normal.'],'Nos disculpamos por esto. ¿Nos podría mandar unas fotos?'],
    [0,'I just sent them. What are you going to do?','Las acabo de mandar. ¿Qué van a hacer?'],
    [1,'We will send a replacement tomorrow at no extra cost.',['We will sending a replacement of tomorrow.','You can keep the damaged boxes.'],'Mañana enviamos la reposición sin costo extra.'],
    [0,'And how will you avoid this next time?','¿Y cómo lo van a evitar la próxima vez?'],
    [1,'We found the root cause: the pallets were too high. We have already changed them.',['The root is the tree. We changed it.','We hope it does not happens again.'],'Encontramos la causa raíz: las tarimas iban muy altas. Ya las cambiamos.']
  ]}
}
);

window.FUENTES = {
  fecha: '30 de diciembre de 2026',
  nota: 'Los aranceles cambian seguido. Usa la app para aprender el inglés y la lógica; antes de cotizar o importar, confirma con un customs broker.',
  links: [
    ['CBP: qué es el entry summary', 'https://www.cbp.gov/trade/programs-administration/entry-summary'],
    ['Federal Register: cuotas de CBP para el año fiscal 2027', 'https://public-inspection.federalregister.gov/2026-15530.pdf'],
    ['Federal Register: suspensión del de minimis', 'https://www.federalregister.gov/documents/2026/06/24/2026-12670/indefinite-suspension-of-the-de-minimis-exemption-for-merchandise-arriving-through-all-modes-other'],
    ['ICPA: seguimiento de la revisión del T-MEC', 'https://www.icpainc.org/usmca-joint-review-tracker-home/'],
    ['Airlift USA: aranceles de EE. UU. a México', 'https://airliftusa.com/tariff-updates/mexico'],
    ['HTSUS, la tarifa oficial de EE. UU.', 'https://hts.usitc.gov/'],
    ['CROSS, resoluciones de CBP', 'https://rulings.cbp.gov/']
  ]
};
