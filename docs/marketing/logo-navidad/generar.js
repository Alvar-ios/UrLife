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
const OPC = [
  { k: 'actual', t: 'Actual', d: 'El logo de siempre', svg: icono(NEGRO, PALOMA + MONEDA) },
  { k: 'gorro', t: 'A · Gorro de Papá Noel', d: 'La moneda lleva gorro', svg: icono(NEGRO, PALOMA + MONEDA +
    "<path d='M210 318 Q214 270 262 262 Q300 256 318 272 Q300 278 296 306 Z' fill='#D7263D'/><rect x='202' y='304' width='108' height='22' rx='11' fill='#fff'/><circle cx='320' cy='272' r='13' fill='#fff'/>") },
  { k: 'bola', t: 'B · Bola de árbol', d: 'La moneda cuelga de la paloma', svg: icono(NEGRO + "<radialGradient id='b' cx='.35' cy='.32' r='.75'><stop offset='0' stop-color='#FF5A5F'/><stop offset='1' stop-color='#A3121F'/></radialGradient>", PALOMA +
    "<path d='M256 256 L256 278' stroke='#FFC93C' stroke-width='5' stroke-linecap='round'/><rect x='240' y='276' width='32' height='16' rx='4' fill='#FFC93C'/><circle cx='256' cy='334' r='48' fill='url(#b)'/><ellipse cx='238' cy='314' rx='12' ry='8' fill='#fff' opacity='.45' transform='rotate(-30 238 314)'/>") },
  { k: 'verde', t: 'C · Verde y dorado', d: 'Solo cambia el fondo', svg: icono(FONDO('#24704A', '#0A2E1E'), PALOMA + MONEDA) },
  { k: 'rojo', t: 'D · Rojo y dorado', d: 'Solo cambia el fondo', svg: icono(FONDO('#C42A35', '#5E0B12'), PALOMA + MONEDA) },
  { k: 'nieve', t: 'E · Nevando', d: 'Copos cayendo detrás', svg: icono(NEGRO, PALOMA + MONEDA, copos.join('')) },
];
OPC.forEach((o) => o.k !== 'actual' && fs.writeFileSync(path.join(__dirname, 'opcion-' + o.k + '.svg'), o.svg));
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
<h1>Logo de Navidad · propuestas</h1><p class="s">Un solo cambio en cada una. La paloma es exactamente la misma en todas. Abajo, cómo se ve pequeño (pantalla del móvil y pestaña del navegador).</p>
<div class="g">${OPC.map((o) => `<div class="c${o.k === 'actual' ? ' act' : ''}">${img(o, 260, 58)}<div class="t">${o.t}</div><div class="d">${o.d}</div>
<div class="peq">${img(o, 64, 15)}${img(o, 32, 7)}<span>en el móvil</span></div><div class="peq cl">${img(o, 64, 15)}${img(o, 20, 4)}<span>en claro</span></div></div>`).join('')}</div></body></html>`;
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } });
  fs.writeFileSync('/tmp/_logos.html', html); await p.goto('file:///tmp/_logos.html'); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(__dirname, 'propuestas.jpg'), type: 'jpeg', quality: 92, fullPage: true }); await b.close(); console.log('Hecho'); })();
