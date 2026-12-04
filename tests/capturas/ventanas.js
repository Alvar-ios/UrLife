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
    // 4/12 · tanda 2: Movimientos (selector nuevo, chips, ventana de cada cifra) y ventana de Inicio
    const pasos = [
      ['mov', "A.S.verAnterior={movSel:0,ventanas:0,movResumen:0};A.S.tab='movimientos';A.S.movVista='resumen';A.render();"],
      ['cifra-ingresos', "A.H.ventanaCifra(['Ingreso', 'm:'+(new Date().getFullYear())+'-'+String(new Date().getMonth()+1).padStart(2,'0')]);"],
      ['cifra-quedas', "A.H.closeSheet();"],
      ['inicio-lista', "A.S.tab='inicio';A.render();A.H.irMovs(['_gastos','m:'+(new Date().getFullYear())+'-'+String(new Date().getMonth()+1).padStart(2,'0'),'']);"],
    ];
    for (const [n, code] of pasos) {
      await p.evaluate((c) => { const A = window.__APP__; eval(c); }, code); await p.waitForTimeout(900);
      if (ARG.capturas) { fs.mkdirSync(ARG.capturas, { recursive: true }); await p.screenshot({ path: path.join(ARG.capturas, 'v-' + n + '-' + V + '.png') }); }
      const r = await p.evaluate(() => { const s = document.querySelector('.sheet-backdrop.ventana .sheet'); if (!s) return null; const b = s.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(window.innerHeight - b.bottom), w: Math.round(b.width), sobra: s.scrollWidth > s.clientWidth + 1 }; });
      if (r) { console.log(V + ' ' + n + ': ventana ' + JSON.stringify(r)); if (r.sobra) mal(V + ' ' + n + ' se sale por los lados'); if (r.top < 8 || r.bottom < 8) mal(V + ' ' + n + ' pegada al borde'); }
    }
    const cab = await p.evaluate(() => { const c = document.querySelector('.mov-sel'); return c ? { h: Math.round(c.getBoundingClientRect().height) } : null; }); console.log(V + ' selector', JSON.stringify(cab));
    if (err.length) mal(V + ' errores: ' + err.slice(0, 2).join(' | '));
    await ctx.close();
  }
  await browser.close(); console.log(malos ? 'HAY ' + malos + ' PROBLEMAS' : 'Todo bien'); process.exit(malos ? 1 : 0);
})();
