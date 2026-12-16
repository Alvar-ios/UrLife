// Propuestas de logo navideño (16/12/2026). La paloma (el trazo) es EXACTAMENTE la del logo: mismo path, grosor y posición.
// node generar.js → crea opcion-*.svg y propuestas.jpg (Chromium).
const fs = require('fs'), path = require('path');
const PALOMA = "<path d='M84 238 Q112 202 172 198 Q224 196 256 246 Q288 196 340 194 Q402 194 430 214' fill='none' stroke='#fff' stroke-width='22' stroke-linecap='round' stroke-linejoin='round'/>";
const MONEDA = "<circle cx='256' cy='334' r='48' fill='#FFC93C'/>";
const FONDO = (a, b) => `<linearGradient id="q" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const icono = (defs, dentro, fuera = '') => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><title>PalomApp</title><defs>${defs}</defs><rect width='512' height='512' fill='url(#q)'/>${fuera}<g transform='translate(256 256) scale(.82) translate(-256 -290)'>${dentro}</g></svg>`;
const NEGRO = FONDO('#2E2E3A', '#08080C');
// Nieve: copos (puntos) fijos, lejos del trazo y de la moneda
let r = 11; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
const copos = []; while (copos.length < 26) { const x = 30 + rnd() * 452, y = 30 + rnd() * 452, gx = (x - 256) / .82 + 256, gy = (y - 256) / .82 + 290;
  const cercaTrazo = gy > 170 && gy < 275 && gx > 60 && gx < 455, cercaMoneda = Math.hypot(gx - 256, gy - 334) < 75; if (!cercaTrazo && !cercaMoneda) copos.push(`<circle cx='${x.toFixed(0)}' cy='${y.toFixed(0)}' r='${(3 + rnd() * 5).toFixed(1)}' fill='#fff' opacity='${(.45 + rnd() * .45).toFixed(2)}'/>`); }
// 2.ª ronda (16/12): la B con distintos colores de bola y la B con nieve (E). Copos más grandes y menos, para que se lean en pequeño.
let r2 = 5; const rnd2 = () => (r2 = (r2 * 9301 + 49297) % 233280) / 233280;
const copos2 = []; while (copos2.length < 14) { const x = 40 + rnd2() * 432, y = 40 + rnd2() * 432, gx = (x - 256) / .82 + 256, gy = (y - 256) / .82 + 290;
  const cerca = (gy > 160 && gy < 285 && gx > 55 && gx < 460) || Math.hypot(gx - 256, gy - 334) < 80; if (!cerca && !copos2.some((c) => Math.hypot(c[0] - x, c[1] - y) < 70)) copos2.push([x, y, 6 + rnd2() * 6]); }
