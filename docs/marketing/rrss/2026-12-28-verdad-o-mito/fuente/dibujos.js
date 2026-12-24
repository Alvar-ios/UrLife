// Dibujos (SVG) del carrusel «¿Verdad o mito? Edición Inocentes». Todo dibujado aquí.
const P = '#6C4CE6', P2 = '#B9A9F5', RO = '#D93A3A', V = '#1E7A4A', GR = '#DCD6CB', TX = '#14162B', GS = '#6b6d80';
const svg = (w, h, c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="display:block;width:100%;height:auto;overflow:visible">${c}</svg>`;
let sem = 3; const rnd = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };

// El monigote de papel de los Inocentes, con su celo
exports.monigote = () => { const w = 920, h = 470;
  const cuerpo = 'M170 170 C140 176 110 182 90 192 C60 206 30 226 22 248 C16 268 30 290 50 288 C80 284 104 270 124 262 C128 310 128 352 130 396 C126 430 112 466 112 490 C112 508 130 514 150 510 C172 504 186 470 200 420 C214 470 228 504 250 510 C270 514 288 508 288 490 C288 466 274 430 270 396 C272 352 272 310 276 262 C296 270 320 284 350 288 C370 290 384 268 378 248 C370 226 340 206 310 192 C290 182 260 176 230 170 Z';
  const fig = `<g transform="translate(260 -40) rotate(-7 200 260)"><g transform="translate(6 10)" opacity=".13"><circle cx="200" cy="110" r="72" fill="${TX}"/><path d="${cuerpo}" fill="${TX}"/></g>
    <circle cx="200" cy="110" r="72" fill="#fff" stroke="#E2DBCF" stroke-width="3"/><path d="${cuerpo}" fill="#fff" stroke="#E2DBCF" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="176" cy="102" r="7" fill="#4a4c60"/><circle cx="224" cy="102" r="7" fill="#4a4c60"/><path d="M172 132 Q200 156 228 132" fill="none" stroke="#4a4c60" stroke-width="6" stroke-linecap="round"/>
    <text x="200" y="330" text-anchor="middle" font-family="B" font-weight="800" font-size="40" fill="${P}">¡INOCENTE!</text>
    <rect x="150" y="18" width="110" height="38" rx="4" fill="#FFE9A3" opacity=".85" transform="rotate(-12 205 37)"/></g>`;
  const signos = [[140, 120, '?', 120, -14], [790, 180, '?', 90, 12], [110, 360, '€', 80, 10], [800, 400, '%', 76, -10]].map(([x, y, c, s, r]) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="B" font-weight="800" font-size="${s}" fill="${P2}" transform="rotate(${r} ${x} ${y})">${c}</text>`).join('');
  return svg(w, h, signos + fig); };

// Sello de goma: MITO (rojo) o VERDAD (verde)
exports.sello = (tipo) => { const t = tipo === 'verdad' ? 'VERDAD' : 'MITO', c = tipo === 'verdad' ? V : RO, w = t === 'MITO' ? 330 : 430;
  sem = t.length * 7; let motas = '';
  for (let i = 0; i < 70; i++) motas += `<circle cx="${(rnd() * w).toFixed(1)}" cy="${(rnd() * 140).toFixed(1)}" r="${(1 + rnd() * 3.5).toFixed(1)}" fill="#F8F4EE"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 ${w + 20} 170" width="${(w + 20) * .8}" height="${170 * .8}" style="display:block;overflow:visible;margin:4px 0 10px"><g transform="rotate(-6 ${w / 2} 70)" opacity=".92"><rect x="0" y="0" width="${w}" height="140" rx="22" fill="none" stroke="${c}" stroke-width="9"/><rect x="14" y="14" width="${w - 28}" height="112" rx="14" fill="none" stroke="${c}" stroke-width="4"/><text x="${w / 2}" y="104" text-anchor="middle" font-family="B" font-weight="800" font-size="92" letter-spacing="6" fill="${c}">${t}</text>${motas}</g></svg>`; };

// Los tramos del IRPF como tarros: solo lo que cae en el de arriba paga más
exports.tarros = () => { const w = 920, h = 450; let g = '';
  const T = [{ x: 30, al: 170, lleno: 1 }, { x: 330, al: 240, lleno: 1 }, { x: 630, al: 310, lleno: .55 }];
  T.forEach((j, i) => { const base = 330, top = base - j.al, an = 250, lvl = base - j.al * j.lleno;
    g += `<rect x="${j.x}" y="${top}" width="${an}" height="${j.al}" rx="26" fill="#fff" stroke="#E2DBCF" stroke-width="4"/>`;
    g += `<clipPath id="tc${i}"><rect x="${j.x + 4}" y="${top + 4}" width="${an - 8}" height="${j.al - 8}" rx="22"/></clipPath>`;
    g += `<rect x="${j.x}" y="${lvl}" width="${an}" height="${base - lvl}" fill="${i < 2 ? P2 : P}" clip-path="url(#tc${i})"/>`;
    g += `<rect x="${j.x + 40}" y="${top - 26}" width="${an - 80}" height="30" rx="10" fill="#E2DBCF"/>`;
    g += `<text x="${j.x + an / 2}" y="${base + 50}" text-anchor="middle" font-family="W" font-weight="700" font-size="28" fill="${TX}">Tramo ${i + 1}</text>`; });
  g += `<g font-family="W" font-weight="700" font-size="25"><text x="755" y="${330 - 310 * .55 / 2 + 8}" text-anchor="middle" fill="#fff">Tu subida</text></g>`;
  g += `<text x="0" y="${h - 2}" font-family="W" font-weight="600" font-size="24" fill="${GS}">Cada tarro paga su porcentaje; el de arriba, más.</text>`;
  return svg(w, h + 10, g); };

