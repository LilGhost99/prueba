/* Cruce: motor de lecciones, racha, repaso y casos. Sin dependencias. */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (t) => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const take = (a, n) => mix(a).slice(0, n);
const { ic, bot, deco } = D;

/* ---------- datos ---------- */
const WORDS = CURSO.flatMap((u, ui) => u.terms.map((t, i) => ({ id: u.id + ':' + i, ui, en: t[0], es: t[1], def: t[2], s: t[3], ss: t[4] })));
const byId = Object.fromEntries(WORDS.map(w => [w.id, w]));
const STOPS = [
  ['caja', 'Palabras 1'], ['caja', 'Palabras 2'], ['caja', 'Palabras 3'],
  ['frase', 'Frases'], ['foco', 'Cómo funciona'], ['chat', 'Conversación'], ['sello', 'Examen']
];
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
const KEY = 'cruce:v1';
const fresh = () => ({ xp: 0, days: {}, streak: 0, best: 0, last: '', shields: 1, done: {}, skip: 0, words: {}, miss: [], goal: 30, sfx: true, tap: true, tema: 'oscuro', mic: true, reto: '', casos: 0, sprint: 0 });
let S = fresh();
try { S = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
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
let voice = null;
const pickVoice = () => { const v = window.speechSynthesis?.getVoices() || []; voice = v.find(x => /en[-_]US/i.test(x.lang) && /Samantha|Ava|Allison|Google US|Aria|Jenny/i.test(x.name)) || v.find(x => /en[-_]US/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null; };
pickVoice(); if (window.speechSynthesis) speechSynthesis.onvoiceschanged = pickVoice;
const say = (t, slow) => {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; if (voice) u.voice = voice; u.rate = slow ? .55 : .92; speechSynthesis.speak(u);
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
const norm = (t) => { t = t.toLowerCase().replace(/[’`´]/g, "'"); for (const [a, b] of FULL) t = t.replace(a, b); return t.replace(/-/g, ' ').replace(/[^a-z0-9%$. ]/g, '').replace(/\.(?!\d)/g, '').replace(/\s+/g, ' ').trim(); };
const dist = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; };
const close = (got, want) => { const c = (t) => norm(t).replace(/^(to|the|a|an) /, ''); const a = c(got), b = c(want); if (a === b) return 2; return a && dist(a, b) <= (b.length > 24 ? 2 : b.length > 5 ? 1 : 0) ? 1 : 0; };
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
const enSay = (t) => { if (S.tap) say(t.replace(/[.,?]$/, '')); };
const lesson = (ui, n) => {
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
  const U = uis.map(i => CURSO[i]), W = take(WORDS.filter(w => uis.includes(w.ui)), 9);
  return mix([...take(U.flatMap(u => u.quiz), 3).map(mk.quiz), ...take(U.flatMap(u => u.fix), 3).map(mk.fix), mk.es2en(W[0]), mk.es2en(W[1]), mk.def(W[2]), mk.listen(W[3]), mk.listen(W[4]), mk.build(W[5]), mk.build(W[6]), mk.type(W[7]), mk.dict(W[8])]).slice(0, n);
};
const review = (ids) => {
  const ws = ids.map(i => byId[i]);
  const q = ws.map(w => { const b = S.words[w.id]?.b || 0; return mk[b < 2 ? take(['en2es', 'es2en', 'listen'], 1)[0] : b < 4 ? take(['def', 'build', 'type', 'es2en'], 1)[0] : take(['type', 'dict', 'speak', 'build'], 1)[0]](w); });
  if (ws.length >= 4) q.splice(4, 0, mk.pairs(take(ws, Math.min(5, ws.length))));
  return q;
};

/* ---------- escenario ---------- */
const stage = $('#stage');
let stageY = 0, R = null; // sesión en curso
const start = (o) => { R = { i: 0, good: 0, bad: 0, combo: 0, total: 0, ...o, q: [...o.q] }; R.total = R.q.length; stage.hidden = false; document.body.dataset.modo = 'leccion'; stageY = scrollY; $('#view').hidden = $('#top').hidden = $('#tabs').hidden = true; document.body.style.overflow = 'hidden'; $$('body>header,body>main,body>nav').forEach(e => e.inert = true); next(); };
const quit = () => { window.speechSynthesis?.cancel(); R?.stop?.(); R = null; stage.hidden = true; stage.innerHTML = ''; document.body.style.overflow = ''; $$('body>header,body>main,body>nav').forEach(e => e.inert = false); $('#view').hidden = $('#top').hidden = $('#tabs').hidden = false; render(); window.scrollTo(0, stageY); };
const frame = (body, foot, pct = R.i / R.q.length) => {
  stage.onpointermove = stage.onpointerup = stage.onpointercancel = null;
  stage.innerHTML = `<div class="bar"><button id="close" aria-label="Salir">${ic.x}</button><div class="meter"><i style="width:${Math.round(pct * 100)}%"></i></div><strong>${R.clock ?? (R.combo > 2 ? 'x' + R.combo : '')}</strong></div>
  <div class="body"><div>${body}</div></div><div class="foot"><div>${foot}</div></div>`;
  $('#close').onclick = () => {
    if (R.i < 2 || R.over) return quit();
    const f = $('.foot'); if ($('#leave')) return;
    const cls = f.className, old = f.firstChild, ask = document.createElement('div');
    ask.innerHTML = '<h3>¿Te sales?</h3><p>Pierdes lo que llevas de esta lección.</p><button class="btn" id="stay">Seguir</button><button class="link" id="leave">Salir</button>';
    old.replaceWith(ask); f.className = 'foot';
    $('#leave').onclick = quit; $('#stay').onclick = () => { ask.replaceWith(old); f.className = cls; };
  };
  $$('[data-say]', stage).forEach(b => b.onclick = () => say(b.dataset.say, b.dataset.slow));
};
const sayBtn = (t, slow) => `<button class="say" data-say="${esc(t)}" ${slow ? 'data-slow="1"' : ''} aria-label="${slow ? 'Escuchar lento' : 'Escuchar'}">${slow ? 'Lento' : ic.voz}</button>`;
const ask = (x) => `<h2>${esc(x.h)}</h2>` + (x.audio ? `<div class="listen">${sayBtn(x.audio)}${sayBtn(x.audio, 1)}</div>` : '')
  + (x.big ? `<p class="big">${x.say && canSay() ? sayBtn(x.say) : ''}<span>${esc(x.big)}</span></p>` : '')
  + (x.phrase ? `<p class="phrase">${esc(x.phrase).replace('___', '<span aria-label="espacio">______</span>')}</p>` : '');

const next = () => {
  if (!R) return;
  if (R.i >= R.q.length) return finish();
  const x = R.q[R.i];
  R.lock = R.slip = false; R.reveal = null;
  views[x.k](x);
  { if (x.audio) say(x.audio); else if (x.say && x.k === 'pick' && x.big) say(x.say); else if (x.k === 'card') say(x.w.en); }
  $('.body').scrollTop = 0;
};
const count = (x) => { R.bad++; R.combo = 0; if (x.w && !x.retry) { grade(x.w, false); S.miss = [x.w, ...S.miss.filter(m => m !== x.w)].slice(0, 40); } };
const upd = () => { const c = $('#chk'); if (c) c.disabled = !R.ready(); };
const arm = (ready, check) => { R.ready = ready; R.check = () => { if (!R.lock && ready()) check(); }; if ($('#chk')) $('#chk').onclick = R.check; upd(); };
// Te equivocaste: todo se queda como lo dejaste para que lo corrijas. En examen y contrarreloj no hay segunda vuelta.
const miss = (x, html) => {
  if (R.exam || R.sprint) { R.reveal?.(); return settle(false, x); }
  if (!R.slip) { count(x); R.slip = true; save(); }
  ding(false);
  const f = $('.foot'); f.className = 'foot no';
  f.firstChild.innerHTML = `<h3>Casi. Corrígelo aquí mismo</h3><p role="status">${html}</p><div class="two"><button class="btn sec" id="show">Ver respuesta</button><button class="btn" id="chk">Revisar</button></div>`;
  $('#chk').onclick = R.check; upd();
  $('#show').onclick = () => { R.reveal?.(); settle(false, x); };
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
  const show = x.k === 'type' || x.k === 'build' || x.k === 'speak' || !ok;
  f.firstChild.innerHTML = `<h3>${ok && R.slip ? 'Ahora sí' : ok ? take(['¡Eso!', 'Muy bien', 'Así se dice', 'Correcto'], 1)[0] : 'La respuesta es:'}</h3>${show && x.a ? `<p><b>${esc(x.a)}</b></p>` : ''}${note ? `<p>${esc(note)}</p>` : ''}${x.why ? `<p>${esc(x.why)}</p>` : ''}<button class="btn" id="go">Continuar</button>`;
  $('#go').onclick = () => { R.i++; next(); };
  $('#go').focus({ preventScroll: true });
  if (x.k !== 'speak') { const t = x.after || (x.k !== 'pick' ? x.a : ''); if (t && !x.audio) say(t); }
};

const calm = matchMedia('(prefers-reduced-motion: reduce)');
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
  B.forEach(b => b.onclick = () => { if (R.lock) return; sel = b; B.forEach(q => q.setAttribute('aria-pressed', q === b)); if (R.sprint) return R.check(); if (x.en) enSay(b.textContent); upd(); });
};
const views = {
  card({ w }) {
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
    frame(ask(x) + `<input type="text" id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="en" enterkeyhint="done" aria-label="Tu respuesta en inglés" placeholder="Escribe en inglés">`, '<button class="btn" id="chk" disabled>Revisar</button>');
    const a = $('#ans');
    arm(() => a.value.trim(), () => {
      const c = close(a.value, x.a);
      if (c) { a.disabled = true; return settle(true, x, c === 1 ? 'Te la valgo, pero revisa cómo se escribe.' : ''); }
      const W = x.a.split(' '), G = a.value.trim().split(/\s+/);
      let tip;
      if (W.length > 3) { const k = inOrder(G.map(norm), W.map(norm)); tip = `<span class="diff">${G.map((g, i) => `<span class="${k.has(i) ? '' : 'bad'}">${esc(g)}</span>`).join(' ')}</span>${k.size === G.length ? `Vas bien. ${W.length - G.length === 1 ? 'Te falta 1 palabra.' : `Te faltan ${W.length - G.length} palabras.`}` : 'Revisa lo subrayado.'}`; }
      else tip = `${W.length > 1 ? `Son ${W.length} palabras. ` : ''}Empieza con "${esc(W[0] === 'to' && W[1] ? 'to ' + W[1][0] : x.a[0])}" y lleva ${x.a.replace(/[^a-z]/gi, '').length} letras.`;
      miss(x, tip); if (!R.lock) a.focus({ preventScroll: true });
    });
    a.oninput = upd;
    a.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); R.check(); } };
    a.focus({ preventScroll: true });
  },
  build(x) {
    frame(ask(x) + `<div class="line" role="group" aria-label="Tu frase"></div><div class="bank">${x.t.map((t, i) => `<span class="slot"><button class="tile" data-i="${i}">${esc(t)}</button></span>`).join('')}</div>${S.xp < 60 ? '<p class="mut tip">Toca una palabra o arrástrala a su lugar.</p>' : ''}`, '<button class="btn" id="chk" disabled>Revisar</button>');
    if (x.t.length > 11) $('.body>div').classList.add('largo');
    const line = $('.line'), slots = $$('.slot'), tiles = $$('.tile'), ans = x.a.split(' ');
    slots.forEach(s => { s.style.width = s.offsetWidth + 'px'; s.style.height = s.offsetHeight + 'px'; });
    const inLine = () => $$('.tile', line);
    const flip = (fn) => { const E = tiles.filter(t => !t.classList.contains('lift')), a = E.map(t => t.getBoundingClientRect()); fn(); if (calm.matches) return; E.forEach((t, i) => { const b = t.getBoundingClientRect(), dx = a[i].left - b.left, dy = a[i].top - b.top; if (dx || dy) t.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2,.8,.2,1)' }); }); };
    const clean = () => { tiles.forEach(t => t.classList.remove('bad')); upd(); };
    const home = t => slots[t.dataset.i].append(t);
    arm(() => line.querySelector('.tile'), () => {
      const p = inLine(), got = p.map(t => norm(t.textContent));
      if (norm(p.map(t => t.textContent).join(' ')) === norm(x.a)) { p.forEach(t => t.classList.add('good')); return settle(true, x); }
      const k = inOrder(got, ans.map(norm)), bad = p.length - k.size, left = ans.length - p.length;
      p.forEach((t, i) => t.classList.toggle('bad', !k.has(i)));
      miss(x, bad ? `${bad === 1 ? 'La palabra marcada no va ahí.' : 'Las palabras marcadas no van ahí.'} Muévelas o cámbialas.`.replace('Muévelas o cámbialas', bad === 1 ? 'Muévela o cámbiala' : 'Muévelas o cámbialas') : `Vas bien. ${left === 1 ? 'Te falta 1 palabra.' : `Te faltan ${left} palabras.`}`);
    });
    // Arrastre: la original se queda quieta (invisible), "ghost" sigue al dedo y "hole" aparta el lugar.
    let g = null, dragged = false;
    const drop = (keep) => {
      const { t, ghost, hole } = g, from = ghost.getBoundingClientRect(); g = null; dragged = true; setTimeout(() => { dragged = false; }, 60);
      flip(() => { if (keep) hole.isConnected ? line.insertBefore(t, hole) : home(t); hole.remove(); });
      ghost.remove(); t.classList.remove('lift');
      const to = t.getBoundingClientRect();
      if (!calm.matches) t.animate([{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px) rotate(-3deg)` }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2,.8,.2,1)' });
      clean();
    };
    // El toque se atiende al levantar el dedo; click queda para teclado y lectores de pantalla.
    let tapped = 0;
    const tap = t => { if (R.lock) return; flip(() => t.parentNode === line ? home(t) : line.append(t)); clean(); enSay(t.textContent); };
    tiles.forEach(t => {
      t.onpointerdown = e => { if (R.lock || e.button || g) return; const b = t.getBoundingClientRect(); g = { t, id: e.pointerId, x: e.clientX, y: e.clientY, dx: e.clientX - b.left, dy: e.clientY - b.top, w: b.width, h: b.height }; };
      t.onclick = () => { if (!dragged && !tapped) tap(t); };
      t.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d || R.lock || t.parentNode !== line) return; e.preventDefault(); const p = inLine(), i = p.indexOf(t), o = p[i + d]; if (!o) return; flip(() => line.insertBefore(d < 0 ? t : o, d < 0 ? o : t)); t.focus(); clean(); };
    });
    stage.onpointermove = e => {
      if (!g || e.pointerId !== g.id) return;
      if (!g.ghost) {
        if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6) return;
        g.ghost = g.t.cloneNode(true); g.ghost.className = 'tile ghost'; g.ghost.style.width = g.w + 'px'; stage.append(g.ghost);
        g.hole = document.createElement('i'); g.hole.className = 'hole'; g.hole.style.cssText = `width:${g.w}px;height:${g.h}px`;
        if (g.t.parentNode === line) line.insertBefore(g.hole, g.t);
        g.t.classList.add('lift'); g.t.classList.remove('bad');
      }
      g.ghost.style.transform = `translate(${e.clientX - g.dx}px,${e.clientY - g.dy}px) rotate(-3deg) scale(1.06)`;
      const L = line.getBoundingClientRect(), px = e.clientX - L.left, py = e.clientY - L.top;
      if (py < -32 || py > L.height + 24) { if (g.hole.isConnected) flip(() => g.hole.remove()); return; }
      const b = inLine().filter(t => t !== g.t).find(t => py < t.offsetTop || (py <= t.offsetTop + t.offsetHeight + 4 && px < t.offsetLeft + t.offsetWidth / 2)) || null;
      if (g.hole.isConnected && g.before === b) return;
      g.before = b; flip(() => line.insertBefore(g.hole, b));
    };
    stage.onpointerup = e => { if (!g || e.pointerId !== g.id) return; if (!g.ghost) { const t = g.t; g = null; clearTimeout(tapped); tapped = setTimeout(() => { tapped = 0; }, 400); return tap(t); } const t = g.t, w = t.textContent; drop(true); if (t.parentNode === line) enSay(w); };
    stage.onpointercancel = e => { if (!g || e.pointerId !== g.id) return; g.ghost ? drop(false) : g = null; };
  },
  pairs(x) {
    frame(`<h2>${x.h}</h2><div class="pairs"></div>`, '<p class="mut">Toca una en inglés y su significado</p>');
    const L = mix(x.ws), Q = mix(x.ws), box = $('.pairs'); let sel = null, left = x.ws.length, slip = 0;
    box.innerHTML = L.map((w, i) => `<button class="opt" data-l="en" data-i="${w.id}">${esc(w.en)}</button><button class="opt" data-l="es" data-i="${Q[i].id}">${esc(Q[i].es)}</button>`).join('');
    $$('.opt', box).forEach(b => b.onclick = () => {
      if (b.classList.contains('gone')) return;
      if (b.dataset.l === 'en') say(b.textContent);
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
    frame(`<h2>${esc(x.h)}</h2>${x.html}<p class="phrase">${esc(x.phrase)}</p><label class="money">$<input type="text" id="ans" inputmode="decimal" autocomplete="off" aria-label="Tu respuesta en dólares" placeholder="0.00"></label>`, '<button class="btn" id="chk" disabled>Revisar</button>');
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
  $('.fin').innerHTML = `${bot(pass ? (pct === 100 ? 'wow' : 'feliz') : 'triste')}<h2>${esc(pass ? R.title : 'Te faltó poquito')}</h2>
    <p>${pass ? (R.text || (S.streak > was ? `Racha de ${S.streak} ${S.streak === 1 ? 'día' : 'días'}. Mañana seguimos.` : goal ? 'Cumpliste tu meta de hoy.' : 'Listo, un tramo más.')) : 'Necesitas 80% para pasar. Repasa y vuelve a intentarlo.'}</p>
    <div class="nums"><div><b>+${R.good || !R.sprint ? xp : 0}</b><span>puntos</span></div><div><b>${R.sprint ? R.good : pct + '%'}</b><span>${R.sprint ? 'aciertos' : 'a la primera'}</span></div><div><b>${S.streak}</b><span>${S.streak === 1 ? 'día' : 'días'} de racha</span></div></div>`;
  $('#go').onclick = quit; $('#go').focus({ preventScroll: true });
};

/* ---------- avance ---------- */
const lid = (ui, n) => CURSO[ui].id + '-' + n;
const open = (ui) => ui === 0 || ui <= S.skip || !!S.done[lid(ui - 1, 6)];
const can = (ui, n) => open(ui) && (n === 0 || !!S.done[lid(ui, n - 1)] || !!S.done[lid(ui, n)]);
const here = () => { for (let u = Math.min(S.skip, CURSO.length - 1); u < CURSO.length; u++) for (let n = 0; n < 7; n++) if (!S.done[lid(u, n)]) return [u, n]; for (let u = 0; u < CURSO.length; u++) for (let n = 0; n < 7; n++) if (!S.done[lid(u, n)]) return [u, n]; return null; };
const play = (ui, n) => start({ q: lesson(ui, n), exam: n === 6, xp: n === 6 ? 25 : 10, title: n === 6 ? `${CURSO[ui].place}: sello conseguido` : 'Tramo completo', win: p => { S.done[lid(ui, n)] = Math.max(1, p, S.done[lid(ui, n)] || 0); } });
const jump = (ui) => start({ q: exam([...Array(ui).keys()], 15), exam: true, xp: 25, title: `Saltaste a ${CURSO[ui].place}`, text: 'Lo anterior sigue abierto por si quieres repasarlo.', win: () => { S.skip = Math.max(S.skip, ui); } });

/* ---------- hojas ---------- */
let opener;
const sheet = (html) => { opener = document.activeElement; const s = $('#sheet'); s.innerHTML = `<div role="dialog" aria-modal="true" tabindex="-1">${html}</div>`; s.hidden = false; s.onclick = e => { if (e.target === s) closeSheet(); }; $$('[data-say]', s).forEach(b => b.onclick = () => say(b.dataset.say)); s.firstChild.focus(); };
const closeSheet = () => { $('#sheet').hidden = true; window.speechSynthesis?.cancel(); opener?.isConnected && opener.focus(); };
const guide = (ui) => { const u = CURSO[ui]; sheet(`<div><h2>${esc(u.en)}</h2><p class="mut">Apuntes de ${esc(u.place)}. Primero léelo en inglés.</p></div>` + u.guide.map(g => `<section><h3>${esc(g[0])}</h3><p>${esc(g[1])}</p><div class="hear">${sayBtn(g[1])}<details><summary>Ver en español</summary><p>${esc(g[2])}</p></details></div></section>`).join('') + '<button class="btn" id="ok">Listo</button>'); $('#ok').onclick = closeSheet; };

/* ---------- pantallas ---------- */
let tab = 'ruta';
const TABS = [['ruta', 'Ruta'], ['repaso', 'Repaso'], ['casos', 'Casos'], ['palabras', 'Palabras'], ['yo', 'Avance']];
const PTS = [50, 28, 40, 66, 74, 52, 34], GAP = 112;
const DEC = [['nopal', 'cajas'], ['fabrica', 'nopal'], ['cajas', 'fabrica'], ['nopal', 'grua'], ['fabrica', 'cajas'], ['cajas', 'nopal'], ['grua', 'cajas'], ['nopal', 'fabrica'], ['cajas', 'pino'], ['pino', 'grua'], ['fabrica', 'pino'], ['pino', 'cajas']];

const screens = {
  ruta() {
    const h = here(), t = S.days[key()] || 0, n = Math.floor(new Date(key() + 'T12:00') / 864e5), first = Math.floor(new Date('2026-12-30T12:00') / 864e5);
    const r = RETOS[((n - first) % RETOS.length + RETOS.length) % RETOS.length], did = S.reto === key();
    const mon = (new Date().getDay() + 6) % 7, wk = [...'LMMJVSD'].map((l, i) => { const k = plus(i - mon); return { l, k, on: !!S.days[k] }; });
    const pts = PTS.map((x, i) => [x, 72 + i * GAP]), H = 72 + 6 * GAP + 80;
    const d = `M50 0` + pts.map(([x, y], i) => { const [px, py] = i ? pts[i - 1] : [50, 0], m = (y - py) / 2; return `C${px} ${py + m} ${x} ${y - m} ${x} ${y}`; }).join('') + `C${pts[6][0]} ${H - 40} 50 ${H - 40} 50 ${H}`;
    return `<section class="hero"><div class="cap"><h1>${h ? (S.xp ? 'Sigue rumbo a Chicago' : 'De Pachuca a Chicago, en inglés') : 'Llegaste a Chicago'}</h1></div>
      <div class="glass"><div class="hd"><small>${h ? `${esc(CURSO[h[0]].place)}, ${STOPS[h[1]][1].toLowerCase()}` : 'Ruta completa'}</small><small>${t >= S.goal ? 'Meta cumplida' : 'Hoy'}: <b>${t} de ${S.goal}</b></small><h2>${h ? esc(CURSO[h[0]].title) : 'A repasar'}</h2></div>
      <div class="sem" role="img" aria-label="Días practicados esta semana: ${wk.filter(w => w.on).length}">${wk.map(w => `<i class="${w.on ? 'on' : ''} ${w.k === key() ? 'hoy' : ''}">${w.on ? ic.ok : w.l}</i>`).join('')}</div>
      <button class="btn dark" id="cont">${h ? (S.xp ? 'Continuar' : 'Empezar') : 'Repasar'}</button></div></section>
      <section class="reto"><h2>Reto del día</h2><p>${esc(r[0])}</p>${did ? '<p><b>Ya lo hiciste. Mañana hay otro.</b></p>' : '<button class="btn" id="reto">Traducirlo</button>'}</section>
      <div class="cinta" aria-hidden="true"><p>${[1, 2].map(() => CURSO[h ? h[0] : 11].terms.map(t => `<span>${esc(t[0])}</span>`).join('')).join('')}</p></div>`
      + CURSO.map((u, ui) => {
        const ok = open(ui);
        return (ui === 6 ? `<div class="river">${D.river}</div>` : '') + `<section class="unit c${ui % 5} ${ok ? '' : 'locked'}"><div class="sign"><h2>${esc(u.title)}</h2><p>${esc(u.place)}, nivel ${u.level}</p>${ok ? `<button data-guide="${ui}">Apuntes</button>` : `<button data-jump="${ui}">Saltar aquí</button>`}</div>
        <div class="path" style="height:${H}px"><svg class="way" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="var(--edge)" stroke-width="60" vector-effect="non-scaling-stroke"/><path d="${d}" fill="none" stroke="var(--rd)" stroke-width="56" vector-effect="non-scaling-stroke"/><path d="${d}" fill="none" stroke="#EABF4B" stroke-width="4" stroke-dasharray="20 16" vector-effect="non-scaling-stroke"/></svg>
        <div style="position:absolute;left:4%;top:${70 + 3 * GAP - 40}px">${deco[DEC[ui][0]]}</div><div style="position:absolute;right:5%;top:${72 + 5 * GAP - 40}px">${deco[DEC[ui][1]]}</div>
        ${STOPS.map(([k, name], i) => { const [x, y] = pts[i], done = S.done[lid(ui, i)], c = can(ui, i), now = h && h[0] === ui && h[1] === i, right = x < 51;
          return `<button class="stop ${done ? 'done' : c ? '' : 'off'} ${now ? 'now' : ''}" style="left:${x}%;top:${y}px" data-play="${ui},${i}" ${c ? '' : 'disabled'} aria-label="${name}, ${esc(u.title)}${done ? ', hecho' : c ? '' : ', bloqueado'}">${done ? ic.ok : c ? ic[k] : ic.candado}</button><span class="tag ${now ? 'now' : ''}" aria-hidden="true" style="top:${y}px;${right ? `left:calc(${x}% + 56px)` : `right:calc(${100 - x}% + 56px)`}">${name}</span>`; }).join('')}</div></section>`;
      }).join('');
  },
  repaso() {
    const d = due().length, seen = Object.keys(S.words).length, row = (id, i, b, s, n, off) => `<button class="row ${id === 'r1' ? 'main' : ''}" id="${id}" ${off ? 'disabled style="opacity:.55"' : ''}><span class="ic">${ic[i]}</span><span><b>${b}</b><small class="mut">${s}</small></span><em>${n}</em></button>`;
    return `<div class="cap"><h1>${d ? `Te tocan ${d} ${d === 1 ? 'palabra' : 'palabras'} hoy` : seen ? 'Vas al corriente' : 'Aquí vas a repasar'}</h1>
      <p>${seen ? 'Cada palabra regresa justo cuando la estás por olvidar: al día, a los 3, a los 7, a los 14 y a los 30 días.' : 'Haz tu primera lección en la Ruta y tus palabras aparecen aquí.'}</p></div><div class="pane"><div class="stack">
      ${row('r1', 'repaso', 'Repaso del día', 'Lo que ya casi se te olvida', d || '', !seen)}${row('r2', 'error', 'Mis errores', 'Hasta que salgan bien', S.miss.length || '', !S.miss.length)}
      ${row('r3', 'reloj', 'Contrarreloj', 'Todas las que puedas en 60 segundos', S.sprint || '', seen < 4)}${row('r4', 'voz', 'Puro oído', 'Escucha y escribe', '', seen < 4 || !canSay())}
      ${SR ? row('r5', 'mic', 'Pronunciación', 'Di frases y revisa si se te entiende', '', seen < 4 || !canMic()) : ''}</div></div>`;
  },
  casos() {
    return `<div class="cap"><h1>¿Cuánto cuesta ponerlo en Estados Unidos?</h1><p>Cada caso es un embarque distinto. Lees los datos en inglés y calculas arancel, cuotas y costo final, como lo haría un importador.</p></div><div class="pane">
      <button class="btn" id="caso">Nuevo caso</button>
      <div class="nums"><div><b>${S.casos}</b><span>resueltos</span></div><div><b class="sm">0.3464%</b><span>MPF</span></div><div><b class="sm">0.125%</b><span>HMF, solo barco</span></div></div>
      <div class="card"><h2>La receta</h2><dl class="facts"><div><dt>Customs value</dt><dd>piezas × precio</dd></div><div><dt>Duty</dt><dd>valor × tasa</dd></div><div><dt>MPF</dt><dd>mín. $34.58, máx. $670.86</dd></div><div><dt>HMF</dt><dd>solo si va por barco</dd></div><div><dt>Landed cost</dt><dd>todo sumado</dd></div></dl>
      <small class="mut">Mínimo y máximo del MPF vigentes del 1 de octubre de 2026 al 30 de septiembre de 2027. Los productos y sus tasas son inventados para practicar.</small></div></div>`;
  },
  palabras() {
    return `<div class="cap"><h1>${WORDS.length} palabras del comercio</h1></div><div class="pane"><div class="filters"><input type="search" id="q" placeholder="Busca en inglés o español" aria-label="Buscar palabra"><select id="fu" aria-label="Unidad"><option value="">Todas las unidades</option>${CURSO.map((u, i) => `<option value="${i}">${esc(u.title)}</option>`).join('')}</select><select id="fs" aria-label="Estado"><option value="">Todas</option><option value="1">Las que ya vi</option><option value="2">Las que me cuestan</option></select></div><ul class="words" id="list"></ul></div>`;
  },
  yo() {
    const W = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return [d, S.days[key(d)] || 0]; }), max = Math.max(S.goal, ...W.map(w => w[1]));
    const known = Object.values(S.words).filter(w => w.b >= 3).length;
    return `<div class="cap"><h1>Tu avance</h1></div><div class="pane"><div class="nums"><div><b>${S.streak}</b><span>días de racha</span></div><div><b>${known}</b><span>palabras firmes</span></div><div><b class="${S.xp > 999 ? 'md' : ''}">${S.xp}</b><span>puntos</span></div></div>
      <p>Tu mejor racha: ${S.best} ${S.best === 1 ? 'día' : 'días'}. Comodines: ${S.shields}. Cada uno salva un día que faltes; ganas otro cada 7 días seguidos.</p>
      <h2>Esta semana</h2><div class="week">${W.map(([d, v]) => `<div><span>${v || ''}</span><p style="height:${100 * v / max}%"></p><span>${'dlmmjvs'[d.getDay()].toUpperCase()}</span></div>`).join('')}</div>
      <h2>Pasaporte</h2><p>Un sello por cada examen aprobado.</p><div class="roja"><div class="pass"><h3>De Pachuca a Chicago</h3><p>${CURSO.filter((u, i) => S.done[lid(i, 6)]).length} de ${CURSO.length} sellos</p><ul>${CURSO.map((u, i) => `<li><i class="${S.done[lid(i, 6)] ? 'on' : ''}">${S.done[lid(i, 6)] ? ic.ok : ''}</i>${esc(u.place.split(',')[0])}</li>`).join('')}</ul></div></div>
      <div class="card"><h2>Ajustes</h2>
        <div class="set"><label for="goal">Meta diaria</label><select id="goal">${[[15, 'Leve, 15'], [30, 'Normal, 30'], [50, 'Fuerte, 50'], [80, 'Con todo, 80']].map(([v, n]) => `<option value="${v}" ${S.goal === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div class="set"><label for="tema">Tema</label><select id="tema"><option value="oscuro" ${S.tema === 'oscuro' ? 'selected' : ''}>Oscuro</option><option value="claro" ${S.tema === 'claro' ? 'selected' : ''}>Claro</option></select></div>
        <div class="set"><label for="tap">Decir la palabra al tocarla</label><input type="checkbox" id="tap" ${S.tap ? 'checked' : ''}></div>
        <div class="set"><label for="sfx">Sonidos</label><input type="checkbox" id="sfx" ${S.sfx ? 'checked' : ''}></div>
        ${SR ? `<div class="set"><label for="mic">Ejercicios de hablar</label><input type="checkbox" id="mic" ${S.mic ? 'checked' : ''}></div>` : ''}</div>
      <div class="card"><h2>Respaldo</h2><p>Tu avance se guarda en este teléfono. Copia el código para pasarlo a otro o por si borras el navegador.</p><button class="btn sec" id="copy">Copiar mi código</button><label for="code">Pegar un código</label><textarea id="code" rows="2" autocomplete="off"></textarea><button class="btn sec" id="load">Recuperar avance</button><p id="msg" role="status"></p></div>
      <div class="card"><h2>Datos y fuentes</h2><p>Reglas de Estados Unidos revisadas el ${FUENTES.fecha}. ${esc(FUENTES.nota)}</p>${FUENTES.links.map(l => `<a href="${l[1]}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join('')}</div></div>`;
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

/* ---------- eventos ---------- */
const wire = {
  ruta() {
    const h = here();
    $('#cont').onclick = () => h ? play(...h) : (tab = 'repaso', render());
    if ($('#reto')) $('#reto').onclick = () => { const p = $('.reto p').textContent, r = RETOS.find(x => x[0] === p); start({ q: [mk.order(r[0], r[1])], xp: 15, title: 'Reto del día resuelto', win: () => { S.reto = key(); } }); };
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
      const more = () => take(seen, 12).map(i => mk[Math.random() < .5 ? 'en2es' : 'es2en'](byId[i])).map(x => ({ ...x, say: '' }));
      const end = Date.now() + 60000;
      const t = setInterval(() => { if (!R?.sprint) return clearInterval(t); const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); R.clock = s; const c = $('.bar strong'); if (c) c.textContent = s; if (!s && !R.over) finish(); }, 250);
      start({ q: more(), more, sprint: true, clock: 60, stop: () => clearInterval(t), title: 'Se acabó el tiempo', text: 'Tu marca queda guardada en Repaso.', win: () => { S.sprint = Math.max(S.sprint, R.good); } });
    });
  },
  casos() { $('#caso').onclick = newCase; },
  palabras() {
    const draw = () => {
      const f = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), q = f($('#q').value.trim()), u = $('#fu').value, s = $('#fs').value;
      const L = WORDS.filter(w => (!q || f(w.en + ' ' + w.es).includes(q)) && (u === '' || w.ui === +u) && (!s || (s === '1' ? S.words[w.id] : S.miss.includes(w.id))));
      $('#list').innerHTML = L.map(w => `<li>${sayBtn(w.en)}<div><b>${esc(w.en)}</b><p>${esc(w.es)}</p><small class="mut">${esc(w.s)}</small></div><span class="lv" role="img" aria-label="Dominio ${S.words[w.id]?.b || 0} de 5">${[1, 2, 3, 4, 5].map(n => `<i class="${(S.words[w.id]?.b || 0) >= n ? 'on' : ''}"></i>`).join('')}</span></li>`).join('') || '<li style="display:block">No hay palabras con ese filtro.</li>';
    };
    $('#q').oninput = $('#fu').onchange = $('#fs').onchange = draw; draw();
    $('#list').onclick = e => { const b = e.target.closest('[data-say]'); if (b) say(b.dataset.say); };
  },
  yo() {
    $('#goal').onchange = e => { S.goal = +e.target.value; save(); top(); };
    $('#tap').onchange = e => { S.tap = e.target.checked; save(); };
    $('#tema').onchange = e => { S.tema = e.target.value; save(); luz(); };
    $('#sfx').onchange = e => { S.sfx = e.target.checked; save(); };
    if ($('#mic')) $('#mic').onchange = e => { S.mic = e.target.checked; micDead = false; save(); };
    const msg = t => $('#msg').textContent = t;
    $('#copy').onclick = async () => { const c = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); try { await navigator.clipboard.writeText(c); msg('Código copiado. Guárdalo en tus notas.'); } catch { $('#code').value = c; $('#code').select(); msg('Cópialo de aquí arriba.'); } };
    $('#load').onclick = () => { try { const n = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))); if (typeof n.xp !== 'number' || typeof n.words !== 'object' || typeof n.done !== 'object') throw 0; S = { ...fresh(), ...n }; S.words = Object.fromEntries(Object.entries(S.words).filter(([i]) => byId[i])); save(); render(); $('#msg').textContent = 'Avance recuperado.'; } catch { msg('Ese código no sirve. Revisa que esté completo.'); } };
  }
};
const top = () => { $('#top').innerHTML = `<div><b>Cruce</b><span title="Racha">${ic.fuego}${S.streak}</span><span title="Puntos">${ic.xp}${S.xp}</span></div>`; };
const luz = () => { document.documentElement.dataset.theme = S.tema; const h = new Date().getHours(), l = h >= 5 && h < 8 ? 'amanecer' : h >= 8 && h < 17 ? 'dia' : h >= 17 && h < 20 ? 'tarde' : 'noche', el = $('#scene'); if (el.dataset.l === l) return; el.dataset.l = document.documentElement.dataset.luz = l; el.innerHTML = D.scene(l); };
const render = (jumpTop) => {
  luz(); document.body.dataset.modo = tab;
  checkStreak(); top();
  $('#tabs').innerHTML = TABS.map(([k, n]) => `<button data-t="${k}" ${tab === k ? 'aria-current="page"' : ''}><span>${ic[k]}</span>${n}</button>`).join('');
  $$('#tabs button').forEach(b => b.onclick = () => { tab = b.dataset.t; render(true); });
  $('#view').innerHTML = screens[tab](); wire[tab]();
  if (jumpTop) window.scrollTo(0, 0);
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && stage.hidden && $('#sheet').hidden && tab === 'ruta') render(); });
render();
window.__cruce = { get S() { return S; }, get R() { return R; }, WORDS, lesson };
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
