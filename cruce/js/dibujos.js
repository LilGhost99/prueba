/* Dibujos en SVG: íconos, Don Caja (la mascota), el muelle, el puente y tu barco. */
window.D = (() => {
  const i = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ic = {
    ruta: i('<path d="M8 21 10 3M16 21 14 3M12 5v2M12 11v2M12 17v2"/>'),
    repaso: i('<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>'),
    casos: i('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.500 12h.01M8.500 16.500h.01M12 16.500h3.500"/>'),
    palabras: i('<path d="M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>'),
    yo: i('<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M8 17h8"/>'),
    fuego: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#FFC51F" d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z"/><path fill="#FF6B2C" d="M12 13c2 2 2.600 3 2.600 4.500a2.600 2.600 0 0 1-5.200 0C9.400 16 11 15 12 13z"/></svg>',
    xp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#FFC51F" d="m12 2 3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21l1.400-7L2 9.300l7-.8z"/></svg>',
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
    ayuda: i('<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.700M12 16.800h.01"/>'),
    abajo: i('<path d="m6 9 6 6 6-6"/>'),
    etiqueta: i('<path d="M3 12V4h8l10 10-8 7zM7.500 8.500h.01"/>'),
    pesos: i('<path d="M12 3v18M16.500 7.500C16 6 14.300 5.500 12 5.500c-2.500 0-4.500 1-4.500 3s2 2.800 4.500 3.300 4.800 1.200 4.800 3.500-2.200 3.200-4.800 3.200-4.500-.8-5-2.500"/>'),
    error: i('<path d="M12 4 2.500 20h19zM12 10v4M12 17h.01"/>')
  };

  // Don Caja: un contenedor con casco. mood: feliz | triste | wow
  const caja = (mood = 'feliz') => {
    const ribs = [44, 58, 72, 86, 100, 114, 128, 142, 156].map(x => `<path d="M${x} 62v112" stroke="#C9420E" stroke-width="4"/>`).join('');
    const eye = mood === 'triste'
      ? '<ellipse cx="78" cy="108" rx="12" ry="14" fill="#fff"/><ellipse cx="122" cy="108" rx="12" ry="14" fill="#fff"/><circle cx="78" cy="113" r="6" fill="#0A1B4D"/><circle cx="122" cy="113" r="6" fill="#0A1B4D"/><path d="m64 92 20-6M136 92l-20-6" stroke="#0A1B4D" stroke-width="5" stroke-linecap="round"/>'
      : `<ellipse cx="78" cy="106" rx="14" ry="${mood === 'wow' ? 19 : 16}" fill="#fff"/><ellipse cx="122" cy="106" rx="14" ry="${mood === 'wow' ? 19 : 16}" fill="#fff"/><circle cx="81" cy="107" r="7" fill="#0A1B4D"/><circle cx="119" cy="107" r="7" fill="#0A1B4D"/><circle cx="84" cy="104" r="2.500" fill="#fff"/><circle cx="122" cy="104" r="2.500" fill="#fff"/>`;
    const mouth = mood === 'triste' ? '<path d="M86 150q14-12 28 0" fill="none" stroke="#0A1B4D" stroke-width="5" stroke-linecap="round"/>'
      : mood === 'wow' ? '<ellipse cx="100" cy="146" rx="13" ry="15" fill="#0A1B4D"/><path d="M91 155q9-8 18 0-9 9-18 0z" fill="#ff8a63"/>'
      : '<path d="M80 134h40q-2 22-20 22t-20-22z" fill="#0A1B4D"/><path d="M89 151q11-8 22 0-11 9-22 0z" fill="#ff8a63"/>';
    const arms = mood === 'triste' ? '<path d="M30 122q-14 18-8 40M170 122q14 18 8 40" />' : mood === 'wow'
      ? '<path d="M30 118Q8 100 12 68M170 118q22-18 18-50"/>' : '<path d="M30 122q-16 14-12 36M170 118q24-10 20-42"/>';
    return `<g><g fill="none" stroke="var(--limb,#fff)" stroke-width="9" stroke-linecap="round">${arms}<path d="M72 184v22M128 184v22"/></g>
    <path d="M54 212h28v-10H64q-10 0-10 10zM146 212h-28v-10h18q10 0 10 10z" fill="var(--limb,#fff)"/>
    <rect x="28" y="50" width="144" height="136" rx="6" fill="#FF6B2C"/>${ribs}
    <path d="M28 50h144v14H28zM28 172h144v14H28z" fill="#E2540F"/><path d="M158 64h14v108h-14z" fill="#0000001f"/>
    <g fill="#FFC51F"><path d="M26 48h16v16H26zM158 48h16v16h-16zM26 172h16v16H26zM158 172h16v16h-16z"/></g>
    <rect x="58" y="82" width="84" height="80" rx="16" fill="#FF6B2C"/>${eye}${mouth}
    <path d="M52 50q2-38 48-38t48 38z" fill="#FFC51F"/><path d="M118 15q26 8 30 35h-20q0-22-10-35z" fill="#D99A00"/><path d="M92 11h16v39H92z" fill="#FFE48A"/><path d="M42 46h116v9H42z" fill="#FFC51F"/></g>`;
  };
  const bot = (m) => `<svg class="bot" viewBox="0 0 200 216" role="img" aria-label="Don Caja">${caja(m)}</svg>`;

  // Un contenedor visto de lado
  const box = (x, y, w, h, c, d) => `<path fill="${c}" d="M${x} ${y}h${w}v${h}h-${w}z"/><path stroke="${d}" stroke-width="3" d="${[...Array(Math.floor(w / 10) - 1)].map((_, k) => `M${x + 10 + k * 10} ${y + 4}v${h - 8}`).join('')}"/>`;
  const P = ['#FFC51F', '#E0A200'], R = ['#FF8FBE', '#E56A9E'], N = ['#FF6B2C', '#D94F12'], V = ['#2CC2A5', '#149A81'], B = ['#fff', '#C9D6F5'];
  // El muelle: mar, barco cargado, bodega de contenedores y Don Caja
  const muelle = `<svg class="muelle" viewBox="0 0 960 340" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Don Caja saluda desde el muelle, con un barco cargado atrás">
    <circle cx="560" cy="120" r="92" fill="var(--sol)"/>
    <path fill="var(--mar)" d="M0 150h960v190H0z"/><path stroke="var(--ola)" stroke-width="5" stroke-linecap="round" d="M30 186h60M150 214h44M420 178h70M560 204h50M690 182h80M850 212h60"/>
    <g transform="translate(470 60)">${box(24, 40, 60, 26, ...P)}${box(86, 40, 60, 26, ...N)}${box(148, 40, 60, 26, ...V)}${box(210, 40, 60, 26, ...R)}${box(24, 12, 60, 26, ...R)}${box(86, 12, 60, 26, ...B)}${box(148, 12, 60, 26, ...P)}
      <path fill="#fff" d="M282-6h44v72h-44z"/><path fill="#0A1B4D" d="M288 4h32v10h-32zM288 24h32v6h-32z"/><path fill="#FF6B2C" d="M294-26h18v20h-18z"/>
      <path fill="#0A1B4D" d="M0 66h352l-26 50H28z"/><path fill="#D11A3A" d="M20 102h314l-8 14H28z"/></g>
    <path fill="var(--piso)" d="M0 236h960v104H0z"/><path fill="var(--canto)" d="M0 236h960v12H0z"/><path stroke="#FFC51F" stroke-width="6" stroke-dasharray="36 20" d="M0 300h960"/>
    ${box(560, 226, 112, 48, ...V)}${box(676, 226, 112, 48, ...P)}${box(604, 176, 112, 48, ...N)}${box(180, 226, 112, 48, ...R)}${box(64, 226, 112, 48, ...B)}${box(120, 176, 112, 48, ...P)}${box(792, 226, 112, 48, ...R)}
    <ellipse cx="424" cy="318" rx="84" ry="10" fill="#0A1B4D55"/><g transform="translate(330 122) scale(.92)">${caja()}</g></svg>`;
  const river = `<svg viewBox="0 0 640 208" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Puente sobre el Río Bravo entre Nuevo Laredo y Laredo">
    <path fill="var(--sky)" d="M0 0h640v208H0z"/><path fill="#2CC2A5" d="M0 96q90-40 200-12t200-8 240 4v128H0z"/><path fill="var(--mar)" d="M0 124h640v84H0z"/>
    <path stroke="var(--ola)" stroke-width="5" stroke-linecap="round" d="M30 156h60M170 184h44M290 152h70M430 180h50M540 158h70"/>
    <path fill="#fff" d="M84 92h28v84H84zM230 92h28v84h-28zM376 92h28v84h-28zM522 92h28v84h-28z"/><path fill="#C9D6F5" d="M102 92h10v84h-10zM248 92h10v84h-10zM394 92h10v84h-10zM540 92h10v84h-10z"/>
    <path fill="#0A1B4D" d="M0 78h640v20H0z"/><path fill="#FFC51F" d="M0 74h640v5H0z"/>
    <g transform="translate(210 8)">${box(0, 0, 150, 52, ...R)}<path fill="#fff" d="M158 14h28q8 0 12 10l6 12h8v22h-54z"/><path fill="#1746C8" d="M180 20h8q4 0 6 6l5 11h-19z"/><path fill="#0A1B4D" d="M0 52h154v6H0z"/>${[22, 44, 126, 172, 196].map(x => `<circle cx="${x}" cy="62" r="10" fill="#0A1B4D"/><circle cx="${x}" cy="62" r="4" fill="#C9D6F5"/>`).join('')}</g></svg>`;
  const izaje = '<svg class="izaje" viewBox="0 0 200 48" preserveAspectRatio="none" aria-hidden="true"><path d="M100 0 6 44M100 0l94 44M100 0 60 44M100 0l40 44" stroke="var(--cable)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>';
  const flag = { mx: '<svg class="flag" viewBox="0 0 30 20" aria-hidden="true"><path fill="#0B6B4F" d="M0 0h10v20H0z"/><path fill="#fff" d="M10 0h10v20H10z"/><path fill="#C8203A" d="M20 0h10v20H20z"/><circle cx="15" cy="10" r="2.400" fill="#8A6A3B"/></svg>', us: `<svg class="flag" viewBox="0 0 30 20" aria-hidden="true"><path fill="#fff" d="M0 0h30v20H0z"/>${[0, 2, 4, 6].map(k => `<path fill="#C8203A" d="M0 ${k * 2.86}h30v2.86H0z"/>`).join('')}<path fill="#1B2F6B" d="M0 0h13v11.4H0z"/></svg>` };
  return { ic, bot, flag, muelle, river, izaje };
})();