// 1.000 € quietos un año con los precios un 4 % más caros
exports.inflacion = () => { const w = 920, base = 360, alto = 300, an = 220; let g = '';
  const col = (x, v, c, et, sub, falta) => { const hh = alto * v / 1000; let s = `<rect x="${x}" y="${base - hh}" width="${an}" height="${hh}" rx="22" fill="${c}"/>`;
    if (falta) s += `<rect x="${x + 2}" y="${base - alto}" width="${an - 4}" height="${alto - hh + 10}" rx="20" fill="none" stroke="${RO}" stroke-width="4" stroke-dasharray="12 9"/><text x="${x + an / 2}" y="${base - alto - 18}" text-anchor="middle" font-family="B" font-weight="800" font-size="34" fill="${RO}">−39 €</text>`;
    s += `<text x="${x + an / 2}" y="${base - hh / 2 + 18}" text-anchor="middle" font-family="B" font-weight="800" font-size="54" fill="#fff">${v === 1000 ? '1.000 €' : v + ' €'}</text>`;
    s += `<text x="${x + an / 2}" y="${base + 46}" text-anchor="middle" font-family="W" font-weight="700" font-size="27" fill="${TX}">${et}</text><text x="${x + an / 2}" y="${base + 82}" text-anchor="middle" font-family="W" font-weight="500" font-size="23" fill="${GS}">${sub}</text>`; return s; };
  g += col(120, 1000, P2, 'Nov. 2025', 'en tu cuenta') + col(580, 961, P, 'Nov. 2026', 'lo que compran', true);
  g += `<path d="M370 ${base - 170} C 430 ${base - 220}, 500 ${base - 220}, 560 ${base - 170}" fill="none" stroke="${GS}" stroke-width="5" stroke-linecap="round" marker-end="url(#fl)"/><defs><marker id="fl" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="${GS}"/></marker></defs><text x="465" y="${base - 232}" text-anchor="middle" font-family="W" font-weight="700" font-size="25" fill="${GS}">+4 % de precios</text>`;
  return svg(w, base + 100, g); };

// La renta: lo retenido de más cada mes vuelve en primavera
exports.renta = () => { const w = 920, base = 300; let g = ''; const M = ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  g += `<defs><pattern id="rr" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="${P}"/><rect width="5" height="12" fill="#fff" opacity=".25"/></pattern></defs>`;
  M.forEach((m, i) => { const x = i * 50; g += `<rect x="${x}" y="${base - 150}" width="38" height="150" rx="8" fill="${GR}"/><rect x="${x}" y="${base - 184}" width="38" height="30" rx="7" fill="url(#rr)"/><text x="${x + 19}" y="${base + 36}" text-anchor="middle" font-family="W" font-weight="600" font-size="22" fill="${GS}">${m}</text>`; });
  g += `<path d="M300 ${base - 200} C 420 ${base - 290}, 600 ${base - 270}, 650 ${base - 190}" fill="none" stroke="${P}" stroke-width="5" stroke-linecap="round" marker-end="url(#fr)"/><defs><marker id="fr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="${P}"/></marker></defs>`;
  g += `<rect x="640" y="${base - 180}" width="280" height="180" rx="24" fill="${P}"/><text x="780" y="${base - 116}" text-anchor="middle" font-family="W" font-weight="600" font-size="24" fill="#fff" opacity=".85">De abril a junio</text><text x="780" y="${base - 62}" text-anchor="middle" font-family="B" font-weight="800" font-size="33" fill="#fff">te lo devuelven</text>`;
  g += `<g transform="translate(0 ${base + 82})" font-family="W" font-weight="600" font-size="23"><rect x="0" y="-20" width="24" height="24" rx="6" fill="${GR}"/><text x="34" y="0" fill="${TX}">Lo que tocaba pagar</text><rect x="320" y="-20" width="24" height="24" rx="6" fill="url(#rr)"/><text x="354" y="0" fill="${TX}">Lo que te retuvieron de más</text></g>`;
  return svg(w, base + 100, g); };

// La inflación de cada mes y su media: lo que suben las pensiones
exports.pensiones = () => { const w = 920, base = 330, esc = 58, IPC = [2.9, 2.3, 2.3, 3.4, 3.2, 3.2, 3.2, 3.6, 4.3, 4.9, 4.9, 4.0], M = ['dic', 'ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov']; let g = '';
  IPC.forEach((v, i) => { const x = 10 + i * 76; g += `<rect x="${x}" y="${base - v * esc}" width="52" height="${v * esc}" rx="10" fill="${P2}"/><text x="${x + 26}" y="${base + 34}" text-anchor="middle" font-family="W" font-weight="600" font-size="21" fill="${GS}">${M[i]}</text>`; });
  const y = base - 3.5 * esc; g += `<line x1="0" x2="${w}" y1="${y}" y2="${y}" stroke="${V}" stroke-width="6" stroke-dasharray="16 11"/><rect x="0" y="${y - 82}" width="390" height="62" rx="31" fill="${V}"/><text x="195" y="${y - 40}" text-anchor="middle" font-family="B" font-weight="800" font-size="32" fill="#fff">Media: 3,5 % = subida</text>`;
  g += `<text x="0" y="${base + 80}" font-family="W" font-weight="600" font-size="23" fill="${GS}">Inflación de cada mes, de diciembre de 2025 a noviembre de 2026 (INE).</text>`;
  return svg(w, base + 92, g); };
