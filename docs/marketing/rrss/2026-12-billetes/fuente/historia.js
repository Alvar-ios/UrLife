// Historia 1080x1920 «Nuevos billetes de euro». node historia.js <carpeta-img> <salida.jpg>
const path = require('path'), fs = require('fs'); const { chromium } = require('/opt/node-tools/node_modules/playwright');
const [IMG, OUT] = process.argv.slice(2);
const R = '/tmp/wt-web', u = (f) => 'file://' + path.resolve(f);
const NOTAS = [5, 10, 20, 50, 100, 200];
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:B;src:url('${u(R + '/fonts/bricolage-grotesque.woff2')}');font-weight:200 800}
@font-face{font-family:W;src:url('${u(R + '/fonts/work-sans-latin-500-normal.woff2')}');font-weight:500}
@font-face{font-family:W;src:url('${u(R + '/fonts/work-sans-latin-600-normal.woff2')}');font-weight:600}
*{box-sizing:border-box}html,body{margin:0;width:1080px;height:1920px;overflow:hidden}
body{font-family:W,sans-serif;color:#14162B;background:radial-gradient(ellipse 85% 40% at 50% 46%,rgba(108,76,230,.18) 0%,rgba(255,255,255,0) 70%),#F6F5F1;display:flex;flex-direction:column;align-items:center}
.top{width:100%;display:flex;align-items:center;justify-content:space-between;padding:260px 64px 0}
.marca{display:flex;align-items:center;gap:16px;font:700 36px B,sans-serif;letter-spacing:-.02em}.marca img{width:58px;height:58px;border-radius:15px}
.mosca{font:600 22px W;color:#6b6d80}
.cuerpo{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 72px 220px}
.nuevo{display:inline-block;padding:12px 30px;border-radius:99px;background:#6C4CE6;color:#fff;font:700 34px B;margin-bottom:44px}
.abanico{position:relative;width:960px;height:560px}.abanico img{position:absolute;width:560px;border-radius:10px;box-shadow:0 30px 60px -25px rgba(20,22,43,.5)}
h1{font:800 112px/.95 B,sans-serif;letter-spacing:-.04em;text-align:center;margin:56px 0 22px}h1 span{color:#6C4CE6}
.sub{font:500 38px/1.35 W;text-align:center;color:#2a2c40;max-width:860px}
.pie{position:absolute;bottom:230px;left:0;right:0;font:500 20px W;color:#8a8c9c;text-align:center}
</style></head><body>
<div class="top"><div class="marca"><img src="${u('icono-512.png')}">PalomApp</div><div class="mosca">@palomapp_es</div></div>
<div class="cuerpo"><div class="nuevo">Nuevo post</div>
<div class="abanico">${NOTAS.map((n, i) => `<img src="${u(path.join(IMG, n + '-front.jpg'))}" style="left:${40 + i * 64}px;top:${20 + Math.abs(i - 2.5) * 30}px;transform:rotate(${(i - 2.5) * 6}deg);z-index:${i}">`).join('')}</div>
<h1>Los billetes de euro<br><span>estrenan alas</span></h1><div class="sub">Seis aves de Europa, una en cada billete. Mira el carrusel en nuestro último post.</div></div>
<div class="pie">Propuesta de diseño seleccionada por el BCE · Atelier Goppel-Toperngpong · Fuente: BCE</div></body></html>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const f = '/tmp/bil/_h.html'; fs.writeFileSync(f, html); await p.goto(u(f)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  console.log('scrollH', await p.evaluate(() => document.scrollingElement.scrollHeight));
  await p.screenshot({ path: OUT, type: 'jpeg', quality: 94 }); await b.close();
})();
