// 9/12/2026 · Cambiar de vista sin saltos (Chromium, datos inventados, no va en `npm test`). Uso: node tests/capturas/vista_sin_salto.js
// 1) Juntos → grupo: en «Más», bajar del todo y tocar «Saldos»: la hoja encoge poco a poco y las pestañas no se mueven.
// 2) Lo mismo en las pantallas con selector (Dinero, Movimientos, Juntos…): el selector se queda donde estaba.
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return null}};})();`;
let malos = 0; const mal = (m) => { malos++; console.log('  MAL ' + m); };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: 'dark', locale: 'es-ES' });
  const p = await ctx.newPage();
  await p.route('**/*', (r) => { const u = r.request().url();
    if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS, contentType: 'text/javascript' });
    if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: 'text/javascript' });
    if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.abort(); });
  await p.goto(URL_APP);
  await p.waitForFunction(() => window.__APP__ && window.__APP__.S && window.__APP__.S.config && (window.__APP__.S.grupos || []).length && document.querySelector('#app').textContent.length > 50, null, { timeout: 15000 });
  // 1) grupo
  const gid = await p.evaluate(() => (window.__APP__.S.grupos.find((g) => g.tipo === 'grupo') || window.__APP__.S.grupos[0]).id);
  await p.evaluate((id) => { const A = window.__APP__; A.S.tab = 'juntos'; A.render(); A.H.grupoVer([id]); }, gid);
  await p.waitForTimeout(800);
  await p.evaluate(() => { const b = document.querySelector('#sheetHost [data-click^="grupoTab|mas"]'); b && b.click(); });
  await p.waitForTimeout(500);
  await p.evaluate(() => { const s = document.querySelector('#sheetHost .sheet'); s.scrollTop = s.scrollHeight; });
  await p.waitForTimeout(300);
  const r = await p.evaluate(async () => {
    const s = document.querySelector('#sheetHost .sheet'), b = document.querySelector('#sheetHost [data-click^="grupoTab|saldos"]'); if (!b) return { error: 'sin pestaña Saldos' };
    const tabs = () => { const t = document.querySelector('#sheetHost [data-click^="grupoTab|saldos"]'); return t ? Math.round(t.parentElement.getBoundingClientRect().top) : null; };
    const t0 = tabs(), h0 = s.offsetHeight, alturas = [], pos = []; b.click();
    const t1 = tabs();
    for (let i = 0; i < 30; i++) { await new Promise((r) => requestAnimationFrame(r)); alturas.push(document.querySelector('#sheetHost .sheet').offsetHeight); pos.push(tabs()); }
    return { t0, t1, h0, alturas, pos };
  });
  console.log('grupo Más→Saldos', JSON.stringify(r));
  if (r.error) mal(r.error);
  else {
    if (Math.abs(r.t1 - r.t0) > 2) mal('las pestañas saltan ' + (r.t1 - r.t0) + ' px en el primer instante');
    const saltoMax = Math.max(...r.pos.map((v, i) => Math.abs(v - (i ? r.pos[i - 1] : r.t1)))); if (saltoMax > 90) mal('las pestañas dan un salto de ' + saltoMax + ' px entre dos fotogramas');
    const distintos = new Set(r.alturas).size;
    if (r.h0 !== r.alturas[r.alturas.length - 1] && distintos < 3) mal('la hoja cambia de altura de golpe');
  }
  await p.screenshot({ path: '/tmp/vista-grupo.png' });
  // 2) pantallas
  await p.evaluate(() => { window.__APP__.H.closeSheet && window.__APP__.H.closeSheet([]); });
  await p.waitForTimeout(500);
  for (const [n, js] of [['dinero', 'S.tab="dinero";S.dineroVer=""'], ['juntos', 'S.tab="juntos"'], ['mov', 'S.tab="movimientos";S.movVista="resumen"'], ['agenda', 'S.tab="agenda";S.agendaSub="tareas"'], ['inicio', 'S.tab="inicio"']]) {
    await p.evaluate('(function(){var A=window.__APP__,S=A.S;' + js + ';S._entrando=true;A.render();window.scrollTo(0,0)})()'); await p.waitForTimeout(700);
    const res = await p.evaluate(async () => {
      const out = [];
      const grupos = [...new Set([...document.querySelectorAll('#content [data-click]')].map((x) => x.parentElement))].filter((g) => { const h = [...g.children].filter((x) => x.hasAttribute && x.hasAttribute('data-click')); return h.length >= 2 && h.some((x) => x.classList.contains('active') || x.classList.contains('on')) && !g.closest('.tabbar'); });
      for (const g of grupos.slice(0, 4)) {
        const sig = [...g.children].map((x) => (x.getAttribute('data-click') || '').split('|')[0]).join(',');
        const otro = [...g.children].find((x) => x.hasAttribute('data-click') && !(x.classList.contains('active') || x.classList.contains('on'))); if (!otro) continue;
        g.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 120));
        const t0 = g.getBoundingClientRect().top; const tab0 = window.__APP__.S.tab; otro.click();
        if (window.__APP__.S.tab !== tab0) { out.push({ sig, nav: true }); continue; }
        const g2 = [...new Set([...document.querySelectorAll('#content [data-click]')].map((x) => x.parentElement))].find((x) => [...x.children].map((y) => (y.getAttribute('data-click') || '').split('|')[0]).join(',') === sig);
        out.push({ sig: sig.slice(0, 40), mueve: g2 ? Math.round(g2.getBoundingClientRect().top - t0) : 'sin selector' });
        await new Promise((r) => setTimeout(r, 450));
      }
      return out;
    });
    console.log(n, JSON.stringify(res));
    res.forEach((x) => { if (typeof x.mueve === 'number' && Math.abs(x.mueve) > 10) mal(n + ': el selector ' + x.sig + ' se mueve ' + x.mueve + ' px'); });
  }
  await browser.close();
  console.log(malos ? malos + ' avisos' : 'Todo bien'); process.exit(malos ? 1 : 0);
})();
