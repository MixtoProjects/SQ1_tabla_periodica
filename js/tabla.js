// Actividad: tabla periódica (página independiente: no depende de ningún otro archivo del laboratorio).
//  1) El alumno elige un tipo en el menú (metales, no metales, gases nobles…) y pinta los elementos.
//  2) Algunos elementos están sueltos y hay que arrastrarlos (o tocarlos y tocar la casilla) a su lugar.
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);

  // ---------------------------------------------------------------------
  // Datos
  // ---------------------------------------------------------------------
  const RAW = 'H Hidrógeno,He Helio,Li Litio,Be Berilio,B Boro,C Carbono,N Nitrógeno,O Oxígeno,F Flúor,Ne Neón,' +
    'Na Sodio,Mg Magnesio,Al Aluminio,Si Silicio,P Fósforo,S Azufre,Cl Cloro,Ar Argón,K Potasio,Ca Calcio,' +
    'Sc Escandio,Ti Titanio,V Vanadio,Cr Cromo,Mn Manganeso,Fe Hierro,Co Cobalto,Ni Níquel,Cu Cobre,Zn Zinc,' +
    'Ga Galio,Ge Germanio,As Arsénico,Se Selenio,Br Bromo,Kr Kriptón,Rb Rubidio,Sr Estroncio,Y Itrio,Zr Circonio,' +
    'Nb Niobio,Mo Molibdeno,Tc Tecnecio,Ru Rutenio,Rh Rodio,Pd Paladio,Ag Plata,Cd Cadmio,In Indio,Sn Estaño,' +
    'Sb Antimonio,Te Telurio,I Yodo,Xe Xenón,Cs Cesio,Ba Bario,La Lantano,Ce Cerio,Pr Praseodimio,Nd Neodimio,' +
    'Pm Prometio,Sm Samario,Eu Europio,Gd Gadolinio,Tb Terbio,Dy Disprosio,Ho Holmio,Er Erbio,Tm Tulio,Yb Iterbio,' +
    'Lu Lutecio,Hf Hafnio,Ta Tantalio,W Wolframio,Re Renio,Os Osmio,Ir Iridio,Pt Platino,Au Oro,Hg Mercurio,' +
    'Tl Talio,Pb Plomo,Bi Bismuto,Po Polonio,At Astato,Rn Radón,Fr Francio,Ra Radio,Ac Actinio,Th Torio,' +
    'Pa Protactinio,U Uranio,Np Neptunio,Pu Plutonio,Am Americio,Cm Curio,Bk Berkelio,Cf Californio,Es Einstenio,Fm Fermio,' +
    'Md Mendelevio,No Nobelio,Lr Laurencio,Rf Rutherfordio,Db Dubnio,Sg Seaborgio,Bh Bohrio,Hs Hasio,Mt Meitnerio,Ds Darmstatio,' +
    'Rg Roentgenio,Cn Copernicio,Nh Nihonio,Fl Flerovio,Mc Moscovio,Lv Livermorio,Ts Teneso,Og Oganesón';

  const ELEMENTS = RAW.split(',').map((s, i) => {
    const [sym, name] = s.split(' ');
    return { z: i + 1, sym, name };
  });

  // Posición en la cuadrícula: fila 1 = números de grupo, filas 2–8 = periodos,
  // fila 9 = separación, filas 10–11 = lantánidos y actínidos. Columna 1 = número de periodo.
  const PERIOD_START = [1, 3, 11, 19, 37, 55, 87, 119];
  for (const E of ELEMENTS) {
    const p = PERIOD_START.findIndex((s, k) => E.z >= s && E.z < PERIOD_START[k + 1]) + 1;
    const i = E.z - PERIOD_START[p - 1];
    let g = null, row = p + 1, col;
    if (p === 1) g = E.z === 1 ? 1 : 18;
    else if (p <= 3) g = i < 2 ? i + 1 : i + 11;
    else if (p <= 5) g = i + 1;
    else if (i < 2) g = i + 1;
    else if (i <= 16) { row = p === 6 ? 10 : 11; col = i + 2; } // bloque f
    else g = i - 13;
    if (g) col = g + 1;
    Object.assign(E, { period: p, group: g, row, col });
  }
  const EL = (z) => ELEMENTS[z - 1];

  const NOBLE = [2, 10, 18, 36, 54, 86, 118];
  const HALOGEN = [9, 17, 35, 53, 85, 117];
  const METALLOID = [5, 14, 32, 33, 51, 52];
  const NONMETAL = [1, 6, 7, 8, 15, 16, 34];
  const POST = [13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116];
  const GAS = [1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86];
  const LIQUID = [35, 80];

  function family(z) {
    if ([3, 11, 19, 37, 55, 87].includes(z)) return 'alcalino';
    if ([4, 12, 20, 38, 56, 88].includes(z)) return 'alcalinoterreo';
    if (z >= 57 && z <= 71) return 'lantanido';
    if (z >= 89 && z <= 103) return 'actinido';
    if (NOBLE.includes(z)) return 'noble';
    if (HALOGEN.includes(z)) return 'halogeno';
    if (METALLOID.includes(z)) return 'metaloide';
    if (NONMETAL.includes(z)) return 'nometal';
    if (POST.includes(z)) return 'otrometal';
    return 'transicion';
  }
  const METAL_FAMILIES = new Set(['alcalino', 'alcalinoterreo', 'transicion', 'otrometal', 'lantanido', 'actinido']);

  // Respuestas aceptadas. El polonio y el astato aparecen clasificados de dos formas en los libros: se aceptan ambas.
  // Bloque: el tipo de orbital (s, p, d o f) que recibe el último electrón.
  // El helio va en el grupo 18, pero su configuración es 1s²: pertenece al bloque s.
  // La, Lu, Ac y Lr aceptan d o f: unas tablas ponen La y Ac en el grupo 3 y otras, Lu y Lr.
  function block(z) {
    if ([57, 71, 89, 103].includes(z)) return ['f', 'd'];
    if ((z >= 58 && z <= 70) || (z >= 90 && z <= 102)) return ['f'];
    if (z === 2) return ['s'];
    const g = EL(z).group;
    if (g <= 2) return ['s'];
    if (g <= 12) return ['d'];
    return ['p'];
  }

  function answers(z, scheme) {
    if (scheme === 'familia') {
      if (z === 84) return ['otrometal', 'metaloide'];
      if (z === 85) return ['halogeno', 'metaloide'];
      return [family(z)];
    }
    if (scheme === 'tipo') {
      if (z === 84) return ['metal', 'metaloide'];
      if (z === 85) return ['nometal', 'metaloide'];
      const f = family(z);
      return [METAL_FAMILIES.has(f) ? 'metal' : f === 'halogeno' ? 'nometal' : f];
    }
    if (scheme === 'bloque') return block(z);
    if (z >= 104) return null; // estado desconocido: solo se han producido unos pocos átomos
    if (GAS.includes(z)) return ['gas'];
    if (LIQUID.includes(z)) return ['liquido'];
    return ['solido'];
  }

  const SCHEMES = {
    tipo: [
      { id: 'metal', name: 'Metales', color: '#60a5fa', desc: 'Brillantes, maleables y buenos conductores del calor y la electricidad. Son la mayoría de los elementos.' },
      { id: 'nometal', name: 'No metales', color: '#4ade80', desc: 'Malos conductores; muchos son gases o sólidos quebradizos. Están a la derecha de la tabla, junto con el hidrógeno.' },
      { id: 'metaloide', name: 'Metaloides', color: '#fbbf24', desc: 'Tienen propiedades intermedias y varios son semiconductores. Forman una "escalera" entre los metales y los no metales.' },
      { id: 'noble', name: 'Gases nobles', color: '#c084fc', desc: 'Tienen su capa de valencia completa, por eso casi no reaccionan.' },
    ],
    familia: [
      { id: 'alcalino', name: 'Metales alcalinos', color: '#ef4444', desc: 'Grupo 1, sin contar al hidrógeno. Metales blandos que reaccionan con violencia con el agua.' },
      { id: 'alcalinoterreo', name: 'Alcalinotérreos', color: '#f97316', desc: 'Grupo 2. Metales reactivos, aunque menos que los alcalinos.' },
      { id: 'transicion', name: 'Metales de transición', color: '#eab308', desc: 'El bloque central (grupos 3 a 12). Metales duros; muchos forman compuestos de colores.' },
      { id: 'otrometal', name: 'Otros metales', color: '#94a3b8', desc: 'Metales del bloque p: más blandos y con puntos de fusión más bajos que los de transición.' },
      { id: 'metaloide', name: 'Metaloides', color: '#14b8a6', desc: 'La "escalera" entre metales y no metales; propiedades intermedias.' },
      { id: 'nometal', name: 'No metales', color: '#22c55e', desc: 'No metales que no son halógenos ni gases nobles (incluye al hidrógeno).' },
      { id: 'halogeno', name: 'Halógenos', color: '#0ea5e9', desc: 'Grupo 17. No metales muy reactivos; con los metales forman sales.' },
      { id: 'noble', name: 'Gases nobles', color: '#6366f1', desc: 'Grupo 18. Casi no reaccionan.' },
      { id: 'lantanido', name: 'Lantánidos', color: '#ec4899', desc: 'Primera fila del bloque f, del número atómico 57 al 71.' },
      { id: 'actinido', name: 'Actínidos', color: '#a855f7', desc: 'Segunda fila del bloque f, del 89 al 103. Todos son radiactivos.' },
    ],
    estado: [
      { id: 'solido', name: 'Sólidos', color: '#a8a29e', desc: 'Tienen forma y volumen propios a 25 °C.' },
      { id: 'liquido', name: 'Líquidos', color: '#3b82f6', desc: 'Volumen fijo, pero toman la forma del recipiente.' },
      { id: 'gas', name: 'Gases', color: '#a3e635', desc: 'No tienen forma ni volumen fijos: ocupan todo el recipiente.' },
    ],
    bloque: [
      { id: 's', name: 'Bloque s', color: '#fb7185', desc: 'El último electrón entra en un orbital s, donde caben 2 electrones: por eso el bloque tiene dos columnas. Fíjate en dónde termina la configuración del helio.' },
      { id: 'p', name: 'Bloque p', color: '#fbbf24', desc: 'El último electrón entra en un orbital p, donde caben 6 electrones: seis columnas a la derecha de la tabla.' },
      { id: 'd', name: 'Bloque d', color: '#60a5fa', desc: 'Se llenan orbitales d, donde caben 10 electrones: diez columnas en el centro de la tabla.' },
      { id: 'f', name: 'Bloque f', color: '#34d399', desc: 'Se llenan orbitales f, donde caben 14 electrones: son las dos filas que van aparte, abajo de la tabla.' },
    ],
  };
  const SCHEME_NOTE = {
    tipo: 'Metales, no metales, metaloides y gases nobles: la clasificación más general.',
    familia: 'Las diez familias o series químicas de la tabla.',
    estado: 'Sólido, líquido o gas a 25 °C y 1 atm. Los elementos 104–118 no se cuentan: no hay datos.',
    bloque: 'Bloques s, p, d y f: según el orbital que recibe el último electrón. Lantano, lutecio, actinio y laurencio aceptan d o f.',
  };
  const catOf = (scheme, id) => SCHEMES[scheme].find((c) => c.id === id);

  function textOn(hex) {
    const n = parseInt(hex.slice(1), 16);
    const L = 0.2126 * ((n >> 16) & 255) / 255 + 0.7152 * ((n >> 8) & 255) / 255 + 0.0722 * (n & 255) / 255;
    return L > 0.5 ? '#0b1020' : '#ffffff';
  }

  // ---------------------------------------------------------------------
  // Estado
  // ---------------------------------------------------------------------
  const state = {
    scheme: 'tipo',
    tool: 'metal',
    paint: { tipo: new Map(), familia: new Map(), estado: new Map(), bloque: new Map() },
    marks: { tipo: new Map(), familia: new Map(), estado: new Map(), bloque: new Map() },
    solution: false,
    loose: new Set(),
    looseOrder: [],
    looseCount: 6,
    errors: 0,
    selected: null,
  };
  const paint = () => state.paint[state.scheme];
  const marks = () => state.marks[state.scheme];
  const isNA = (z) => answers(z, state.scheme) === null;

  // ---------------------------------------------------------------------
  // Construcción de la tabla
  // ---------------------------------------------------------------------
  const grid = $('pt-grid');
  const tray = $('pt-tray');
  const cells = [];

  function add(cls, html, row, col) {
    const d = document.createElement('div');
    d.className = cls;
    d.innerHTML = html;
    d.style.gridArea = `${row} / ${col}`;
    grid.appendChild(d);
    return d;
  }
  for (let g = 1; g <= 18; g++) add('pt-gnum', g, 1, g + 1);
  for (let p = 1; p <= 7; p++) add('pt-pnum', p, p + 1, 1);
  add('pt-ph', '57–71', 7, 4);
  add('pt-ph', '89–103', 8, 4);

  for (const E of ELEMENTS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pt-cell';
    b.dataset.z = E.z;
    b.style.gridArea = `${E.row} / ${E.col}`;
    b.innerHTML = `<span class="z">${E.z}</span><b>${E.sym}</b><small>${E.name}</small>`;
    grid.appendChild(b);
    cells[E.z] = b;
  }

  function renderCell(z, pop = false) {
    const el = cells[z];
    const loose = state.loose.has(z);
    el.classList.toggle('slot', loose);
    el.classList.toggle('na', !loose && isNA(z));
    let cat = null;
    if (!loose) {
      const id = state.solution ? answers(z, state.scheme)?.[0] : paint().get(z);
      cat = id ? catOf(state.scheme, id) : null;
    }
    el.classList.toggle('painted', !!cat);
    if (cat) { el.style.setProperty('--c', cat.color); el.style.setProperty('--t', textOn(cat.color)); }
    const m = !loose && !state.solution ? marks().get(z) : null;
    if (m) el.dataset.mark = m; else delete el.dataset.mark;
    el.setAttribute('aria-label', loose ? 'Casilla vacía' : `${EL(z).name}${cat ? ', ' + cat.name : ''}`);
    if (pop) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  }
  function renderAll() {
    for (const E of ELEMENTS) renderCell(E.z);
    grid.classList.toggle('solution', state.solution);
    updateCounts();
  }

  // ---------------------------------------------------------------------
  // Menú de tipos
  // ---------------------------------------------------------------------
  const palette = $('pt-palette');
  function renderPalette() {
    palette.innerHTML = '';
    for (const c of SCHEMES[state.scheme]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pt-cat';
      b.dataset.id = c.id;
      b.style.setProperty('--c', c.color);
      b.innerHTML = `<span class="sw" aria-hidden="true"></span><span class="name">${c.name}</span><span class="cnt"></span>`;
      palette.appendChild(b);
    }
    const er = document.createElement('button');
    er.type = 'button';
    er.className = 'pt-cat eraser';
    er.dataset.id = 'erase';
    er.innerHTML = '<svg class="sw" viewBox="0 0 24 24" aria-hidden="true"><path d="M16.2 3.8 21 8.6a1.5 1.5 0 0 1 0 2.1L12.4 19.3H7.6L3 14.7a1.5 1.5 0 0 1 0-2.1l11.1-8.8a1.5 1.5 0 0 1 2.1 0Z M8.5 9.8l6.2 6.2 M7.6 19.3H21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="name">Borrador</span>';
    palette.appendChild(er);
    selectTool(SCHEMES[state.scheme][0].id);
    updateCounts();
  }
  function selectTool(id) {
    state.tool = id;
    palette.querySelectorAll('.pt-cat').forEach((b) => {
      const on = b.dataset.id === id;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on);
    });
    const c = catOf(state.scheme, id);
    $('pt-cat-desc').innerHTML = c
      ? `<b style="color:${c.color}">${c.name}:</b> ${c.desc}`
      : 'Haz clic en un elemento pintado para quitarle el color.';
  }
  function updateCounts() {
    const counts = {};
    for (const [z, id] of paint()) if (!state.loose.has(z)) counts[id] = (counts[id] || 0) + 1;
    palette.querySelectorAll('.pt-cat').forEach((b) => {
      const cnt = b.querySelector('.cnt');
      if (cnt) cnt.textContent = counts[b.dataset.id] || '';
    });
  }
  palette.addEventListener('click', (ev) => {
    const b = ev.target.closest('.pt-cat');
    if (b) selectTool(b.dataset.id);
  });

  // ---------------------------------------------------------------------
  // Pintar (clic, o mantener presionado y arrastrar con el mouse)
  // ---------------------------------------------------------------------
  let painting = null;
  const cellAt = (x, y) => document.elementFromPoint(x, y)?.closest?.('.pt-cell');

  function applyPaint(z, mode) {
    const m = paint();
    if (mode === 'paint') {
      if (m.get(z) === state.tool) return;
      m.set(z, state.tool);
    } else {
      if (!m.has(z)) return;
      m.delete(z);
    }
    marks().delete(z);
    renderCell(z, true);
    updateCounts();
  }

  function startPaint(z) {
    if (state.solution) { toast('Oculta la solución para seguir pintando.'); return null; }
    if (isNA(z)) { toast('No hay datos del estado físico de este elemento.'); return null; }
    const mode = state.tool === 'erase' || paint().get(z) === state.tool ? 'erase' : 'paint';
    applyPaint(z, mode);
    return mode;
  }

  grid.addEventListener('pointerdown', (ev) => {
    const cell = ev.target.closest('.pt-cell');
    if (!cell || ev.button > 0) return;
    const z = +cell.dataset.z;
    if (state.loose.has(z)) {
      if (state.selected) tryPlace(state.selected, z);
      else toast('Arrastra aquí un elemento de la bandeja de abajo.');
      return;
    }
    const mode = startPaint(z);
    if (mode && ev.pointerType === 'mouse') {
      painting = { mode };
      grid.setPointerCapture(ev.pointerId);
    }
  });
  grid.addEventListener('pointermove', (ev) => {
    const cell = cellAt(ev.clientX, ev.clientY);
    showInfo(cell);
    if (!painting || !cell) return;
    const z = +cell.dataset.z;
    if (!state.loose.has(z) && !isNA(z)) applyPaint(z, painting.mode);
  });
  const stopPaint = () => { painting = null; };
  grid.addEventListener('pointerup', stopPaint);
  grid.addEventListener('pointercancel', stopPaint);
  grid.addEventListener('lostpointercapture', stopPaint);
  grid.addEventListener('pointerleave', () => { if (!painting) showInfo(null); });
  // teclado (Enter / Espacio sobre una casilla)
  grid.addEventListener('click', (ev) => {
    if (ev.detail !== 0) return;
    const cell = ev.target.closest('.pt-cell');
    if (!cell) return;
    const z = +cell.dataset.z;
    if (state.loose.has(z)) { if (state.selected) tryPlace(state.selected, z); } else startPaint(z);
  });

  function showInfo(cell) {
    const box = $('pt-info');
    if (!cell) { box.innerHTML = 'Pasa el cursor sobre un elemento para ver dónde está.'; return; }
    const E = EL(+cell.dataset.z);
    const where = E.group ? `periodo ${E.period}, grupo ${E.group}` : `periodo ${E.period}, bloque f`;
    if (state.loose.has(E.z)) { box.innerHTML = `<b>Casilla vacía</b> · ${where}`; return; }
    let extra = '';
    if (state.solution) {
      const a = answers(E.z, state.scheme);
      extra = a ? ` · <b>${a.map((id) => catOf(state.scheme, id).name).join(' o ')}</b>` : ' · sin datos';
    } else if (isNA(E.z)) extra = ' · sin datos del estado físico';
    if (E.z >= 104 && state.scheme !== 'estado') extra += ' · propiedades predichas';
    box.innerHTML = `<b>${E.sym}</b> ${E.name} · Z = ${E.z} · ${where}${extra}`;
  }

  // ---------------------------------------------------------------------
  // Elementos sueltos
  // ---------------------------------------------------------------------
  const POOL = ELEMENTS.filter((E) => E.z <= 56 || (E.z >= 72 && E.z <= 86)).map((E) => E.z);

  function newLoose() {
    const pool = [...POOL];
    for (let i = pool.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [pool[i], pool[j]] = [pool[j], pool[i]]; }
    state.looseOrder = pool.slice(0, state.looseCount);
    state.loose = new Set(state.looseOrder);
    // un elemento que vuelve a quedar suelto pierde sus colores y marcas
    for (const z of state.loose) for (const s of Object.keys(SCHEMES)) { state.paint[s].delete(z); state.marks[s].delete(z); }
    state.errors = 0;
    state.selected = null;
    renderTray();
    renderAll();
    updatePlaced();
  }

  function renderTray() {
    tray.innerHTML = '';
    for (const z of state.looseOrder) {
      if (!state.loose.has(z)) continue;
      const E = EL(z);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pt-card';
      b.dataset.z = z;
      b.innerHTML = `<span class="z">${z}</span><b>${E.sym}</b><small>${E.name}</small>`;
      tray.appendChild(b);
    }
    if (!tray.children.length) {
      tray.innerHTML = `<span class="pt-empty">${state.looseCount ? '¡Todos los elementos están en su lugar!' : 'Elige en Opciones cuántos elementos quitar de la tabla.'}</span>`;
    }
  }

  function updatePlaced() {
    const n = state.looseCount, left = state.loose.size;
    $('pt-placed').textContent = n ? `Colocados ${n - left} de ${n} · Errores: ${state.errors}` : '';
    $('pt-loose-n').querySelectorAll('button').forEach((b) => {
      const on = +b.textContent === n;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on);
    });
  }

  function selectCard(z) {
    state.selected = state.selected === z ? null : z;
    tray.querySelectorAll('.pt-card').forEach((c) => c.classList.toggle('selected', +c.dataset.z === state.selected));
    grid.classList.toggle('placing', !!state.selected);
    if (state.selected) toast(`Ahora toca la casilla donde va ${EL(z).name}.`);
  }

  function tryPlace(z, slotZ) {
    const card = tray.querySelector(`.pt-card[data-z="${z}"]`);
    const E = EL(z);
    state.selected = null;
    grid.classList.remove('placing');
    if (card) card.classList.remove('selected');
    if (z === slotZ) {
      state.loose.delete(z);
      if (card) card.remove();
      renderCell(z);
      const el = cells[z];
      el.classList.remove('placed'); void el.offsetWidth; el.classList.add('placed');
      updatePlaced();
      updateCounts();
      if (!state.loose.size) {
        toast(state.errors ? `¡Completaste la tabla! Tuviste ${state.errors} ${state.errors === 1 ? 'error' : 'errores'}.` : '¡Completaste la tabla sin errores!');
        confetti();
        renderTray();
      } else toast(`¡Bien! ${E.name} va en el ${E.group ? `grupo ${E.group}, ` : 'bloque f, '}periodo ${E.period}.`);
      return;
    }
    state.errors++;
    updatePlaced();
    const S = EL(slotZ), dirs = [];
    if (E.row > S.row) dirs.push('más abajo'); else if (E.row < S.row) dirs.push('más arriba');
    if (E.col > S.col) dirs.push('más a la derecha'); else if (E.col < S.col) dirs.push('más a la izquierda');
    toast(`${E.name} no va ahí. Pista: búscale lugar ${dirs.join(' y ')}.`);
    const slot = cells[slotZ];
    slot.classList.remove('wrong'); void slot.offsetWidth; slot.classList.add('wrong');
    setTimeout(() => slot.classList.remove('wrong'), 600);
    if (card) { card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); }
  }

  // Arrastrar fichas (mouse y pantalla táctil)
  let drag = null;
  tray.addEventListener('pointerdown', (ev) => {
    const card = ev.target.closest('.pt-card');
    if (!card || ev.button > 0) return;
    ev.preventDefault();
    card.setPointerCapture(ev.pointerId);
    drag = { card, z: +card.dataset.z, x0: ev.clientX, y0: ev.clientY, ghost: null, over: null };
  });
  tray.addEventListener('pointermove', (ev) => {
    if (!drag) return;
    if (!drag.ghost) {
      if (Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0) < 6) return;
      const r = drag.card.getBoundingClientRect();
      drag.ghost = drag.card.cloneNode(true);
      drag.ghost.classList.add('pt-ghost');
      drag.ghost.classList.remove('selected', 'shake');
      drag.ghost.style.width = `${r.width}px`;
      drag.ghost.style.height = `${r.height}px`;
      document.body.appendChild(drag.ghost);
      drag.card.classList.add('dragging');
    }
    drag.ghost.style.left = `${ev.clientX - drag.ghost.offsetWidth / 2}px`;
    drag.ghost.style.top = `${ev.clientY - drag.ghost.offsetHeight / 2}px`;
    const cell = cellAt(ev.clientX, ev.clientY);
    const slot = cell && state.loose.has(+cell.dataset.z) ? cell : null;
    if (slot !== drag.over) {
      if (drag.over) drag.over.classList.remove('target');
      if (slot) slot.classList.add('target');
      drag.over = slot;
    }
  });
  function endDrag(ev, cancelled) {
    if (!drag) return;
    const d = drag;
    drag = null;
    d.card.classList.remove('dragging');
    if (d.over) d.over.classList.remove('target');
    if (!d.ghost) { if (!cancelled) selectCard(d.z); return; }
    d.ghost.remove();
    if (!cancelled && d.over) tryPlace(d.z, +d.over.dataset.z);
    else if (!cancelled) {
      const cell = cellAt(ev.clientX, ev.clientY);
      if (cell) toast('Suelta la ficha sobre una casilla vacía (con borde punteado).');
    }
  }
  tray.addEventListener('pointerup', (ev) => endDrag(ev, false));
  tray.addEventListener('pointercancel', (ev) => endDrag(ev, true));
  tray.addEventListener('keydown', (ev) => {
    const card = ev.target.closest('.pt-card');
    if (card && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); selectCard(+card.dataset.z); }
  });

  // ---------------------------------------------------------------------
  // Comprobar, solución, borrar
  // ---------------------------------------------------------------------
  function check() {
    if (state.solution) toggleSolution();
    const m = marks();
    m.clear();
    let ok = 0, bad = 0, miss = 0;
    for (const E of ELEMENTS) {
      const a = answers(E.z, state.scheme);
      if (!a || state.loose.has(E.z)) continue;
      const c = paint().get(E.z);
      if (!c) { miss++; continue; }
      if (a.includes(c)) { ok++; m.set(E.z, 'ok'); } else { bad++; m.set(E.z, 'bad'); }
    }
    renderAll();
    const total = ok + bad + miss;
    const pct = total ? Math.round((ok / total) * 100) : 0;
    const box = $('pt-score');
    box.hidden = false;
    // en pantallas chicas el resultado puede quedar fuera de vista: llévalo a la pantalla
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.scrollIntoView({ block: 'nearest', behavior: smooth ? 'smooth' : 'auto' });
    let msg;
    if (pct === 100 && !state.loose.size) msg = '¡Perfecto! Clasificaste todos los elementos correctamente.';
    else if (pct === 100) msg = `¡Clasificación perfecta! Aún faltan ${state.loose.size} elementos por colocar.`;
    else if (bad) msg = 'Las casillas con ✗ están mal clasificadas. Cámbiales el color y vuelve a comprobar.';
    else msg = 'Vas bien: todo lo que pintaste es correcto. Sigue con los que faltan.';
    box.innerHTML = `<div class="pt-pct">${pct}%</div>
      <div class="stats">
        <div class="stat"><span>Correctos</span><strong class="ok">${ok}</strong></div>
        <div class="stat"><span>Incorrectos</span><strong class="bad">${bad}</strong></div>
        <div class="stat"><span>Sin pintar</span><strong>${miss}</strong></div>
        <div class="stat"><span>Por colocar</span><strong>${state.loose.size}</strong></div>
      </div>
      <p class="note">${msg}</p>`;
    if (pct === 100 && !state.loose.size) confetti();
  }

  function toggleSolution() {
    state.solution = !state.solution;
    $('pt-solution').textContent = state.solution ? 'Ocultar solución' : 'Ver solución';
    $('pt-solution').classList.toggle('active', state.solution);
    renderAll();
  }

  let clearArmed = null;
  $('pt-clear').addEventListener('click', (ev) => {
    const b = ev.currentTarget;
    if (!clearArmed) {
      b.textContent = '¿Seguro? Clic otra vez';
      clearArmed = setTimeout(() => { clearArmed = null; b.textContent = 'Borrar colores'; }, 3000);
      return;
    }
    clearTimeout(clearArmed);
    clearArmed = null;
    b.textContent = 'Borrar colores';
    paint().clear();
    marks().clear();
    $('pt-score').hidden = true;
    renderAll();
  });
  $('pt-check').addEventListener('click', check);
  $('pt-solution').addEventListener('click', toggleSolution);

  $('pt-scheme').addEventListener('change', (ev) => {
    state.scheme = ev.target.value;
    $('pt-scheme-note').textContent = SCHEME_NOTE[state.scheme];
    $('pt-score').hidden = true;
    renderPalette();
    renderAll();
  });

  for (const n of [0, 6, 12, 20]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = n;
    b.addEventListener('click', () => { state.looseCount = n; newLoose(); });
    $('pt-loose-n').appendChild(b);
  }
  $('pt-new').addEventListener('click', newLoose);
  $('pt-show-z').addEventListener('change', (ev) => tray.classList.toggle('show-z', ev.target.checked));

  // ---------------------------------------------------------------------
  // Detalles visuales
  // ---------------------------------------------------------------------
  let toastTimer;
  function toast(msg) {
    const el = $('pt-toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function confetti() {
    // celebración decorativa: se omite si el sistema pide reducir el movimiento (el mensaje de éxito queda)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const host = $('confetti');
    const colors = SCHEMES[state.scheme].map((c) => c.color);
    for (let i = 0; i < 70; i++) {
      const s = document.createElement('span');
      s.className = 'pt-confetti';
      s.style.left = `${Math.random() * 100}%`;
      s.style.background = colors[i % colors.length];
      s.style.setProperty('--dx', `${(Math.random() - 0.5) * 160}px`);
      s.style.setProperty('--r', `${(Math.random() - 0.5) * 1080}deg`);
      s.style.animationDuration = `${1.6 + Math.random() * 1.6}s`;
      s.style.animationDelay = `${Math.random() * 0.4}s`;
      host.appendChild(s);
      setTimeout(() => s.remove(), 3800);
    }
  }

  // inicio
  $('pt-scheme-note').textContent = SCHEME_NOTE[state.scheme];
  renderPalette();
  newLoose();
  showInfo(null);
})();
