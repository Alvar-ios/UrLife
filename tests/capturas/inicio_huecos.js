// 15/12/2026 · Inicio: hueco entre piezas seguidas (no deben tocarse). Chromium, datos inventados, no va en `npm test`.
// Uso: node tests/capturas/inicio_huecos.js [--vp=360x800] [--capturas=/tmp/x]
const path = require('path'), fs = require('fs'); const { chromium } = require('playwright');
const arg = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '').split('=')[1] || d;
const [W, H] = arg('vp', '390x844').split('x').map(Number), OUT = arg('capturas', '/tmp/huecos');
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'app.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8');
const COMBOS = [['semana', 'dias'], ['dias', 'semana'], ['asivas', 'dias', 'semana', 'ultimos'], ['gastos', 'dias', 'inv', 'dias'], ['dias', 'ultimos', 'juntos'], ['semana', 'ultimos', 'dias']];
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, colorScheme: 'dark', locale: 'es-ES' }), p = await ctx.newPage();
  await p.route('**/*', (r) => { const u = r.request().url(); if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS + ';(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return null}};})();', contentType: 'text/javascript' }); if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.(googleapis|gstatic)/.test(u)) return r.fulfill({ body: '', contentType: 'text/javascript' }); return r.continue(); });
  await p.goto(URL_APP); await p.waitForFunction(() => window.__APP__ && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50);
  let malos = 0;
  for (const [i, c] of COMBOS.entries()) {
    const r = await p.evaluate((c) => { const A = window.__APP__, S = A.S; S.config.inicioWidgets = c.map((t) => ({ t })); S.tab = 'inicio'; A.render(); return 1; }, c); await p.waitForTimeout(700);
    const huecos = await p.evaluate(() => { const k = [...document.querySelectorAll('#content .iw-p, #content .iw-par')].map((e) => { const x = e.classList.contains('iw-par') ? e : e.firstElementChild; return x ? x.getBoundingClientRect() : null; }).filter((x) => x && x.height > 0); return k.slice(1).map((x, j) => Math.round((x.top - k[j].bottom) * 10) / 10); });
    const mal = huecos.filter((h) => h < 8); malos += mal.length; console.log(c.join(' > '), '→ huecos', huecos.join(', '), mal.length ? '  ✘ pegadas' : '');
    await p.screenshot({ path: path.join(OUT, 'combo' + (i + 1) + '.png') });
  }
  console.log(malos ? 'AVISOS: ' + malos : 'Todo con aire'); await b.close(); process.exit(malos ? 1 : 0);
})();
