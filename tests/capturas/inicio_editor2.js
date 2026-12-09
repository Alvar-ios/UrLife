// 9/12/2026 · Inicio: piezas sin título, Tu semana con flechas, Inversiones nuevo, Editar Inicio con «Añadir» arriba y papelera.
// Chromium, datos inventados, no va en `npm test`. Uso: node tests/capturas/inicio_editor2.js [--oscuro]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const OSC = process.argv.includes('--oscuro');
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return null}};})();`;
(async () => {
  const b = await chromium.launch(); const D = '/tmp/ie2'; fs.mkdirSync(D, { recursive: true });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: OSC ? 'dark' : 'light', locale: 'es-ES' });
  const p = await ctx.newPage();
  await p.route('**/*', (r) => { const u = r.request().url(); if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS, contentType: 'text/javascript' }); if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: 'text/javascript' }); if (u.startsWith('file:') || u.startsWith('data:')) return r.continue(); return r.abort(); });
  await p.goto(URL_APP); await p.waitForFunction(() => window.__APP__ && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50);
  const tieneInv = await p.evaluate(() => {
    const A = window.__APP__, S = A.S; S.config.inicioWidgets = [{ t: 'asivas' }, { t: 'dias' }, { t: 'inv' }, { t: 'semana' }, { t: 'ultimos' }];
    // precios inventados para la gráfica: una subida con baches
    // una inversión inventada con precios de 200 días: sube con baches
    const iso = (d) => d.toISOString().slice(0, 10), f0 = iso(new Date(Date.now() - 200 * 864e5));
    S.movimientos = S.movimientos.filter((m) => m.tipo !== 'Inversión').concat([{ id: 'zz1', tipo: 'Inversión', categoria: 'Fondo inventado', activoId: 'x1', participaciones: 10, importe: 1000, fecha: f0 }]);
    const serie = []; for (let d = new Date(f0 + 'T00:00:00'), k = 0; d <= new Date(); d.setDate(d.getDate() + 1), k++) serie.push([iso(d), 100 + k * 0.06 + Math.sin(k / 9) * 4]);
    S.historico = { ts: Date.now(), clave: 'x1|' + f0, series: { x1: serie } }; S.valoracion = { ts: Date.now(), valores: { x1: { cierre_eur: serie[serie.length - 1][1] } } };
    const inv = S.movimientos.filter((m) => m.tipo === 'Inversión');
    S.tab = 'inicio'; A.render(); return inv.length;
  });
  await p.waitForTimeout(1500);
  const sec = async (sel, n) => { const el = await p.$(sel); if (el) { await el.evaluate((x) => x.scrollIntoView({ block: 'center' })); await p.waitForTimeout(400); await el.screenshot({ path: path.join(D, n + (OSC ? '-osc' : '') + '.png') }); } else console.log('sin ' + sel); };
  await p.screenshot({ path: path.join(D, 'inicio-arriba' + (OSC ? '-osc' : '') + '.png') });
  await sec('.iw-inv', 'inv'); await sec('.iw-semana', 'semana');
  console.log('inversiones en los datos:', tieneInv, 'widget:', await p.evaluate(() => (document.querySelector('.iw-inv') || {}).textContent));
  // editar
  await p.evaluate(() => { window.scrollTo(0, 0); window.__APP__.H.iwEditar([]); }); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(D, 'editar' + (OSC ? '-osc' : '') + '.png') });
  // arrastrar la tercera caja hasta la papelera (pulsar, esperar, mover)
  const asa = await p.$$('#content .iw-e .iw-e-grip'); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(100); const r = await asa[1].boundingBox();
  await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(100); console.log('tras pulsar:', await p.evaluate(() => [!!document.querySelector('.iw-e.arrastra'), document.elementFromPoint(0,0) && 1, !!document.getElementById('iwPapelera')]), r);
  for (let k = 1; k <= 12; k++) { await p.mouse.move(195, r.y + (790 - r.y) * k / 12); await p.waitForTimeout(30); }
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(D, 'papelera' + (OSC ? '-osc' : '') + '.png') });
  console.log('papelera encima:', await p.evaluate(() => { const x = document.getElementById('iwPapelera'); return x && x.className; }));
  await p.mouse.up(); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(D, 'pregunta' + (OSC ? '-osc' : '') + '.png') });
  console.log('pregunta:', await p.evaluate(() => (document.querySelector('#popupBackdrop') || {}).textContent));
  await b.close();
})();
