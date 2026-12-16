// Imagen de cabecera del artículo del blog (1200 × 630), en español e inglés. node portada-blog.js <salida-es.jpg> <salida-en.jpg>
const path = require('path'), fs = require('fs'); const { chromium } = require('/opt/node-tools/node_modules/playwright');
const R = path.resolve(__dirname, '../../../../..'), u = (f) => 'file://' + path.resolve(f);
const filas = { es: [['Regalos', 367], ['Comidas y cenas', 134], ['Viajes', 133], ['Fiestas', 77], ['Lotería', 72], ['Decoración', 35]], en: [['Gifts', 367], ['Meals and dinners', 134], ['Travel', 133], ['Parties', 77], ['Lottery', 72], ['Decorations', 35]] };
const txt = { es: ['¿Cuánto cuesta', 'la Navidad?', 'por persona · OCU, dic. 2026'], en: ['How much does', 'Christmas cost?', 'per person in Spain · OCU, Dec. 2026'] };
const guir = Array.from({ length: 22 }, (_, i) => `<circle cx="${30 + i * 54}" cy="${16 + Math.sin(i / 21 * Math.PI) * 14}" r="7" fill="${['#C9302C', '#E0A82E', '#1E7A4A'][i % 3]}"/>`).join('');
const html = (l) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:B;src:url('${u(R + '/fonts/bricolage-grotesque.woff2')}');font-weight:200 800}
@font-face{font-family:W;src:url('${u(R + '/fonts/work-sans-latin-600-normal.woff2')}');font-weight:600}
*{box-sizing:border-box}html,body{margin:0;width:1200px;height:630px;overflow:hidden}
body{font-family:W;color:#14162B;background:radial-gradient(ellipse 70% 70% at 30% 50%,rgba(201,48,44,.09),transparent 70%),#F8F4EE;display:flex;align-items:center;gap:50px;padding:40px 70px 30px}
svg{position:absolute;left:0;top:0}
.izq{flex:1.1}.marca{display:flex;align-items:center;gap:12px;font:700 28px B;margin-bottom:26px}.marca img{width:46px;height:46px;border-radius:12px}
h1{font:800 66px/.98 B;letter-spacing:-.035em;margin:0}h1 span{color:#C9302C}
.c{font:800 150px/.9 B;letter-spacing:-.05em;color:#C9302C;margin-top:20px}.c small{font-size:.42em;margin-left:8px}.n{font:600 20px W;color:#6b6d80;margin-top:8px}
.der{flex:.9;background:#fff;border-radius:30px;padding:30px 32px;box-shadow:0 24px 60px -34px rgba(20,22,43,.45)}
.f{margin:12px 0}.f div{display:flex;justify-content:space-between;font:600 20px W;margin-bottom:6px}.f b{font:800 24px B}
.bar{height:14px;border-radius:9px;background:rgba(20,22,43,.07)}.bar i{display:block;height:100%;border-radius:9px;background:#C9302C}.f:nth-child(even) .bar i{background:#1E7A4A}
</style></head><body><svg width="1200" height="40"><path d="M0 6 Q600 46 1200 6" fill="none" stroke="#14162B" stroke-opacity=".18" stroke-width="2"/>${guir}</svg>
<div class="izq"><div class="marca"><img src="${u(R + '/assets/icono-512.png')}">PalomApp</div><h1>${txt[l][0]}<br><span>${txt[l][1]}</span></h1><div class="c">818<small>€</small></div><div class="n">${txt[l][2]}</div></div>
<div class="der">${filas[l].map(([k, v]) => `<div class="f"><div><span>${k}</span><b>${v} €</b></div><div class="bar"><i style="width:${(v / 367 * 100).toFixed(1)}%"></i></div></div>`).join('')}</div></body></html>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } }), out = process.argv.slice(2);
  for (const [i, l] of ['es', 'en'].entries()) { const f = '/tmp/_portada.html'; fs.writeFileSync(f, html(l)); await p.goto(u(f)); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: out[i], type: 'jpeg', quality: 88 }); }
  await b.close(); console.log('Hecho');
})();
