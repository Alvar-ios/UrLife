// Dibujos (SVG) del carrusel de la lotería. Todo inventado y dibujado aquí: nada copiado de los décimos oficiales.
const fs = require('fs'), path = require('path');
const V = '#1E7A4A', V2 = '#8CC7A4', GR = '#DCD6CB', RO = '#C9302C', TX = '#14162B', GS = '#6b6d80';
const svg = (w, h, c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="display:block;width:100%;height:auto;overflow:visible">${c}</svg>`;
const leyenda = (items, y, w) => { const paso = w / items.length; return items.map(([col, txt, hueco], i) => `<g transform="translate(${i * paso} ${y})">${hueco ? `<rect x="0" y="-20" width="26" height="26" rx="7" fill="none" stroke="${col}" stroke-width="3" stroke-dasharray="4 3"/>` : `<rect x="0" y="-20" width="26" height="26" rx="7" fill="${col}"/>`}<text x="38" y="0" font-family="W" font-weight="600" font-size="25" fill="${TX}">${txt}</text></g>`).join(''); };

// Las 5 bolas del bombo con el número del Gordo
exports.bolas = (num) => { const d = String(num).split(''), r = 80, paso = 178, w = paso * (d.length - 1) + r * 2 + 10;
  const g = `<defs><radialGradient id="bo" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#FFF6E2"/><stop offset=".55" stop-color="#E8C88E"/><stop offset="1" stop-color="#B98A45"/></radialGradient></defs>`;
  return svg(w, 200, g + d.map((c, i) => { const x = r + 5 + i * paso, y = 90; return `<ellipse cx="${x}" cy="${y + r + 4}" rx="${r * .8}" ry="10" fill="#14162B" opacity=".10"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#bo)"/><ellipse cx="${x - 26}" cy="${y - 34}" rx="22" ry="13" fill="#fff" opacity=".55" transform="rotate(-30 ${x - 26} ${y - 34})"/><text x="${x}" y="${y + 34}" text-anchor="middle" font-family="B" font-weight="800" font-size="100" fill="#3A2A14">${c}</text>`; }).join('')); };

// 100 décimos: 5 ganan más de lo que cuestan, 9 recuperan los 20 €, 86 no cobran nada
exports.decimos100 = () => { const cols = 20, rows = 5, w = 920, cw = 38, ch = 27, gx = (w - cols * cw) / (cols - 1), gy = 11; let h = '';
  for (let i = 0; i < 100; i++) { const x = (i % cols) * (cw + gx), y = Math.floor(i / cols) * (ch + gy), col = i < 5 ? V : i < 14 ? V2 : GR;
    h += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="5" fill="${col}"/><line x1="${x + cw * .7}" y1="${y + 4}" x2="${x + cw * .7}" y2="${y + ch - 4}" stroke="#fff" stroke-width="2" stroke-dasharray="3 3" opacity=".8"/>`; }
  const alto = rows * (ch + gy);
  return svg(w, alto + 70, h + leyenda([[V, '5 ganan dinero'], [V2, '9 recuperan los 20 €'], [GR, '86 no cobran nada']], alto + 50, w)); };

// 20 monedas de 1 €: 13 vuelven en premios, 7 no
exports.monedas = () => { const w = 920, r = 36, paso = (w - r * 2) / 9; let h = '';
  for (let i = 0; i < 20; i++) { const x = r + (i % 10) * paso, y = r + Math.floor(i / 10) * 92, si = i < 13;
    h += si ? `<circle cx="${x}" cy="${y}" r="${r}" fill="${V}"/><circle cx="${x}" cy="${y}" r="${r - 7}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><text x="${x}" y="${y + 12}" text-anchor="middle" font-family="B" font-weight="800" font-size="34" fill="#fff">€</text>`
      : `<circle cx="${x}" cy="${y}" r="${r - 1.5}" fill="none" stroke="#bdb6aa" stroke-width="3" stroke-dasharray="6 5"/><text x="${x}" y="${y + 12}" text-anchor="middle" font-family="B" font-weight="800" font-size="34" fill="#c9c2b4">€</text>`; }
  return svg(w, 250, h + leyenda([[V, '13 € vuelven en premios'], ['#bdb6aa', '7 € no vuelven', true]], 240, w)); };

