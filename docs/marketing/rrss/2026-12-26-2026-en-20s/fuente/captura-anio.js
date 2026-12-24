// Captura de la app (datos inventados de tests/capturas/datos-falsos.js): Movimientos · Resumen del año 2026, en oscuro
const path = require('path'), fs = require('fs');
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const RAIZ = '/tmp/wt-web', URL_APP = 'file://' + path.join(RAIZ, 'app.html');
const DATOS = fs.readFileSync(path.join(RAIZ, 'tests/capturas/datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return[];}};})()`;
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3, colorScheme: 'dark', locale: 'es-ES' });
  await ctx.addInitScript('try{localStorage.clear()}catch(e){}');
  const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.route('**/*', (r) => { const u = r.request().url();
    if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS, contentType: 'text/javascript' });
    if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: /css|fonts/.test(u) ? 'text/css' : 'text/javascript' });
    if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.abort(); });
  await p.goto(URL_APP);
  await p.waitForFunction(() => window.__APP__ && window.__APP__.S && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50, null, { timeout: 15000 });
  await p.waitForTimeout(600);
  const info = await p.evaluate(() => { const A = window.__APP__; const ms = A.S.movimientos; const f = ms.map((m) => m.fecha).sort(); return { n: ms.length, desde: f[0], hasta: f[f.length - 1] }; });
  console.log(JSON.stringify(info));
  console.log(await p.evaluate(() => JSON.stringify(window.__APP__.S.movimientos.slice(0, 3))));
  await p.evaluate(() => { const A = window.__APP__;
    // un año inventado: nómina, gastos de cada mes y algo apartado (todo ficticio)
    let r = 11; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
    const nuevos = [];
    for (let m = 1; m <= 12; m++) { const mm = String(m).padStart(2, '0'), d = (x) => '2026-' + mm + '-' + String(x).padStart(2, '0');
      if (m < 12 || true) nuevos.push({ id: 'y' + m + 'n', fecha: d(m === 12 ? 22 : 27), descripcion: 'Nómina', importe: m === 6 || m === 12 ? 3400 : 1850, tipo: 'Ingreso', categoria: 'Nómina' });
      const g = [['Alquiler', 'Vivienda', 650, 0], ['Supermercado', 'Supermercado', 260, 70], ['Cenas y cafés', 'Restaurantes', 110, 80], ['Transporte', 'Transporte', 55, 20], ['Luz y agua', 'Suministros', 85, 30], ['Ocio', 'Ocio', 70, 90]];
      if (m === 8) g.push(['Vacaciones', 'Viajes', 620, 0]); if (m === 12) g.push(['Regalos de Navidad', 'Regalos', 280, 0]);
      g.forEach((x, i) => nuevos.push({ id: 'y' + m + 'g' + i, fecha: d(3 + i * 3), descripcion: x[0], importe: Math.round((x[2] + rnd() * x[3]) * 100) / 100, tipo: 'Gasto', categoria: x[1] }));
      nuevos.push({ id: 'y' + m + 'a', fecha: d(28), descripcion: 'Para el viaje', importe: 150, tipo: 'Ahorro', categoria: 'Ahorro' }); }
    A.S.movimientos = nuevos; });
  await p.evaluate(() => { const A = window.__APP__; A.S.tab = 'movimientos'; A.S.movVista = 'resumen'; A.S.movPeriodo = 'y:2026'; A.render(); window.scrollTo(0, 0); });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: '/home/claude/v2026/app-anio.png' });
  await b.close();
})();
