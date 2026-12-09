// 9/12/2026 · Pulsa cada botón de cada pantalla (en Chromium, datos inventados) y apunta qué se anima en la pantalla de debajo.
// No va en `npm test`. Uso: node tests/capturas/animaciones_toques.js [pantalla…]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return null}};})();`;
const PANT = [
  ['inicio', 'S.tab="inicio";S.inicioVista="hoy"'], ['mov-resumen', 'S.tab="movimientos";S.movVista="resumen"'], ['mov-lista', 'S.tab="movimientos";S.movVista="lista"'],
  ['mov-cal', 'S.tab="movimientos";S.movVista="calendario"'], ['dinero', 'S.tab="dinero";S.dineroVer=""'], ['dinero-inv', 'S.tab="dinero";S.dineroVer="inversiones"'],
  ['juntos', 'S.tab="juntos";S.juntosVer=""'], ['agenda', 'S.tab="agenda";S.agendaSub="tareas"'], ['agenda-cal', 'S.tab="agenda";S.agendaSub="calendario"'],
  ['tu', 'S.tab="tu";S.tuSub=""'],
];
const NAVEGA = /^(abrirPrivacidad|abrirWeb|compartir|whatsapp|wa|pedir|invitar|descargar|exportar|goTab|tuIr|irAgenda|irDinero|dmVer|setInicioVista|heroResumen|iwIr|irMovs|infMovs|abrirExterno|logout|salir|cerrarSesion|borrar|eliminar|bkDesconectar)/;
(async () => {
  const browser = await chromium.launch(); const res = {};
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: 'dark', locale: 'es-ES' });
  let p;
  const ruta = (pg) => pg.route('**/*', (r) => { const u = r.request().url();
    if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS, contentType: 'text/javascript' });
    if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: 'text/javascript' });
    if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.abort(); });
  const cargar = async () => { try { if (p) await p.close(); } catch (e) { /* */ } p = await ctx.newPage(); p.on('dialog', (d) => d.dismiss().catch(() => {})); await ruta(p); await p.goto(URL_APP);
  await p.waitForFunction(() => window.__APP__ && window.__APP__.S && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50, null, { timeout: 15000 }); };
  await cargar();
  const solo = process.argv.slice(2);
  for (const [n, js] of PANT) {
    if (solo.length && !solo.includes(n)) continue;
    const abrir = async () => { await p.evaluate('(function(){var A=window.__APP__,S=A.S;try{if(document.querySelector("#sheetBackdrop"))A.H.closeSheet&&A.H.closeSheet([])}catch(e){};' + js + ';S._entrando=true;A.render();window.scrollTo(0,0)})()'); await p.waitForTimeout(1300); };
    try { await abrir(); } catch (e) { await cargar(); await abrir(); }
    const acciones = await p.evaluate(() => [...new Set([...document.querySelectorAll('#content [data-click]')].map((b) => b.getAttribute('data-click')))].slice(0, 35));
    for (const a of acciones) {
      if (NAVEGA.test(a)) continue;
      try { await abrir(); } catch (e) { await cargar(); continue; }
      let r; try { r = await p.evaluate(async (accion) => {
        const out = {}; const nom = (el) => { let s = el.tagName.toLowerCase(); const c = (el.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean).slice(0, 2); if (c.length) s += '.' + c.join('.'); return s; };
        const oye = (e) => { const t = e.target; if (!t.closest || !t.closest('#content')) return; const k = e.animationName + ' ' + nom(t); out[k] = (out[k] || 0) + 1; };
        document.addEventListener('animationstart', oye, true);
        const oyeT = (e) => { const t = e.target; if (!t.closest || !t.closest('#content')) return; const k = 'transición ' + e.propertyName + ' ' + nom(t); out[k] = (out[k] || 0) + 1; }; document.addEventListener('transitionstart', oyeT, true);
        const el = [...document.querySelectorAll('#content [data-click]')].find((b) => b.getAttribute('data-click') === accion);
        const tab0 = window.__APP__.S.tab;
        if (el) { try { el.click(); } catch (e) { /* */ } }
        await new Promise((r) => setTimeout(r, 700));
        document.removeEventListener('animationstart', oye, true); document.removeEventListener('transitionstart', oyeT, true);
        return { out, nav: window.__APP__.S.tab !== tab0 };
      }, a); } catch (e) { await cargar(); continue; }
      if (r.nav) continue;
      Object.keys(r.out).forEach((k) => { const kk = n + ' | ' + k; (res[kk] = res[kk] || new Set()).add(a.split('|')[0]); });
    }
  }
  await browser.close();
  Object.keys(res).sort().forEach((k) => console.log(k + '   ←  ' + [...res[k]].slice(0, 6).join(', ') + (res[k].size > 6 ? ' (+' + (res[k].size - 6) + ')' : '')));
  console.log('\n' + Object.keys(res).length + ' combinaciones');
})();
