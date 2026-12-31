/* Nico: motor de lecciones, racha, repaso y casos. Sin dependencias. */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (t) => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const take = (a, n) => mix(a).slice(0, n);
const { ic, bot, flag } = D;


/* ---------- datos ---------- */
const METAS_US = ['Presentarte y contestar a un comprador en inglés.', 'Hablar de precio, pago y descuentos.', 'Elegir el Incoterm y explicarlo.', 'Nombrar y revisar los documentos de un embarque.', 'Avisar de un retraso y hablar de demoras.', 'Entender qué pasa al cruzar el puente.', 'Saber quién declara y qué pide la aduana de Estados Unidos.', 'Describir un producto para clasificarlo allá.', 'Explicar si tu producto califica para el T-MEC.', 'Calcular cuánto cuesta poner el producto en Estados Unidos.', 'Saber qué agencia revisa tu producto.', 'Resolver reclamos y contestar cartas de la aduana.'];
const usUnits = window.CURSO.map((u, i) => ({ ...u, goal: METAS_US[i] }));
const low = (t) => t[0].toLowerCase() + t.slice(1);
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const CURSOS = {
  mx: { n: 'México', c: 'México', sub: 'Clasificación arancelaria y aduanas', d: 'En español y desde cero. Aprendes a clasificar mercancía, calcular contribuciones y seguir un pedimento.', units: CURSO_MX, fin: 'Nuevo Laredo', fuentes: FUENTES_MX,
    stops: [['caja', 'Conceptos 1', '4 conceptos nuevos'], ['caja', 'Conceptos 2', '4 conceptos nuevos'], ['caja', 'Conceptos 3', '4 conceptos nuevos'], ['frase', 'Completa', 'Frases y procesos'], ['foco', 'Cómo funciona', 'Situaciones reales'], ['etiqueta', 'Clasifica', 'Productos de verdad'], ['sello', 'Examen', 'Pasa con 80%']] },
  us: { n: 'Estados Unidos', c: 'EE. UU.', sub: 'Importar allá, en inglés', d: 'Aprendes cómo se vende y se importa en Estados Unidos, junto con el inglés que se usa.', units: usUnits, fin: 'Chicago', fuentes: FUENTES,
    stops: [['caja', 'Palabras 1', '4 palabras nuevas'], ['caja', 'Palabras 2', '4 palabras nuevas'], ['caja', 'Palabras 3', '4 palabras nuevas'], ['frase', 'Frases', 'Arma y completa'], ['foco', 'Cómo funciona', 'Situaciones reales'], ['chat', 'Conversación', 'Contesta a un cliente'], ['sello', 'Examen', 'Pasa con 80%']] }
};
const wordsOf = {
  us: usUnits.flatMap((u, ui) => u.terms.map((t, i) => ({ c: 'us', id: u.id + ':' + i, ui, en: t[0], es: t[1], def: t[2], s: t[3], ss: t[4] }))),
  mx: CURSO_MX.flatMap((u, ui) => u.terms.map((t, i) => ({ c: 'mx', id: u.id + ':' + i, ui, en: t[0], es: t[1], def: t[2], s: t[3].replace(/[[\]]/g, ''), gap: t[3].replace(/\[.+?\]/, '___'), x: t[4] })))
};
let CURSO, WORDS, byId, STOPS; // los del curso elegido
const mx = () => S.curso === 'mx';
const usar = (c) => { S.curso = c; CURSO = CURSOS[c].units; STOPS = CURSOS[c].stops; WORDS = wordsOf[c]; byId = Object.fromEntries(WORDS.map(w => [w.id, w])); };
const RETOS = [
  ['Si el proveedor nos hubiera enviado los documentos a tiempo, no habríamos tenido que pagar las demoras.', "If the supplier had sent us the documents on time, we wouldn't have had to pay the demurrage."],
  ['El embarque está detenido porque falta un documento.', 'The shipment is on hold because a document is missing.'],
  ['¿Me podría confirmar el peso bruto antes del viernes?', 'Could you confirm the gross weight before Friday?'],
  ['Nuestro producto califica para el T-MEC, así que entra libre de arancel.', 'Our product qualifies for USMCA, so it enters duty-free.'],
  ['El precio no incluye el flete ni el seguro.', 'The price does not include freight or insurance.'],
  ['Si tuviéramos más días libres, no pagaríamos demoras.', "If we had more free time, we wouldn't pay demurrage."],
  ['El agente aduanal va a presentar la entrada mañana.', 'The customs broker will file the entry tomorrow.'],
  ['Me temo que no podemos aceptar esas condiciones de pago.', "I'm afraid we can't accept those payment terms."],
  ['El operador lleva tres horas esperando en la frontera.', 'The driver has been waiting at the border for three hours.'],
  ['La mercancía debe estar etiquetada en inglés.', 'The goods must be labeled in English.'],
  ['¿Quién es responsable del despacho de exportación?', 'Who is responsible for export clearance?'],
  ['A menos que paguen hoy, no podemos enviar el pedido.', "Unless you pay today, we can't ship the order."],
  ['Nos disculpamos por el retraso y vamos a cubrir el costo extra.', 'We apologize for the delay and we will cover the extra cost.'],
  ['El contenedor fue seleccionado para una inspección.', 'The container was selected for an inspection.']
];

/* ---------- guardado ---------- */
const KEY = 'cruce:v1'; // nombre anterior de la app; no cambiarlo, aquí vive el avance de todos
const fresh = () => ({ xp: 0, days: {}, streak: 0, best: 0, last: '', shields: 1, done: {}, skips: { mx: 0, us: 0 }, curso: 'mx', intro: 0, words: {}, miss: [], goal: 30, sfx: true, tap: true, modo: 'auto', mic: true, reto: '', casos: 0, sprint: 0 });
let S = fresh();
const load = (o) => { S = { ...fresh(), ...o }; if (typeof S.skip === 'number') { S.skips = { mx: 0, us: S.skip }; delete S.skip; } usar(CURSOS[S.curso] ? S.curso : 'mx'); };
try { load(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { load({}); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const key = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const plus = (n, d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return key(x); };
const gap = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
// Si faltaste, los comodines cubren los días; si no alcanzan, la racha vuelve a cero.
const checkStreak = () => {
  if (!S.last) return;
  const lost = gap(S.last, key()) - 1;
  if (lost <= 0) return;
  if (lost <= S.shields) { S.shields -= lost; S.last = plus(-1); } else if (S.streak) S.streak = 0;
  save();
};
const earn = (xp) => {
  checkStreak();
  const t = key();
  S.xp += xp; S.days[t] = (S.days[t] || 0) + xp;
  if (S.last !== t) { S.streak++; S.last = t; S.best = Math.max(S.best, S.streak); if (S.streak % 7 === 0) S.shields = Math.min(2, S.shields + 1); }
  save();
};
const STEP = [0, 1, 3, 7, 14, 30];
const grade = (id, ok) => {
  const w = S.words[id] || { b: 0 };
  w.b = ok ? Math.min(5, w.b + 1) : Math.max(0, w.b - 2);
  w.d = plus(ok ? STEP[w.b] : 0);
  S.words[id] = w;
};
const due = () => Object.keys(S.words).filter(id => byId[id] && S.words[id].d <= key());

/* ---------- voz y sonido ---------- */
const voces = {};
let ultima = null;
const pickVoice = () => { const v = window.speechSynthesis?.getVoices() || [], f = (...t) => t.map(x => v.find(x)).find(Boolean) || null; voces.en = f(x => /en[-_]US/i.test(x.lang) && /Samantha|Ava|Allison|Google US|Aria|Jenny/i.test(x.name), x => /en[-_]US/i.test(x.lang), x => /^en/i.test(x.lang)); voces.es = f(x => /es[-_]MX/i.test(x.lang), x => /es[-_](US|419)/i.test(x.lang), x => /^es/i.test(x.lang)); };
pickVoice(); if (window.speechSynthesis) speechSynthesis.onvoiceschanged = pickVoice;
const say = (t, slow, lang = mx() ? 'es' : 'en') => {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = lang === 'es' ? 'es-MX' : 'en-US'; if (voces[lang]) u.voice = voces[lang]; u.rate = slow ? .55 : lang === 'es' ? 1 : .92; ultima = u; speechSynthesis.speak(u);
};
const canSay = () => 'speechSynthesis' in window;
let ac;
const ding = (ok) => {
  if (!S.sfx) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    (ok ? [660, 990] : [220, 165]).forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .1; o.frequency.value = f; o.type = ok ? 'sine' : 'triangle'; g.gain.setValueAtTime(.13, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .23); });
  } catch {}
};
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let micDead = false;
const canMic = () => SR && S.mic && !micDead;