// Un décimo del Gordo partido: lo que te queda y lo que se lleva Hacienda
exports.gordoPartido = () => { const w = 920, h = 150, x0 = 0, y0 = 46, an = w, al = 104, corte = an * .82;
  const forma = `M${x0 + 18} ${y0} H${x0 + an - 18} Q${x0 + an} ${y0} ${x0 + an} ${y0 + 18} V${y0 + al / 2 - 12} A12 12 0 0 0 ${x0 + an} ${y0 + al / 2 + 12} V${y0 + al - 18} Q${x0 + an} ${y0 + al} ${x0 + an - 18} ${y0 + al} H${x0 + 18} Q${x0} ${y0 + al} ${x0} ${y0 + al - 18} V${y0 + al / 2 + 12} A12 12 0 0 0 ${x0} ${y0 + al / 2 - 12} V${y0 + 18} Q${x0} ${y0} ${x0 + 18} ${y0}Z`;
  return svg(w, h + 10, `<defs><clipPath id="dc"><path d="${forma}"/></clipPath><pattern id="ra" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="${RO}"/><rect width="6" height="14" fill="#fff" opacity=".18"/></pattern></defs>
  <text x="0" y="28" font-family="W" font-weight="700" font-size="26" fill="${GS}">UN DÉCIMO DEL GORDO</text>
  <g clip-path="url(#dc)"><rect x="0" y="${y0}" width="${corte}" height="${al}" fill="${V}"/><rect x="${corte}" y="${y0}" width="${an - corte}" height="${al}" fill="url(#ra)"/></g>
  <line x1="${corte}" y1="${y0 - 8}" x2="${corte}" y2="${y0 + al + 8}" stroke="${TX}" stroke-width="3" stroke-dasharray="7 6"/>
  <text x="30" y="${y0 + 64}" font-family="B" font-weight="800" font-size="44" fill="#fff">328.000 € para ti <tspan font-family="W" font-weight="600" font-size="26" fill="#fff" fill-opacity=".8">· 82 %</tspan></text>
  <text x="${corte + (an - corte) / 2}" y="${y0 + 50}" text-anchor="middle" font-family="B" font-weight="800" font-size="30" fill="#fff">72.000 €</text><text x="${corte + (an - corte) / 2}" y="${y0 + 82}" text-anchor="middle" font-family="W" font-weight="600" font-size="22" fill="#fff">Hacienda</text>`); };

// Un décimo compartido entre cuatro, cada parte con su persona
exports.compartido = () => { const w = 920, al = 176, y0 = 8, partes = 4, an = w / partes, cols = ['#2563A8', '#B83A6B', '#C26A12', '#1E7A4A'], ini = ['A', 'L', 'M', 'T'];
  let h = `<rect x="0" y="${y0}" width="${w}" height="${al}" rx="22" fill="#fff" stroke="#E2DBCF" stroke-width="2"/>`;
  for (let i = 0; i < partes; i++) { const cx = an * i + an / 2;
    if (i) h += `<line x1="${an * i}" y1="${y0 + 14}" x2="${an * i}" y2="${y0 + al - 14}" stroke="#bdb6aa" stroke-width="3" stroke-dasharray="8 7"/>`;
    h += `<circle cx="${cx}" cy="${y0 + 66}" r="36" fill="${cols[i]}"/><text x="${cx}" y="${y0 + 79}" text-anchor="middle" font-family="B" font-weight="800" font-size="36" fill="#fff">${ini[i]}</text><text x="${cx}" y="${y0 + 146}" text-anchor="middle" font-family="B" font-weight="800" font-size="32" fill="${TX}">82.000 €</text>`; }
  return svg(w, al + 60, h + `<text x="0" y="${y0 + al + 46}" font-family="W" font-weight="600" font-size="24" fill="${GS}">Un décimo del Gordo entre cuatro: 328.000 € / 4, ya con Hacienda descontada.</text>`); };

// 30 años = 360 cuadraditos de 911 €
exports.meses = () => { const cols = 30, rows = 12, w = 920, lado = 23, g = (w - cols * lado) / (cols - 1); let h = '';
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) h += `<rect x="${c * (lado + g)}" y="${r * (lado + 6)}" width="${lado}" height="${lado}" rx="5" fill="${V}"/>`;
  const y = rows * (lado + 6) + 34, xa = (c) => c * (lado + g) + lado / 2;
  const et = [[0, 'año 1'], [9, 'año 10'], [19, 'año 20'], [29, 'año 30']].map(([c, t]) => `<text x="${xa(c)}" y="${y}" text-anchor="${c === 0 ? 'start' : c === 29 ? 'end' : 'middle'}" font-family="W" font-weight="600" font-size="22" fill="${GS}">${t}</text>`).join('');
  return svg(w, y + 50, h + et + `<text x="0" y="${y + 44}" font-family="W" font-weight="600" font-size="24" fill="${TX}">Cada cuadradito, un mes de 911 €.</text>`); };

// Iconos de la propia app (de ICONS en app.js), para las listas
exports.icono = (k) => { const s = fs.readFileSync(path.resolve(__dirname, '../../../../../app.js'), 'utf8'), i = s.indexOf('const ICONS = {'), j = s.indexOf('\n};', i);
  const I = new Function(s.slice(i, j + 3).replace('const ICONS =', 'return'))(); return String(I[k]); };
