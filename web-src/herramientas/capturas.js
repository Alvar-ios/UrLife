#!/usr/bin/env node
// Capturas de la web con Chromium y avisos de cosas que se salen (no va en `npm test`).
// Uso: node web-src/herramientas/capturas.js [--capturas=/tmp/web-capt] [--solo=inicio,descargar] [--og]
//   --og rehace web-src/img/og.png desde web/img/og.html.
// Necesita Playwright (como tests/capturas/). Monta la web antes en una carpeta temporal.
const path = require('path'), fs = require('fs'), http = require('http'), os = require('os');
let chromium;
for (const r of [() => require('playwright'), () => require(path.join(__dirname, '../../tests/node_modules/playwright')), () => require('/opt/npm-tools/node_modules/playwright')]) { try { chromium = r().chromium; break; } catch (e) { /* siguiente */ } }
if (!chromium) { console.error('Falta Playwright.'); process.exit(1); }
const arg = (k, def) => { const a = process.argv.find((x) => x.startsWith('--' + k)); return a ? (a.includes('=') ? a.split('=')[1] : true) : def; };

const CAPT = arg('capturas', '/tmp/web-capt');
const PAGINAS = { inicio: '/', descargar: '/descargar/', terminos: '/legal/terminos/', cookies: '/legal/cookies/', aviso: '/legal/aviso-legal/', accesibilidad: '/accesibilidad/', '404': '/404.html' };
const ANCHOS = [[360, 740], [390, 844], [1280, 800], [1440, 900]];
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };

function servir(dir) {
  return new Promise((res) => {
    const s = http.createServer((req, rsp) => {
      let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
      const f = path.join(dir, p);
      if (!f.startsWith(dir) || !fs.existsSync(f)) { rsp.writeHead(404, { 'content-type': TIPOS['.html'] }); return rsp.end(fs.readFileSync(path.join(dir, '404.html'))); }
      rsp.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); rsp.end(fs.readFileSync(f));
    }).listen(0, () => res(s));
  });
}

(async () => {
  const nav = await chromium.launch();
  if (arg('og')) {
    const pg = await nav.newPage({ viewport: { width: 1200, height: 630 } });
    await pg.goto('file://' + path.join(__dirname, '..', 'img', 'og.html')); await pg.waitForTimeout(400);
    await pg.screenshot({ path: path.join(__dirname, '..', 'img', 'og.png') });
    console.log('og.png rehecha'); await nav.close(); return;
  }
  const salida = fs.mkdtempSync(path.join(os.tmpdir(), 'web-'));
  require('../construir.js')({ salida });
  const srv = await servir(salida), base = 'http://localhost:' + srv.address().port;
  fs.mkdirSync(CAPT, { recursive: true });
  const solo = arg('solo') ? String(arg('solo')).split(',') : Object.keys(PAGINAS);
  let avisos = 0;
  for (const tema of ['claro', 'oscuro']) for (const [w, h] of ANCHOS) {
    const ctx = await nav.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce', colorScheme: tema === 'oscuro' ? 'dark' : 'light' });
    const pg = await ctx.newPage();
    for (const k of solo) {
      await pg.goto(base + PAGINAS[k]); await pg.waitForTimeout(250);
      const r = await pg.evaluate(() => {
        const out = [], W = innerWidth;
        if (document.documentElement.scrollWidth > W + 1) out.push('la página se sale de lado: ' + document.documentElement.scrollWidth + ' > ' + W);
        document.querySelectorAll('main *, header *, footer *').forEach((el) => {
          const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || el.closest('[hidden], .hoja, .tabla-env, .movil, .mega, .halo')) return;
          const b = el.getBoundingClientRect(); if (!b.width) return;
          if (b.right > W + 1 || b.left < -1) out.push('se sale: ' + el.tagName.toLowerCase() + '.' + el.className + ' (' + Math.round(b.left) + '–' + Math.round(b.right) + ')');
          if (el.matches('.btn, .tienda, .nav-a, .est, .eti') && b.height > 64) out.push('botón partido: ' + el.textContent.trim().slice(0, 40));
          if ((el.matches('h1, h2, h3, p, b, small, span, a') && el.children.length === 0) && el.scrollWidth > el.clientWidth + 1 && cs.overflow !== 'visible' && cs.textOverflow !== 'ellipsis') out.push('texto cortado: ' + el.textContent.trim().slice(0, 40));
        });
        return out.slice(0, 12);
      });
      if (r.length) { avisos += r.length; console.log('AVISO ' + k + ' ' + w + ' ' + tema + ':\n  ' + r.join('\n  ')); }
      await pg.screenshot({ path: path.join(CAPT, `${k}-${w}-${tema}.png`), fullPage: true });
    }
    await ctx.close();
  }
  // El móvil de arriba en movimiento (aviso cayendo), en 390 y 1440.
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const ctx = await nav.newContext({ viewport: { width: w, height: h } }); const pg = await ctx.newPage();
    await pg.goto(base + '/'); await pg.waitForTimeout(3100);
    await pg.screenshot({ path: path.join(CAPT, `inicio-aviso-${w}.png`) });
    await pg.waitForTimeout(2600);
    await pg.screenshot({ path: path.join(CAPT, `inicio-fila-${w}.png`) });
    if (w === 390) { await pg.click('[data-menu]'); await pg.waitForTimeout(600); await pg.screenshot({ path: path.join(CAPT, 'menu-390.png') }); }
    else { await pg.hover('[data-mega]'); await pg.waitForTimeout(400); await pg.screenshot({ path: path.join(CAPT, 'mega-1440.png') }); }
    await ctx.close();
  }
  await nav.close(); srv.close();
  console.log((avisos ? avisos + ' avisos' : 'Sin avisos') + ' · capturas en ' + CAPT);
})().catch((e) => { console.error(e); process.exit(1); });
