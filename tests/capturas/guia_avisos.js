// 29/11/2026 · capturas de la guía de avisos (docs/55) a 390 px, claro y oscuro, de cada camino: iPhone con iOS 27, iPhone con iOS 26 y Android.
// Uso: node tests/capturas/guia_avisos.js [--capturas=/tmp/guia-avisos] [--vp=390x844]. Datos inventados; no toca Supabase. No va en `npm test` (usa Chromium).
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARG = {}; process.argv.slice(2).forEach((a) => { const m = /^--([a-z0-9-]+)(?:=(.*))?$/.exec(a); if (m) ARG[m[1]] = m[2] === undefined ? true : m[2]; });
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html'), SAL = ARG.capturas || '/tmp/guia-avisos';
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return []}};})();`;
const [W, Hh] = String(ARG.vp || '390x844').split('x').map(Number);
const NOTIF = 'notif:{permiso:async()=>"granted",pedir:async()=>"granted",programar:async()=>0,ahora:async()=>0}';
const IOS = (v, usado) => `window.__nativo={ios:true,atajos:{pendientes:async()=>[],quitar:async()=>{},info:async()=>({ios:"${v}",usado:${usado},prueba:0}),cuenta:async()=>{}},${NOTIF}};`;
const AND = (est) => `window.__nativo={android:true,avisosBanco:{estado:async()=>(${est}),abrirAjustes:async()=>{},abrirApp:async()=>{},configurar:async()=>{},pendientes:async()=>[],quitar:async()=>{},vaciar:async()=>{},abiertoDesdeAviso:async()=>false,alAbrirDesdeAviso:()=>{},huella:async()=>"f".repeat(64),deshechos:async()=>[]},${NOTIF}};`;
const SIN = '{permiso:false,activo:false,bancos:[],vistos:[],instalador:"otro",bateriaLibre:false,marca:"xiaomi"}', CON = '{permiso:true,activo:true,bancos:[],vistos:[],pendientes:0,instalador:"otro",bateriaLibre:true,marca:"pixel"}';
const ESC = [
  ['ios27', IOS('27.1', 0), [['01-portada', 'A.H.guiaAbrirDesde([""])'], ['02-abrir', 'A.H.guiaIr(["abrir"])'], ['03-disparador', 'A.H.guiaIr(["disparador"])'], ['04-accion', 'A.H.guiaIr(["accion"])'], ['05-inmediato', 'A.H.guiaIr(["inmediato"])'], ['06-prueba', 'A.H.guiaIr(["prueba"])'], ['07-esperando', 'A.H.guiaIosEsperar(["si"])'], ['08-ko', 'A.H.guiaCerrar([]);setTimeout(()=>A.H.guiaAbrirDesde(["ayuda"]),400)']]],
  ['ios27-ok', IOS('27.1', 'Date.now()-3600000'), [['09-estado-ok', 'A.H.goTab(["tu"]);setTimeout(()=>A.H.avAbrir([]),150)']]],
  ['ios27-ko', IOS('27.1', 0), [['10-estado-ko', 'A.H.goTab(["tu"]);setTimeout(()=>A.H.avAbrir([]),150)']]],
  ['ios26', IOS('26.2', 0), [['01-portada', 'A.H.guiaAbrirDesde([""])'], ['02-actualizar', 'A.H.guiaIr(["actualizar"])'], ['03-applepay', 'A.H.guiaIr(["applepay"])']]],
  ['android', AND(SIN), [['01-portada', 'A.H.guiaAbrirDesde([""])'], ['02-acceso', 'A.H.guiaIr(["acceso"])'], ['03-prueba', 'A.H.guiaIr(["prueba"])'], ['04-estado-ko', 'A.H.guiaCerrar([]);setTimeout(()=>{A.H.goTab(["tu"]);setTimeout(()=>A.H.avAbrir([]),150)},400)']]],
  ['android-ok', AND(CON), [['05-estado-ok', 'A.H.goTab(["tu"]);setTimeout(()=>A.H.avAbrir([]),150)']]],
];
(async () => {
  const browser = await chromium.launch(); let malos = 0; fs.mkdirSync(SAL, { recursive: true });
  for (const esq of ['light', 'dark']) for (const [nom, nat, pasos] of ESC) {
    const ctx = await browser.newContext({ viewport: { width: W, height: Hh }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, colorScheme: esq, locale: 'es-ES' });
    await ctx.addInitScript('try{localStorage.clear();localStorage.setItem("guiaAbre","1")}catch(e){}' + nat);
    const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
    await p.route('**/*', (r) => { const u = r.request().url();
      if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS, contentType: 'text/javascript' });
      if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: /css|fonts/.test(u) ? 'text/css' : 'text/javascript' });
      if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.abort(); });
    await p.goto(URL_APP);
    await p.waitForFunction(() => window.__APP__ && window.__APP__.S && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50, null, { timeout: 15000 });
    await p.waitForTimeout(800);
    for (const [id, js] of pasos) {
      await p.evaluate((code) => { const A = window.__APP__; eval(code); }, js); await p.waitForTimeout(id === '07-esperando' ? 400 : 750);
      const med = await p.evaluate(() => { const h = document.querySelector('#sheetHost .sheet') || document.body; const bt = [...document.querySelectorAll('#sheetHost button, #sheetHost a.btn')].filter((b) => b.getClientRects().length && (/\bbtn\b/.test(b.className) && b.scrollWidth > b.clientWidth + 2)).map((b) => b.textContent.trim().slice(0, 30)); return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, cortados: bt }; });
      if (med.sw > med.cw + 1) { malos++; console.log('  MAL ' + nom + ' ' + id + ' ' + esq + ': se sale de la pantalla'); }
      if (med.cortados.length) { malos++; console.log('  MAL ' + nom + ' ' + id + ' ' + esq + ': botón cortado ' + med.cortados.join(' | ')); }
      const f = path.join(SAL, nom + '-' + id + '-' + (esq === 'dark' ? 'oscuro' : 'claro') + '.png'); await p.screenshot({ path: f }); console.log(f);
    }
    if (err.length) { malos++; console.log('  ERROR de página: ' + err[0]); }
    await ctx.close();
  }
  await browser.close(); console.log(malos ? '\n' + malos + ' avisos' : '\nTODO BIEN'); process.exit(malos ? 1 : 0);
})().catch((x) => { console.error(x); process.exit(1); });
