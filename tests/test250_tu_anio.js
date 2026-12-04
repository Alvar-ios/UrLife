// 4/12/2026 · docs/62 A6 «Tu año»: historias con solo porcentajes y posiciones, nunca importes ni nombres de personas.
console.error = () => {};
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const Y = new Date().getFullYear(), movs = [];
  for (let i = 0; i < 12; i++) { const d = String(Y) + '-' + String(1 + (i % 6)).padStart(2, '0') + '-' + String(3 + i).padStart(2, '0');
    movs.push({ id: 'g' + i, tipo: 'Gasto', categoria: i % 3 ? 'Supermercado' : 'Restaurantes', descripcion: i < 5 ? 'Mercadona' : 'Cena con Juan', importe: 12345.67 + i, fecha: d }); }
  movs.push({ id: 'n1', tipo: 'Ingreso', categoria: 'Nómina', importe: 98765.43, fecha: Y + '-01-01' }, { id: 'a1', tipo: 'Ahorro', categoria: 'Fondo', importe: 4000, fecha: Y + '-01-02' });
  const e = makeEnv({ cfg: { app: { categoriasGasto: [{ nombre: 'Supermercado' }, { nombre: 'Restaurantes' }], ingresos: ['Nómina'] }, meta: { onboarded: true } }, movs });
  await sleep(150);
  const A = e.w.__APP__, H = A.H, doc = e.doc;
  const sl = A.taDatos ? A.taDatos(Y) : null;
  H.tuAnioAbrir(); await sleep(30);
  ok(!!doc.querySelector('#tuAnio'), 'se abre «Tu año» a pantalla completa');
  const S = A.S; ok(S._ta && S._ta.slides.length >= 6, 'salen varias historias (' + (S._ta ? S._ta.slides.map((s) => s.k).join(',') : '—') + ')');
  const todo = S._ta.slides.map((s) => [s.kick, s.big, s.txt].join(' ')).join(' | ');
  ok(!/12\.?345|98\.?765|4\.?000|€/.test(todo), 'ninguna historia lleva importes ni «€»');
  ok(!/Juan/.test(todo), 'ningún nombre de persona (la «Cena con Juan» no sale como comercio)');
  ok(/Mercadona/.test(todo), 'el comercio más repetido sale');
  ok(S._ta.slides[0].k === 'intro' && S._ta.slides[S._ta.slides.length - 1].k === 'fin', 'empieza y acaba con su pantalla');
  H.taIr([1]); await sleep(10); ok(S._ta.i === 1 && doc.querySelectorAll('.ta-prog i.hecho').length === 1, 'tocar a la derecha pasa a la siguiente');
  H.taIr([-1]); H.taIr([-1]); ok(S._ta.i === 0, 'a la izquierda vuelve, sin pasarse del principio');
  e.w.__atras(); await sleep(10); ok(!doc.querySelector('#tuAnio') && !S._ta, 'atrás de Android la cierra');
  H.tuAnioAbrir(); for (let i = 0; i < 30; i++) H.taIr([1]); ok(!S._ta, 'al pasar la última, se cierra');
  const e2 = makeEnv({ cfg: { meta: { onboarded: true } }, movs: [] }); await sleep(100);
  e2.w.__APP__.H.tuAnioAbrir(); ok(!e2.doc.querySelector('#tuAnio'), 'con muy pocos apuntes no se abre (avisa)');
  console.log(fails ? 'FALLOS: ' + fails : 'Todo bien'); process.exit(fails ? 1 : 0);
})();
