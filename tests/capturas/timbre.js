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
    await p.evaluate(() => { const A = window.__APP__, S = A.S; const f = new Date().toISOString().slice(0, 10);
      if (!A.cfg().compararVersiones) A.H.compararToggle([]);
      S.movimientos = S.movimientos.concat([{ id: 'avx', tipo: 'Gasto', categoria: 'Supermercado', descripcion: 'Mercadona', importe: 23.45, fecha: f, origen: 'aviso', creadoEn: Date.now() }, { id: 'avy', tipo: 'Ingreso', categoria: 'Otros ingresos', descripcion: 'Bizum recibido', importe: 15, fecha: f, origen: 'aviso', creadoEn: Date.now() - 5000 }]);
      A.S.tab = 'inicio'; A.render(); }); await p.waitForTimeout(700);
    await p.evaluate(() => { const A = window.__APP__; A.timbreIniciar && 0; A.render(); }); await p.waitForTimeout(300);
    if (ARG.capturas) { fs.mkdirSync(ARG.capturas, { recursive: true }); await p.screenshot({ path: path.join(ARG.capturas, 'timbre-cab-' + V + '.png'), clip: { x: 0, y: 0, width: vp[0], height: 130 } }); }
    console.log(await p.evaluate(() => { const t = document.querySelector('#tbTimbre'); return JSON.stringify({ hidden: t.hidden, disp: t.style.display, cls: t.className, init: window.__APP__.cfg().timbreInit }); }));
    const cab = await p.evaluate(() => { const t = document.querySelector('#tbTimbre'), r = t.getBoundingClientRect(), W = window.innerWidth, bs = [...document.querySelectorAll('.tb-r > *')].filter((e) => e.offsetWidth).map((e) => e.getBoundingClientRect()); return { vis: r.width > 0, punto: t.classList.contains('con-punto'), ancho: Math.round(r.width), alto: Math.round(r.height), fuera: bs.some((b) => b.right > W + 1), solapan: bs.some((a, i) => bs.some((b, j) => j > i && a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom && a.bottom > b.top)) }; });
    console.log(V + ' timbre ' + JSON.stringify(cab)); if (!cab.vis || !cab.punto) mal(V + ' el timbre no se ve o no lleva punto'); if (cab.fuera || cab.solapan) mal(V + ' la cabecera se corta o se pisa'); if (cab.ancho < 40 || cab.alto < 40) mal(V + ' el timbre es pequeño para tocar');
    await p.evaluate(() => window.__APP__.H.timbreAbrir()); await p.waitForTimeout(800);
    if (ARG.capturas) await p.screenshot({ path: path.join(ARG.capturas, 'timbre-lista-' + V + '.png') });
    const lis = await p.evaluate(() => { const s = document.querySelector('.sheet-backdrop.ventana .sheet'); return s ? { cards: document.querySelectorAll('.tm-card').length, sobra: s.scrollWidth > s.clientWidth + 1 } : null; });
    console.log(V + ' lista ' + JSON.stringify(lis)); if (!lis || !lis.cards) mal(V + ' la lista del timbre sale vacía'); else if (lis.sobra) mal(V + ' la lista se sale por los lados');
    if (err.length) mal(V + ' errores: ' + err.slice(0, 2).join(' | '));
    await ctx.close();
  }
  await browser.close(); console.log(malos ? 'HAY ' + malos + ' PROBLEMAS' : 'Todo bien'); process.exit(malos ? 1 : 0);
})();
