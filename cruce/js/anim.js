/* Movimiento. Todo respeta "reducir movimiento" y se puede interrumpir: cada animación parte de donde va, no del inicio. */
window.A = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), fino = matchMedia('(hover: hover) and (pointer: fine)');
  const REBOTE = 'cubic-bezier(.3,1.5,.5,1)', SUAVE = 'cubic-bezier(.2,.8,.2,1)';
  const go = (e, k, o) => e && !calm.matches && e.animate ? e.animate(k, { easing: SUAVE, duration: 300, ...o }) : null;

  // Números que cuentan
  const cuenta = (e, from, to, suf = '', pre = '') => {
    if (!e) return; clearTimeout(e._c);
    if (calm.matches || from === to) { e.textContent = pre + to + suf; return; }
    const t0 = performance.now(), D = 700;
    const paso = () => { const p = Math.min(1, (performance.now() - t0) / D), v = 1 - (1 - p) ** 3; e.textContent = pre + Math.round(from + (to - from) * v) + suf; if (p < 1 && e.isConnected) e._c = setTimeout(paso, 16); };
    paso();
  };
  // Dirección: 1 avanza (entra por la derecha), -1 regresa
  const desliza = (e, dir = 1, px = 48) => go(e, [{ transform: `translateX(${dir * px}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340 });
  const sacude = (e) => go(e, [{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
  const brinca = (e, d = 0) => go(e, [{ transform: 'scale(1)' }, { transform: 'scale(1.05)' }, { transform: 'scale(1)' }], { duration: 320, delay: d, easing: 'ease-out' });
  const escalon = (L, ms = 40) => [...L].forEach((e, i) => go(e, [{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: i * ms, fill: 'backwards', duration: 360 }));

  // Tarjeta que se abre o se cierra; si la tocas a medio camino, regresa desde ahí
  const pliega = (d, open) => {
    const c = d.querySelector('.den'), h0 = d.open ? c.getBoundingClientRect().height : 0;
    d._a?.cancel(); d.classList.toggle('abre', open); d.open = true;
    if (calm.matches) { d.open = open; return; }
    const h1 = open ? c.scrollHeight : 0; c.style.overflow = 'hidden';
    const a = d._a = c.animate([{ height: h0 + 'px', opacity: h0 ? 1 : 0 }, { height: h1 + 'px', opacity: open ? 1 : 0 }], { duration: 320, easing: SUAVE });
    if (open && !h0) escalon(c.querySelectorAll('.lec'), 32);
    a.onfinish = () => { c.style.overflow = ''; d._a = null; if (!open) d.open = false; };
  };

  // El botón crece hasta ser la pantalla
  let toque = null;
  const crece = (stage) => {
    if (!toque || Date.now() - toque.t > 1500) return go(stage, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
    const r = toque.r;
    return go(stage, [{ clipPath: `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 12px)` }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 460, easing: 'cubic-bezier(.3,.9,.3,1)' });
  };

  // Lluvia de contenedores
  const lluvia = (host, n = 28) => {
    if (calm.matches || !host.animate) return;
    const box = document.createElement('div'); box.className = 'lluvia'; box.setAttribute('aria-hidden', 'true'); host.append(box);
    for (let i = 0; i < n; i++) {
      const e = document.createElement('i'); e.className = 'k' + i % 5; e.style.left = Math.random() * 100 + '%'; box.append(e);
      const x = (Math.random() - .5) * 160, g = (Math.random() - .5) * 1080;
      e.animate([{ transform: 'translate(0,-40px) rotate(0)', opacity: 1 }, { opacity: 1, offset: .8 }, { transform: `translate(${x}px,${innerHeight + 40}px) rotate(${g}deg)`, opacity: .4 }], { duration: 1500 + Math.random() * 1300, delay: Math.random() * 500, easing: 'cubic-bezier(.3,.1,.7,1)', fill: 'both' });
    }
    setTimeout(() => box.remove(), 3600);
  };

  // Imán (botón que sigue al dedo o al cursor), luz que sigue al puntero y ojos de Don Caja
  let iman = null, luz = null, foco = null, pend = 0;
  const suelta = () => { if (iman) { iman.style.translate = ''; iman.classList.remove('iman'); iman = null; } };
  const mueve = (e) => {
    if (pend || calm.matches) return; const { clientX: x, clientY: y, target, buttons } = e;
    pend = requestAnimationFrame(() => {
      pend = 0; if (!target?.closest) return;
      if (fino.matches || buttons) {
        const b = target.closest('.btn:not(:disabled),.stopm'); if (b !== iman) suelta();
        if (b) { iman = b; b.classList.add('iman'); const w = b.offsetWidth / 2, h = b.offsetHeight / 2, r = b.getBoundingClientRect(); b.style.translate = `${Math.max(-6, Math.min(6, (x - r.left - w) / w * 6))}px ${Math.max(-4, Math.min(4, (y - r.top - h) / h * 4))}px`; }
      }
      const L = target.closest('.card,.uni,.curso,.caso,.row,.opt,.hero,.new,.prod,.btn');
      if (L !== luz) { luz?.classList.remove('ilum'); luz = L; }
      if (L) { const r = L.getBoundingClientRect(); L.classList.add('ilum'); L.style.setProperty('--sx', x - r.left + 'px'); L.style.setProperty('--sy', y - r.top + 'px'); }
      document.querySelectorAll('.don').forEach(d => { const r = d.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return; const a = x - r.left - r.width / 2, c = y - r.top - r.height / 2, m = Math.hypot(a, c) || 1, k = Math.min(1, m / 120); d.style.setProperty('--px', a / m * 5 * k + 'px'); d.style.setProperty('--py', c / m * 6 * k + 'px'); });
    });
  };
  const apaga = () => { suelta(); luz?.classList.remove('ilum'); luz = null; };
  addEventListener('pointermove', mueve, { passive: true });
  addEventListener('pointerdown', e => { const b = e.target.closest?.('button,summary'); if (b) toque = { r: b.getBoundingClientRect(), t: Date.now() }; mueve(e); }, { passive: true, capture: true });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') apaga(); else suelta(); }, { passive: true });
  addEventListener('pointercancel', apaga, { passive: true });
  document.addEventListener('pointerleave', apaga);

  // Lo que no se ve, no se anima
  const ojo = 'IntersectionObserver' in window ? new IntersectionObserver(L => L.forEach(x => x.target.classList.toggle('quieto', !x.isIntersecting))) : null;
  const vigila = (r) => { ojo?.disconnect(); r.querySelectorAll('.muelle,.barco-mio').forEach(e => ojo?.observe(e)); };

  return { calm, go, cuenta, desliza, sacude, brinca, escalon, pliega, crece, lluvia, vigila, REBOTE, SUAVE };
})();
