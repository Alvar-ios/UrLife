// 29/11/2026 · casos límite de Juntos (Amigos en círculos y grupos de 3 en fila). Chromium; no va en `npm test`.
// Uso: node tests/capturas/juntos_casos.js [--capturas=/tmp/carpeta] [--vp=390x844,375x812,360x740] [--oscuro]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARG = {}; process.argv.slice(2).forEach((a) => { const m = /^--([a-z0-9-]+)(?:=(.*))?$/.exec(a); if (m) ARG[m[1]] = m[2] === undefined ? true : m[2]; });
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return null}};})();`;
const VPS = String(ARG.vp || '390x844,375x812,360x740').split(',').map((s) => s.split('x').map(Number));
let malos = 0; const mal = (m) => { malos++; console.log('  MAL ' + m); };
const NOMBRES = ['Ana', 'Beatriz', 'Alejandro Magno de la Cruz', 'Li', 'Maria-Jose', 'Zoe', 'Ignacio', 'Pablo', 'Marta', 'Raúl', 'Carmen', 'Dani'];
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
    await p.evaluate(() => { const A = window.__APP__; A.S.tab = 'juntos'; A.S.juntosVer = ''; A.render(); });
    await p.waitForTimeout(700);
    const V = vp.join('x'), W = vp[0];
    const snap = async (n) => { if (ARG.capturas) { fs.mkdirSync(ARG.capturas, { recursive: true }); await p.screenshot({ path: path.join(ARG.capturas, n + '-' + V + (ARG.oscuro ? '-oscuro' : '-claro') + '.png') }); } };
    // —— Círculos: se pintan con la función de la app y valores límite en el contenedor real
    for (const n of [0, 1, 2, 4, 12]) {
      const r = await p.evaluate(({ n, N }) => { const A = window.__APP__; A.H.juntosAmigosVista(['circulos']);
        const cont = document.querySelector('#content .jv6-circ'); if (!cont) return { err: 'sin círculos' };
        const vals = [0, 0.4, 1234.56, -12345.67, 7, -0.01, 99999.5, 150, -30, 0, 5, 12];
        const max = 99999.5;
        cont.innerHTML = cont.querySelector('.jv6-inv-c').outerHTML + Array.from({ length: n }, (_, i) => A.juntosCircHtml({ nombre: N[i], v: vals[i], cara: '<span class="avatar mini">' + N[i][0] + '</span>', a: 'data-click="x"', n: i % 3 === 0 ? 2 : 0 }, max, i)).join('');
        const W = document.documentElement.clientWidth, o = { desb: [], toq: [], cort: [] };
        cont.querySelectorAll('.ins-c').forEach((b) => { const q = b.getBoundingClientRect(); if (q.height < 44 || q.width < 44) o.toq.push(Math.round(q.width) + 'x' + Math.round(q.height));
          const c = b.querySelector('.ins-aro b'); if (c) { const q1 = c.getBoundingClientRect(), a = b.querySelector('.ins-aro').getBoundingClientRect(); if (q1.width > a.width - 4) o.cort.push(c.textContent + ' ' + Math.round(q1.width) + '>' + Math.round(a.width)); }
          const l = b.querySelector('.ins-l1'); if (l && l.scrollWidth > l.clientWidth + 1 && getComputedStyle(l).textOverflow !== 'ellipsis') o.desb.push(l.textContent); });
        o.scrollPagina = document.documentElement.scrollWidth > W + 1; return o; }, { n, N: NOMBRES });
      if (r.err) { mal('Círculos ' + V + ': ' + r.err); continue; }
      if (r.toq.length) mal('Círculos ' + n + ' ' + V + ': toque pequeño ' + r.toq.join(','));
      if (r.cort.length) mal('Círculos ' + n + ' ' + V + ': cifra no cabe en el aro ' + r.cort.join(' | '));
      if (r.desb.length) mal('Círculos ' + n + ' ' + V + ': nombre cortado sin puntos ' + r.desb.join(' | '));
      if (r.scrollPagina) mal('Círculos ' + n + ' ' + V + ': la página se desplaza a los lados');
      if (n === 12 || n === 4) { await p.evaluate(() => document.querySelector('#content .jv6-circ').scrollIntoView({ block: 'center' })); await p.waitForTimeout(250); await snap('circ-' + n); }
    }
    // —— Grupos: 1, 2, 3, 4, 7 con y sin foto, nombres largos
    for (const n of [1, 2, 3, 4, 7]) {
      const r = await p.evaluate(({ n, N }) => { const A = window.__APP__; const base = A.S.grupos.find((g) => g.tipo === 'grupo') || A.S.grupos[0];
        const c = document.querySelector('#content .jv6-grupos'); if (!c) return { err: 'sin grupos' };
        const tpl = c.querySelector('.jv6-g').cloneNode(true);
        c.innerHTML = ''; c.className = 'jv6-grupos' + (n === 1 ? ' uno' : '');
        for (let i = 0; i < n; i++) { const t = tpl.cloneNode(true); t.querySelector('.jv6-gn').textContent = i === 1 ? 'Viaje a Cabo de Gata con los primos del pueblo' : i === 2 ? 'Pádel' : 'Grupo ' + (i + 1);
          if (i % 2 === 1) { const im = t.querySelector('.jv6-img'); im.innerHTML = '<span class="jv6-ini" style="background:#a85b10">' + 'P' + '</span>'; }
          t.querySelector('.jv6-gs').innerHTML = i % 2 ? 'debes <b class="tnum">12.345,67 €</b>' : 'te deben <b class="tnum">8,00 €</b>'; c.appendChild(t); }
        const W = document.documentElement.clientWidth, o = { sq: [], fuera: [], solap: [], vac: 0 };
        c.querySelectorAll('.jv6-img').forEach((im) => { const q = im.getBoundingClientRect(); if (Math.abs(q.width - q.height) > 1) o.sq.push(Math.round(q.width) + 'x' + Math.round(q.height)); o.w = Math.round(q.width); });
        c.querySelectorAll('.jv6-g').forEach((g) => { const q = g.getBoundingClientRect(); if (q.right > W - 8 || q.left < 8) o.fuera.push(Math.round(q.left) + '-' + Math.round(q.right)); if (g.scrollWidth > g.clientWidth + 1) o.solap.push(g.querySelector('.jv6-gn').textContent); });
        c.querySelectorAll('.jv6-gs, .jv6-gn').forEach((e) => { const q = e.getBoundingClientRect(), p = e.parentElement.getBoundingClientRect(); if (q.right > p.right + 0.5) o.solap.push('desborda ' + e.className); });
        return o; }, { n });
      if (r.err) { mal('Grupos ' + V + ': ' + r.err); continue; }
      if (r.sq.length) mal('Grupos ' + n + ' ' + V + ': foto no cuadrada ' + r.sq.join(','));
      if (r.fuera.length) mal('Grupos ' + n + ' ' + V + ': tarjeta fuera de los márgenes ' + r.fuera.join(','));
      if (r.solap.length) mal('Grupos ' + n + ' ' + V + ': texto que desborda ' + r.solap.join(' | '));
      if (n !== 1 && r.w < 80) mal('Grupos ' + n + ' ' + V + ': foto muy pequeña (' + r.w + ' px)');
      console.log('  grupos ' + n + ' ' + V + ': foto ' + r.w + ' px');
      if (n === 7 || n === 1 || n === 4) { await p.evaluate(() => document.querySelector('#content .jv6-grupos').scrollIntoView({ block: 'start' })); await p.waitForTimeout(250); await snap('grupos-' + n); }
    }
    await p.close(); await ctx.close();
  }
  await browser.close();
  console.log(malos ? malos + ' avisos' : 'Todo bien'); process.exit(malos ? 1 : 0);
})();
