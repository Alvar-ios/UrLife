// Plantilla de carruseles informativos de PalomApp (1080 × 1350, Instagram y TikTok).
// Uso: node docs/marketing/rrss/plantilla/plantilla.js <datos.js> <carpeta-salida>
// El archivo de datos exporta { serie, color, fuente, paginas: [...] }. Tipos de página:
//   portada  { titulo, acento, cifra, unidad, sub, desliza, tam? }  (tam = tamaño de la cifra grande en px)
//   icono? en el archivo de datos: logo de arriba (por defecto assets/icono-512.png)
//   barras   { titulo, sub, filas: [[nombre, valor, nota?]], total?, sufijo }
//   cifra    { cifra, unidad, titulo, texto }
//   duo      { titulo, a: {cifra, texto}, b: {cifra, texto} }
//   lista    { titulo, items: [[titulo, texto]] }
//   cierre   { titulo, acento, texto, llamada, firma }
//   arte     { titulo, sub, arte, nota }   (un dibujo grande: mapa, gráfico…)
// sinCopos: true en una página quita los copos y estrellas del tema navideño (deja la guirnalda), para páginas muy llenas.
// Cualquier portada, cifra, barras o lista admite arte (HTML/SVG) y cada punto de una lista un icono propio (4.º valor).
// Estilo: el de los carruseles anteriores (crema, Bricolage + Work Sans, morado de la marca). Requiere Chromium (Playwright).
const path = require('path'), fs = require('fs');
const { chromium } = require(process.env.PW || '/opt/node-tools/node_modules/playwright');
const [DATOS, OUT] = process.argv.slice(2);
if (!DATOS || !OUT) { console.log('Uso: node plantilla.js <datos.js> <salida>'); process.exit(1); }
const D = require(path.resolve(DATOS)); fs.mkdirSync(OUT, { recursive: true });
const R = path.resolve(__dirname, '../../../..'), u = (f) => 'file://' + path.resolve(f);
const ICO = u(R + '/' + (D.icono || 'assets/icono-512.png'));
const C = D.color || '#6C4CE6', C2 = D.color2 || C, NAV = D.tema === 'navidad';
// Decorado navideño: copos y estrellas finos repartidos (siempre los mismos: semilla fija), y una guirnalda de puntos arriba
const deco = (sinCopos) => { if (!NAV) return ''; let r = 7, h = ''; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  const copo = (x, y, t, o, g) => `<g transform="translate(${x} ${y}) rotate(${g})" opacity="${o}" stroke="${C2}" stroke-width="${t / 9}" stroke-linecap="round">` + [0, 60, 120].map((a) => `<line x1="0" y1="${-t}" x2="0" y2="${t}" transform="rotate(${a})"/>`).join('') + `</g>`;
  const estrella = (x, y, t, o) => `<path transform="translate(${x} ${y})" opacity="${o}" fill="#E0A82E" d="M0 ${-t} L${t * .28} ${-t * .28} L${t} 0 L${t * .28} ${t * .28} L0 ${t} L${-t * .28} ${t * .28} L${-t} 0 L${-t * .28} ${-t * .28}Z"/>`;
  for (let i = 0; i < 26; i++) { const x = rnd() * 1080, y = 150 + rnd() * 1120, borde = (x < 70 || x > 1010 || (y > 1170 && y < 1235) || y < 230) && y < 1235; if (!borde) continue; h += rnd() > .3 ? copo(x, y, 10 + rnd() * 16, .16 + rnd() * .18, rnd() * 60) : estrella(x, y, 8 + rnd() * 10, .45 + rnd() * .3); }
  const guir = Array.from({ length: 19 }, (_, i) => { const x = 40 + i * 55.5, y = 18 + Math.sin(i / 18 * Math.PI) * 16; return `<circle cx="${x}" cy="${y}" r="7" fill="${['#C9302C', '#E0A82E', '#1E7A4A'][i % 3]}"/>`; }).join('');
  return `<svg class="deco" viewBox="0 0 1080 1350" width="1080" height="1350"><path d="M0 8 Q540 50 1080 8" fill="none" stroke="#14162B" stroke-opacity=".18" stroke-width="2"/>${guir}${sinCopos ? '' : h}</svg>`; };
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const tinte = (a) => 'rgba(' + [1, 3, 5].map((i) => parseInt(C.slice(i, i + 2), 16)).join(',') + ',' + a + ')';
const tinte2 = (a) => 'rgba(' + [1, 3, 5].map((i) => parseInt(C2.slice(i, i + 2), 16)).join(',') + ',' + a + ')';
const CSS = `@font-face{font-family:B;src:url('${u(R + '/fonts/bricolage-grotesque.woff2')}');font-weight:200 800}
@font-face{font-family:W;src:url('${u(R + '/fonts/work-sans-latin-500-normal.woff2')}');font-weight:500}
@font-face{font-family:W;src:url('${u(R + '/fonts/work-sans-latin-600-normal.woff2')}');font-weight:600}
@font-face{font-family:W;src:url('${u(R + '/fonts/work-sans-latin-700-normal.woff2')}');font-weight:700}
*{box-sizing:border-box}.deco{position:absolute;inset:0;pointer-events:none;z-index:0}.top,.cuerpo,.pie{position:relative;z-index:1}html,body{margin:0;width:1080px;height:1350px;overflow:hidden}
body{font-family:W,sans-serif;color:#14162B;background:radial-gradient(ellipse 85% 55% at 50% 40%,${tinte(NAV ? .09 : .13)} 0%,rgba(255,255,255,0) 70%),${NAV ? '#F8F4EE' : '#F6F5F1'};display:flex;flex-direction:column}
.top{display:flex;align-items:center;justify-content:space-between;padding:56px 64px 0}
.marca{display:flex;align-items:center;gap:16px;font:700 36px B,sans-serif;letter-spacing:-.02em}.marca img{width:58px;height:58px;border-radius:15px}
.serie{font:700 21px W;letter-spacing:.06em;text-transform:uppercase;color:${C};background:${tinte(.12)};padding:10px 18px;border-radius:99px}
.cuerpo{flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 80px}
.pie{display:flex;justify-content:space-between;align-items:flex-end;gap:30px;padding:0 64px 46px;font:500 19px/1.35 W;color:#8a8c9c}
.pie .n{font:700 20px W;color:#b4b5c2;white-space:nowrap}
h1{font:800 96px/.96 B,sans-serif;letter-spacing:-.04em;margin:0}h1 span,h2 span{color:${C}}
h2{font:800 66px/1.02 B,sans-serif;letter-spacing:-.03em;margin:0 0 18px}
.sub{font:500 34px/1.38 W;color:#2a2c40;margin-top:26px;max-width:880px}
.desliza{margin-top:40px;font:600 28px W;color:${C}}
.gran{font:800 300px/.85 B,sans-serif;letter-spacing:-.06em;color:${C};margin:36px 0 0;white-space:nowrap}.gran small{font-size:.42em;letter-spacing:-.02em;margin-left:14px}
.ud{font:600 34px W;color:#2a2c40;margin-top:10px}
.filas{margin-top:40px;display:flex;flex-direction:column;gap:26px}
.fila .nom{display:flex;justify-content:space-between;align-items:baseline;font:600 31px W;margin-bottom:10px}.fila .nom b{font:800 40px B;letter-spacing:-.02em}
.fila .nom em{font:500 22px W;color:#8a8c9c;font-style:normal;margin-left:12px}
.bar{height:22px;border-radius:99px;background:rgba(20,22,43,.07);overflow:hidden}.bar i{display:block;height:100%;border-radius:99px;background:${C}}
.fila:not(:first-child) .bar i{opacity:.55}.fila:nth-child(even) .bar i{background:${C2};opacity:.8}
.total{margin-top:34px;padding-top:24px;border-top:2px solid rgba(20,22,43,.1);display:flex;justify-content:space-between;font:700 34px W}.total b{font:800 48px B;color:${C}}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:40px}
.caja{background:#fff;border-radius:34px;padding:40px 36px;box-shadow:0 20px 50px -30px rgba(20,22,43,.35)}
.caja b{display:block;font:800 120px/.9 B;letter-spacing:-.05em;color:${C}}.caja p{font:500 29px/1.35 W;margin:20px 0 0;color:#2a2c40}
.items{margin-top:34px;display:flex;flex-direction:column;gap:22px}
.it{display:flex;gap:26px;align-items:flex-start;background:#fff;border-radius:28px;padding:28px 32px;box-shadow:0 16px 40px -30px rgba(20,22,43,.35)}
.it .k{flex:none;width:58px;height:58px;border-radius:50%;background:${tinte(.14)};color:${C};font:800 30px/58px B;text-align:center}
.it{align-items:center}.it b{display:block;font:700 34px/1.2 W;margin-bottom:8px}.it span{font:500 27px/1.38 W;color:#4a4c60}.it .chip{display:inline-flex;align-items:center;gap:10px;font:600 24px W;color:${C2};background:${tinte2(.08)};border:2px solid ${tinte2(.35)};border-radius:99px;padding:5px 16px 5px 8px}.chip img{width:30px;height:30px;border-radius:8px}
.firma{margin-top:44px;display:flex;align-items:center;gap:18px;font:500 27px/1.35 W;color:#4a4c60}.firma img{width:54px;height:54px;border-radius:14px}
.movil{width:600px;height:470px;margin:44px auto 0;overflow:hidden;border:14px solid #22232B;border-bottom:0;border-radius:64px 64px 0 0;background:#0A0A0C;box-shadow:0 -6px 40px -18px rgba(20,22,43,.5);-webkit-mask-image:linear-gradient(#000 78%,transparent)}.movil img{width:100%;display:block}.arte{margin-top:34px}.arte svg{max-width:100%}.it .k svg{width:32px;height:32px;display:block;margin:13px auto 0;color:inherit}.centro{text-align:center;align-items:center}.centro .sub{margin-left:auto;margin-right:auto}`;
const top = `<div class="top"><div class="marca"><img src="${ICO}">PalomApp</div>${D.serie ? `<div class="serie">${esc(D.serie)}</div>` : '<div class="serie" style="background:none;color:#6b6d80;text-transform:none;letter-spacing:0">@palomapp_es</div>'}</div>`;
const html = (cuerpo, i, n, fuente, sinCopos) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${deco(sinCopos)}${top}<div class="cuerpo${cuerpo.c || ''}">${cuerpo.h}</div><div class="pie"><span>${esc(fuente)}</span><span class="n">${i}/${n}</span></div></body></html>`;
const num = (v) => String(Math.round(Number(v))).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); // 6.000 también con punto (toLocaleString no lo pone con 4 cifras)
const T = {
  portada: (p) => ({ h: `<h1>${esc(p.titulo)}${p.acento ? `<br><span>${esc(p.acento)}</span>` : ''}</h1>${p.arte ? `<div class="arte">${p.arte}</div>` : ''}${p.cifra ? `<div class="gran"${p.tam ? ` style="font-size:${p.tam}px"` : ''}>${esc(p.cifra)}${p.unidad ? `<small>${esc(p.unidad)}</small>` : ''}</div>` : ''}${p.sub ? `<div class="sub">${p.sub}</div>` : ''}<div class="desliza">${esc(p.desliza || 'Desliza →')}</div>` }),
  barras: (p) => { const max = Math.max(...p.filas.map((f) => f[1])); return { h: `<h2>${p.titulo}</h2>${p.sub ? `<div class="sub" style="margin-top:0">${p.sub}</div>` : ''}<div class="filas">${p.filas.map((f) => `<div class="fila"><div class="nom"><span>${esc(f[0])}${f[2] ? `<em>${esc(f[2])}</em>` : ''}</span><b>${num(f[1])}${esc(p.sufijo || '')}</b></div><div class="bar"><i style="width:${(f[1] / max * 100).toFixed(1)}%"></i></div></div>`).join('')}</div>${p.total ? `<div class="total"><span>${esc(p.total[0])}</span><b>${num(p.total[1])}${esc(p.sufijo || '')}</b></div>` : ''}${p.arte ? `<div class="arte">${p.arte}</div>` : ''}` }; },
  cifra: (p) => ({ h: `<div class="gran" style="margin:0${p.tam ? `;font-size:${p.tam}px` : ''}">${esc(p.cifra)}${p.unidad ? `<small>${esc(p.unidad)}</small>` : ''}</div><h2 style="margin-top:40px">${p.titulo}</h2>${p.texto ? `<div class="sub" style="margin-top:0">${p.texto}</div>` : ''}${p.arte ? `<div class="arte">${p.arte}</div>` : ''}` }),
  duo: (p) => ({ h: `<h2>${p.titulo}</h2><div class="duo">${[p.a, p.b].map((x) => `<div class="caja"><b>${esc(x.cifra)}</b><p>${x.texto}</p></div>`).join('')}</div>${p.nota ? `<div class="sub">${p.nota}</div>` : ''}` }),
  lista: (p) => ({ h: `<h2>${p.titulo}</h2>${p.arte ? `<div class="arte">${p.arte}</div>` : ''}<div class="items">${p.items.map((x, i) => `<div class="it"><div class="k">${x[3] || i + 1}</div><div><b>${esc(x[0])}</b>${x[2] ? `<span class=\"chip\"><img src=\"${ICO}\">${esc(x[2])}</span>` : `<span>${x[1]}</span>`}</div></div>`).join('')}</div>` }),
  arte: (p) => ({ h: `<h2>${p.titulo}</h2>${p.sub ? `<div class="sub" style="margin-top:0">${p.sub}</div>` : ''}${p.arte ? `<div class="arte">${p.arte}</div>` : ''}${p.nota ? `<div class="sub" style="font-size:28px;color:#4a4c60">${p.nota}</div>` : ''}` }),
  cierre: (p) => ({ c: ' centro', h: `<h1 style="font-size:88px">${esc(p.titulo)}${p.acento ? `<br><span>${esc(p.acento)}</span>` : ''}</h1>${p.texto ? `<div class="sub">${p.texto}</div>` : ''}${p.llamada ? `<div class="desliza">${esc(p.llamada)}</div>` : ''}${p.movil ? `<div class="movil"><img src="${u(path.resolve(path.dirname(DATOS), p.movil))}"></div>` : ''}${p.firma ? `<div class="firma" style="justify-content:center"><img src="${ICO}"><span>${p.firma}</span></div>` : ''}` }),
};
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1080, height: 1350 } }), n = D.paginas.length;
  for (let i = 0; i < n; i++) {
    const p = D.paginas[i], f = path.join(OUT, '_t.html');
    fs.writeFileSync(f, html(T[p.tipo](p), i + 1, n, p.fuente || D.fuente || '', p.sinCopos));
    await pg.goto(u(f)); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(150);
    const fallo = await pg.evaluate(() => { const c = document.querySelector('.cuerpo'); return document.scrollingElement.scrollHeight > 1351 || c.scrollHeight > c.clientHeight + 1 || [...document.querySelectorAll('.gran,.nom,h1,h2')].some((e) => e.scrollWidth > e.clientWidth + 1); });
    if (fallo) console.log('AVISO: algo se sale en la página', i + 1);
    await pg.screenshot({ path: path.join(OUT, String(i + 1).padStart(2, '0') + '.jpg'), type: 'jpeg', quality: 93 });
  }
  fs.rmSync(path.join(OUT, '_t.html')); await b.close(); console.log('Hecho:', n, 'páginas en', OUT);
})();
