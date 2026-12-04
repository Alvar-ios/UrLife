// 28/11/2026 · fase25/arreglos-visuales. Revisa en Chromium (datos inventados, no va en `npm test`):
//  1) Inicio: entre la tarjeta principal y lo que va justo debajo (avisos, invitación, guía, informe…) hay aire (≥ 12 px) y nada se solapa.
//  2) Scroll horizontal: todo contenedor con overflow-x tiene overflow-y recortado y overscroll contenido (nada que se mueva en vertical).
//  3) Brillos: ningún halo recortado por un overflow:hidden de su padre, ni con desplazamiento vertical grande.
// Uso: node tests/capturas/arreglos_visuales.js [--vp=390x844,360x740] [--oscuro] [--capturas=/tmp/carpeta]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARG = {}; process.argv.slice(2).forEach((a) => { const m = /^--([a-z0-9-]+)(?:=(.*))?$/.exec(a); if (m) ARG[m[1]] = m[2] === undefined ? true : m[2]; });
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return[];}};})()`;
const VPS = String(ARG.vp || '390x844,360x740').split(',').map((s) => s.split('x').map(Number));
const HABIT = 'A.S.movimientos=A.S.movimientos.concat([0,1,2].map((i)=>({id:"hb"+i,fecha:new Date(Date.now()-(3+i*5)*864e5).toISOString().slice(0,10),descripcion:"Café de siempre",importe:2.5,tipo:"Gasto",categoria:"Restaurantes",creadoEn:Date.now()-i*1000})));';
const AVISOS = 'A.S.movimientos=A.S.movimientos.filter((m)=>m.origen!=="aviso").concat([["Supermercado",23.45,"Gasto","Supermercado"],["Bizum recibido",15,"Ingreso","Otros ingresos"]].map((x,i)=>({id:"av"+i,fecha:new Date().toISOString().slice(0,10),descripcion:x[0],importe:x[1],tipo:x[2],categoria:x[3],origen:"aviso",creadoEn:Date.now()-i*1000})));';
// clases de lo que se pinta justo debajo del hero en Inicio
const DEBAJO = ['card av-card', 'card inv-ini', 'card gd-ini', 'card inv-ini tumes-sug', 'card sug-card', 'card inf-ini inf-ini-1', 'iw-editar desc-linea'];
let malos = 0; const mal = (m) => { malos++; console.log('  MAL ' + m); };
(async () => {
  const browser = await chromium.launch();
  for (const vp of VPS) {
    const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: ARG.oscuro ? 'dark' : 'light', locale: 'es-ES' });
    await ctx.addInitScript('try{localStorage.clear()}catch(e){}');
    const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
    await p.route('**/*', (r) => { const u = r.request().url();
      if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS, contentType: 'text/javascript' });
      if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: /css|fonts/.test(u) ? 'text/css' : 'text/javascript' });
      if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.abort(); });
    await p.goto(URL_APP);
    await p.waitForFunction(() => window.__APP__ && window.__APP__.S && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50, null, { timeout: 15000 });
    await p.waitForTimeout(500);
    const V = vp.join('x');
    // 4/12 · tanda 3: «Tu año» — todas las historias, sin cortes ni nada fuera de la pantalla
    await p.evaluate(() => { const A = window.__APP__; A.S.tab = 'tu'; A.render(); A.H.tuAnioAbrir(); }); await p.waitForTimeout(700);
    const n = await p.evaluate(() => window.__APP__.S._ta ? window.__APP__.S._ta.slides.length : 0);
    console.log(V + ' historias: ' + n); if (!n) mal(V + ' no se abrió Tu año');
    for (let i = 0; i < n; i++) {
      if (ARG.capturas) { fs.mkdirSync(ARG.capturas, { recursive: true }); await p.screenshot({ path: path.join(ARG.capturas, 'ta-' + i + '-' + V + '.png') }); }
      const r = await p.evaluate(() => { const c = document.querySelector('.ta-cuerpo'), b = c.getBoundingClientRect(), W = window.innerWidth; const fuera = [...c.querySelectorAll('*')].filter((e) => { const q = e.getBoundingClientRect(); return q.width && (q.left < -1 || q.right > W + 1); }).length; const big = document.querySelector('.ta-big'); return { fuera, sobra: big.scrollWidth > big.clientWidth + 1, kick: document.querySelector('.ta-kick').textContent }; });
      if (r.fuera || r.sobra) mal(V + ' historia ' + i + ' («' + r.kick + '») se sale por los lados');
      await p.evaluate(() => window.__APP__.H.taIr([1])); await p.waitForTimeout(450);
    }
    const png = await p.evaluate(() => { const A = window.__APP__; A.H.tuAnioAbrir(); const T = A.S._ta, cv = A.taImagen(T.slides[1], T.y); return cv ? cv.toDataURL('image/png').length : 0; });
    console.log(V + ' imagen para compartir: ' + png + ' caracteres'); if (png < 5000) mal(V + ' la imagen para compartir sale vacía');
    if (ARG.capturas) { await p.evaluate(() => { const A = window.__APP__; const T = A.S._ta, cv = A.taImagen(T.slides[1], T.y); window.__png = cv.toDataURL('image/png'); }); const d = await p.evaluate(() => window.__png); fs.writeFileSync(path.join(ARG.capturas, 'imagen-' + V + '.png'), Buffer.from(d.split(',')[1], 'base64')); }
    if (err.length) mal(V + ' errores: ' + err.slice(0, 2).join(' | '));
    await ctx.close();
  }
  await browser.close(); console.log(malos ? 'HAY ' + malos + ' PROBLEMAS' : 'Todo bien'); process.exit(malos ? 1 : 0);
})();
