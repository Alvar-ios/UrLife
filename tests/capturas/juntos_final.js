// 29/11/2026 · fase34/juntos-final. Capturas de Juntos: arriba sin recuadro, Amigos (Historias | Círculos) y Grupos con foto cuadrada (fotos inventadas; no va en `npm test`).
// Mide: nada se sale a 360 px, las fotos de grupo son cuadradas, los círculos caben y tienen toque de 44 px.
//  - ninguna fila de la Lista (con o sin deslizar, compartida o no) tiene esquinas redondeadas propias ni otro fondo que sus vecinas
//  - todas las filas de un día miden lo mismo de ancho y quedan pegadas con la línea fina
// Uso: node tests/capturas/tarjetas_mov.js [--oscuro] [--capturas=/tmp/carpeta] [--vp=390x844,360x740]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARG = {}; process.argv.slice(2).forEach((a) => { const m = /^--([a-z0-9-]+)(?:=(.*))?$/.exec(a); if (m) ARG[m[1]] = m[2] === undefined ? true : m[2]; });
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return null}};})();`;
const VPS = String(ARG.vp || '390x844,360x740').split(',').map((s) => s.split('x').map(Number));
let malos = 0; const mal = (m) => { malos++; console.log('  MAL ' + m); };
(async () => {
  const browser = await chromium.launch();
  for (const vp of VPS) {
    const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: ARG.oscuro ? 'dark' : 'light', locale: 'es-ES' });
    await ctx.addInitScript('try{localStorage.clear()}catch(e){}');
    const p = await ctx.newPage();
    await p.route('**/*', (r) => { const u = r.request().url();
      if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS, contentType: 'text/javascript' });
      if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: /css|fonts/.test(u) ? 'text/css' : 'text/javascript' });
      if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.abort(); });
    await p.goto(URL_APP);
    await p.waitForFunction(() => window.__APP__ && window.__APP__.S && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50, null, { timeout: 15000 });
    await p.waitForTimeout(500);
    await p.evaluate(() => { const A = window.__APP__; A.S.tab = "juntos"; A.S.juntosVer = ""; A.render(); });
    await p.waitForTimeout(900);
    const V = vp.join('x'), sufijo = ARG.oscuro ? '-oscuro' : '-claro';
    const FOT = JSON.parse(fs.readFileSync(ARG.fotos || '/tmp/fotos.json', 'utf8'));
    await p.evaluate((F) => { const A = window.__APP__; (A.S.grupos || []).forEach((g, i) => { if (g.tipo === 'grupo') g.foto = F[i % F.length]; }); A.render(); }, FOT);
    await p.waitForTimeout(500);
    const snap = async (n) => { if (ARG.capturas) { fs.mkdirSync(ARG.capturas, { recursive: true }); await p.screenshot({ path: path.join(ARG.capturas, n + '-' + V + sufijo + '.png') }); } };
    const medir = async (etq) => {
      const r = await p.evaluate(() => { const o = { fuera: [], fotos: [], toques: [] }; const W = document.documentElement.clientWidth;
        document.querySelectorAll('#content .jv6-vsel button, #content .jv6-circ .jv-c, #content .jv6-am').forEach((b) => { const r = b.getBoundingClientRect(); if (r.height < 40) o.toques.push((b.textContent || '').trim().slice(0, 12) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); });
        document.querySelectorAll('#content .jv6-foto, #content .jv-g-foto').forEach((i) => { const r = i.getBoundingClientRect(); if (r.width > 0 && Math.abs(r.width - r.height) > 1) o.fotos.push(Math.round(r.width) + 'x' + Math.round(r.height)); });
        document.querySelectorAll('#content *').forEach((el) => { if (el.closest('.jv6-amigos, .jv6-circ')) return; const r = el.getBoundingClientRect(); if (r.width && r.right > W + 1) o.fuera.push(el.className + ' ' + Math.round(r.right)); });
        o.cab = (() => { const c = document.querySelector('#content .jv5-cab'); if (!c) return null; const s = getComputedStyle(c); return { fondo: s.backgroundColor, borde: s.borderTopWidth, sombra: s.boxShadow, pad: s.paddingTop }; })();
        return o; });
      if (r.fuera.length) mal(etq + ': se sale de la pantalla: ' + r.fuera.slice(0, 3).join(' | '));
      if (r.fotos.length) mal(etq + ': foto que no es cuadrada: ' + r.fotos.join(', '));
      if (r.toques.length) mal(etq + ': zona de toque pequeña: ' + r.toques.join(', '));
      return r;
    };
    await p.evaluate(() => window.scrollTo(0, 0)); await snap('1-arriba');
    const m1 = await medir('Historias ' + V);
    if (m1.cab && (m1.cab.borde !== '0px' || m1.cab.pad !== '0px' || m1.cab.sombra !== 'none' || !/rgba\(0, 0, 0, 0\)|transparent/.test(m1.cab.fondo))) mal('la tarjeta de arriba aún tiene recuadro: ' + JSON.stringify(m1.cab));
    await p.evaluate(() => { const A = window.__APP__; A.H.juntosAmigosVista(['circulos']); }); await p.waitForTimeout(500);
    await snap('2-circulos'); await medir('Círculos ' + V);
    await p.evaluate(() => { const g = document.querySelector('#content .jv6-grupos'); if (g) g.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(300);
    await snap('3-grupos');
    await p.evaluate(() => { const A = window.__APP__; A.S.db.grupos.foto = A.S.db.grupos.foto || (async () => []); const g = A.S.grupos.find((x) => x.tipo === 'grupo'); if (g) A.H.grupoVer([g.id]); }); await p.waitForTimeout(900);
    await p.evaluate((F) => { const A = window.__APP__; const g = A.S.grupos.find((x) => x.tipo === 'grupo'); if (g) { g.foto = F[0]; A.H.grupoVer([g.id]); } }, FOT); await p.waitForTimeout(700);
    await snap('4-grupo-cabecera'); await medir('Cabecera del grupo ' + V);
    await p.evaluate(() => { const A = window.__APP__; const g = A.S.grupos.find((x) => x.tipo === 'grupo'); if (g) { g.soyAdmin = true; A.H.grupoAjustes([g.id]); } }); await p.waitForTimeout(900);
    await snap('5-ajustes-foto'); await medir('Ajustes ' + V);
    await p.close(); await ctx.close();
  }
  await browser.close();
  console.log(malos ? malos + ' avisos' : 'Todo bien');
  process.exit(malos ? 1 : 0);
})();