const NIEVE = copos2.map(([x, y, rr]) => `<circle cx='${x.toFixed(0)}' cy='${y.toFixed(0)}' r='${rr.toFixed(1)}' fill='#fff' opacity='.85'/>`).join('');
const bola = (c1, c2, cap) => "<radialGradient id='b' cx='.35' cy='.32' r='.75'><stop offset='0' stop-color='" + c1 + "'/><stop offset='1' stop-color='" + c2 + "'/></radialGradient>";
const BOLA = (cap) => `<path d='M256 256 L256 278' stroke='${cap}' stroke-width='5' stroke-linecap='round'/><rect x='240' y='276' width='32' height='16' rx='4' fill='${cap}'/><circle cx='256' cy='334' r='48' fill='url(#b)'/><ellipse cx='238' cy='314' rx='12' ry='8' fill='#fff' opacity='.45' transform='rotate(-30 238 314)'/>`;
const OPC = [
  { k: 'b-rojo', t: 'B1 · Bola roja', d: 'La de la primera ronda', svg: icono(NEGRO + bola('#FF5A5F', '#A3121F'), PALOMA + BOLA('#FFC93C')) },
  { k: 'b-dorada', t: 'B2 · Bola dorada', d: 'El amarillo de siempre, con brillo', svg: icono(NEGRO + bola('#FFE38A', '#E0A21C'), PALOMA + BOLA('#C9CED8')) },
  { k: 'b-verde', t: 'B3 · Bola verde', d: 'Verde abeto', svg: icono(NEGRO + bola('#4FD18B', '#126B3E'), PALOMA + BOLA('#FFC93C')) },
  { k: 'b-plata', t: 'B4 · Bola plateada', d: 'Plata y azul hielo', svg: icono(NEGRO + bola('#F2F6FF', '#8C9BB8'), PALOMA + BOLA('#FFC93C')) },
  { k: 'b-morada', t: 'B5 · Bola morada', d: 'El morado de la marca', svg: icono(NEGRO + bola('#9C84FF', '#4B2FC2'), PALOMA + BOLA('#FFC93C')) },
  { k: 'be-rojo', t: 'B + E · Roja con nieve', d: 'Bola roja y copos', svg: icono(NEGRO + bola('#FF5A5F', '#A3121F'), PALOMA + BOLA('#FFC93C'), NIEVE) },
  { k: 'be-dorada', t: 'B + E · Dorada con nieve', d: 'Bola dorada y copos', svg: icono(NEGRO + bola('#FFE38A', '#E0A21C'), PALOMA + BOLA('#C9CED8'), NIEVE) },
  { k: 'be-azul', t: 'B + E · Noche azul', d: 'Fondo azul noche, bola plateada y copos', svg: icono(FONDO('#22305E', '#0A0F24') + bola('#F2F6FF', '#8C9BB8'), PALOMA + BOLA('#FFC93C'), NIEVE) },
  { k: 'be-verde', t: 'B + E · Bosque', d: 'Fondo verde, bola roja y copos', svg: icono(FONDO('#24704A', '#0A2E1E') + bola('#FF5A5F', '#A3121F'), PALOMA + BOLA('#FFC93C'), NIEVE) },
];
OPC.forEach((o) => o.k !== 'actual' && fs.writeFileSync(path.join(__dirname, 'opcion2-' + o.k + '.svg'), o.svg));
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const R = path.resolve(__dirname, '../../..'), u = (f) => 'file://' + path.resolve(f);
const img = (o, s, rad) => `<img src="data:image/svg+xml;base64,${Buffer.from(o.svg).toString('base64')}" style="width:${s}px;height:${s}px;border-radius:${rad}px">`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:B;src:url('${u(R + '/fonts/bricolage-grotesque.woff2')}');font-weight:200 800}
@font-face{font-family:W;src:url('${u(R + '/fonts/work-sans-latin-600-normal.woff2')}');font-weight:600}
body{margin:0;width:1500px;background:#F6F5F1;font-family:W;color:#14162B;padding:50px 50px 40px;box-sizing:border-box}
h1{font:800 54px B;letter-spacing:-.03em;margin:0 0 6px}p.s{font:600 22px W;color:#6b6d80;margin:0 0 36px}
.g{display:grid;grid-template-columns:repeat(3,1fr);gap:26px}.c{background:#fff;border-radius:30px;padding:28px;box-shadow:0 16px 40px -28px rgba(20,22,43,.4)}
.c.act{background:#ECEBE6}.t{font:800 28px B;margin:18px 0 2px}.d{font:600 19px W;color:#6b6d80}
.peq{display:flex;align-items:center;gap:18px;margin-top:18px;padding:14px 16px;border-radius:18px;background:#1b1c22}.peq span{font:600 15px W;color:#fff}
.peq.cl{background:#e9e7e2}.peq.cl span{color:#14162B}</style></head><body>
<h1>Logo de Navidad · 2.ª ronda</h1><p class="s">La B con distintos colores de bola, y la B con nieve. La paloma es exactamente la misma en todas. Abajo, cómo se ve pequeño (pantalla del móvil y pestaña del navegador).</p>
<div class="g">${OPC.map((o) => `<div class="c${o.k === 'actual' ? ' act' : ''}">${img(o, 260, 58)}<div class="t">${o.t}</div><div class="d">${o.d}</div>
<div class="peq">${img(o, 64, 15)}${img(o, 32, 7)}<span>en el móvil</span></div><div class="peq cl">${img(o, 64, 15)}${img(o, 20, 4)}<span>en claro</span></div></div>`).join('')}</div></body></html>`;
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } });
  fs.writeFileSync('/tmp/_logos.html', html); await p.goto('file:///tmp/_logos.html'); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(__dirname, 'propuestas-2.jpg'), type: 'jpeg', quality: 92, fullPage: true }); await b.close(); console.log('Hecho'); })();
