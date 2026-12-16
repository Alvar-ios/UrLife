// Plantilla de carruseles informativos de PalomApp (1080 × 1350, Instagram y TikTok).
// Uso: node docs/marketing/rrss/plantilla/plantilla.js <datos.js> <carpeta-salida>
// El archivo de datos exporta { serie, color, fuente, paginas: [...] }. Tipos de página:
//   portada  { titulo, acento, cifra, unidad, sub, desliza }
//   barras   { titulo, sub, filas: [[nombre, valor, nota?]], total?, sufijo }
//   cifra    { cifra, unidad, titulo, texto }
//   duo      { titulo, a: {cifra, texto}, b: {cifra, texto} }
//   lista    { titulo, items: [[titulo, texto]] }
//   cierre   { titulo, acento, texto, llamada, firma }
// Estilo: el de los carruseles anteriores (crema, Bricolage + Work Sans, morado de la marca). Requiere Chromium (Playwright).
const path = require('path'), fs = require('fs');
const { chromium } = require(process.env.PW || '/opt/node-tools/node_modules/playwright');
const [DATOS, OUT] = process.argv.slice(2);
if (!DATOS || !OUT) { console.log('Uso: node plantilla.js <datos.js> <salida>'); process.exit(1); }
const D = require(path.resolve(DATOS)); fs.mkdirSync(OUT, { recursive: true });
const R = path.resolve(__dirname, '../../../..'), u = (f) => 'file://' + path.resolve(f);
const C = D.color || '#6C4CE6';
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const tinte = (a) => 'rgba(' + [1, 3, 5].map((i) => parseInt(C.slice(i, i + 2), 16)).join(',') + ',' + a + ')';
const CSS = `@font-face{font-family:B;src:url('${u(R + '/fonts/bricolage-grotesque.woff2')}');font-weight:200 800}
@font-face{font-family:W;src:url('${u(R + '/fonts/work-sans-latin-500-normal.woff2')}');font-weight:500}
@font-face{font-family:W;src:url('${u(R + '/fonts/work-sans-latin-600-normal.woff2')}');font-weight:600}
@font-face{font-family:W;src:url('${u(R + '/fonts/work-sans-latin-700-normal.woff2')}');font-weight:700}
*{box-sizing:border-box}html,body{margin:0;width:1080px;height:1350px;overflow:hidden}
body{font-family:W,sans-serif;color:#14162B;background:radial-gradient(ellipse 85% 55% at 50% 40%,${tinte(.13)} 0%,rgba(255,255,255,0) 70%),#F6F5F1;display:flex;flex-direction:column}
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
.fila:not(:first-child) .bar i{opacity:.55}
.total{margin-top:34px;padding-top:24px;border-top:2px solid rgba(20,22,43,.1);display:flex;justify-content:space-between;font:700 34px W}.total b{font:800 48px B;color:${C}}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:40px}
.caja{background:#fff;border-radius:34px;padding:40px 36px;box-shadow:0 20px 50px -30px rgba(20,22,43,.35)}
.caja b{display:block;font:800 120px/.9 B;letter-spacing:-.05em;color:${C}}.caja p{font:500 29px/1.35 W;margin:20px 0 0;color:#2a2c40}
.items{margin-top:34px;display:flex;flex-direction:column;gap:22px}
.it{display:flex;gap:26px;align-items:flex-start;background:#fff;border-radius:28px;padding:28px 32px;box-shadow:0 16px 40px -30px rgba(20,22,43,.35)}
.it .k{flex:none;width:58px;height:58px;border-radius:50%;background:${tinte(.14)};color:${C};font:800 30px/58px B;text-align:center}
.it b{display:block;font:700 32px/1.2 W;margin-bottom:6px}.it span{font:500 27px/1.38 W;color:#4a4c60}
.firma{margin-top:44px;display:flex;align-items:center;gap:18px;font:500 27px/1.35 W;color:#4a4c60}.firma img{width:54px;height:54px;border-radius:14px}
.centro{text-align:center;align-items:center}.centro .sub{margin-left:auto;margin-right:auto}`;
const top = `<div class="top"><div class="marca"><img src="${u(R + '/assets/icono-512.png')}">PalomApp</div>${D.serie ? `<div class="serie">${esc(D.serie)}</div>` : '<div class="serie" style="background:none;color:#6b6d80;text-transform:none;letter-spacing:0">@palomapp_es</div>'}</div>`;
const html = (cuerpo, i, n, fuente) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${top}<div class="cuerpo${cuerpo.c || ''}">${cuerpo.h}</div><div class="pie"><span>${esc(fuente)}</span><span class="n">${i}/${n}</span></div></body></html>`;
const num = (v) => Number(v).toLocaleString('es-ES');
const T = {
  portada: (p) => ({ h: `<h1>${esc(p.titulo)}${p.acento ? `<br><span>${esc(p.acento)}</span>` : ''}</h1>${p.cifra ? `<div class="gran">${esc(p.cifra)}${p.unidad ? `<small>${esc(p.unidad)}</small>` : ''}</div>` : ''}${p.sub ? `<div class="sub">${p.sub}</div>` : ''}<div class="desliza">${esc(p.desliza || 'Desliza →')}</div>` }),
  barras: (p) => { const max = Math.max(...p.filas.map((f) => f[1])); return { h: `<h2>${p.titulo}</h2>${p.sub ? `<div class="sub" style="margin-top:0">${p.sub}</div>` : ''}<div class="filas">${p.filas.map((f) => `<div class="fila"><div class="nom"><span>${esc(f[0])}${f[2] ? `<em>${esc(f[2])}</em>` : ''}</span><b>${num(f[1])}${esc(p.sufijo || '')}</b></div><div class="bar"><i style="width:${(f[1] / max * 100).toFixed(1)}%"></i></div></div>`).join('')}</div>${p.total ? `<div class="total"><span>${esc(p.total[0])}</span><b>${num(p.total[1])}${esc(p.sufijo || '')}</b></div>` : ''}` }; },
  cifra: (p) => ({ h: `<div class="gran" style="margin:0">${esc(p.cifra)}${p.unidad ? `<small>${esc(p.unidad)}</small>` : ''}</div><h2 style="margin-top:40px">${p.titulo}</h2>${p.texto ? `<div class="sub" style="margin-top:0">${p.texto}</div>` : ''}` }),
  duo: (p) => ({ h: `<h2>${p.titulo}</h2><div class="duo">${[p.a, p.b].map((x) => `<div class="caja"><b>${esc(x.cifra)}</b><p>${x.texto}</p></div>`).join('')}</div>${p.nota ? `<div class="sub">${p.nota}</div>` : ''}` }),
  lista: (p) => ({ h: `<h2>${p.titulo}</h2><div class="items">${p.items.map((x, i) => `<div class="it"><div class="k">${i + 1}</div><div><b>${esc(x[0])}</b><span>${x[1]}</span></div></div>`).join('')}</div>` }),
  cierre: (p) => ({ c: ' centro', h: `<h1 style="font-size:88px">${esc(p.titulo)}${p.acento ? `<br><span>${esc(p.acento)}</span>` : ''}</h1>${p.texto ? `<div class="sub">${p.texto}</div>` : ''}${p.llamada ? `<div class="desliza">${esc(p.llamada)}</div>` : ''}${p.firma ? `<div class="firma" style="justify-content:center"><img src="${u(R + '/assets/icono-512.png')}"><span>${p.firma}</span></div>` : ''}` }),
};
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1080, height: 1350 } }), n = D.paginas.length;
  for (let i = 0; i < n; i++) {
    const p = D.paginas[i], f = path.join(OUT, '_t.html');
    fs.writeFileSync(f, html(T[p.tipo](p), i + 1, n, p.fuente || D.fuente || ''));
    await pg.goto(u(f)); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(150);
    const fallo = await pg.evaluate(() => { const c = document.querySelector('.cuerpo'); return document.scrollingElement.scrollHeight > 1351 || c.scrollHeight > c.clientHeight + 1 || [...document.querySelectorAll('.gran,.nom,h1,h2')].some((e) => e.scrollWidth > e.clientWidth + 1); });
    if (fallo) console.log('AVISO: algo se sale en la página', i + 1);
    await pg.screenshot({ path: path.join(OUT, String(i + 1).padStart(2, '0') + '.jpg'), type: 'jpeg', quality: 93 });
  }
  fs.rmSync(path.join(OUT, '_t.html')); await b.close(); console.log('Hecho:', n, 'páginas en', OUT);
})();
