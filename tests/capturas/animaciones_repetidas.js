// 9/12/2026 · ¿Qué se vuelve a animar al repintar la misma pantalla (como al tocar cualquier botón)? Chromium, datos inventados, no va en `npm test`.
// Para cada pantalla: se abre, se espera a que acaben sus animaciones de entrada, se repinta igual y se listan las animaciones que arrancan otra vez.
// Uso: node tests/capturas/animaciones_repetidas.js
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return null}};})();`;
const PANT = [
  ['inicio', 'S.tab="inicio";S.inicioVista="hoy"'],
  ['mov-resumen', 'S.tab="movimientos";S.movVista="resumen"'],
  ['mov-lista', 'S.tab="movimientos";S.movVista="lista"'],
  ['mov-cal', 'S.tab="movimientos";S.movVista="calendario"'],
  ['dinero', 'S.tab="dinero";S.dineroVer=""'],
  ['dinero-metas', 'S.tab="dinero";S.dineroVer="";S._dm3Tab="metas"'],
  ['dinero-inv', 'S.tab="dinero";S.dineroVer="inversiones"'],
  ['dinero-inv3', 'S.tab="dinero";S.dineroVer="";S.dm3Tab="inversiones"'],
  ['juntos', 'S.tab="juntos"'],
  ['agenda', 'S.tab="agenda";S.agendaSub="tareas"'],
  ['agenda-cal', 'S.tab="agenda";S.agendaSub="calendario"'],
  ['tu', 'S.tab="tu";S.tuSub=""'],
  ['tu-datos', 'S.tab="tu";S.tuSub="datos"'],
];
(async () => {
  const browser = await chromium.launch(); let total = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, colorScheme: 'dark', locale: 'es-ES' });
  const p = await ctx.newPage();
  await p.route('**/*', (r) => { const u = r.request().url();
    if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS, contentType: 'text/javascript' });
    if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: 'text/javascript' });
    if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.abort(); });
  await p.goto(URL_APP);
  await p.waitForFunction(() => window.__APP__ && window.__APP__.S && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50, null, { timeout: 15000 });
  const extra = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  for (const [n, js] of PANT) {
    if (extra.length && !extra.includes(n)) continue;
    await p.evaluate('(function(){var A=window.__APP__,S=A.S;' + js + ';S._entrando=true;A.render();window.scrollTo(0,0)})()');
    // bajar poco a poco para que salga todo lo que espera a verse, y esperar a que acabe
    for (let y = 0; y < 6000; y += 500) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(120); }
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(1800);
    const lista = await p.evaluate(async () => {
      const A = window.__APP__, out = {};
      const nom = (el) => { if (!el || !el.tagName) return '?'; let s = el.tagName.toLowerCase(); const c = (el.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean).slice(0, 3); if (c.length) s += '.' + c.join('.'); const pa = el.parentElement; const pc = pa ? (pa.getAttribute('class') || '').split(/\s+/)[0] : ''; return (pc ? pc + ' > ' : '') + s; };
      const oye = (e) => { const t = e.target; if (!t || !t.closest || !t.closest('#content')) return; const k = (e.animationName || 'SMIL') + '  ' + nom(t.ownerSVGElement && e.type !== 'animationstart' ? t.ownerSVGElement : t); out[k] = (out[k] || 0) + 1; };
      document.addEventListener('animationstart', oye, true);
      const oyeT = (e) => { const t = e.target; if (!t || !t.closest || !t.closest('#content')) return; const k = 'transición ' + e.propertyName + '  ' + nom(t); out[k] = (out[k] || 0) + 1; };
      document.addEventListener('transitionstart', oyeT, true);
      const smil = (e) => oye({ target: e.target, type: 'beginEvent' });
      A.render(); // un repintado cualquiera, como al tocar un botón
      document.querySelectorAll('#content animate, #content animateTransform, #content animateMotion').forEach((a) => a.addEventListener('beginEvent', smil));
      for (let y = 0; y < 6000; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); }
      window.scrollTo(0, 0); await new Promise((r) => setTimeout(r, 300));
      document.removeEventListener('animationstart', oye, true); document.removeEventListener('transitionstart', oyeT, true);
      return out;
    });
    const ks = Object.keys(lista); total += ks.length;
    console.log('\n' + n + (ks.length ? '  (' + ks.length + ' se repiten)' : '  OK'));
    ks.forEach((k) => console.log('   ' + lista[k] + '× ' + k));
  }
  await browser.close();
  console.log('\nTOTAL tipos que se repiten: ' + total);
})();
