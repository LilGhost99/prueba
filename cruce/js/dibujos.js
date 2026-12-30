/* Dibujos en SVG: íconos, Don Caja (la mascota) y los paisajes. */
window.D = (() => {
  const i = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ic = {
    ruta: i('<path d="M8 21 10 3M16 21 14 3M12 5v2M12 11v2M12 17v2"/>'),
    repaso: i('<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>'),
    casos: i('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.500 12h.01M8.500 16.500h.01M12 16.500h3.500"/>'),
    palabras: i('<path d="M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>'),
    yo: i('<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M8 17h8"/>'),
    fuego: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffc629" d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z"/><path fill="#ff7a45" d="M12 13c2 2 2.600 3 2.600 4.500a2.600 2.600 0 0 1-5.200 0C9.400 16 11 15 12 13z"/></svg>',
    xp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffc629" d="m12 2 3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21l1.400-7L2 9.300l7-.8z"/></svg>',
    voz: i('<path d="M4 9.500v5h4l5 4.500V5L8 9.500zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>'),
    mic: i('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    x: i('<path d="M5 5l14 14M19 5 5 19"/>'),
    candado: i('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    caja: i('<path d="m3 7.500 9-4.500 9 4.500v9L12 21l-9-4.500zM3 7.500l9 4.500 9-4.500M12 12v9"/>'),
    frase: i('<path d="M4 7h16M4 12h10M4 17h13"/>'),
    foco: i('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.500.9 1.300.9 2.100h5.200c0-.8.300-1.600.9-2.100A6 6 0 0 0 12 3z"/>'),
    chat: i('<path d="M4 5h16v11H11l-5 4v-4H4z"/>'),
    sello: i('<path d="M9 3h6l-1 8h4a2 2 0 0 1 2 2v3H4v-3a2 2 0 0 1 2-2h4zM4 20h16"/>'),
    reloj: i('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9.500 2.500h5"/>'),
    ok: i('<path d="m5 12.500 5 5L20 7"/>'),
    barco: i('<path d="M3 15h18l-2.500 5h-13zM6 15v-4h12v4M9 11V7h6v4M12 7V4"/>'),
    error: i('<path d="M12 4 2.500 20h19zM12 10v4M12 17h.01"/>')
  };

  // Don Caja: un contenedor con casco. mood: feliz | triste | wow
  const caja = (mood = 'feliz') => {
    const ribs = [44, 58, 72, 86, 100, 114, 128, 142, 156].map(x => `<path d="M${x} 62v112" stroke="#a52b08" stroke-width="4"/>`).join('');
    const eye = mood === 'triste'
      ? '<ellipse cx="78" cy="108" rx="12" ry="14" fill="#fff"/><ellipse cx="122" cy="108" rx="12" ry="14" fill="#fff"/><circle cx="78" cy="113" r="6" fill="#0d2733"/><circle cx="122" cy="113" r="6" fill="#0d2733"/><path d="m64 92 20-6M136 92l-20-6" stroke="#0d2733" stroke-width="5" stroke-linecap="round"/>'
      : `<ellipse cx="78" cy="106" rx="14" ry="${mood === 'wow' ? 19 : 16}" fill="#fff"/><ellipse cx="122" cy="106" rx="14" ry="${mood === 'wow' ? 19 : 16}" fill="#fff"/><circle cx="81" cy="107" r="7" fill="#0d2733"/><circle cx="119" cy="107" r="7" fill="#0d2733"/><circle cx="84" cy="104" r="2.500" fill="#fff"/><circle cx="122" cy="104" r="2.500" fill="#fff"/>`;
    const mouth = mood === 'triste' ? '<path d="M86 150q14-12 28 0" fill="none" stroke="#0d2733" stroke-width="5" stroke-linecap="round"/>'
      : mood === 'wow' ? '<ellipse cx="100" cy="146" rx="13" ry="15" fill="#0d2733"/><path d="M91 155q9-8 18 0-9 9-18 0z" fill="#ff8a63"/>'
      : '<path d="M80 134h40q-2 22-20 22t-20-22z" fill="#0d2733"/><path d="M89 151q11-8 22 0-11 9-22 0z" fill="#ff8a63"/>';
    const arms = mood === 'triste' ? '<path d="M30 122q-14 18-8 40M170 122q14 18 8 40" />' : mood === 'wow'
      ? '<path d="M30 118Q8 100 12 68M170 118q22-18 18-50"/>' : '<path d="M30 122q-16 14-12 36M170 118q24-10 20-42"/>';
    return `<g><g fill="none" stroke="#0d2733" stroke-width="9" stroke-linecap="round">${arms}<path d="M72 184v22M128 184v22"/></g>
    <path d="M54 212h28v-10H64q-10 0-10 10zM146 212h-28v-10h18q10 0 10 10z" fill="#0d2733"/>
    <rect x="28" y="50" width="144" height="136" rx="6" fill="#e8501f"/>${ribs}
    <path d="M28 50h144v14H28zM28 172h144v14H28z" fill="#cf3a10"/><path d="M158 64h14v108h-14z" fill="#0000001f"/>
    <g fill="#ffc629"><path d="M26 48h16v16H26zM158 48h16v16h-16zM26 172h16v16H26zM158 172h16v16h-16z"/></g>
    <rect x="58" y="82" width="84" height="80" rx="16" fill="#e8501f"/>${eye}${mouth}
    <path d="M52 50q2-38 48-38t48 38z" fill="#ffc629"/><path d="M118 15q26 8 30 35h-20q0-22-10-35z" fill="#e0a30f"/><path d="M92 11h16v39H92z" fill="#ffe08a"/><path d="M42 46h116v9H42z" fill="#ffc629"/></g>`;
  };
  const bot = (m) => `<svg class="bot" viewBox="0 0 200 216" role="img" aria-label="Don Caja">${caja(m)}</svg>`;

  // Tráiler visto de lado, viajando a la derecha
  const trailer = `<g><rect x="0" y="0" width="150" height="58" rx="3" fill="#fff"/><path d="M0 44h150v14H0z" fill="#d6e2e5"/><path d="M0 20h150v10H0z" fill="#ffc629"/>
    <path d="M156 14h30q8 0 12 10l8 18h6v22h-56z" fill="#e8501f"/><path d="M178 20h8q5 0 8 7l6 15h-22z" fill="#bfe9f2"/><path d="M156 54h56v10h-56z" fill="#a52b08"/><path d="M4 58h150v6H4z" fill="#0d2733"/>
    ${[24, 48, 132, 172, 198].map(x => `<circle cx="${x}" cy="68" r="11" fill="#14232b"/><circle cx="${x}" cy="68" r="4.500" fill="#b9c6cb"/>`).join('')}</g>`;

  const hero = `<svg class="art" viewBox="0 0 620 290" role="img" aria-label="Don Caja saluda junto a la carretera mientras pasa un tráiler">
    <defs><linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0683a"/><stop offset="1" stop-color="#ffc45e"/></linearGradient></defs>
    <path fill="url(#hs)" d="M0 0h620v220H0z"/><circle cx="430" cy="118" r="46" fill="#fff0c2"/>
    <path d="M0 150 70 96l42 26 66-62 58 56 40-22 74 60 60-44 66 40 58-38 86 54v64H0z" fill="#d9663f"/>
    <path d="M178 60l58 56-22 4-20-16-14 60-60 20z" fill="#b64a2c"/>
    <path d="M0 176q90-34 190-12t190-6q120-30 240 8v60H0z" fill="#8c3a2b"/>
    <g fill="#3d6b4a"><path d="M330 212v-52q0-9 8-9t8 9v14q10 0 10-14 0-6 5-6t5 6q0 24-20 24v28zM330 192q-19 0-19-22 0-6 5-6t5 6q0 12 9 12z"/><path d="M566 210v-34q0-6 6-6t6 6v34z"/></g>
    <path d="M0 206h620v84H0z" fill="#3a424a"/><path d="M0 206h620v6H0z" fill="#e9eef0"/>
    <path d="M0 256h620" stroke="#ffc629" stroke-width="6" stroke-dasharray="44 30"/>
    <g transform="translate(372 166)">${trailer}</g>
    <g transform="translate(62 48) scale(.98)">${caja()}</g>
    <path d="M0 284q160-14 310-4t310-4v14H0z" fill="#0d3040"/></svg>`;

  const river = `<svg viewBox="0 0 620 230" role="img" aria-label="Puente sobre el Río Bravo entre Nuevo Laredo y Laredo">
    <path fill="#f7b45a" d="M0 0h620v90H0z"/><path d="M0 70q150-30 310-10t310-8v60H0z" fill="#c9814a"/>
    <path fill="#1787a5" d="M0 100h620v130H0z"/><path d="M0 100h620v14H0z" fill="#0f6e88"/>
    <g stroke="#6cc4d8" stroke-width="4" stroke-linecap="round"><path d="M40 196h70M180 212h50M300 190h90M470 208h80M96 150h40M420 156h46"/></g>
    <g fill="#a9b6bb"><path d="M90 108h26v60H90zM230 108h26v60h-26zM370 108h26v60h-26zM510 108h26v60h-26z"/></g><g fill="#7c8d94"><path d="M106 108h10v60h-10zM246 108h10v60h-10zM386 108h10v60h-10zM526 108h10v60h-10z"/></g>
    <path d="M0 92h620v20H0z" fill="#3a424a"/><path d="M0 88h620v5H0z" fill="#e9eef0"/>
    <g transform="translate(200 14)">${trailer}</g></svg>`;

  const deco = {
    nopal: '<svg class="deco" viewBox="0 0 92 92" aria-hidden="true"><ellipse cx="46" cy="84" rx="30" ry="5" fill="#0002"/><g fill="#3f7d52"><ellipse cx="46" cy="62" rx="15" ry="22"/><ellipse cx="28" cy="34" rx="12" ry="17" transform="rotate(-24 28 34)"/><ellipse cx="62" cy="30" rx="12" ry="18" transform="rotate(20 62 30)"/></g><path d="M52 44q12 18 0 38 14-4 9-26-3-9-9-12z" fill="#2f6340"/><circle cx="22" cy="17" r="5" fill="#d8315b"/><circle cx="69" cy="11" r="5" fill="#d8315b"/></svg>',
    cajas: '<svg class="deco" viewBox="0 0 92 92" aria-hidden="true"><ellipse cx="46" cy="84" rx="42" ry="5" fill="#0002"/><path d="M6 56h80v26H6z" fill="#0b5563"/><path d="M16 30h62v26H16z" fill="#e8501f"/><path d="M14 56v26M24 56v26M34 56v26M44 56v26M54 56v26M64 56v26M74 56v26" stroke="#083e49" stroke-width="3"/><path d="M26 30v26M36 30v26M46 30v26M56 30v26M66 30v26" stroke="#a52b08" stroke-width="3"/></svg>',
    fabrica: '<svg class="deco" viewBox="0 0 92 92" aria-hidden="true"><ellipse cx="46" cy="84" rx="42" ry="5" fill="#0002"/><path d="M64 14h12l3 68H61z" fill="#b8c5ca"/><path d="M63 24h14v8H63z" fill="#cf3a10"/><path d="M6 82V50l18-14v14l18-14v14l18-14v46z" fill="#fff"/><path d="M6 68h54v14H6z" fill="#d6e2e5"/><path d="M14 56h10v8H14zM30 56h10v8H30zM46 56h10v8H46z" fill="#1787a5"/></svg>',
    grua: '<svg class="deco" viewBox="0 0 92 92" aria-hidden="true"><ellipse cx="46" cy="84" rx="38" ry="5" fill="#0002"/><path d="M20 82 26 24M42 82 36 24M23 54h16M22 68h18" stroke="#1787a5" stroke-width="5"/><path d="M10 20h74v7H10z" fill="#0b5563"/><path d="M31 6 14 20M31 6l42 14" stroke="#0b5563" stroke-width="3"/><path d="M68 27v16" stroke="#0d2733" stroke-width="2"/><path d="M54 43h28v14H54z" fill="#ffc629"/></svg>',
    pino: '<svg class="deco" viewBox="0 0 92 92" aria-hidden="true"><ellipse cx="46" cy="84" rx="26" ry="5" fill="#0002"/><path d="M42 66h8v18h-8z" fill="#7a4a2b"/><path d="M46 6 66 36H57l16 20H62l12 16H18l12-16H19l16-20h-9z" fill="#2f6b4c"/><path d="M46 6 66 36H57l16 20H62l12 16H46z" fill="#24563c"/></svg>'
  };
  return { ic, bot, hero, river, deco };
})();
