// 9/12/2026 · Hoja «Banco conectado» en Chromium (datos inventados, no va en `npm test`). Uso: node tests/capturas/banco_hoja.js [--oscuro]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const OSC = process.argv.includes('--oscuro');
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return null}};})();`;
(async () => {
  const browser = await chromium.launch(); const D = '/tmp/bkh'; fs.mkdirSync(D, { recursive: true });
  for (const vp of [[390, 844], [1280, 800]]) {
    const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, isMobile: vp[0] < 500, hasTouch: true, deviceScaleFactor: 2, colorScheme: OSC ? 'dark' : 'light', locale: 'es-ES' });
    const p = await ctx.newPage();
    await p.route('**/*', (r) => { const u = r.request().url();
      if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS, contentType: 'text/javascript' });
      if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: 'text/javascript' });
      if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.abort(); });
    await p.goto(URL_APP);
    await p.waitForFunction(() => window.__APP__ && window.__APP__.S && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50, null, { timeout: 15000 });
    await p.evaluate(() => { const A = window.__APP__; Object.assign(A.S.config, { bancoConexion: { id: 's', banco: 'Trade Republic', hasta: '2027-03-07', creada: '2026-12-09', cuentas: [{ uid: 'u', fin: '4211', cuentaId: '' }], ultimaHora: Date.now(), n: 3, vistos: [] } }); A.H.bkAbrir([]); });
    await p.waitForTimeout(700);
    await p.screenshot({ path: path.join(D, 'hoja-' + vp[0] + (OSC ? '-osc' : '') + '.png') });
    await p.evaluate(() => { const A = window.__APP__; const hoy = '2026-12-08';
      const l = [{ fecha: hoy, importe: '21.78', signo: 'DBIT', texto: '', contraparte: '', mcc: '5812' }, { fecha: hoy, importe: '70.00', signo: 'DBIT', texto: '', contraparte: '' }, { fecha: '2026-12-06', importe: '40.60', signo: 'DBIT', texto: 'COMPRA TARJ. MERCADONA MAJADAHONDA', contraparte: '' }, { fecha: '2026-12-05', importe: '1200', signo: 'CRDT', texto: 'NOMINA EMPRESA', contraparte: '' }];
      A.form().bkVer = l; A.bkPintar(); });
    await p.waitForTimeout(400);
    await p.evaluate(() => { const h = document.querySelector('#sheetHost .sheet') || document.querySelector('#sheetHost'); h && h.scrollTo && h.scrollTo(0, 9999); document.querySelectorAll('#sheetHost *').forEach((x) => { if (x.scrollHeight > x.clientHeight + 20) x.scrollTop = 9999; }); });
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(D, 'ver-' + vp[0] + (OSC ? '-osc' : '') + '.png') });
    console.log('ok', vp[0], await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
    await ctx.close();
  }
  await browser.close();
})();
