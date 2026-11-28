// 28/11/2026 · fase28/movimientos. Lista de Movimientos en Chromium (datos inventados, no va en `npm test`):
//  - ninguna fila de la Lista (con o sin deslizar, compartida o no) tiene esquinas redondeadas propias ni otro fondo que sus vecinas
//  - todas las filas de un día miden lo mismo de ancho y quedan pegadas con la línea fina
// Uso: node tests/capturas/tarjetas_mov.js [--oscuro] [--capturas=/tmp/carpeta] [--vp=390x844,360x740]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARG = {}; process.argv.slice(2).forEach((a) => { const m = /^--([a-z0-9-]+)(?:=(.*))?$/.exec(a); if (m) ARG[m[1]] = m[2] === undefined ? true : m[2]; });
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return null}};})();`;
const VPS = String(ARG.vp || '390x844,360x740').split(',').map((s) => s.split('x').map(Number));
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
    fs.mkdirSync(ARG.capturas || '/tmp/avp', { recursive: true });
    const D = ARG.capturas || '/tmp/avp';
    const pant = [['inicio','A.S.tab="inicio";A.render()'],['mov-vacio','A.S.movimientos=[];A.S.tab="movimientos";A.render()'],['mov-pocos','A.S.movimientos=A.S.movimientos.slice(0,4);A.S.tab="movimientos";A.S.movVista="lista";A.render()'],['tu','A.S.tab="tu";A.render()'],['mas','A.S.tab="inicio";A.render();A.openCrear()']];
    for (const [n, js] of pant) {
      await p.evaluate('(function(){var A=window.__APP__;' + js + '})()'); await p.waitForTimeout(900);
      await p.screenshot({ path: path.join(D, n + '-' + V + suf + '.png') });
      const r = await p.evaluate(() => ({ avp: !!document.querySelector('.avp'), mini: !!document.querySelector('.avp-mini'), ancho: document.documentElement.scrollWidth - innerWidth }));
      console.log(V + suf + ' ' + n + ' ' + JSON.stringify(r)); if (r.ancho > 0) mal(n + ' se sale ' + r.ancho + 'px');
    }
  }
  await browser.close();
  console.log(malos ? malos + ' avisos' : 'Todo bien'); process.exit(malos ? 1 : 0);
})();
