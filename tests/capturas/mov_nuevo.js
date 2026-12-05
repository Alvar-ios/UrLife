// 5/12/2026 · Capturas en Chromium (no va en `npm test`) de la pantalla de movimiento nueva (docs/57).
// Uso: node tests/capturas/mov_nuevo.js [--vp=390x844] [--capturas=/tmp/carpeta]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARG = {}; process.argv.slice(2).forEach((a) => { const m = /^--([a-z0-9-]+)(?:=(.*))?$/.exec(a); if (m) ARG[m[1]] = m[2] === undefined ? true : m[2]; });
const [VW, VH] = (ARG.vp || '390x844').split('x').map(Number);
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};})();`;
const OUT = ARG.capturas || '/tmp/movnuevo'; fs.mkdirSync(OUT, { recursive: true });
let malos = 0; const mal = (m) => { malos++; console.log('  MAL ' + m); };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: 'dark', locale: 'es-ES' });
  await ctx.addInitScript('try{localStorage.clear()}catch(e){}');
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  await p.route('**/*', (r) => { const u = r.request().url();
    if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS, contentType: 'text/javascript' });
    if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: /css|fonts/.test(u) ? 'text/css' : 'text/javascript' });
    if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.abort(); });
  await p.goto(URL_APP);
  await p.waitForFunction(() => window.__APP__ && window.__APP__.S && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50, null, { timeout: 15000 });
  await p.waitForTimeout(500);
  const ev = (f, a) => p.evaluate(f, a);
  const abrir = async (id) => { await ev((i) => { const A = window.__APP__; A.H.closeSheet([]); A.S.tab = 'movimientos'; A.render(); A.H.openMovForm(i ? [i] : []); }, id); await p.waitForTimeout(900); };
  const foto = async (n) => { await p.screenshot({ path: path.join(OUT, n + '.png') }); };
  const medir = async (n) => { const r = await ev(() => { const sh = document.querySelector('#sheetHost .sheet'); if (!sh) return null; const bad = []; sh.querySelectorAll('.mv-v span, .tec-cat-n').forEach((b) => { if (b.offsetParent === null) return; if (b.scrollWidth > b.clientWidth + 1) bad.push((b.textContent || '').trim().slice(0, 30)); }); return { bad, vistas: [...document.querySelectorAll('#mvVistas .mv-v')].map((b) => b.getBoundingClientRect().width | 0) }; }, null); console.log(n, JSON.stringify(r)); if (r && r.bad.length) mal(n + ': textos que se salen: ' + r.bad.join(', ')); };
  const teclear = async (txt) => { for (const c of txt) { await ev((k) => window.__APP__.H.tecK([k]), c === ',' ? ',' : c); } };
  // 1) Gasto nuevo
  await abrir(null); await teclear('12,40'); await ev(() => window.__APP__.H.tecCat(['Supermercado'])); await p.waitForTimeout(300); await foto('1-gasto'); await medir('gasto');
  // 2) Ingreso nuevo
  await ev(() => window.__APP__.H.v3Vista(['i'])); await p.waitForTimeout(400); await foto('2-ingreso'); await medir('ingreso');
  // 3) Rendimiento → Saveback
  await ev(() => window.__APP__.H.v3Vista(['r'])); await p.waitForTimeout(300); await ev(() => window.__APP__.H.tecCat(['Saveback'])); await p.waitForTimeout(400); await foto('3-saveback'); await medir('saveback');
  // 4) Ahorro e inversión
  await ev(() => window.__APP__.H.v3Vista(['a'])); await p.waitForTimeout(500); await foto('4-apartar');
  await ev(() => window.__APP__.H.v3Sub(['Inversión'])); await p.waitForTimeout(500); await foto('5-invertir');
  await ev(() => window.__APP__.H.v3Sub(['Deuda'])); await p.waitForTimeout(500); await foto('6-deuda');
  // 5) Editar un ingreso Saveback y un gasto
  await ev(() => { const A = window.__APP__; A.S.movimientos = A.S.movimientos.concat([{ id: 'mEd1', fecha: '2026-12-02', tipo: 'Ingreso', categoria: 'Saveback', descripcion: 'Trade Republic', importe: 15 }]); });
  await abrir('mEd1'); await foto('7-editar-saveback'); await medir('editar');
  if (err.length) mal('errores: ' + err.slice(0, 2).join(' | '));
  await browser.close(); console.log(malos ? 'HAY ' + malos + ' PROBLEMAS' : 'Todo bien'); process.exit(malos ? 1 : 0);
})();
