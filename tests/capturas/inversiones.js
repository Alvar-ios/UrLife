// 29/11/2026 · fase34/inversiones. Capturas en Chromium (datos inventados, no va en `npm test`): Inicio con el widget, Dinero → Inversiones (arriba y tras el scroll), informe con inversiones y su hoja.
// Mide también que el panel de pestañas de Dinero NO se queda fijo (misma posición antes y después de bajar la pantalla).
// Uso: node tests/capturas/inversiones.js [--vp=390x844] [--oscuro] [--capturas=/tmp/carpeta]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARG = {}; process.argv.slice(2).forEach((a) => { const m = /^--([a-z0-9-]+)(?:=(.*))?$/.exec(a); if (m) ARG[m[1]] = m[2] === undefined ? true : m[2]; });
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return[];}};})()`;
const VPS = String(ARG.vp || '390x844').split(',').map((s) => s.split('x').map(Number));
const PREP = `
const iso=(d)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'), hoy=new Date();
const f0=iso(new Date(hoy.getFullYear(),hoy.getMonth()-4,1));
const ser=(b,p)=>{const s=[];for(let d=new Date(f0+'T00:00:00');d<=hoy;d.setDate(d.getDate()+1))s.push([iso(d),b+s.length*p+Math.sin(s.length/5)*2]);return s;};
const inv=[['a1','Fondo Mundo',10,1000,'Fondos'],['a2','Bitcoin',0.02,500,'Cripto'],['a3','Acción Verde',8,400,'Acciones']];
A.S.movimientos=A.S.movimientos.filter(m=>m.tipo!=='Inversión').concat(inv.map((x,i)=>({id:'iv'+i,tipo:'Inversión',categoria:x[1],activoId:x[0],participaciones:x[2],importe:x[3],fecha:f0,tipoActivo:x[4],descripcion:''})));
A.S.valoracion={ts:Date.now(),valores:{a1:{cierre_eur:121},a2:{cierre_eur:21000},a3:{cierre_eur:44}}};
A.S.historico={ts:Date.now(),clave:'a1,a2,a3|'+f0,series:{a1:ser(100,0.15),a2:ser(25000,-18),a3:ser(50,-0.03)}};
A.S.config.inicioWidgets=[{t:'inv'}];`;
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
    const V = vp.join('x') + (ARG.oscuro ? '-oscuro' : ''), dir = ARG.capturas || '/tmp/capt-inv'; fs.mkdirSync(dir, { recursive: true });
    const ir = async (js) => { await p.evaluate((c) => { const A = window.__APP__; eval(c); }, js); await p.waitForTimeout(900); };
    const foto = (n) => p.screenshot({ path: path.join(dir, n + '-' + V + '.png') });
    await ir(PREP + 'A.S.tab="inicio";A.S.version=A.S.version||{};A.render();');
    await p.evaluate(() => { const e = document.querySelector('.iw-invb'); if (e) e.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(400); await foto('1-inicio-widget');
    const w = await p.evaluate(() => { const e = document.querySelector('.iw-invb'); return e ? e.querySelector('.iw-ti-v').textContent : null; }); console.log(V + ' widget: ' + w); if (!w || !/%/.test(w)) mal('el widget no enseña la rentabilidad');
    await ir('A.S.tab="dinero";A.S.dm3Tab="inversiones";A.S.dineroVer="";A.render();window.scrollTo(0,0)'); await foto('2-dinero-inversiones-arriba');
    const top0 = await p.evaluate(() => document.querySelector('.dm3-tabs').getBoundingClientRect().top + window.scrollY);
    await p.evaluate(() => window.scrollTo(0, 700)); await p.waitForTimeout(400);
    const top1 = await p.evaluate(() => document.querySelector('.dm3-tabs').getBoundingClientRect().top + window.scrollY);
    console.log(V + ' panel de pestañas: posición en la página ' + Math.round(top0) + ' → ' + Math.round(top1)); if (Math.abs(top0 - top1) > 1) mal('el panel de pestañas se mueve con el scroll (se queda fijo)');
    await foto('3-dinero-inversiones-scroll');
    await p.evaluate(() => window.scrollTo(0, 1500)); await p.waitForTimeout(400); await foto('4-dinero-inversiones-abajo');
    const alto = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (alto > 1) mal('desborda en horizontal ' + alto + ' px');
    // 29/11: al elegir activos el eje se reajusta (suave) y todas las líneas caben en el marco; secuencia de capturas 8a, 8b…
    await ir('A.S.tab="dinero";A.S.dm3Tab="inversiones";A.S.dineroVer="";A.S.invModo="rentab";A.S.invLineas=[];A.render();window.scrollTo(0,0)');
    const dentro = () => p.evaluate(() => [...document.querySelectorAll('#invLineV, .tr-linea-a')].every((e) => (e.getAttribute('d').match(/-?\d+(?:\.\d+)?/g) || []).map(Number).filter((_, i) => i % 2 === 1).every((y) => y >= -3 && y <= 153)));
    await p.evaluate(() => { document.querySelector('#invCard').scrollIntoView({ block: 'start' }); }); await p.waitForTimeout(300); await foto('7-rentab-sin-activos');
    const ids = await p.evaluate(() => [...document.querySelectorAll('.tr-lineas .chip[data-click^="invLinea|"]')].map((b) => b.getAttribute('data-click').split('|')[1]).filter((x) => x !== 'total'));
    let n = 0;
    for (const id of ids.slice(0, 4)) { await ir('A.H.invLinea(["' + id + '"])'); await p.waitForTimeout(450); n++;
      await p.evaluate(() => { document.querySelector('#invCard').scrollIntoView({ block: 'start' }); }); await foto('8' + 'abcd'[n - 1] + '-rentab-con-' + n + '-activos');
      if (!(await dentro())) mal('con ' + n + ' activos alguna línea se sale del marco'); }
    await foto('8-rentab-con-activos');
    console.log(V + ' líneas dentro del marco con 1 a ' + n + ' activos: comprobado');
    const cab = await p.evaluate(() => document.querySelector('#invChg').textContent.trim() + ' | ' + document.querySelector('#invBig').textContent.trim()); console.log(V + ' cabecera: ' + cab);
    await ir('A.H.invCambioAlt([])'); await p.waitForTimeout(200); await foto('9-cambio-en-euros');
    await ir('A.H.invCambioAlt([])');
    if (await p.evaluate(() => !!document.querySelector('.tr-etq'))) mal('hay etiquetas encima del gráfico');
    if (await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth) > 1) mal('desborda en horizontal con activos');
    await ir('A.S.invLineas=[]');
    await ir('A.H.closeSheet([]);A.H.infVer(["m:"+new Date().toISOString().slice(0,7)])'); await p.waitForTimeout(400); await foto('5-informe');
    await ir('A.H.infHoja(["m:"+new Date().toISOString().slice(0,7),"inv"])'); await p.waitForTimeout(400); await foto('6-informe-hoja-inversiones');
    if (err.length) mal('errores de página: ' + err.slice(0, 3).join(' | '));
    await ctx.close();
  }
  await browser.close(); console.log(malos ? 'HAY ' + malos + ' PROBLEMAS' : 'TODO BIEN'); process.exit(malos ? 1 : 0);
})().catch((e) => { console.log(e.stack || e); process.exit(1); });
