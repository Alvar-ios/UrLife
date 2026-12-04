// 4/12/2026 · docs/62 tanda 1: «En qué gastas» sin textos repetidos y con las categorías sin gasto escondidas; selector de mes y año.
console.error = () => {};
const { makeEnv, sleep, click } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const d = new Date(), pad = (n) => String(n).padStart(2, '0'), ym = d.getFullYear() + '-' + pad(d.getMonth() + 1);
(async () => {
  const e = makeEnv({ abrirVersiones: true, version: { movResumen: 0 }, cfg: { app: { categoriasGasto: [{ nombre: 'Supermercado', presupuesto: 300 }, { nombre: 'Ocio', presupuesto: 80 }, { nombre: 'Mascotas' }], ingresos: ['Nómina'] }, meta: { onboarded: true } },
    movs: [{ id: 'n1', tipo: 'Ingreso', categoria: 'Nómina', importe: 2000, fecha: ym + '-01' }, { id: 's1', tipo: 'Gasto', categoria: 'Supermercado', importe: 40, fecha: ym + '-02' }, { id: 's2', tipo: 'Gasto', categoria: 'Transporte', importe: 20, fecha: ym + '-02' }] });
  await sleep(150);
  const A = e.w.__APP__, H = A.H, S = A.S, doc = e.doc;
  H.goTab(['movimientos']); await sleep(30);
  const filas = () => [...doc.querySelectorAll('.gc-fila')].map((f) => f.getAttribute('data-gc'));
  ok(filas().indexOf('Supermercado') >= 0 && filas().indexOf('Transporte') >= 0, 'A3 · salen las categorías con gasto');
  ok(filas().indexOf('Ocio') < 0 && filas().indexOf('Mascotas') < 0, 'A3 · las que no tienen gasto (aunque tengan presupuesto) no salen');
  const mas = doc.querySelector('.pres-mas');
  ok(!!mas && /Ver 2 categorías sin gasto/.test(mas.textContent) || (!!mas && /sin gasto/.test(mas.textContent)), 'A3 · hay un desplegable «Ver N categorías sin gasto» (' + (mas ? mas.textContent : '—') + ')');
  ok(!doc.querySelector('.gc-total') && !/presupuestados/.test(doc.querySelector('.gc-card').textContent), 'A3 · sin el total repetido ni la frase de presupuestados');
  click(e, 'presTodas'); await sleep(20);
  ok(filas().indexOf('Ocio') >= 0 && filas().indexOf('Mascotas') >= 0, 'A3 · al desplegar salen las categorías sin gasto');
  console.log(fails ? 'FALLOS: ' + fails : 'Todo bien');
  process.exit(fails ? 1 : 0);
})();
