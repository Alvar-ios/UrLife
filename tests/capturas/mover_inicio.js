// 30/11/2026 · Mover las piezas de Inicio como en el iPhone (fase42/inicio): toques de verdad en Chromium (CDP), no va en npm test.
// Uso: node tests/capturas/mover_inicio.js [--vp=390x844,360x740] [--oscuro] [--capturas=/tmp/carpeta]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARG = {}; process.argv.slice(2).forEach((a) => { const m = /^--([a-z0-9-]+)(?:=(.*))?$/.exec(a); if (m) ARG[m[1]] = m[2] === undefined ? true : m[2]; });
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return[];}};})();`;
const VPS = String(ARG.vp || '390x844,360x740').split(',').map((s) => s.split('x').map(Number));
const ORD = ['asivas', 'gastos', 'ultimos', 'meses', 'calgastos'];
(async () => {
  const browser = await chromium.launch(); let malos = 0;
  for (const vp of VPS) {
    const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, colorScheme: ARG.oscuro ? 'dark' : 'light', locale: 'es-ES' });
    await ctx.addInitScript('try{localStorage.clear()}catch(e){}');
    const p = await ctx.newPage(); const err = [];
    p.on('pageerror', (e) => err.push(e.message));
    await p.route('**/*', (r) => { const u = r.request().url();
      if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS, contentType: 'text/javascript' });
      if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: /css|fonts/.test(u) ? 'text/css' : 'text/javascript' });
      if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.abort(); });
    await p.goto(URL_APP);
    await p.waitForFunction(() => window.__APP__ && window.__APP__.S && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50, null, { timeout: 15000 });
    await p.waitForTimeout(500);
    const mal = (m) => { malos++; console.log('  MAL ' + vp.join('x') + ': ' + m); };
    const bien = (m) => console.log('  ok  ' + vp.join('x') + ': ' + m);
    const cdp = await ctx.newCDPSession(p);
    const toque = async (tipo, x, y) => cdp.send('Input.dispatchTouchEvent', { type: tipo, touchPoints: tipo === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    const orden = () => p.evaluate(() => (window.__APP__.S.config.inicioWidgets || []).map((x) => x.t).join(','));
    const rects = () => p.evaluate(() => [...document.querySelectorAll('#content .iw-p[data-iwi]')].map((e) => { const r = (e.firstElementChild || e).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top + window.scrollY), Math.round(r.width), Math.round(r.height)].join(','); }));
    await p.evaluate((o) => { const A = window.__APP__; A.S.config = Object.assign({}, A.S.config, { inicioWidgets: o.map((t) => ({ t })) }); A.S.tab = 'inicio'; A.render(); }, ORD);
    await p.waitForTimeout(600);
    const cab = await p.evaluate(() => { const t = document.querySelector('#pageTitle .tb-logo'); if (!t) return null; const r = t.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), sub: document.querySelector('#pageSub').textContent, ov: document.documentElement.scrollWidth - innerWidth }; });
    cab && cab.w > 60 && cab.sub ? bien('cabecera: logo (' + cab.w + '×' + cab.h + ' px) con la fecha «' + cab.sub + '»') : mal('cabecera sin logo o sin fecha: ' + JSON.stringify(cab));
    if (ARG.capturas) { fs.mkdirSync(ARG.capturas, { recursive: true }); await p.screenshot({ path: path.join(ARG.capturas, 'inicio-cabecera-' + vp[0] + (ARG.oscuro ? '-oscuro' : '') + '.png') }); }
    const n = (await rects()).length; n >= 4 ? bien(n + ' piezas con envoltorio') : mal('faltan piezas (' + n + ')');
    // 1) mantener sin mover: nada cambia de sitio
    const antes = await rects(), c0 = await p.evaluate(() => { const e = document.querySelectorAll('#content .iw-p')[1].firstElementChild; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + 24]; });
    const ant2 = await rects(); const sy0 = await p.evaluate(() => scrollY);
    await toque('touchStart', c0[0], c0[1]); await p.waitForTimeout(600);
    const alz = await p.evaluate(() => !!document.querySelector('#content .iw-p.iw-alzada')), dur = await rects(), sy1 = await p.evaluate(() => scrollY);
    if (ARG.capturas) await p.screenshot({ path: path.join(ARG.capturas, 'inicio-levantada-' + vp[0] + (ARG.oscuro ? '-oscuro' : '') + '.png') });
    alz ? bien('mantener levanta la pieza') : mal('no se levantó');
    const igual = ant2.every((r, k) => { const a = r.split(',').map(Number), b = dur[k].split(',').map(Number); return k === 1 ? Math.abs(a[1] - b[1]) <= 12 : Math.abs(a[1] - b[1]) <= 1 && Math.abs(a[0] - b[0]) <= 1; });
    igual && Math.abs(sy1 - sy0) <= 1 ? bien('levantar no mueve nada ni desplaza la pantalla') : mal('al levantar algo se movió: ' + ant2.join(' | ') + ' → ' + dur.join(' | '));
    await toque('touchEnd'); await p.waitForTimeout(400);
    const edi = await p.evaluate(() => window.__APP__.S.inicioEd); !edi && (await orden()) === ORD.join(',') ? bien('soltar sin mover: igual que antes y sin modo editar') : mal('soltar sin mover cambió algo');
    // 2) mantener, mover hacia abajo y soltar
    const a0 = await orden();
    const g = await p.evaluate(() => { const e = document.querySelectorAll('#content .iw-p')[0].firstElementChild; window.scrollTo(0, 0); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + 20, innerHeight]; });
    await toque('touchStart', g[0], g[1]); await p.waitForTimeout(500);
    for (let s = 1; s <= 16; s++) { await toque('touchMove', g[0], g[1] + (Math.min(g[2] - 60, g[1] + 420) - g[1]) * s / 16); await p.waitForTimeout(30); }
    if (ARG.capturas) await p.screenshot({ path: path.join(ARG.capturas, 'inicio-arrastrando-' + vp[0] + (ARG.oscuro ? '-oscuro' : '') + '.png') });
    await toque('touchEnd'); await p.waitForTimeout(700);
    const a1 = await orden(), ed2 = await p.evaluate(() => window.__APP__.S.inicioEd), resto = await p.evaluate(() => !document.querySelector('.iw-alzada') && !document.documentElement.classList.contains('iw-levantando') && [...document.querySelectorAll('#content .iw-p')].every((e) => !e.style.transform));
    a1 !== a0 && a1.split(',')[0] !== a0.split(',')[0] && !ed2 ? bien('mantener+mover+soltar: ' + a0 + ' → ' + a1 + ' (sin modo editar)') : mal('arrastrar no cambió el orden o dejó modo editar: ' + a0 + ' → ' + a1 + ' ed=' + ed2);
    resto ? bien('al soltar no queda nada levantado ni desplazado') : mal('queda algo levantado/desplazado');
    // 3) desplazar la pantalla NO levanta
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(150);
    const o3 = await orden(), c3 = await p.evaluate(() => { const e = document.querySelectorAll('#content .iw-p')[1].firstElementChild; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, Math.min(innerHeight - 140, r.top + 30)]; });
    await toque('touchStart', c3[0], c3[1]); for (let s = 1; s <= 10; s++) { await toque('touchMove', c3[0], c3[1] - s * 12); await p.waitForTimeout(20); } await p.waitForTimeout(500); await toque('touchEnd'); await p.waitForTimeout(300);
    const nada = await p.evaluate(() => !document.querySelector('.iw-alzada')), sy3 = await p.evaluate(() => scrollY);
    nada && (await orden()) === o3 && sy3 > 20 ? bien('desplazar la pantalla no levanta ni reordena (scroll ' + Math.round(sy3) + ' px)') : mal('desplazar levantó/reordenó o no desplazó: ' + sy3);
    // 4) tarjeta del mes con «Informe» y nada a los lados
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200);
    const hi = await p.evaluate(() => { const b = document.querySelector('.hero2 .hero-inf'); if (!b) return null; const r = b.getBoundingClientRect(); return { h: Math.round(r.height), w: Math.round(r.width), txt: b.textContent.trim() }; });
    hi ? bien('tarjeta del mes: «' + hi.txt + '» (' + hi.w + '×' + hi.h + ' px)') : mal('la tarjeta del mes no tiene el enlace al informe');
    if (ARG.capturas) await p.screenshot({ path: path.join(ARG.capturas, 'inicio-informe-' + vp[0] + (ARG.oscuro ? '-oscuro' : '') + '.png') });
    const ancho = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); ancho <= 1 ? bien('nada se sale a los lados') : mal('se sale ' + ancho + ' px');
    if (err.length) mal('errores de página: ' + err.slice(0, 2).join(' | '));
    await ctx.close();
  }
  await browser.close(); console.log(malos ? 'FALLOS ' + malos : 'TODO OK'); process.exit(malos ? 1 : 0);
})();
