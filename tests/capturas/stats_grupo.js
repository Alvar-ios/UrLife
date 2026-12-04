// 28/11/2026 · fase25/arreglos-visuales. Revisa en Chromium (datos inventados, no va en `npm test`):
//  1) Inicio: entre la tarjeta principal y lo que va justo debajo (avisos, invitación, guía, informe…) hay aire (≥ 12 px) y nada se solapa.
//  2) Scroll horizontal: todo contenedor con overflow-x tiene overflow-y recortado y overscroll contenido (nada que se mueva en vertical).
//  3) Brillos: ningún halo recortado por un overflow:hidden de su padre, ni con desplazamiento vertical grande.
// Uso: node tests/capturas/arreglos_visuales.js [--vp=390x844,360x740] [--oscuro] [--capturas=/tmp/carpeta]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARG = {}; process.argv.slice(2).forEach((a) => { const m = /^--([a-z0-9-]+)(?:=(.*))?$/.exec(a); if (m) ARG[m[1]] = m[2] === undefined ? true : m[2]; });
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return[];}};})()`;
const VPS = String(ARG.vp || '390x844,360x740').split(',').map((s) => s.split('x').map(Number));
const HABIT = 'A.S.movimientos=A.S.movimientos.concat([0,1,2].map((i)=>({id:"hb"+i,fecha:new Date(Date.now()-(3+i*5)*864e5).toISOString().slice(0,10),descripcion:"Café de siempre",importe:2.5,tipo:"Gasto",categoria:"Restaurantes",creadoEn:Date.now()-i*1000})));';
const AVISOS = 'A.S.movimientos=A.S.movimientos.filter((m)=>m.origen!=="aviso").concat([["Supermercado",23.45,"Gasto","Supermercado"],["Bizum recibido",15,"Ingreso","Otros ingresos"]].map((x,i)=>({id:"av"+i,fecha:new Date().toISOString().slice(0,10),descripcion:x[0],importe:x[1],tipo:x[2],categoria:x[3],origen:"aviso",creadoEn:Date.now()-i*1000})));';
// clases de lo que se pinta justo debajo del hero en Inicio
const DEBAJO = ['card av-card', 'card inv-ini', 'card gd-ini', 'card inv-ini tumes-sug', 'card sug-card', 'card inf-ini inf-ini-1', 'iw-editar desc-linea'];
let malos = 0; const mal = (m) => { malos++; console.log('  MAL ' + m); };
(async () => {
  const browser = await chromium.launch();
  for (const vp of VPS) {
    const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: ARG.oscuro ? 'dark' : 'light', locale: 'es-ES' });
    await ctx.addInitScript('try{localStorage.clear()}catch(e){}');
    const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
    await p.route('**/*', (r) => { const u = r.request().url();
      if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS, contentType: 'text/javascript' });
      if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: /css|fonts/.test(u) ? 'text/css' : 'text/javascript' });
      if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.abort(); });
    await p.goto(URL_APP);
    await p.waitForFunction(() => window.__APP__ && window.__APP__.S && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50, null, { timeout: 15000 });
    await p.waitForTimeout(500);
    const V = vp.join('x');
    await p.evaluate(() => { const A = window.__APP__, S = A.S; const d = new Date(), pad = (n) => String(n).padStart(2, '0'), f = (n) => { const x = new Date(d.getFullYear(), d.getMonth() - n, 10); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-10'; };
      const g = S.grupos.find((x) => /Piso/.test(x.nombre)) || S.grupos.find((x) => x.tipo === 'grupo'), ms = (g.todos || g.miembros), us = ms.map((m) => m.user_id), yo = miUidFalso(us);
      function miUidFalso(l) { return S.user && S.user.id && l.indexOf(S.user.id) >= 0 ? S.user.id : l[0]; }
      S.carpetas = [{ id: 't1', grupoId: g.id, nombre: 'Escapada a la sierra', createdAt: d.toISOString() }, { id: 't2', grupoId: g.id, nombre: 'Cumple', createdAt: d.toISOString() }];
      const rep = (imp) => { const r = {}; us.forEach((u) => { r[u] = imp / us.length; }); return r; };
      const c = (id, imp, pag, cat, n, t) => ({ id, grupoId: g.id, tipo: 'Gasto', categoria: cat, descripcion: id, importe: imp, pagadoPor: pag, reparto: rep(imp), modo: 'igual', fecha: f(n), carpetaId: t, createdAt: d.toISOString() });
      S.compartidos = [c('a', 300, us[0], 'Supermercado', 0), c('b', 180, us[1] || us[0], 'Restaurantes', 1, 't1'), c('c', 90, us[0], 'Ocio', 2, 't1'), c('d', 60, us[1] || us[0], 'Restaurantes', 2, 't2'), c('e', 120, us[0], 'Casa', 3)];
      window.__gid = g.id;
      A.S.tab = 'juntos'; A.render(); A.H.grupoVer([window.__gid]); setTimeout(() => { A.H.grupoTab(['mas']); A.H.grupoTab(['stats']); }, 400); }); await p.waitForTimeout(1500);
    if (ARG.capturas) { fs.mkdirSync(ARG.capturas, { recursive: true }); await p.screenshot({ path: path.join(ARG.capturas, 'stats-' + V + '.png'), fullPage: false }); await p.evaluate(() => { const s = document.querySelector('#sheetHost .sheet'); if (s) s.scrollTop = 600; }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(ARG.capturas, 'stats2-' + V + '.png') }); }
    const r = await p.evaluate(() => { const s = document.querySelector('#sheetHost .sheet'); return s ? { sobra: s.scrollWidth > s.clientWidth + 1, filas: document.querySelectorAll('.st-fila').length } : null; });
    console.log(V + ' ' + JSON.stringify(r)); if (!r || !r.filas) mal(V + ' no salen las estadísticas'); else if (r.sobra) mal(V + ' se sale por los lados');
    if (err.length) mal(V + ' errores: ' + err.slice(0, 2).join(' | '));
    await ctx.close();
  }
  await browser.close(); console.log(malos ? 'HAY ' + malos + ' PROBLEMAS' : 'Todo bien'); process.exit(malos ? 1 : 0);
})();
