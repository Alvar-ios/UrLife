// Carrusel informativo «Nuevos billetes de euro» (1080x1350). node montar.js <carpeta-img> <salida>
const path = require('path'), fs = require('fs'); const { chromium } = require('/opt/node-tools/node_modules/playwright');
const [IMG, OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const R = '/tmp/wt-web', u = (f) => 'file://' + path.resolve(f);
const FUENTES = `@font-face{font-family:B;src:url('${u(R + '/fonts/bricolage-grotesque.woff2')}');font-weight:200 800}
@font-face{font-family:W;src:url('${u(R + '/fonts/work-sans-latin-500-normal.woff2')}');font-weight:500}
@font-face{font-family:W;src:url('${u(R + '/fonts/work-sans-latin-600-normal.woff2')}');font-weight:600}`;
const NOTAS = [
  { n: 5, c: '#3C7DB0', t: 'Treparriscos', s: 'Tichodroma muraria', x: 'Vive en las montañas y trepa por paredes de roca buscando insectos. Cuando abre las alas, asoma un rojo intenso.', d: 'Parlamento Europeo' },
  { n: 10, c: '#D8465A', t: 'Martín pescador', s: 'Alcedo atthis', x: 'Azul y naranja, espera quieto en una rama junto al agua y se lanza en picado para pescar.', d: 'Comisión Europea' },
  { n: 20, c: '#1C8FB0', t: 'Abejaruco europeo', s: 'Merops apiaster', x: 'Uno de los pájaros más coloridos de Europa. Caza abejas al vuelo y les quita el aguijón golpeándolas contra una rama.', d: 'Banco Central Europeo' },
  { n: 50, c: '#E2762B', t: 'Cigüeña blanca', s: 'Ciconia ciconia', x: 'Antes se iba toda a África en invierno. Hoy muchas se quedan en España todo el año.', d: 'Tribunal de Justicia de la UE' },
  { n: 100, c: '#3E9A48', t: 'Avoceta común', s: 'Recurvirostra avosetta', x: 'Su pico curvado hacia arriba barre el barro para atrapar pequeños bichos. Puedes verla en las marismas del Guadalquivir.', d: 'Consejo Europeo' },
  { n: 200, c: '#B89414', t: 'Alcatraz atlántico', s: 'Morus bassanus', x: 'Ave marina que se lanza al mar a unos 100 km/h para pescar.', d: 'Tribunal de Cuentas Europeo' },
];
const CSS = `${FUENTES}*{box-sizing:border-box}html,body{margin:0;width:1080px;height:1350px;overflow:hidden}
body{font-family:W,sans-serif;color:#14162B;background:radial-gradient(ellipse 80% 55% at 50% 42%,var(--t) 0%,rgba(255,255,255,0) 70%),#F6F5F1;display:flex;flex-direction:column;align-items:center}
.top{width:100%;display:flex;align-items:center;justify-content:space-between;padding:56px 64px 0}
.marca{display:flex;align-items:center;gap:16px;font:700 36px B,sans-serif;letter-spacing:-.02em}.marca img{width:58px;height:58px;border-radius:15px}
.mosca{font:600 22px W;color:#6b6d80}
.cuerpo{flex:1;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 72px}
.bill{width:900px;border-radius:14px;box-shadow:0 40px 80px -30px rgba(20,22,43,.45),0 8px 20px -10px rgba(20,22,43,.25);display:block;transform:rotate(-2deg)}
.pill{margin-top:64px;display:inline-flex;align-items:center;gap:14px;padding:10px 24px;border-radius:99px;background:var(--c);color:#fff;font:700 34px B}
h2{font:700 64px/1.02 B,sans-serif;letter-spacing:-.025em;margin:22px 0 6px;text-align:center}
.cien{font:500 italic 24px W;color:#6b6d80;margin-bottom:26px}
p{font:500 33px/1.38 W;text-align:center;max-width:880px;margin:0;color:#2a2c40}
.dorso{margin-top:28px;font:600 24px W;color:var(--c);text-align:center}
.pie{padding:0 64px 46px;font:500 19px W;color:#8a8c9c;text-align:center}
.port h1{font:800 104px/.95 B,sans-serif;letter-spacing:-.04em;text-align:center;margin:40px 0 18px}.port h1 span{color:#6C4CE6}
.port .sub{font:500 34px/1.35 W;text-align:center;color:#2a2c40;max-width:820px}
.abanico{position:relative;width:960px;height:520px;margin-top:10px}.abanico img{position:absolute;width:560px;border-radius:10px;box-shadow:0 30px 60px -25px rgba(20,22,43,.5)}
.rejilla{display:grid;grid-template-columns:1fr 1fr;gap:22px 26px;width:820px;margin-top:56px}.rejilla img{width:100%;border-radius:10px;box-shadow:0 20px 40px -20px rgba(20,22,43,.45)}
.fin h1{font:800 80px/1 B,sans-serif;letter-spacing:-.035em;text-align:center;margin:46px 0 16px}.fin h1 span{color:#6C4CE6}
.desliza{margin-top:34px;font:600 28px W;color:#6C4CE6}`;
const top = `<div class="top"><div class="marca"><img src="${u('icono-512.png')}">PalomApp</div><div class="mosca">@palomapp_es</div></div>`;
const pie = (t) => `<div class="pie">${t || 'Propuesta de diseño seleccionada por el BCE · Atelier Goppel-Toperngpong · Fuente: BCE'}</div>`;
const pag = (b, tinte) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body style="--t:${tinte || 'rgba(108,76,230,.14)'}">${top}${b}</body></html>`;
const img = (n, lado) => u(path.join(IMG, n + '-' + (lado || 'front') + (fs.existsSync(path.join(IMG, n + '-front.jpg')) ? '.jpg' : '.png')));
const hex2rgba = (h, a) => 'rgba(' + [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',') + ',' + a + ')';
const pags = [];
pags.push(pag(`<div class="cuerpo port"><div class="abanico">${NOTAS.map((x, i) => `<img src="${img(x.n)}" style="left:${40 + i * 64}px;top:${20 + Math.abs(i - 2.5) * 30}px;transform:rotate(${(i - 2.5) * 6}deg);z-index:${i}">`).join('')}</div>
  <h1>Los billetes de euro<br><span>estrenan alas</span></h1><div class="sub">El BCE ha elegido el diseño «Ríos y aves»: seis aves de Europa, una en cada billete.</div><div class="desliza">Desliza y conócelas →</div></div>${pie()}`));
NOTAS.forEach((x) => pags.push(pag(`<div class="cuerpo" style="--c:${x.c}"><img class="bill" src="${img(x.n)}"><div class="pill">${x.n} €</div><h2>${x.t}</h2><div class="cien">${x.s}</div><p>${x.x}</p><div class="dorso">Por detrás: ${x.d}</div></div>${pie()}`, hex2rgba(x.c, .16))));
pags.push(pag(`<div class="cuerpo fin"><div class="rejilla">${NOTAS.map((x) => `<img src="${img(x.n)}">`).join('')}</div>
  <h1>El dinero europeo<br><span>se pone alas</span></h1><div class="sub" style="font:500 32px/1.35 W;text-align:center;color:#2a2c40;max-width:860px">Llegarán hacia 2030 y los de ahora seguirán valiendo. Mientras tanto, en PalomApp te ayudamos a que el tuyo no se escape volando.</div></div>${pie()}`));
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (let i = 0; i < pags.length; i++) {
    const f = path.join(OUT, '_t.html'); fs.writeFileSync(f, pags[i]); await p.goto(u(f)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
    const over = await p.evaluate(() => document.scrollingElement.scrollHeight > 1351); if (over) console.log('Se sale', i + 1);
    await p.screenshot({ path: path.join(OUT, String(i + 1).padStart(2, '0') + '.jpg'), type: 'jpeg', quality: 94 });
  }
  fs.rmSync(path.join(OUT, '_t.html')); await b.close(); console.log('Hecho', pags.length);
})();
