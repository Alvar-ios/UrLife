// 29/11/2026 · fase38/panel-bi. Capturas del panel de datos (panel.html) en modo demo (?demo, datos inventados). No va en `npm test`.
// Mide: nada se sale de la pantalla (ancho del documento = ancho de la ventana) en cada página.
// Uso: node tests/capturas/panel_bi.js [--capturas=/tmp/bi-capt] [--vp=390x844,1440x900]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARG = {}; process.argv.slice(2).forEach((a) => { const m = /^--([a-z0-9-]+)(?:=(.*))?$/.exec(a); if (m) ARG[m[1]] = m[2] === undefined ? true : m[2]; });
const RAIZ = path.join(__dirname, '..', '..'), OUT = ARG.capturas || '/tmp/bi-capt';
const VPS = String(ARG.vp || '390x844,1440x900').split(',').map((s) => s.split('x').map(Number));
const PAGS = ['vistazo', 'app', 'web', 'blog', 'redes', 'tiendas', 'sistema'];
fs.mkdirSync(OUT, { recursive: true });
let malos = 0;
(async () => {
  const browser = await chromium.launch();
  for (const vp of VPS) for (const tema of ['dark', 'light']) {
    const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, deviceScaleFactor: vp[0] < 600 ? 2 : 1, locale: 'es-ES' });
    await ctx.addInitScript((t) => { try { localStorage.clear(); localStorage.setItem('panelTema', t); } catch (e) {} }, tema);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { malos++; console.log('  MAL error: ' + e.message); });
    await p.route('**/*', (r) => { const u = r.request().url();
      if (/supabase|config\.js$/.test(u)) return r.fulfill({ body: '', contentType: 'text/javascript' });
      if (u.startsWith('file:') || u.startsWith('data:')) return r.continue(); return r.abort(); });
    await p.goto('file://' + path.join(RAIZ, 'panel.html') + '?demo');
    await p.waitForSelector('.shell');
    for (const pg of PAGS) {
      await p.evaluate((x) => window.__panel.ir(x), pg); await p.waitForTimeout(250);
      const ancho = await p.evaluate(() => document.documentElement.scrollWidth);
      if (ancho > vp[0] + 1) { malos++; console.log('  MAL ' + pg + ' ' + vp.join('x') + ' se sale: ' + ancho + ' px'); }
      await p.screenshot({ path: path.join(OUT, pg + '-' + vp[0] + '-' + (tema === 'dark' ? 'oscuro' : 'claro') + '.png'), fullPage: true });
    }
    await ctx.close();
  }
  await browser.close();
  console.log(malos ? malos + ' problemas' : 'Sin problemas · capturas en ' + OUT);
  process.exit(malos ? 1 : 0);
})();
