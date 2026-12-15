// 15/12 · Inicio: «Estos días» (sin título desde el 9/12) no se queda pegada a la pieza de arriba. El hueco real se mide en Chromium con `node tests/capturas/inicio_huecos.js`.
const fs = require('fs'), path = require('path');
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
console.error = () => {};
(async () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'look.css'), 'utf8');
  ok(/#content \.iw-p > \.dias-lista[^{]*\{\s*margin-top:\s*var\(--sp-4/.test(css), 'look.css: la tarjeta de «Estos días» lleva su margen de arriba dentro de la pieza');
  const e = makeEnv({ version: { inicio: 0, inicioEd: 0 }, cfg: { app: { inicioWidgets: [{ t: 'semana' }, { t: 'dias' }] }, meta: { onboarded: true } } }); await sleep(150);
  const A = e.w.__APP__; A.S.tab = 'inicio'; A.render(); await sleep(80);
  const pz = [...e.doc.querySelectorAll('#content .iw-p')];
  ok(pz.length === 2 && !!pz[0].querySelector('.iw-semana') && !!pz[1].querySelector('.dias-lista, .dias-vacio'), 'Inicio pinta «Tu semana» y debajo «Estos días» como piezas separadas');
  ok(!pz[1].querySelector('.section-title'), '«Estos días» sigue sin título (la separación viene del margen, no del título)');
  e.w.close(); process.exit(fails ? 1 : 0);
})();