/* ---------- comparar respuestas ---------- */
const FULL = [[/\bi'm\b/g, 'i am'], [/\bcan't\b/g, 'cannot'], [/\bcan not\b/g, 'cannot'], [/\bwon't\b/g, 'will not'], [/n't\b/g, ' not'], [/\bit's\b/g, 'it is'], [/\b(we|you|they)'re\b/g, '$1 are'], [/\b(i|we|you|they|he|she|it)'ll\b/g, '$1 will'], [/\b(i|we|you|they)'ve\b/g, '$1 have']];
const norm = (t) => { t = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`´]/g, "'"); for (const [a, b] of FULL) t = t.replace(a, b); return t.replace(/-/g, ' ').replace(/[^a-z0-9%$. ]/g, '').replace(/\.(?!\d)/g, '').replace(/\s+/g, ' ').trim(); };
const dist = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; };
const close = (got, want) => { const c = (t) => norm(t).replace(/^(to|the|a|an|el|la|los|las) /, ''); const a = c(got), b = c(want); if (a === b) return 2; return a && dist(a, b) <= (b.length > 24 ? 2 : b.length > 5 ? 1 : 0) ? 1 : 0; };
const heard = (got, want) => { const g = norm(got).split(' '), w = norm(want).split(' '); return w.filter(x => g.includes(x)).length / w.length; };

/* ---------- ejercicios ---------- */
const near = (w, f) => { const same = WORDS.filter(x => x.ui === w.ui && x.id !== w.id && x[f] !== w[f]); return take(same, 3).map(x => x[f]); };
const mk = {
  card: w => ({ k: 'card', w }),
  en2es: w => ({ k: 'pick', w: w.id, h: '¿Qué significa?', big: w.en, say: w.en, a: w.es, o: mix([w.es, ...near(w, 'es')]), why: `${w.s} = ${w.ss}` }),
  es2en: w => ({ k: 'pick', w: w.id, h: '¿Cómo se dice en inglés?', en: 1, big: w.es, a: w.en, o: mix([w.en, ...near(w, 'en')]), why: `${w.s} = ${w.ss}`, after: w.en }),
  def: w => ({ k: 'pick', w: w.id, h: '¿Qué palabra es?', en: 1, phrase: w.def, say: w.def, a: w.en, o: mix([w.en, ...near(w, 'en')]), why: `${w.en} = ${w.es}`, after: w.en }),
  listen: w => canSay() ? { k: 'pick', w: w.id, h: 'Escucha y elige', audio: w.en, a: w.es, o: mix([w.es, ...near(w, 'es')]), why: `${w.en} = ${w.es}` } : mk.en2es(w),
  type: w => ({ k: 'type', w: w.id, h: 'Escríbelo en inglés', big: w.es, a: w.en, why: `${w.s} = ${w.ss}` }),
  dict: w => canSay() ? { k: 'type', w: w.id, h: 'Escribe lo que escuchas', audio: w.s, a: w.s, why: w.ss } : mk.build(w),
  build: w => mk.order(w.ss, w.s, w.id),
  order: (es, en, id) => { const t = en.split(' '); const x = take([...new Set(WORDS.flatMap(q => q.s.toLowerCase().replace(/[.?]/g, '').split(' ')))].filter(q => !t.some(r => norm(r) === norm(q))), t.length > 10 ? 2 : 3); return { k: 'build', w: id, h: 'Arma la frase en inglés', phrase: es, a: en, t: mix([...t, ...x]) }; },
  speak: w => canMic() ? { k: 'speak', w: w.id, h: 'Dilo en voz alta', a: w.s, why: w.ss } : mk.build(w),
  pairs: ws => ({ k: 'pairs', h: 'Une las parejas', ws }),
  fix: (f) => ({ k: 'pick', h: 'Completa la frase', en: 1, phrase: f[0], a: f[1], o: mix([f[1], ...f[2]]), why: f[3], after: f[0].replace('___', f[1]) }),
  quiz: (q) => ({ k: 'pick', h: '¿Cómo funciona?', phrase: q[0], a: q[1], o: mix([q[1], ...q[2]]), why: q[3] }),
  talk: (u, i) => ({ k: 'talk', en: 1, h: u.talk.title, u, i, a: u.talk.lines[i][1], o: mix([u.talk.lines[i][1], ...u.talk.lines[i][2]]), why: u.talk.lines[i][3], after: u.talk.lines[i][1] })
};
const M = {
  t2d: w => ({ k: 'pick', w: w.id, h: '¿Qué es?', big: w.en, a: cap(w.es), o: mix([w.es, ...near(w, 'es')]).map(cap), why: w.def }),
  d2t: w => ({ k: 'pick', w: w.id, h: '¿A qué se refiere?', phrase: cap(w.es), a: w.en, o: mix([w.en, ...near(w, 'en')]), why: w.def }),
  gap: w => ({ k: 'pick', w: w.id, h: 'Completa la frase', phrase: w.gap, a: w.en, o: mix([w.en, ...near(w, 'en')]), why: cap(w.es) + '.' }),
  eng: w => ({ k: 'pick', w: w.id, h: '¿Cómo se dice en inglés?', big: w.en, en: 1, a: w.x, o: mix([w.x, ...near(w, 'x')]), why: `${w.en} = ${w.x}`, after: w.x, lang: 'en' }),
  type: w => /^[a-záéíóúñ]{3,14}$/i.test(w.en) ? { k: 'type', w: w.id, h: 'Escribe el concepto', phrase: cap(w.es), a: w.en, why: w.def } : M.gap(w),
  pasos: p => ({ k: 'build', h: 'Pon en orden, de arriba a abajo', phrase: p[0], parts: p[1], a: p[1].join(', '), t: (() => { let t; do t = mix(p[1]); while (t.join() === p[1].join()); return t; })() }),
  clas: (id, depth) => { const c = { ...CLAS[id], id }, N = ['capítulo', 'partida', 'subpartida']; return c.o.slice(0, depth).map((o, i) => ({ k: 'clas', c, i, n: Math.min(depth, c.o.length), h: `Paso ${i + 1} de ${Math.min(depth, c.o.length)}: elige ${i ? 'la' : 'el'} ${N[i]}`, a: `${o[0]} ${TXT[o[0]]}`, o: mix(o).map(x => `${x} ${TXT[x]}`), why: c.w[i] })); }
};
const lessonMx = (ui, n) => {
  const u = CURSO[ui], W = WORDS.filter(w => w.ui === ui), m = mix(W);
  if (n < 3) { const [a, b, c, d] = W.slice(n * 4, n * 4 + 4), z = mix([a, b, c, d]); return [mk.card(a), M.t2d(a), mk.card(b), M.d2t(b), M.gap(a), mk.card(c), M.t2d(c), M.gap(b), mk.card(d), M.d2t(d), mk.pairs([a, b, c, d]), M.gap(c), M.eng(z[0]), M.gap(d), M.type(z[1]), M.d2t(z[2])]; }
  if (n === 3) return mix([...u.fix.map(mk.fix), ...u.pasos.map(M.pasos), ...m.slice(0, 3).map(M.gap), M.type(m[3]), M.type(m[4]), M.eng(m[5])]);
  if (n === 4) return mix([...u.quiz.map(mk.quiz), ...m.slice(0, 3).map(M.d2t), M.t2d(m[3])]);
  if (n === 5) return u.clas.flatMap(c => M.clas(c, u.nivel));
  return examMx([ui], 14);
};
const examMx = (uis, n) => { const U = uis.map(i => CURSO[i]), W = take(WORDS.filter(w => uis.includes(w.ui)), 8); return mix([...take(U.flatMap(u => u.quiz), 4).map(mk.quiz), ...take(U.flatMap(u => u.fix), 2).map(mk.fix), M.pasos(take(U.flatMap(u => u.pasos), 1)[0]), M.gap(W[0]), M.gap(W[1]), M.gap(W[2]), M.d2t(W[3]), M.d2t(W[4]), M.t2d(W[5]), M.t2d(W[6]), M.type(W[7])]).slice(0, n); };
const enSay = (t) => { if (S.tap) say(t.replace(/[.,?]$/, '')); };
const lesson = (ui, n) => {
  if (mx()) return lessonMx(ui, n);
  const u = CURSO[ui], W = WORDS.filter(w => w.ui === ui);
  if (n < 3) {
    const [a, b, c, d] = W.slice(n * 4, n * 4 + 4), m = mix([a, b, c, d]);
    return [mk.card(a), mk.en2es(a), mk.card(b), mk.es2en(b), mk.listen(a), mk.card(c), mk.en2es(c), mk.card(d), mk.es2en(d), mk.pairs([a, b, c, d]), mk.build(m[0]), mk.def(m[1]), mk.build(m[2]), mk.speak(m[3]), mk.type(m[0]), mk.dict(m[1])];
  }
  if (n === 3) { const m = mix(W); return mix([...u.fix.map(mk.fix), ...m.slice(0, 4).map(mk.build), ...m.slice(4, 6).map(mk.dict), ...m.slice(6, 8).map(mk.type), mk.speak(m[8])]); }
  if (n === 4) { const m = mix(W); return mix([...u.quiz.map(mk.quiz), ...m.slice(0, 4).map(mk.def), mk.build(m[5]), mk.build(m[6])]); }
  if (n === 5) { const q = u.talk.lines.map((l, i) => l[0] ? mk.talk(u, i) : 0).filter(Boolean); return [...q, ...u.talk.lines.filter(l => l[0]).map(l => mk.order(l[3], l[1]))]; }
  return exam([ui], 14);
};
const exam = (uis, n) => {
  if (mx()) return examMx(uis, n);
  const U = uis.map(i => CURSO[i]), W = take(WORDS.filter(w => uis.includes(w.ui)), 9);
  return mix([...take(U.flatMap(u => u.quiz), 3).map(mk.quiz), ...take(U.flatMap(u => u.fix), 3).map(mk.fix), mk.es2en(W[0]), mk.es2en(W[1]), mk.def(W[2]), mk.listen(W[3]), mk.listen(W[4]), mk.build(W[5]), mk.build(W[6]), mk.type(W[7]), mk.dict(W[8])]).slice(0, n);
};
const review = (ids) => {
  const ws = ids.map(i => byId[i]);
  const q = ws.map(w => { const b = S.words[w.id]?.b || 0; if (mx()) return M[take(b < 2 ? ['t2d', 'd2t'] : b < 4 ? ['gap', 'd2t', 'eng'] : ['type', 'gap', 'eng'], 1)[0]](w); return mk[b < 2 ? take(['en2es', 'es2en', 'listen'], 1)[0] : b < 4 ? take(['def', 'build', 'type', 'es2en'], 1)[0] : take(['type', 'dict', 'speak', 'build'], 1)[0]](w); });
  if (ws.length >= 4) q.splice(4, 0, mk.pairs(take(ws, Math.min(5, ws.length))));
  return q;
};

/* ---------- escenario ---------- */
const stage = $('#stage');
let stageY = 0, R = null; // sesión en curso
let velo = 0;
const start = (o) => { R = { i: 0, good: 0, bad: 0, combo: 0, total: 0, ...o, q: [...o.q] }; R.total = R.q.length; stage.hidden = false; document.body.dataset.modo = 'leccion'; stageY = scrollY; const tapa = () => { $('#view').hidden = $('#top').hidden = $('#tabs').hidden = true; }; document.body.style.overflow = 'hidden'; $$('body>header,body>main,body>nav').forEach(e => e.inert = true); stage.innerHTML = ''; next(); const a = A.crece(stage); clearTimeout(velo); a ? velo = setTimeout(tapa, 480) : tapa(); };
const quit = () => { clearTimeout(velo); window.speechSynthesis?.cancel(); R?.stop?.(); R = null; stage.hidden = true; stage.innerHTML = ''; document.body.style.overflow = ''; $$('body>header,body>main,body>nav').forEach(e => e.inert = false); $('#view').hidden = $('#top').hidden = $('#tabs').hidden = false; render(); A.go($('#view'), [{ opacity: 0, transform: 'scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 260 }); window.scrollTo(0, stageY); };
const frame = (body, foot, pct = R.i / R.q.length) => {
  stage.onpointermove = stage.onpointerup = stage.onpointercancel = null;
  const val = R.clock ?? (R.combo > 2 ? 'x' + R.combo : ''), W = Math.round(pct * 100) + '%', viejo = $('.bar #close', stage);
  const cuerpo = `<div class="body"><div>${body}</div></div><div class="foot"><div>${foot}</div></div>`;
  if (viejo) { $$('.body,.foot', stage).forEach(e => e.remove()); stage.insertAdjacentHTML('beforeend', cuerpo); $('.bar .meter i').style.width = W; const c = $('.bar strong'); if (c.textContent !== String(val)) { c.textContent = val; c.className = ''; if (R.combo > 2) { void c.offsetWidth; c.className = 'racha'; } } }
  else stage.innerHTML = `<div class="bar"><button id="close" aria-label="Salir">${ic.x}</button><div class="meter"><i style="width:${W}"></i></div><strong>${val}</strong></div>` + cuerpo;
  if (viejo && !R.sprint) A.desliza($('.body>div'), 1, 56);
  $('#close').onclick = () => {
    if (R.i < 2 || R.over) return quit();
    const f = $('.foot'); if ($('#leave')) return;
    const cls = f.className, old = f.firstChild, ask = document.createElement('div');
    ask.innerHTML = '<h3>¿Te sales?</h3><p>Pierdes lo que llevas de esta lección.</p><button class="btn" id="stay">Seguir</button><button class="link" id="leave">Salir</button>';
    old.replaceWith(ask); f.className = 'foot';
    $('#leave').onclick = quit; $('#stay').onclick = () => { ask.replaceWith(old); f.className = cls; };
  };
};
const sayBtn = (t, slow, lang) => `<button class="say" ${lang ? `data-lang="${lang}"` : ''} data-say="${esc(t)}" ${slow ? 'data-slow="1"' : ''} aria-label="${slow ? 'Escuchar lento' : 'Escuchar'}">${slow ? 'Lento' : ic.voz + '<em aria-hidden="true">Más lento</em>'}</button>`;
let sonando = null;
document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (!b) return; const lento = b.dataset.slow || b.classList.contains('mas'); say(b.dataset.say, lento, b.dataset.lang || undefined); suena(b); $$('.say.mas').forEach(x => { if (x !== b) x.classList.remove('mas'); }); if (b.closest('.words,.ing')) { b.classList.add('mas'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('mas'), 3600); } });
const suena = (b) => { sonando?.classList.remove('suena'); sonando = b; if (!b || b.dataset.slow) return; b.classList.add('suena'); const fin = () => { b.classList.remove('suena'); }; clearTimeout(b._s); b._s = setTimeout(fin, 900 + b.dataset.say.length * 90); if (ultima) ultima.onend = fin; };
const ask = (x) => `<h2>${esc(x.h)}</h2>` + (x.audio ? `<div class="listen">${sayBtn(x.audio)}${sayBtn(x.audio, 1)}</div>` : '')
  + (x.big ? `<p class="big">${x.say && canSay() ? sayBtn(x.say) : ''}<span>${esc(x.big)}</span></p>` : '')
  + (x.phrase ? `<p class="phrase">${esc(x.phrase).replace('___', '<span aria-label="espacio">______</span>')}</p>` : '');

const next = () => {
  if (!R) return;
  if (R.i >= R.q.length) return finish();
  const x = R.q[R.i];
  R.lock = R.slip = false; R.reveal = null;
  views[x.k](x); if (x.k === 'intro') return;
  { if (x.audio) say(x.audio); else if (x.say && x.k === 'pick' && x.big) say(x.say); else if (x.k === 'card' && !mx()) say(x.w.en); }
  $('.body').scrollTop = 0;
};
const count = (x) => { R.bad++; R.combo = 0; if (x.w && !x.retry) { grade(x.w, false); S.miss = [x.w, ...S.miss.filter(m => m !== x.w)].slice(0, 80); } };
const upd = () => { const c = $('#chk'); if (c) c.disabled = !R.ready(); };
const arm = (ready, check) => { R.ready = ready; R.check = () => { if (!R.lock && ready()) check(); }; if ($('#chk')) $('#chk').onclick = R.check; upd(); };
// Te equivocaste: todo se queda como lo dejaste para que lo corrijas. En examen y contrarreloj no hay segunda vuelta.
const miss = (x, html) => {
  if (R.exam || R.sprint) { R.reveal?.(); return settle(false, x); }
  if (!R.slip) { count(x); R.slip = true; save(); }
  ding(false);
  const f = $('.foot'); f.className = 'foot no';
  f.firstChild.innerHTML = `<div class="dice"><div><h3>Casi. Corrígelo aquí mismo</h3><p role="status">${html}</p></div>${D.cara('lee')}</div><div class="two"><button class="btn sec" id="show">Ver respuesta</button><button class="btn" id="chk">Revisar</button></div>`;
  $('#chk').onclick = R.check; upd();
  $('#show').onclick = () => { R.reveal?.(); settle(false, x); };
  $$('.line .bad,.opts .opt.no,#ans').forEach(A.sacude);
  $('.line .bad,.opt.no:last-of-type,#ans')?.scrollIntoView({ block: 'nearest' });
};
// Qué palabras ya están en orden (subsecuencia común más larga)
const inOrder = (a, b) => { const T = [...Array(a.length + 1)].map(() => Array(b.length + 1).fill(0)); for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) T[i][j] = a[i] === b[j] ? 1 + T[i + 1][j + 1] : Math.max(T[i + 1][j], T[i][j + 1]); const k = new Set(); for (let i = 0, j = 0; i < a.length && j < b.length;) if (a[i] === b[j]) { k.add(i); i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; return k; };
const settle = (ok, x, note = '') => {
  if (R.lock) return; R.lock = true;
  if (ok === null) { R.q.splice(R.i, 1); R.total--; return next(); }
  if (ok) { if (!R.slip) { R.good += !x.retry; R.combo++; } } else if (!R.slip) count(x);
  if (ok && !R.slip && x.w && !x.retry) grade(x.w, true);
  if (!ok && !R.exam) R.q.push({ ...x, retry: true });
  if (ok && !R.slip && R.fixing && x.w) S.miss = S.miss.filter(m => m !== x.w);
  save(); ding(ok);
  if (R.sprint) { R.i++; if (R.i > R.q.length - 5) R.q.push(...R.more()); return setTimeout(() => R && !R.over && next(), ok ? 160 : 700); }
  const f = $('.foot');
  f.className = 'foot ' + (ok ? 'ok' : 'no');
  f.setAttribute('role', 'status');
  const show = x.k === 'type' || (x.k === 'build' && !x.parts) || x.k === 'speak' || !ok;
  f.firstChild.innerHTML = `<div class="dice"><div><h3>${ok && R.slip ? 'Ahora sí' : ok ? take(['¡Eso!', 'Muy bien', 'Correcto', 'Así es'], 1)[0] : 'La respuesta es:'}</h3>${show && x.a ? (x.parts ? `<ol>${x.parts.map(t => `<li>${esc(t)}</li>`).join('')}</ol>` : `<p><b>${esc(x.a)}</b></p>`) : ''}${note ? `<p>${esc(note)}</p>` : ''}${x.why ? `<p>${esc(x.why)}</p>` : ''}</div>${D.cara(!ok ? 'triste' : R.combo > 0 && R.combo % 5 === 0 ? 'wow' : 'ok')}</div><button class="btn" id="go">Continuar</button>`;
  if (ok) { $$('.opt.ok').forEach(e => A.brinca(e)); $$('.line .good').forEach((e, i) => A.brinca(e, i * 40)); A.go($('.prod .ilus'), [{ transform: 'none' }, { transform: 'translateY(-18px) scale(1.12) rotate(6deg)' }, { transform: 'none' }], { duration: 520 }); } else $$('.opts .opt.no,#ans').forEach(A.sacude);
  $('#go').onclick = () => { R.i++; next(); };
  $('#go').focus({ preventScroll: true });
  if (x.k !== 'speak') { const t = x.after || (x.k !== 'pick' ? x.a : ''); if (t && !x.audio && !x.parts) say(t, 0, x.lang); }
};

const calm = A.calm;
const optsHtml = (x) => `<div class="opts">${x.o.map(o => `<button class="opt" aria-pressed="false">${esc(o)}</button>`).join('')}</div>`;
const choose = (x) => {
  let sel = null; const B = $$('.opts .opt');
  R.reveal = () => { sel?.classList.add('no'); B.find(b => b.textContent === x.a).classList.add('ok'); };
  arm(() => sel, () => {
    if (sel.textContent === x.a) { sel.classList.add('ok'); return settle(true, x); }
    if (R.exam || R.sprint) return miss(x, '');
    sel.classList.add('no'); sel.disabled = true; sel.setAttribute('aria-pressed', 'false'); sel = null;
    miss(x, 'Esa no es. Elige otra.');
  });
  B.forEach(b => b.onclick = () => { if (R.lock) return; sel = b; B.forEach(q => q.setAttribute('aria-pressed', q === b)); if (R.sprint) return R.check(); if (x.en) { if (x.lang) S.tap && say(b.textContent, 0, x.lang); else if (!mx()) enSay(b.textContent); } upd(); });
};
const views = {
  // Antes de empezar: qué vas a aprender y cuánto tarda
  intro(x) {
    frame(`<div class="intro"><span class="ic big-ic">${ic[x.i]}</span><p class="mut">${esc(x.unit)}</p><h1>${esc(x.t)}</h1><p>${esc(x.d)}</p>${x.list?.length ? `<ul>${x.list.map((l, i) => x.ids ? `<li class="con">${D.prod[x.ids[i]]}<span>${esc(l)}</span></li>` : `<li>${esc(l)}</li>`).join('')}</ul>` : ''}<p class="mut">${x.n} ejercicios, unos ${Math.max(2, Math.round(x.n / 3))} minutos.${x.exam ? ' En el examen no hay segundo intento.' : ' Si te equivocas, lo corriges ahí mismo.'}</p></div>`, '<button class="btn" id="go">Empezar</button>');
    A.escalon($$('.intro>*,.intro li'), 36);
    $('#go').onclick = () => { R.i++; R.cards = (R.cards || 0) + 1; next(); };
  },
  clas(x) {
    const d = x.c.o.slice(0, x.n).map(o => o[0]), prev = x.i ? d[x.i - 1] : '', part = [d[0], d[1]?.slice(2), d[2]?.slice(5)];
    frame(`<h2>${esc(x.h)}</h2><div class="prod">${D.prod[x.c.id]}<h3>${esc(x.c.n)}</h3><p>${esc(x.c.d)}</p></div>
      <div class="codigo" role="img" aria-label="Código hasta ahora: ${prev || 'vacío'}">${part.slice(0, x.n).map((p, j) => `<span class="${j < x.i ? 'on' : j === x.i ? 'hoy' : ''}"><b>${j < x.i ? p : '__'}</b><small>${['Capítulo', 'Partida', 'Subpartida'][j]}</small></span>`).join('')}</div>` + optsHtml(x), '<button class="btn" id="chk" disabled>Revisar</button>');
    choose(x);
  },
  card({ w }) {
    if (w.c === 'mx') {
      frame(`<h2>Concepto nuevo</h2><div class="new"><p class="big"><span>${esc(w.en)}</span></p><p class="es">${esc(cap(w.es))}</p><p>${esc(w.def)}</p></div>
        <div class="card"><b>Ejemplo</b><p>${esc(w.s)}</p></div><div class="ing">${sayBtn(w.x, 0, 'en')}<p><small class="mut">En inglés</small><br><b>${esc(w.x)}</b></p></div>`, '<button class="btn" id="go">Entendido</button>');
      $('#go').onclick = () => { S.words[w.id] ||= { b: 0, d: key() }; R.i++; R.cards = (R.cards || 0) + 1; next(); };
      return;
    }
    frame(`<h2>Palabra nueva</h2><div class="new"><p class="big">${sayBtn(w.en)}<span>${esc(w.en)}</span></p><p class="es">${esc(w.es)}</p><p>${esc(w.def)}</p></div>
      <div class="card"><p class="big mid">${sayBtn(w.s)}<span>${esc(w.s)}</span></p><p class="mut">${esc(w.ss)}</p></div>`, '<button class="btn" id="go">Ya la tengo</button>');
    $('#go').onclick = () => { S.words[w.id] ||= { b: 0, d: key() }; R.i++; R.cards = (R.cards || 0) + 1; next(); };
  },
  pick(x) {
    frame(ask(x) + optsHtml(x), R.sprint ? '<p class="mut">Toca la respuesta</p>' : '<button class="btn" id="chk" disabled>Revisar</button>');
    choose(x);
  },
  talk(x) {
    const L = x.u.talk.lines;
    frame(`<h2>${esc(x.h)}</h2><div class="chat">${L.slice(0, x.i).map((l, j) => `<div class="bub ${l[0] ? 'me' : ''}">${esc(l[1])}<small>${j === x.i - 1 && !l[0] ? '' : esc(l[0] ? l[3] : l[2])}</small></div>`).join('')}</div>
      ${sayBtn(L[x.i - 1][1])}<p class="mut">¿Qué contestas?</p>` + optsHtml(x), '<button class="btn" id="chk" disabled>Contestar</button>');
    say(L[x.i - 1][1]); choose(x);
  },
  type(x) {
    frame(ask(x) + `<input type="text" id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Tu respuesta" placeholder="${mx() ? 'Escribe aquí' : 'Escribe en inglés'}">`, '<button class="btn" id="chk" disabled>Revisar</button>');
    const a = $('#ans');
    arm(() => a.value.trim(), () => {
      const c = close(a.value, x.a);
      if (c) { a.disabled = true; return settle(true, x, c === 1 ? 'Te la valgo, pero revisa cómo se escribe.' : ''); }
      const W = x.a.split(' '), G = a.value.trim().split(/\s+/);
      let tip;
      if (W.length > 3) { const k = inOrder(G.map(norm), W.map(norm)); tip = `<span class="diff">${G.map((g, i) => `<span class="${k.has(i) ? '' : 'bad'}">${esc(g)}</span>`).join(' ')}</span>${k.size === G.length ? `Vas bien. ${W.length - G.length === 1 ? 'Te falta 1 palabra.' : `Te faltan ${W.length - G.length} palabras.`}` : 'Revisa lo subrayado.'}`; }
      else tip = `${W.length > 1 ? `Son ${W.length} palabras. ` : ''}Empieza con "${esc(W[0] === 'to' && W[1] ? 'to ' + W[1][0] : x.a[0])}" y lleva ${x.a.replace(/[^a-záéíóúñ]/gi, '').length} letras.`;
      miss(x, tip); if (!R.lock) a.focus({ preventScroll: true });
    });
    a.oninput = upd;
    a.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); R.check(); } };
    a.focus({ preventScroll: true });
  },
  build(x) {
    frame(ask(x) + `<div class="line" role="group" aria-label="Tu frase"></div><div class="herr"><button class="undo" id="undo" disabled>${ic.deshacer}Deshacer</button></div><div class="bank">${x.t.map((t, i) => `<span class="slot"><button class="tile k${i % 5}" data-i="${i}">${esc(t)}</button></span>`).join('')}</div>${S.xp < 60 ? '<p class="mut tip">Toca o arrastra cada pieza a su lugar.</p>' : ''}`, '<button class="btn" id="chk" disabled>Revisar</button>');
    if (x.parts) $('.body>div').classList.add('pasos');
    if (x.t.length > 11) $('.body>div').classList.add('largo');
    const line = $('.line'), slots = $$('.slot'), tiles = $$('.tile'), ans = x.parts || x.a.split(' ');
    slots.forEach(s => { s.style.width = s.offsetWidth + 'px'; s.style.height = s.offsetHeight + 'px'; });
    const inLine = () => $$('.tile', line);
    const flip = (fn) => { const E = tiles.filter(t => !t.classList.contains('lift')), a = E.map(t => t.getBoundingClientRect()); fn(); if (calm.matches) return; E.forEach((t, i) => { const b = t.getBoundingClientRect(), dx = a[i].left - b.left, dy = a[i].top - b.top; if (dx || dy) t.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 320, easing: A.REBOTE }); }); };
    // Deshacer: guarda cómo estaba el renglón antes de cada cambio y regresa las piezas por el mismo camino
    const pasado = [], foto = () => { pasado.push(inLine()); $('#undo').disabled = false; };
    $('#undo').onclick = () => { if (R.lock || g || !pasado.length) return; const antes = pasado.pop(); flip(() => { tiles.forEach(t => { if (!antes.includes(t)) home(t); }); antes.forEach(t => line.append(t)); }); $('#undo').disabled = !pasado.length; A.go($('#undo svg'), [{ transform: 'none' }, { transform: 'rotate(-360deg)' }], { duration: 480 }); clean(); };
    const clean = () => { tiles.forEach(t => t.classList.remove('bad')); upd(); };
    const home = t => slots[t.dataset.i].append(t);
    arm(() => line.querySelector('.tile'), () => {
      const p = inLine(), got = p.map(t => norm(t.textContent));
      if (norm(p.map(t => t.textContent).join(' ')) === norm(ans.join(' '))) { p.forEach(t => t.classList.add('good')); if (!x.parts) line.classList.add('sale'); return settle(true, x); }
      const k = inOrder(got, ans.map(norm)), bad = p.length - k.size, left = ans.length - p.length;
      p.forEach((t, i) => t.classList.toggle('bad', !k.has(i)));
      const P = x.parts ? ['El paso marcado no va ahí. Muévelo.', 'Los pasos marcados no van ahí. Muévelos.', 'paso', 'pasos'] : ['La palabra marcada no va ahí. Muévela o cámbiala.', 'Las palabras marcadas no van ahí. Muévelas o cámbialas.', 'palabra', 'palabras'];
      miss(x, bad ? P[bad === 1 ? 0 : 1] : `Vas bien. ${left === 1 ? `Te falta 1 ${P[2]}.` : `Te faltan ${left} ${P[3]}.`}`);
    });
    // Arrastre: la original se queda quieta (invisible), "ghost" sigue al dedo y "hole" aparta el lugar.
    let g = null, dragged = false;
    const drop = (keep) => {
      const { t, ghost, hole } = g, g0 = g.rot || 0, from = ghost.getBoundingClientRect(); g = null; dragged = true; setTimeout(() => { dragged = false; }, 60);
      if (keep) foto();
      flip(() => { if (keep) hole.isConnected ? line.insertBefore(t, hole) : home(t); hole.remove(); });
      ghost.remove(); t.classList.remove('lift');
      const to = t.getBoundingClientRect();
      if (!calm.matches) t.animate([{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px) rotate(${g0}deg) scale(1.06)` }, { transform: 'none' }], { duration: 380, easing: A.REBOTE });
      clean();
    };
    // El toque se atiende al levantar el dedo; click queda para teclado y lectores de pantalla.
    let tapped = 0;
    const tap = t => { if (R.lock) return; foto(); flip(() => t.parentNode === line ? home(t) : line.append(t)); clean(); enSay(t.textContent); };
    tiles.forEach(t => {
      t.onpointerdown = e => { if (R.lock || e.button || g) return; const b = t.getBoundingClientRect(); g = { t, id: e.pointerId, x: e.clientX, y: e.clientY, dx: e.clientX - b.left, dy: e.clientY - b.top, w: b.width, h: b.height }; };
      t.onclick = () => { if (!dragged && !tapped) tap(t); };
      t.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d || R.lock || t.parentNode !== line) return; e.preventDefault(); const p = inLine(), i = p.indexOf(t), o = p[i + d]; if (!o) return; foto(); flip(() => line.insertBefore(d < 0 ? t : o, d < 0 ? o : t)); t.focus(); clean(); };
    });
    stage.onpointermove = e => {
      if (!g || e.pointerId !== g.id) return;
      if (!g.ghost) {
        if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6) return;
        g.ghost = g.t.cloneNode(true); g.ghost.className = 'tile ghost ' + [...g.t.classList].find(c => /^k\d/.test(c)); g.ghost.style.width = g.w + 'px'; stage.append(g.ghost);
        g.hole = document.createElement('i'); g.hole.className = 'hole'; g.hole.style.cssText = `width:${g.w}px;height:${g.h}px`;
        if (g.t.parentNode === line) line.insertBefore(g.hole, g.t);
        g.t.classList.add('lift'); g.t.classList.remove('bad');
      }
      g.rot = (g.rot || 0) * .8 + Math.max(-14, Math.min(14, (e.clientX - (g.lx ?? e.clientX)) * 1.4)) * .2; g.lx = e.clientX;
      g.ghost.style.transform = `translate(${e.clientX - g.dx}px,${e.clientY - g.dy}px) rotate(${g.rot.toFixed(1)}deg) scale(1.06)`;
      const L = line.getBoundingClientRect(), px = e.clientX - L.left, py = e.clientY - L.top;
      if (py < -32 || py > L.height + 24) { if (g.hole.isConnected) flip(() => g.hole.remove()); return; }
      const b = inLine().filter(t => t !== g.t).find(t => x.parts ? py < t.offsetTop + t.offsetHeight / 2 : py < t.offsetTop || (py <= t.offsetTop + t.offsetHeight + 4 && px < t.offsetLeft + t.offsetWidth / 2)) || null;
      if (g.hole.isConnected && g.before === b) return;
      g.before = b; flip(() => line.insertBefore(g.hole, b));
    };
    stage.onpointerup = e => { if (!g || e.pointerId !== g.id) return; if (!g.ghost) { const t = g.t; g = null; clearTimeout(tapped); tapped = setTimeout(() => { tapped = 0; }, 400); return tap(t); } const t = g.t, w = t.textContent; drop(true); if (t.parentNode === line) enSay(w); };
    stage.onpointercancel = e => { if (!g || e.pointerId !== g.id) return; g.ghost ? drop(false) : g = null; };
  },
  pairs(x) {
    frame(`<h2>${x.h}</h2><div class="pairs"></div>`, `<p class="mut">${mx() ? 'Toca un concepto y luego su significado' : 'Toca una en inglés y su significado'}</p>`);
    const L = mix(x.ws), Q = mix(x.ws), box = $('.pairs'); let sel = null, left = x.ws.length, slip = 0;
    box.innerHTML = L.map((w, i) => `<button class="opt" data-l="en" data-i="${w.id}">${esc(w.en)}</button><button class="opt" data-l="es" data-i="${Q[i].id}">${esc(mx() ? cap(Q[i].es) : Q[i].es)}</button>`).join('');
    $$('.opt', box).forEach(b => b.onclick = () => {
      if (b.classList.contains('gone')) return;
      if (b.dataset.l === 'en' && !mx()) say(b.textContent);
      if (!sel || sel.dataset.l === b.dataset.l) { sel?.setAttribute('aria-pressed', 'false'); sel = b; b.setAttribute('aria-pressed', 'true'); return; }
      const a = sel; sel = null; a.setAttribute('aria-pressed', 'false');
      const ok = a.dataset.i === b.dataset.i;
      [a, b].forEach(e => { e.classList.add(ok ? 'ok' : 'no'); setTimeout(() => { e.classList.remove('ok', 'no'); if (ok) e.classList.add('gone'); }, 350); });
      if (ok) { [a, b].forEach(e => e.classList.add('gone')); if (!--left) settle(true, x, slip ? `Con ${slip} ${slip === 1 ? 'tropiezo' : 'tropiezos'}.` : 'Sin un solo error.'); } else { slip++; ding(false); }
    });
  },
  speak(x) {
    frame(`<h2>${x.h}</h2><p class="big">${sayBtn(x.a)}<span>${esc(x.a)}</span></p><p class="mut">${esc(x.why)}</p><p id="hear" class="phrase" role="status"></p>`, `<button class="btn" id="rec">Hablar</button><button class="link" id="skip">Ahorita no puedo hablar</button>`);
    let tries = 0, r;
    $('#skip').onclick = () => { r?.abort(); R.noMic = true; R.q = R.q.filter((q, j) => j <= R.i || q.k !== 'speak'); settle(null, x); };
    $('#rec').onclick = () => {
      try { r = new SR(); } catch { micDead = true; return settle(null, x); }
      window.speechSynthesis?.cancel();
      r.lang = 'en-US'; r.maxAlternatives = 4; $('#rec').disabled = true; $('#rec').textContent = 'Te escucho…';
      let got = false;
      r.onresult = e => { got = true; const alt = [...e.results[0]].map(a => a.transcript), best = alt.sort((p, q) => heard(q, x.a) - heard(p, x.a))[0], sc = heard(best, x.a); tries++; if (sc >= .7) settle(true, x, `Te entendí: "${best}"`); else if (tries >= 3) settle(false, x, `Te entendí: "${best}"`); else { $('#hear').textContent = `Te entendí: "${best}". Va de nuez.`; } };
      r.onerror = e => { if (/not-allowed|service|audio-capture|language/.test(e.error)) { micDead = true; $('#hear').textContent = 'No pude usar el micrófono aquí. Toca "Ahorita no puedo hablar" para seguir.'; } else if (e.error !== 'aborted') $('#hear').textContent = 'No te escuché. Inténtalo otra vez.'; got = true; };
      r.onend = () => { if (!R || R.lock || !$('#rec')) return; $('#rec').disabled = micDead; $('#rec').textContent = 'Hablar'; if (!got) $('#hear').textContent = 'No te escuché. Inténtalo otra vez.'; };
      try { r.start(); } catch { r.onend(); }
    };
  },
  num(x) {
    frame(`<h2>${esc(x.h)}</h2>${x.html}<p class="phrase">${esc(x.phrase)}</p><label class="money">$<input type="text" id="ans" inputmode="decimal" autocomplete="off" aria-label="Tu respuesta en ${mx() ? 'pesos' : 'dólares'}" placeholder="0.00"></label>`, '<button class="btn" id="chk" disabled>Revisar</button>');
    const a = $('#ans'), val = () => parseFloat(a.value.replace(/[^0-9.]/g, ''));
    arm(() => !isNaN(val()), () => { if (Math.abs(val() - x.n) <= Math.max(.02, x.tol || 0)) { a.disabled = true; return settle(true, x); } miss(x, esc(x.hint)); });
    a.oninput = upd;
    a.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); R.check(); } };
  }
};
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#sheet').hidden) return closeSheet();
  if (stage.hidden || e.target.matches('input')) return;
  const n = +e.key; if (n >= 1 && n <= 4 && $('.opts')) $$('.opts .opt')[n - 1]?.click();
  if (e.key === 'Enter' && !e.target.closest('button')) $('#go,#chk,#rec')?.click();
});

const finish = () => {
  R.over = true; R.stop?.();
  const n = R.total - (R.cards || 0), pct = Math.min(100, Math.round(100 * R.good / Math.max(1, R.sprint ? R.good + R.bad : n)));
  const pass = !R.exam || pct >= 80;
  const was = S.streak, day = S.days[key()] || 0;
  const xp = pass ? (R.sprint ? Math.min(30, R.good) : R.xp || 10) + (pct === 100 && !R.sprint ? 5 : 0) : 3;
  if (R.good || !R.sprint) earn(xp);
  if (pass) R.win?.(pct);
  save();
  const goal = day < S.goal && S.days[key()] >= S.goal;
  frame('', '<button class="btn" id="go">Continuar</button>', 1);
  $('.body>div').className = 'fin';
  $('.fin').innerHTML = `${bot(pass ? (pct === 100 ? 'wow' : 'ok') : 'triste')}<h2>${esc(pass ? R.title : 'Te faltó poquito')}</h2>
    <p>${pass ? (R.text || (S.streak > was ? `Racha de ${S.streak} ${S.streak === 1 ? 'día' : 'días'}. Mañana seguimos.` : goal ? 'Cumpliste tu meta de hoy.' : 'Listo, una lección más.')) : 'Necesitas 80% para pasar. Repasa y vuelve a intentarlo.'}</p>
    ${R.exam && pass ? '<span class="sello">Aprobado</span>' : ''}<div class="nums"><div><b>+${R.good || !R.sprint ? xp : 0}</b><span>puntos</span></div><div><b>${R.sprint ? R.good : pct + '%'}</b><span>${R.sprint ? 'aciertos' : 'a la primera'}</span></div><div><b>${S.streak}</b><span>${S.streak === 1 ? 'día' : 'días'} de racha</span></div></div>`;
  $('#go').onclick = quit; $('#go').focus({ preventScroll: true });
  const B = $$('.fin .nums b'); A.cuenta(B[0], 0, R.good || !R.sprint ? xp : 0, '', '+'); A.cuenta(B[1], 0, R.sprint ? R.good : pct, R.sprint ? '' : '%'); A.escalon($$('.fin>h2,.fin>p,.fin>.nums'), 80);
  A.go($('.fin .bot'), [{ transform: 'translateY(-120px) scale(.8)', opacity: 0 }, { transform: 'translateY(0) scale(1.06,.92)', opacity: 1, offset: .6 }, { transform: 'none' }], { duration: 620 });
  if (pass) A.lluvia(stage, pct === 100 || R.exam ? 44 : 24);
};

/* ---------- avance ---------- */
const lid = (ui, n) => CURSO[ui].id + '-' + n;
const open = (ui) => ui === 0 || ui <= S.skips[S.curso] || !!S.done[lid(ui - 1, 6)];
const can = (ui, n) => open(ui) && (n === 0 || !!S.done[lid(ui, n - 1)] || !!S.done[lid(ui, n)]);
const here = () => { for (let u = Math.min(S.skips[S.curso], CURSO.length - 1); u < CURSO.length; u++) for (let n = 0; n < 7; n++) if (!S.done[lid(u, n)]) return [u, n]; for (let u = 0; u < CURSO.length; u++) for (let n = 0; n < 7; n++) if (!S.done[lid(u, n)]) return [u, n]; return null; };
let nueva = 0; // acaba de abrirse una lección
const intro = (ui, n, q) => { const u = CURSO[ui], [i, t, d] = STOPS[n]; return { k: 'intro', i, ids: n === 5 && mx() ? u.clas : null, unit: `${u.title}, ${u.place}`, t, n: q.filter(x => x.k !== 'card').length, exam: n === 6, d: n < 3 ? 'Vas a conocer y practicar:' : n === 6 ? `Comprueba que ya puedes: ${u.goal[0].toLowerCase() + u.goal.slice(1)}` : n === 5 && mx() ? 'Te doy un producto y tú encuentras su código, paso a paso. Lee bien la descripción.' : n === 5 ? 'Un cliente te escribe y tú eliges la mejor respuesta.' : n === 4 ? 'Situaciones que te van a pasar en el trabajo. Piensa antes de contestar.' : mx() ? 'Completa frases y pon procesos en orden.' : 'Completa, arma y escribe frases.', list: n < 3 ? WORDS.filter(w => w.ui === ui).slice(n * 4, n * 4 + 4).map(w => mx() ? w.en : `${w.en}: ${w.es}`) : n === 5 && mx() ? u.clas.map(c => CLAS[c].n) : [] }; };
const play = (ui, n) => { const q = lesson(ui, n); q.unshift(intro(ui, n, q)); return start({ q, exam: n === 6, xp: n === 6 ? 25 : 10, title: n === 6 ? `${CURSO[ui].place}: examen aprobado` : 'Lección completa', win: p => { S.done[lid(ui, n)] = Math.max(1, p, S.done[lid(ui, n)] || 0); if (n === 6) abierta = null; nueva = 1; } }); };
const jump = (ui) => start({ q: exam([...Array(ui).keys()], 15), exam: true, xp: 25, title: `Saltaste a ${CURSO[ui].title}`, text: 'Lo anterior sigue abierto por si quieres repasarlo.', win: () => { S.skips[S.curso] = Math.max(S.skips[S.curso], ui); } });

/* ---------- hojas ---------- */
let opener;
const sheet = (html) => { opener = document.activeElement; const s = $('#sheet'); s.innerHTML = `<div role="dialog" aria-modal="true" tabindex="-1">${html}</div>`; s.hidden = false; s.onclick = e => { if (e.target === s) closeSheet(); };  s.firstChild.focus(); };
const closeSheet = () => { $('#cu')?.classList.remove('abierto'); $('#sheet').hidden = true; window.speechSynthesis?.cancel(); opener?.isConnected && opener.focus(); };
const guide = (ui) => { const u = CURSO[ui]; sheet(mx() ? `<div><p class="mut">Apuntes</p><h2>${esc(u.title)}</h2></div>` + u.guide.map(g => `<section><h3>${esc(g[0])}</h3><p>${esc(g[1])}</p></section>`).join('') + '<button class="btn" id="ok">Listo</button>' : `<div><p class="mut">Apuntes. Primero léelo en inglés.</p><h2>${esc(u.en)}</h2></div>` + u.guide.map(g => `<section><h3>${esc(g[0])}</h3><p>${esc(g[1])}</p><div class="hear">${sayBtn(g[1])}<details><summary>Ver en español</summary><p>${esc(g[2])}</p></details></div></section>`).join('') + '<button class="btn" id="ok">Listo</button>'); $('#ok').onclick = closeSheet; };
const PARTES = [['ruta', 'Ruta', 'Tus lecciones en orden. Cada unidad tiene siete y termina con un examen.'], ['repaso', 'Repaso', 'Lo que ya viste regresa antes de que se te olvide.'], ['casos', 'Casos', 'Práctica libre: clasifica productos y calcula lo que se paga.'], ['palabras', 'Consulta', 'Los conceptos del curso con buscador. En México, también el mapa de la tarifa.'], ['yo', 'Avance', 'Tu racha, tus exámenes, ajustes y respaldo.']];
const partes = () => `<ul class="partes">${PARTES.map(p => `<li><span class="ic">${ic[p[0]]}</span><div><b>${p[1]}</b><p>${p[2]}</p></div></li>`).join('')}</ul>`;
const ayuda = () => { sheet(`<div><h2>Cómo se usa Nico</h2><p>Haz una lección al día. Con eso avanzas y mantienes tu racha.</p></div>${partes()}<section><h3>Si te equivocas</h3><p>Lo corriges ahí mismo y no pierdes nada. Ese tema regresa en Repaso. Solo el examen es de un intento por pregunta, y lo puedes repetir.</p></section><section><h3>Si ya sabes un tema</h3><p>Toca "Saltar aquí" en una unidad más adelante y haz su examen de entrada.</p></section><section><h3>¿Por qué Nico?</h3><p>Por el NICO, el Número de Identificación Comercial. Son los dos dígitos que van después de la fracción arancelaria.</p></section><button class="btn" id="ok">Entendido</button>`); $('#ok').onclick = closeSheet; };
const hechas = (c) => { const L = CURSOS[c].units; return [L.reduce((n, u) => n + [0, 1, 2, 3, 4, 5, 6].filter(i => S.done[u.id + '-' + i]).length, 0), L.length * 7]; };
const cursoCard = (c, on) => { const [a, b] = hechas(c); return `<button class="curso ${on ? 'on' : ''}" data-c="${c}" aria-pressed="${!!on}">${flag[c]}<span><b>${CURSOS[c].n}</b><strong>${CURSOS[c].sub}</strong><small>${CURSOS[c].d}</small>${a ? `<em>${a} de ${b} lecciones</em>` : ''}</span></button>`; };
const elegir = () => { $('#cu').classList.add('abierto'); sheet(`<div><h2>Elige tu curso</h2><p>Puedes cambiar cuando quieras. Tu avance en cada uno se guarda aparte.</p></div><div class="opts">${['mx', 'us'].map(c => cursoCard(c, S.curso === c)).join('')}</div>`); $$('#sheet .curso').forEach(b => b.onclick = () => { usar(b.dataset.c); abierta = null; save(); closeSheet(); tab = 'ruta'; render(true); }); };

/* ---------- bienvenida ---------- */
const bienvenida = () => {
  let p = 0, c = S.xp && Object.keys(S.done).some(k => k[0] === 'u') && S.intro ? S.curso : 'mx', g = S.goal;
  const pag = [
    () => [`<div class="cielo">${bot('feliz')}</div><h1>Hola, soy Nico</h1><p>Te enseño comercio exterior desde cero, con lecciones cortas para entender cómo entra y sale la mercancía de un país: qué código le toca, cuánto paga y qué papeles lleva.</p><p>No necesitas saber nada antes.</p>`, 'Siguiente'],
    () => [`<h1>¿Qué quieres aprender?</h1><p>Si vas empezando, elige México. Lo puedes cambiar después.</p><div class="opts">${['mx', 'us'].map(x => cursoCard(x, c === x)).join('')}</div>`, 'Siguiente'],
    () => [`<h1>Así está organizada</h1>${partes()}`, 'Siguiente'],
    () => [`<h1>¿Cuánto quieres practicar al día?</h1><p>Una lección da de 10 a 15 puntos y dura unos cinco minutos.</p><div class="opts">${[[15, 'Tranquilo', '1 lección al día'], [30, 'Constante', '2 lecciones al día'], [50, 'Intenso', '4 lecciones al día']].map(([v, t, d]) => `<button class="opt meta" data-g="${v}" aria-pressed="${g === v}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>`, 'Empezar']
  ];
  const pinta = (dir = 0) => {
    const [h, b] = pag[p]();
    stage.innerHTML = `<div class="bar">${p ? `<button id="atras" aria-label="Atrás">${ic.volver}</button>` : '<i></i>'}<div class="puntos" role="img" aria-label="Paso ${p + 1} de ${pag.length}">${pag.map((_, i) => `<i class="${i <= p ? 'on' : ''}"></i>`).join('')}</div><i></i></div><div class="body"><div class="hola">${h}</div></div><div class="foot"><div><button class="btn" id="sig">${b}</button></div></div>`;
    if ($('#atras')) $('#atras').onclick = () => { p--; pinta(-1); };
    if (dir) A.desliza($('.hola'), dir, 72); A.escalon($$('.hola .opts>*,.hola .partes li'), 56);
    $$('.curso', stage).forEach(x => x.onclick = () => { c = x.dataset.c; $$('.curso', stage).forEach(y => { y.classList.toggle('on', y === x); y.setAttribute('aria-pressed', y === x); }); });
    $$('.meta', stage).forEach(x => x.onclick = () => { g = +x.dataset.g; $$('.meta', stage).forEach(y => y.setAttribute('aria-pressed', y === x)); });
    $('#sig').onclick = () => { if (++p < pag.length) return pinta(1); S.intro = 1; S.goal = g; usar(c); save(); abierta = null; quit(); window.scrollTo(0, 0); };
  };
  stage.hidden = false; stageY = 0; document.body.dataset.modo = 'leccion'; $('#view').hidden = $('#top').hidden = $('#tabs').hidden = true; pinta();
};

/* ---------- pantallas ---------- */
let tab = 'ruta';
const TABS = [['ruta', 'Ruta'], ['repaso', 'Repaso'], ['casos', 'Casos'], ['palabras', 'Consulta'], ['yo', 'Avance']];
let abierta = null, vista = 'conceptos';
const screens = {
  ruta() {
    const h = here(), t = S.days[key()] || 0, n = Math.floor(new Date(key() + 'T12:00') / 864e5), first = Math.floor(new Date('2026-12-30T12:00') / 864e5);
    const r = RETOS[((n - first) % RETOS.length + RETOS.length) % RETOS.length], did = S.reto === key() + S.curso || (!mx() && S.reto === key());
    const mon = (new Date().getDay() + 6) % 7, wk = [...'LMMJVSD'].map((l, i) => { const k = plus(i - mon); return { l, k, on: !!S.days[k] }; });
    const reto = mx() ? CLAS[Object.keys(CLAS)[((n - first) % 28 + 28) % 28]] : null;
    if (abierta === null) abierta = h ? h[0] : -1;
    const u0 = h && CURSO[h[0]], listas = h ? STOPS.filter((_, i) => S.done[lid(h[0], i)]).length : 7;
    const [hl, ht] = hechas(S.curso), hora = new Date().getHours();
    // Nico: duerme de noche si ya cumpliste, se asusta si la racha está por perderse
    const pose = t >= S.goal ? (hora >= 21 || hora < 5 ? 'duerme' : 'ok') : S.streak && !t && hora >= 20 ? 'susto' : 'vuela';
    return `<div class="wrap hoja"><section class="hero"><div class="ht"><p>${h ? `Unidad ${h[0] + 1} de ${CURSO.length}` : 'Curso completo'}</p><h1>${h ? esc(u0.title) : `Llegaste a ${CURSOS[S.curso].fin}`}</h1>
        <p class="meta-u">${h ? esc(u0.goal) : 'Ya hiciste todas las lecciones. Sigue con Repaso y Casos.'}</p></div>
        <button class="pill" id="cont"><span><small>${h ? (S.done[lid(0, 0)] ? 'Continuar' : 'Empezar') : 'Ir a'}</small><b>${h ? STOPS[h[1]][1] : 'Repaso'}</b></span><i>${ic.ir}</i></button>${bot(pose, 'asoma-hero')}</section>
      <div class="duo"><section class="dato d1"><i>${ic.palabras}</i><span>Lecciones</span><b>${hl}<small> de ${ht}</small></b></section><section class="dato d2"><i>${ic.fuego}</i><span>Racha</span><b>${S.streak}<small> ${S.streak === 1 ? 'día' : 'días'}</small></b></section></div>
      <section class="hoy"><div><b>${t >= S.goal ? 'Meta cumplida' : 'Tu meta de hoy'}</b><span>${t} de ${S.goal} puntos</span></div><div class="meter gorda"><i style="width:${Math.min(100, 100 * t / S.goal)}%"></i></div>
        <div class="sem" role="img" aria-label="Días practicados esta semana: ${wk.filter(w => w.on).length}">${wk.map(w => `<i class="${w.on ? 'on' : ''} ${w.k === key() ? 'hoy' : ''}">${w.on ? ic.ok : w.l}</i>`).join('')}</div></section>
      <section class="reto ${reto ? 'conilus' : 'alto'}">${reto ? `<span class="plato">${D.prod[Object.keys(CLAS).find(k => CLAS[k] === reto)]}</span>` : ''}<div><h3>Reto del día</h3><p>${reto ? `Clasifica: ${esc(low(reto.n))}` : esc(r[0])}</p></div>${did ? `<span class="redondo hecho" role="img" aria-label="Hecho. Mañana hay otro.">${ic.ok}</span>` : `<button class="redondo" id="reto" aria-label="${mx() ? 'Clasificar' : 'Traducir'}">${ic.ir}</button>`}</section>
      <h2>Tu ruta</h2><div class="ruta">`
      + CURSO.map((u, ui) => {
        const ok = open(ui), dn = STOPS.filter((_, i) => S.done[lid(ui, i)]).length;
        return `<details class="uni ${abierta === ui ? 'abre' : ''} ${ok ? '' : 'locked'} ${dn === 7 ? 'fin7' : ''} c${ui % 5}" data-u="${ui}" ${abierta === ui ? 'open' : ''}><summary><span class="num">${dn === 7 ? ic.ok : ui + 1}</span><span><b>${esc(u.title)}</b><small>${esc(u.place)}, nivel ${esc(u.level.toLowerCase ? (mx() ? u.level.toLowerCase() : u.level) : u.level)}. ${dn} de 7</small></span>${ok ? ic.abajo : ic.candado}</summary>
        <div class="den"><div class="aro" aria-label="${dn} de 7">${STOPS.map((_, i) => `<i class="${S.done[lid(ui, i)] ? 'on' : ''}"></i>`).join('')}</div><p>${esc(u.goal)}</p><div class="two">${ok ? `<button class="btn sec chico" data-guide="${ui}">Leer apuntes</button>` : `<button class="btn sec chico" data-jump="${ui}">Saltar aquí</button>`}</div>
        <div class="lecs">${STOPS.map(([k, name, sub], i) => { const done = S.done[lid(ui, i)], c = can(ui, i), now = h && h[0] === ui && h[1] === i;
          return `<button class="lec ${done ? 'done' : c ? '' : 'off'} ${now ? 'now' + (nueva ? ' nueva' : '') : ''}" data-play="${ui},${i}" ${c ? '' : 'disabled'} aria-label="${name}, ${esc(u.title)}${done ? ', hecha' : c ? '' : ', bloqueada'}"><span class="lat">${ic[k]}</span><span><b>${name}</b><small>${sub}</small></span>${done ? `<em>${done}%</em>` : now ? '<em>Sigue</em>' : c ? '' : ic.candado}</button>`; }).join('')}</div></div></details>`;
      }).join('') + '</div></div>';
  },
  repaso() {
    const d = due().length, seen = Object.keys(S.words).filter(i => byId[i]).length, mal = S.miss.filter(i => byId[i]).length, row = (id, i, b, s, n, off) => `<button class="row ${id === 'r1' ? 'main' : ''}" id="${id}" ${off ? 'disabled style="opacity:.55"' : ''}><span class="ic">${ic[i]}</span><span><b>${b}</b><small class="mut">${s}</small></span><em>${n}</em></button>`;
    return `<div class="cap">${bot('guino', 'asoma-cap')}<h1>${d ? `Te ${d === 1 ? 'toca' : 'tocan'} ${d} hoy` : seen ? 'Vas al corriente' : 'Aquí vas a repasar'}</h1>
      <p>${seen ? 'Aquí regresa lo que ya aprendiste, justo cuando se te está por olvidar: al día siguiente, a los 3, 7, 14 y 30 días.' : 'Haz tu primera lección en Ruta. Lo que aprendas aparece aquí para que no se te olvide.'}</p></div><div class="pane"><div class="stack">
      ${row('r1', 'repaso', 'Repaso del día', 'Lo que ya casi se te olvida', d || '', !seen)}${row('r2', 'error', 'Mis errores', 'Hasta que salgan bien', mal || '', !mal)}
      ${row('r3', 'reloj', 'Contrarreloj', 'Todas las que puedas en 60 segundos', S.sprint || '', seen < 4)}${mx() ? '' : row('r4', 'voz', 'Puro oído', 'Escucha y escribe', '', seen < 4 || !canSay())}
      ${SR && !mx() ? row('r5', 'mic', 'Pronunciación', 'Di frases y revisa si se te entiende', '', seen < 4 || !canMic()) : ''}</div></div>`;
  },
  casos() {
    if (mx()) return `<div class="cap">${bot('compu', 'asoma-cap')}<h1>Casos prácticos</h1><p>Práctica libre con productos y números. No necesitas ir en orden y puedes repetir las veces que quieras.</p></div><div class="pane">
      <button class="caso" id="cl"><span class="ic">${ic.etiqueta}</span><span><b>Clasifica un producto</b><small>Encuentra capítulo, partida y subpartida de un producto real.</small></span><em>${S.clas || 0}</em></button>
      <button class="caso" id="imp"><span class="ic">${ic.pesos}</span><span><b>Calcula lo que se paga</b><small>Valor en aduana, IGI, DTA e IVA de una importación.</small></span><em>${S.imp || 0}</em></button>
      <div class="card"><h3>Cómo clasificar</h3><ol><li>Conoce el producto: qué es, de qué está hecho, para qué sirve.</li><li>Elige el capítulo y revisa sus notas.</li><li>Elige la partida que mejor lo describe.</li><li>Elige la subpartida comparando el mismo nivel.</li><li>En la vida real, sigues con la fracción y el NICO en la tarifa.</li></ol></div>
      <div class="card"><h3>Cómo calcular</h3><dl class="facts"><div><dt>Valor en aduana</dt><dd>precio + flete + seguro</dd></div><div><dt>IGI</dt><dd>valor × tasa</dd></div><div><dt>DTA</dt><dd>valor × 0.008</dd></div><div><dt>IVA</dt><dd>(valor + IGI + DTA) × 16%</dd></div></dl><small class="mut">Simplificado: no incluye prevalidación, cuotas compensatorias ni otros gastos. El DTA tiene un mínimo fijo.</small></div></div>`;
    return `<div class="cap">${bot('compu', 'asoma-cap')}<h1>Cuánto cuesta de verdad</h1><p>Cada caso es un embarque distinto. Lees los datos en inglés y calculas arancel, cuotas y costo final, como lo haría un importador.</p></div><div class="pane">
      <button class="btn" id="caso">Nuevo caso</button>
      <div class="nums"><div><b>${S.casos}</b><span>resueltos</span></div><div><b class="sm">0.3464%</b><span>MPF</span></div><div><b class="sm">0.125%</b><span>HMF, solo barco</span></div></div>
      <div class="card"><h2>La receta</h2><dl class="facts"><div><dt>Customs value</dt><dd>piezas × precio</dd></div><div><dt>Duty</dt><dd>valor × tasa</dd></div><div><dt>MPF</dt><dd>mín. $34.58, máx. $670.86</dd></div><div><dt>HMF</dt><dd>solo si va por barco</dd></div><div><dt>Landed cost</dt><dd>todo sumado</dd></div></dl>
      <small class="mut">Mínimo y máximo del MPF vigentes del 1 de octubre de 2026 al 30 de septiembre de 2027. Los productos y sus tasas son inventados para practicar.</small></div></div>`;
  },
  palabras() {
    const mapa = mx() && vista === 'mapa';
    return `<div class="cap">${bot('lee', 'asoma-cap')}<h1>Consulta</h1><p>${mx() ? 'Tu diccionario de conceptos y el mapa de las 22 secciones de la tarifa.' : `Las ${WORDS.length} palabras del curso con su significado y audio.`}</p></div><div class="pane">${mx() ? `<div class="seg ${mapa ? 'der' : ''}"><button data-v="conceptos" aria-pressed="${!mapa}">Conceptos</button><button data-v="mapa" aria-pressed="${mapa}">Mapa de la tarifa</button></div>` : ''}
      ${mapa ? `<p>De lo más natural a lo más elaborado. Busca primero la sección y luego el capítulo.</p><ul class="secc">${SECC.map(x => `<li><b>${x[0]}</b><span>${esc(x[1])}</span><em>${x[2]}</em></li>`).join('')}</ul><small class="mut">Nombres resumidos. El capítulo 77 está reservado.</small>` : `<div class="filters"><input type="search" id="q" placeholder="Buscar" aria-label="Buscar"><select id="fu" aria-label="Unidad"><option value="">Unidades</option>${CURSO.map((u, i) => `<option value="${i}">${esc(u.title)}</option>`).join('')}</select><select id="fs" aria-label="Estado"><option value="">Estado</option><option value="1">Lo que ya vi</option><option value="2">Lo que me cuesta</option></select><select id="fo" class="todo" aria-label="Orden"><option value="u">Ordenar: por unidad</option><option value="a">Ordenar: de la A a la Z</option><option value="z">Ordenar: de la Z a la A</option><option value="d">Ordenar: lo que menos domino</option></select></div><ul class="words" id="list"></ul>`}</div>`;
  },
  yo() {
    const W = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return [d, S.days[key(d)] || 0]; }), max = Math.max(S.goal, ...W.map(w => w[1]));
    const known = Object.entries(S.words).filter(([i, w]) => byId[i] && w.b >= 3).length;
    return `<div class="cap">${bot('wow', 'asoma-cap')}<h1>Tu avance</h1><p>Racha y puntos cuentan para los dos cursos. Lo demás es del curso ${CURSOS[S.curso].n}.</p></div><div class="pane"><div class="tres"><div><i>${ic.fuego}</i><b>${S.streak}</b><span>${S.streak === 1 ? 'día' : 'días'} de racha</span></div><div><i>${ic.foco}</i><b>${known}</b><span>${mx() ? 'conceptos' : 'palabras'} firmes</span></div><div><i>${ic.xp}</i><b class="${S.xp > 999 ? 'md' : ''}">${S.xp}</b><span>puntos</span></div></div>
      <div class="pct"><b>${Math.round(100 * hechas(S.curso)[0] / hechas(S.curso)[1])}<small>%</small></b><p>del curso ${CURSOS[S.curso].n}<br><span class="mut">${hechas(S.curso).join(' de ')} lecciones</span></p></div>
      <p>Tu mejor racha: ${S.best} ${S.best === 1 ? 'día' : 'días'}. Comodines: ${S.shields}. Cada uno salva un día que faltes; ganas otro cada 7 días seguidos.</p>
      <div class="semana"><h2>Esta semana</h2><div class="week">${W.map(([d, v]) => `<div class="${v ? 'si' : ''}"><u><p style="height:${v ? Math.max(24, 100 * v / max) : 0}%"><span>${v || ''}</span></p></u><span>${'dlmmjvs'[d.getDay()].toUpperCase()}</span></div>`).join('')}</div></div>
      <h2>Exámenes aprobados</h2><p>${CURSO.filter((u, i) => S.done[lid(i, 6)]).length} de ${CURSO.length} unidades. Cada examen sube un contenedor a tu barco.</p>
      <div class="barco-mio barcoh"><ul>${CURSO.map((u, i) => `<li class="${S.done[lid(i, 6)] ? 'cont k' + i % 5 : ''}">${esc(u.place.split(',')[0])}</li>`).join('')}</ul><svg viewBox="0 0 400 72" preserveAspectRatio="none" aria-hidden="true"><path fill="var(--casco)" d="M0 0h400l-32 60H36z"/><path fill="#D11A3A" d="M28 46h347l-7 14H36z"/><path fill="var(--mar)" d="M0 56q25-10 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v16H0z"/></svg></div>
      <div class="card"><h2>Ajustes</h2>
        <div class="set"><label for="goal">Meta diaria</label><select id="goal">${[[15, 'Leve, 15'], [30, 'Normal, 30'], [50, 'Fuerte, 50'], [80, 'Con todo, 80']].map(([v, n]) => `<option value="${v}" ${S.goal === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div class="set"><label for="modo">Tema</label><select id="modo">${[['auto', 'Como el teléfono'], ['claro', 'Claro'], ['oscuro', 'Oscuro']].map(([v, n]) => `<option value="${v}" ${S.modo === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div class="set"><label for="tap">Decir la palabra al tocarla</label><input type="checkbox" id="tap" ${S.tap ? 'checked' : ''}></div>
        <div class="set"><label for="sfx">Sonidos</label><input type="checkbox" id="sfx" ${S.sfx ? 'checked' : ''}></div>
        ${SR ? `<div class="set"><label for="mic">Ejercicios de hablar</label><input type="checkbox" id="mic" ${S.mic ? 'checked' : ''}></div>` : ''}</div>
      <div class="card"><h2>Ayuda</h2><button class="btn sec" id="ay">Cómo se usa Nico</button><button class="btn sec" id="ot">Ver la bienvenida otra vez</button></div>
      <div class="card"><h2>Respaldo</h2><p>Tu avance se guarda en este teléfono. Copia el código para pasarlo a otro o por si borras el navegador.</p><button class="btn sec" id="copy">Copiar mi código</button><label for="code">Pegar un código</label><textarea id="code" rows="2" autocomplete="off"></textarea><button class="btn sec" id="load">Recuperar avance</button><p id="msg" role="status"></p></div>
      <div class="card"><h2>Datos y fuentes</h2><p>Curso de ${CURSOS[S.curso].n}, revisado el ${CURSOS[S.curso].fuentes.fecha}. ${esc(CURSOS[S.curso].fuentes.nota)}</p>${CURSOS[S.curso].fuentes.links.map(l => `<a href="${l[1]}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join('')}</div></div>`;
  }
};

/* ---------- casos de costo ---------- */
const $m = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const PROD = [['ceramic mugs', 'tazas de cerámica', 3, 9], ['cotton T-shirts', 'playeras de algodón', 4, 12], ['wooden chairs', 'sillas de madera', 22, 60], ['leather belts', 'cinturones de piel', 8, 20], ['glass jars', 'frascos de vidrio', 1, 4], ['plastic toys', 'juguetes de plástico', 2, 9], ['bottles of hot sauce', 'botellas de salsa picante', 2, 5], ['kitchen knives', 'cuchillos de cocina', 6, 18]];
const newCase = () => {
  const p = take(PROD, 1)[0], units = (2 + Math.random() * 38 | 0) * 50, price = r2(p[2] + Math.random() * (p[3] - p[2]) | 0) + take([0, .25, .5], 1)[0];
  if (units * price <= 2500) return newCase();
  const ship = Math.random() < .4, tm = Math.random() < .45, rate = take([2.5, 3, 4, 5, 6, 8], 1)[0], freight = (6 + Math.random() * 20 | 0) * 100, broker = take([125, 150, 175, 200], 1)[0];
  const v = r2(units * price), duty = tm ? 0 : r2(v * rate / 100), extra = tm ? 0 : r2(v * .1), mpf = tm ? 0 : Math.min(670.86, Math.max(34.58, r2(v * .003464))), hmf = ship ? r2(v * .00125) : 0;
  const total = r2(v + duty + extra + mpf + hmf + freight + broker), unit = r2(total / units);
  const from = ship ? ['Veracruz', 'Houston', 'by ship'] : take([['Puebla', 'Dallas', 'by truck'], ['Monterrey', 'San Antonio', 'by truck'], ['Querétaro', 'Chicago', 'by truck']], 1)[0];
  const facts = [['Product', p[0]], ['Quantity', units.toLocaleString('en-US') + ' units'], ['Price, FOB', $m(price) + ' per unit'], ['Route', `${from[0]} to ${from[1]}, ${from[2]}`], ['Qualifies for USMCA', tm ? 'Yes, and it is claimed' : 'No'], ['Duty rate', tm ? 'Free under USMCA' : rate + '%'], ...(tm ? [] : [['Section 301 duty', '10%']]), ['International freight', $m(freight)], ['Customs broker', $m(broker)]];
  const html = `<div class="card"><dl class="facts">${facts.map(f => `<div><dt>${f[0]}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl></div>`;
  const q = (phrase, n, why, hint, tol) => ({ k: 'num', h: `Caso: ${p[1]}`, html, phrase, n, a: $m(n), why, hint, tol });
  const L = [q('What is the customs value?', v, `${units} × ${$m(price)}. El flete internacional no entra en el valor de aduana de EE. UU.`, 'Multiplica las piezas por el precio. El flete no entra aquí.')];
  if (tm) L.push({ k: 'pick', en: 1, h: 'T-MEC', phrase: 'The goods qualify and USMCA is claimed. Which costs disappear?', a: 'The duty and the MPF', o: mix(['The duty and the MPF', 'Only the freight', 'All the costs', 'Only the broker fee']), why: 'Con T-MEC bien reclamado no se paga el arancel ni el MPF. Flete, broker y HMF siguen.' });
  else L.push(q('What is the total duty, including Section 301?', r2(duty + extra), `${$m(v)} × ${rate}% = ${$m(duty)}, más 10% de Section 301 = ${$m(extra)}.`, 'Saca la tasa normal y el 10% de Section 301, los dos sobre el valor en aduana, y súmalos.', .03), q('What is the MPF?', mpf, `${$m(v)} × 0.3464% = ${$m(r2(v * .003464))}.${mpf === 34.58 ? ' Queda debajo del mínimo, así que se paga $34.58.' : mpf === 670.86 ? ' Pasa del máximo, así que se paga $670.86.' : ''}`, 'Es 0.3464% del valor. Luego revisa el mínimo de $34.58 y el máximo de $670.86.'));
  L.push(ship ? q('What is the HMF?', hmf, `Va por barco: ${$m(v)} × 0.125%.`, 'Es 0.125% del valor en aduana.') : { k: 'pick', en: 1, h: 'HMF', phrase: 'Do you pay the harbor maintenance fee?', a: 'No, the goods travel by truck', o: mix(['No, the goods travel by truck', 'Yes, 0.125% of the value', 'Yes, 0.3464% of the value']), why: 'El HMF es solo para carga marítima.' });
  L.push(q('What is the total landed cost?', total, [$m(v), !tm && $m(r2(duty + extra)), !tm && $m(mpf), ship && $m(hmf), $m(freight), $m(broker)].filter(Boolean).join(' + '), 'Suma el valor, los impuestos y cuotas que apliquen, el flete y el broker.', .1), q('What is the landed cost per unit?', unit, `${$m(total)} ÷ ${units}. Lo compraste a ${$m(price)}.`, 'Divide el costo total entre las piezas.', .02));
  start({ q: L, xp: 15, title: 'Caso resuelto', text: `Cada pieza cuesta ${$m(unit)} puesta en ${from[1]}, no ${$m(price)}.`, win: () => { S.casos++; } });
};

const clasificar = () => { const ids = Object.keys(CLAS), v = S.vistos || [], id = take(ids.filter(i => !v.includes(i)), 1)[0] || take(ids, 1)[0]; S.vistos = [id, ...v.filter(i => i !== id)].slice(0, 20); const c = CLAS[id], q = M.clas(id, 3), last = c.o.at(-1)[0]; start({ q, xp: 10, title: 'Producto clasificado', text: `${c.n}: ${c.o.length === 2 ? last + '.00' : last}. En inglés: ${c.en}.`, win: () => { S.clas = (S.clas || 0) + 1; } }); };
const importar = () => {
  const [prod, a, b] = take([['Tazas de porcelana', 40, 160], ['Sillas de comedor', 90, 380], ['Audífonos con cable', 60, 240], ['Cuchillos de cocina', 50, 190], ['Lentes de sol', 30, 150], ['Bolsas de mano', 80, 420], ['Bicicletas', 200, 700]], 1)[0];
  const pre = (a + Math.random() * (b - a) | 0) * 1000, fle = (4 + Math.random() * 20 | 0) * 1000, seg = (1 + Math.random() * 5 | 0) * 500, tm = Math.random() < .35, tasa = take([5, 10, 15, 20, 25, 35], 1)[0];
  const v = pre + fle + seg, igi = tm ? 0 : r2(v * tasa / 100), dta = tm ? 0 : r2(v * .008), iva = r2((v + igi + dta) * .16), tot = r2(igi + dta + iva);
  const html = `<div class="card"><dl class="facts">${[['Producto', prod], ['Precio pagado', $m(pre)], ['Flete hasta México', $m(fle)], ['Seguro', $m(seg)], ['Origen', tm ? 'Estados Unidos, con certificación T-MEC' : 'País sin tratado'], ['Tasa de IGI', tm ? 'Exenta por T-MEC' : tasa + '%'], ['Régimen', 'Importación definitiva']].map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl></div>`;
  const q = (phrase, n, why, hint) => ({ k: 'num', h: 'Montos en pesos', html, phrase, n, a: $m(n), why, hint, tol: 1 });
  start({ q: [q('¿Cuál es el valor en aduana?', v, `${$m(pre)} + ${$m(fle)} + ${$m(seg)}.`, 'Suma el precio pagado, el flete y el seguro.'),
    ...(tm ? [{ k: 'pick', h: 'T-MEC', phrase: 'La mercancía es originaria y lo compruebas. ¿Qué dejas de pagar?', a: 'IGI y DTA', o: mix(['IGI y DTA', 'Solo el IVA', 'Todo', 'Nada']), why: 'El IVA sí se paga.' }] : [q('¿Cuánto es el IGI?', igi, `${$m(v)} × ${tasa}%.`, 'Multiplica el valor en aduana por la tasa.'), q('¿Cuánto es el DTA, a 8 al millar?', dta, `${$m(v)} × 0.008.`, '8 al millar es 0.008. Se aplica al valor en aduana.')]),
    q('¿Cuánto es el IVA?', iva, `(${[v, igi, dta].filter(Boolean).map($m).join(' + ')}) × 16%.`, 'Suma valor en aduana, IGI y DTA. A eso sácale 16%.'), q('¿Cuánto se paga en total de contribuciones?', tot, [igi, dta, iva].filter(Boolean).map($m).join(' + ') + '.', 'Suma solo IGI, DTA e IVA. El precio no es contribución.')],
    xp: 15, title: 'Cálculo resuelto', text: `Por ${$m(v)} de mercancía se pagan ${$m(tot)} de contribuciones.`, win: () => { S.imp = (S.imp || 0) + 1; } });
};

/* ---------- eventos ---------- */
const wire = {
  ruta() {
    const h = here();
    $('#cont').onclick = () => h ? play(...h) : (tab = 'repaso', render());
    if ($('#reto')) $('#reto').onclick = () => { if (mx()) { const id = Object.keys(CLAS).find(k => $('.reto p').textContent === `Clasifica: ${low(CLAS[k].n)}`); return start({ q: M.clas(id, 3), xp: 15, title: 'Reto del día resuelto', win: () => { S.reto = key() + S.curso; } }); } const p = $('.reto p').textContent, r = RETOS.find(x => x[0] === p); start({ q: [mk.order(r[0], r[1])], xp: 15, title: 'Reto del día resuelto', win: () => { S.reto = key() + S.curso; } }); };
    nueva = 0;
    $$('.uni').forEach(d => $('summary', d).onclick = e => { e.preventDefault(); const o = !d.classList.contains('abre'); $$('.uni.abre').forEach(x => { if (x !== d) A.pliega(x, false); }); A.pliega(d, o); abierta = o ? +d.dataset.u : -1; });
    $$('[data-play]').forEach(b => b.onclick = () => play(...b.dataset.play.split(',').map(Number)));
    $$('[data-guide]').forEach(b => b.onclick = () => guide(+b.dataset.guide));
    $$('[data-jump]').forEach(b => b.onclick = () => { const ui = +b.dataset.jump; sheet(`<h2>¿Ya te sabes lo anterior?</h2><p>Haz un examen de 15 preguntas sobre todo lo que va antes de "${esc(CURSO[ui].title)}". Con 80% te abro el paso.</p><button class="btn" id="jy">Hacer el examen</button><button class="link" id="jn">Mejor voy en orden</button>`); $('#jy').onclick = () => { closeSheet(); jump(ui); }; $('#jn').onclick = closeSheet; });
  },
  repaso() {
    const seen = Object.keys(S.words).filter(i => byId[i]);
    const on = (id, f) => { const b = $(id); if (b) b.onclick = f; };
    on('#r1', () => { let ids = due(); if (!ids.length) ids = seen.sort((a, b) => S.words[a].b - S.words[b].b); start({ q: review(take(ids.slice(0, 20), 12)), title: 'Repaso hecho' }); });
    on('#r2', () => start({ q: review(S.miss.filter(i => byId[i]).slice(0, 10)), fixing: true, title: 'Errores corregidos' }));
    on('#r4', () => start({ q: take(seen, 10).map((i, n) => n % 2 ? mk.dict(byId[i]) : mk.listen(byId[i])), title: 'Buen oído' }));
    on('#r5', () => start({ q: take(seen, 6).map(i => mk.speak(byId[i])), title: 'Se te entiende' }));
    on('#r3', () => {
      const more = () => take(seen, 12).map(i => (mx() ? M : mk)[Math.random() < .5 ? (mx() ? 't2d' : 'en2es') : (mx() ? 'd2t' : 'es2en')](byId[i])).map(x => ({ ...x, say: '' }));
      const end = Date.now() + 60000;
      const t = setInterval(() => { if (!R?.sprint) return clearInterval(t); const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); R.clock = s; const c = $('.bar strong'); if (c) c.textContent = s; if (!s && !R.over) finish(); }, 250);
      start({ q: more(), more, sprint: true, clock: 60, stop: () => clearInterval(t), title: 'Se acabó el tiempo', text: 'Tu marca queda guardada en Repaso.', win: () => { S.sprint = Math.max(S.sprint, R.good); } });
    });
  },
  casos() { if (mx()) { $('#cl').onclick = clasificar; $('#imp').onclick = importar; } else $('#caso').onclick = newCase; },
  palabras() {
    $$('[data-v]').forEach(b => b.onclick = () => { if (vista === b.dataset.v) return; const d = b.dataset.v === 'mapa' ? 1 : -1; vista = b.dataset.v; render(); const g = $('.seg'); if (!A.calm.matches) { g.classList.toggle('der', d < 0); void g.offsetWidth; g.classList.toggle('der', d > 0); } $$('.pane>:not(.seg)').forEach(e => A.desliza(e, d)); });
    if (!$('#q')) return;
    const filas = new Map(), fila = w => { if (!filas.has(w.id)) { const t = document.createElement('template'); t.innerHTML = `<li>${mx() ? sayBtn(w.x, 0, 'en') : sayBtn(w.en)}<div><b>${esc(w.en)}</b><p>${esc(mx() ? cap(w.es) + '. ' + w.def : w.es)}</p><small class="mut">${esc(mx() ? 'En inglés: ' + w.x : w.s)}</small></div><span class="lv" role="img" aria-label="Dominio ${S.words[w.id]?.b || 0} de 5">${[1, 2, 3, 4, 5].map(n => `<i class="${(S.words[w.id]?.b || 0) >= n ? 'on' : ''}"></i>`).join('')}</span></li>`; filas.set(w.id, t.content.firstChild); } return filas.get(w.id); };
    const draw = () => {
      const f = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), q = f($('#q').value.trim()), u = $('#fu').value, s = $('#fs').value;
      const L = WORDS.filter(w => (!q || f(w.en + ' ' + w.es).includes(q)) && (u === '' || w.ui === +u) && (!s || (s === '1' ? S.words[w.id] : S.miss.includes(w.id))));
      const o = $('#fo').value, lv = w => S.words[w.id]?.b ?? -1;
      if (o === 'a' || o === 'z') L.sort((x, y) => x.en.localeCompare(y.en, 'es') * (o === 'a' ? 1 : -1)); if (o === 'd') L.sort((x, y) => lv(x) - lv(y));
      const list = $('#list'), alto = innerHeight, ve = r => r.bottom > -80 && r.top < alto + 80, antes = new Map([...list.children].map(e => [e, e.getBoundingClientRect()]));
      list.replaceChildren(...L.map(fila)); if (!L.length) list.innerHTML = '<li style="display:block">No hay nada con ese filtro.</li>';
      if (!antes.size) return;
      let n = 0; [...list.children].forEach(e => { const b = e.getBoundingClientRect(), a = antes.get(e); if (!ve(b)) return; const dy = a ? Math.max(-alto, Math.min(alto, a.top - b.top)) : 0; if (dy) A.go(e, [{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 460, delay: n++ * 14, fill: 'backwards' }); else if (!a) A.go(e, [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 260 }); });
    };
    $('#q').oninput = $('#fu').onchange = $('#fs').onchange = $('#fo').onchange = draw; draw();
  },
  yo() {
    $('#ay').onclick = ayuda; $('#ot').onclick = bienvenida;
    $('#goal').onchange = e => { S.goal = +e.target.value; save(); top(); };
    $('#tap').onchange = e => { S.tap = e.target.checked; save(); };
    $('#modo').onchange = e => { S.modo = e.target.value; save(); luz(); };
    $('#sfx').onchange = e => { S.sfx = e.target.checked; save(); };
    if ($('#mic')) $('#mic').onchange = e => { S.mic = e.target.checked; micDead = false; save(); };
    const msg = t => $('#msg').textContent = t;
    $('#copy').onclick = async () => { const c = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); try { await navigator.clipboard.writeText(c); msg('Código copiado. Guárdalo en tus notas.'); } catch { $('#code').value = c; $('#code').select(); msg('Cópialo de aquí arriba.'); } };
    $('#load').onclick = () => { try { const n = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))); if (typeof n.xp !== 'number' || typeof n.words !== 'object' || typeof n.done !== 'object') throw 0; const todas = new Set([...wordsOf.mx, ...wordsOf.us].map(w => w.id)); n.words = Object.fromEntries(Object.entries(n.words).filter(([i]) => todas.has(i))); load({ ...n, intro: 1 }); save(); render(); $('#msg').textContent = 'Avance recuperado.'; } catch { msg('Ese código no sirve. Revisa que esté completo.'); } };
  }
};
let visto = null; // lo último que mostró la barra, para contar desde ahí
const top = () => {
  $('#top').innerHTML = `<div><span class="ava" aria-hidden="true">${D.cara('vuela')}</span><button id="cu" aria-label="Cambiar de curso. Ahora: ${CURSOS[S.curso].n}"><b>${flag[S.curso]}${CURSOS[S.curso].n}${ic.abajo}</b><small>${CURSOS[S.curso].sub}</small></button><span title="Racha">${ic.fuego}<b></b></span><span title="Puntos">${ic.xp}<b></b></span><button id="ay0" aria-label="Ayuda">${ic.ayuda}</button></div>`;
  $('#cu').onclick = elegir; $('#ay0').onclick = ayuda;
  const v = visto || [S.streak, S.xp]; $$('#top span[title]').forEach((e, i) => { const n = [S.streak, S.xp][i]; A.cuenta($('b', e), v[i], n); if (n > v[i]) e.classList.add('sube'); }); visto = [S.streak, S.xp];
};
const indica = () => { const n = $('#tabs'), i = $('.ind', n), k = TABS.findIndex(t => t[0] === tab); if (!i) return; const w = n.clientWidth - 16, act = Math.max(112, w * .34), rest = (w - act) / (TABS.length - 1); $$('button', n).forEach((b, x) => { b.style.width = (x === k ? act : rest) + 'px'; }); i.style.width = act + 'px'; i.style.transform = `translateX(${k * rest}px)`; };
addEventListener('resize', indica);
const pestanas = () => {
  const n = $('#tabs');
  if (!n.children.length) { n.innerHTML = '<i class="ind"></i>' + TABS.map(([k, t]) => `<button data-t="${k}" aria-label="${t}"><span>${ic[k]}</span><em>${t}</em></button>`).join(''); $$('button', n).forEach(b => b.onclick = () => { const a = TABS.findIndex(t => t[0] === tab), z = TABS.findIndex(t => t[0] === b.dataset.t); if (a === z) return window.scrollTo({ top: 0, behavior: A.calm.matches ? 'auto' : 'smooth' }); tab = b.dataset.t; render(true); A.desliza($('#view'), z > a ? 1 : -1); }); }
  $$('button', n).forEach(b => b.dataset.t === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); indica();
};
// Tema y luz del puerto según la hora
const night = matchMedia('(prefers-color-scheme: dark)');
const luz = () => { const h = new Date().getHours(), d = document.documentElement.dataset; d.theme = S.modo === 'auto' ? (night.matches ? 'oscuro' : 'claro') : S.modo; d.luz = h >= 5 && h < 8 ? 'amanecer' : h >= 8 && h < 17 ? 'dia' : h >= 17 && h < 20 ? 'tarde' : 'noche'; };
night.addEventListener('change', luz);
const render = (jumpTop) => {
  luz(); document.body.dataset.modo = tab;
  checkStreak(); top();
  pestanas();
  $('#view').innerHTML = screens[tab](); wire[tab](); 
  $$('.week p,.hoy .meter i').forEach((e, i) => A.go(e, [{ transform: e.matches('.week p') ? 'scaleY(0)' : 'scaleX(0)', transformOrigin: 'left bottom' }, { transform: 'none', transformOrigin: 'left bottom' }], { duration: 520, delay: i * 40, fill: 'backwards' }));
  if (jumpTop) window.scrollTo(0, 0);
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && stage.hidden && $('#sheet').hidden && tab === 'ruta') render(); });
render();
if (!S.intro) bienvenida();
try { sessionStorage.removeItem('cruce:rescate'); } catch {}
window.__cruce = { get S() { return S; }, get R() { return R; }, get WORDS() { return WORDS; }, get CURSO() { return CURSO; }, lesson };
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
}
