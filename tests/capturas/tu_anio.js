// 5/12/2026 · Capturas en Chromium (no va en `npm test`) de la «Tu año» nuevo (docs/64).
// Uso: node tests/capturas/tu_anio.js [--vp=390x844] [--capturas=/tmp/carpeta]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARG = {}; process.argv.slice(2).forEach((a) => { const m = /^--([a-z0-9-]+)(?:=(.*))?$/.exec(a); if (m) ARG[m[1]] = m[2] === undefined ? true : m[2]; });
const [VW, VH] = (ARG.vp || '390x844').split('x').map(Number);
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};})();`;
const OUT = ARG.capturas || '/tmp/tuanio'; fs.mkdirSync(OUT, { recursive: true });
let malos = 0; const mal = (m) => { malos++; console.log('  MAL ' + m); };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: 'dark', locale: 'es-ES' });
  await ctx.addInitScript('try{localStorage.clear()}catch(e){}');
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  await p.route('**/*', (r) => { const u = r.request().url();
    if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS, contentType: 'text/javascript' });
    if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: /css|fonts/.test(u) ? 'text/css' : 'text/javascript' });
    if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.abort(); });
  await p.goto(URL_APP);
  await p.waitForFunction(() => window.__APP__ && window.__APP__.S && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50, null, { timeout: 15000 });
  await p.waitForTimeout(500);
  const ev = (f, a) => p.evaluate(f, a);
  const foto = async (n) => { await p.screenshot({ path: path.join(OUT, n + '.png') }); };
  const hoy = new Date().getFullYear(); await ev((Y) => { const A = window.__APP__, ms = []; const cats = ['Supermercado', 'Restaurantes y bares', 'Ocio', 'Transporte'];
    for (let i = 0; i < 80; i++) ms.push({ id: 'ta' + i, fecha: Y + '-' + String(1 + (i % 11)).padStart(2, '0') + '-' + String(2 + (i % 24)).padStart(2, '0'), tipo: 'Gasto', categoria: cats[i % 4], descripcion: i % 3 ? 'Mercadona' : 'Glovo', importe: i % 5 ? 4.2 + i : 30 + i });
    ms.push({ id: 'tn', fecha: Y + '-01-01', tipo: 'Ingreso', categoria: 'Nómina', importe: 90000 }, { id: 'tah', fecha: Y + '-01-03', tipo: 'Ahorro', categoria: 'Fondo', importe: 30000 });
    A.S.movimientos = ms; A.render(); A.H.tuAnioAbrir([]); }, hoy);
  await p.waitForTimeout(700); const ir = async (k) => ev((kk) => { const A = window.__APP__; while (A.S._ta && A.S._ta.slides[A.S._ta.i].k !== kk) A.H.taIr([1]); }, k);
  await foto('1-intro'); await ir('quiz'); await p.waitForTimeout(500); await foto('2-quiz');
  await p.locator('.ta-op').first().click(); await p.waitForTimeout(600); await foto('3-quiz-resultado');
  await ir('mes'); await p.waitForTimeout(500); await foto('4-adivina'); await p.locator('.ta-op').click(); await p.waitForTimeout(600); await foto('5-adivina-resultado');
  await ir('pers'); await p.waitForTimeout(600); await foto('6-rasca');
  const b = await p.locator('.ta-cv').boundingBox();
  if (b) { await p.mouse.move(b.x + 10, b.y + 20); await p.mouse.down(); for (let y = 20; y < b.height; y += 22) { await p.mouse.move(b.x + b.width - 10, b.y + y, { steps: 6 }); await p.mouse.move(b.x + 10, b.y + y + 10, { steps: 6 }); } await p.mouse.up(); await p.waitForTimeout(600); await foto('7-rasca-destapado'); }
  const abierto = await ev(() => !!document.querySelector('.ta-rasca')); console.log('  rasca: ' + (b ? (abierto ? 'NO se destapó rascando' : 'se destapó rascando') : 'sin canvas'));
  await ir('reto'); await p.waitForTimeout(500); await foto('8-reto'); await p.locator('.ta-op').first().click(); await p.waitForTimeout(500); await foto('9-reto-ok');
  await ir('fin'); await p.waitForTimeout(500); await foto('10-tarjeta');
  const png = await ev(async () => { const A = window.__APP__, T = A.S._ta, sl = T.slides[T.slides.length - 1]; const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sl.art); }); return A.taImagen(sl, T.y, im).toDataURL('image/png'); });
  fs.writeFileSync(path.join(OUT, '11-imagen-compartir.png'), Buffer.from(png.split(',')[1], 'base64'));
  const sobre = await ev(() => { const c = document.querySelector('.ta-cuerpo'), r = c.getBoundingClientRect(), bad = []; c.querySelectorAll('*').forEach((x) => { const q = x.getBoundingClientRect(); if (q.width && (q.right > innerWidth + 1 || q.left < -1)) bad.push(x.className); }); return bad; });
  if (sobre.length) mal('se sale de la pantalla: ' + sobre.join(',')); if (err.length) mal('errores: ' + err.join(' | '));
  console.log(malos ? malos + ' avisos' : 'Todo bien'); await browser.close();
})();
