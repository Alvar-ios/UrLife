// 8/12/2026 · Gasolina de un viaje v2 (docs/62): capturas de la hoja. Antes era la copia de Lista de Movimientos en Chromium (datos inventados, no va en `npm test`):
//  - ninguna fila de la Lista (con o sin deslizar, compartida o no) tiene esquinas redondeadas propias ni otro fondo que sus vecinas
//  - todas las filas de un día miden lo mismo de ancho y quedan pegadas con la línea fina
// Uso: node tests/capturas/tarjetas_mov.js [--oscuro] [--capturas=/tmp/carpeta] [--vp=390x844,360x740]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARG = {}; process.argv.slice(2).forEach((a) => { const m = /^--([a-z0-9-]+)(?:=(.*))?$/.exec(a); if (m) ARG[m[1]] = m[2] === undefined ? true : m[2]; });
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return null}};})();`;
const VPS = String(ARG.vp || '390x844').split(',').map((s) => s.split('x').map(Number));
let malos = 0; const mal = (m) => { malos++; console.log('  MAL ' + m); };
const NAT='window.__nativo={android:true,notif:{permiso:async()=>"granted",pedir:async()=>"granted",programar:async()=>{}},avisosBanco:{estado:async()=>({activo:false,permiso:false}),abrirAjustes:async()=>{},configurar:async()=>{},pendientes:async()=>[],quitar:async()=>{},vaciar:async()=>{},abiertoDesdeAviso:async()=>false,alAbrirDesdeAviso:()=>{}}};';
(async () => {
  const browser = await chromium.launch();
  for (const vp of VPS) {
    const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: ARG.oscuro ? 'dark' : 'light', locale: 'es-ES' });
    await ctx.addInitScript('try{localStorage.clear()}catch(e){}');
    const p = await ctx.newPage();
    await p.route('**/*', (r) => { const u = r.request().url();
      if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS, contentType: 'text/javascript' });
      if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: /css|fonts/.test(u) ? 'text/css' : 'text/javascript' });
      if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.abort(); });
    await ctx.addInitScript(NAT);
    await p.goto(URL_APP);
    await p.waitForFunction(() => window.__APP__ && window.__APP__.S && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50, null, { timeout: 15000 });
    await p.waitForTimeout(700);
    const V = vp.join('x'), suf = ARG.oscuro ? '-oscuro' : '-claro';
    const D = ARG.capturas || '/tmp/trv'; fs.mkdirSync(D, { recursive: true });
    await p.evaluate(() => { const A = window.__APP__; A.S.verAnterior = Object.assign({}, A.S.verAnterior, { trayecto: 0 }); A.S.preciosCarb = { prov: '28', cuando: Date.now(), datos: { g95: { precio: 1.529, provincia: '28', fecha: new Date().toISOString().slice(0, 10) } } }; A.H.trAbrir([]); });
    await p.waitForTimeout(900);
    const toma = async (n) => { await p.screenshot({ path: path.join(D, n + '-' + V + suf + '.png') }); const r = await p.evaluate(() => { const h = document.querySelector('#sheetHost .sheet'); const malos = [...h.querySelectorAll('*')].filter((x) => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).overflowX === 'visible' && x.children.length === 0 && x.textContent.trim()).map((x) => x.className + ':' + x.textContent.trim().slice(0, 20)); return { ancho: document.documentElement.scrollWidth - innerWidth, malos }; }); console.log(V + suf + ' ' + n + ' ' + JSON.stringify(r)); if (r.ancho > 0) mal(n + ' se sale'); };
    await toma('1-arriba');
    await p.evaluate(() => { const F = window.__APP__.form(); Object.assign(F, { de: 'Madrid', a: 'Guadalajara', km: '58', rutaOk: 'Madrid → Guadalajara · <b class="tnum">58 km</b>', sug: null }); window.__APP__.H.trTec(['precio']); });
    await p.waitForTimeout(600);
    await p.evaluate(() => { const s = document.querySelector('#sheetHost .sheet'); const el = document.querySelector('#trPanel'); el.scrollIntoView({ block: 'center' }); });
    await p.waitForTimeout(400); await toma('2-precio-teclado');
    await p.evaluate(() => { window.__APP__.H.tecK(['ok']); window.__APP__.H.trExtra([1]); window.__APP__.H.tecK(['ok']); const q = document.querySelector('.tr-van') || document.querySelector('.tr-con'); if (q) q.scrollIntoView({ block: 'center' }); });
    await p.waitForTimeout(500); await toma('3-con-quien');
    await p.evaluate(() => { const F = window.__APP__.form(); F.de = 'Madr'; F.rutaOk = ''; F.sug = { campo: 'de', lista: [{ n: 'Madrid', s: 'Madrid, Comunidad de Madrid' }, { n: 'Madridejos', s: 'Toledo, Castilla-La Mancha' }, { n: 'Calle de Madrid', s: 'Getafe, Comunidad de Madrid' }] }; window.__APP__.H.tecK(['ok']); window.__APP__.H.trDest && 0; document.querySelector('#sheetHost .sheet').scrollTop = 0; });
    await p.evaluate(() => { const A = window.__APP__; A.H.trConsPaso([0]); });
    await p.waitForTimeout(400); await p.evaluate(() => { document.querySelector('#sheetHost .sheet').scrollTop = 0; }); await p.waitForTimeout(200); await toma('4-opciones');
  }
  await browser.close();
  console.log(malos ? malos + ' avisos' : 'Todo bien'); process.exit(malos ? 1 : 0);
})();
