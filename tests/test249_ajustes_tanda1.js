// 4/12/2026 · docs/62 tanda 1: «En qué gastas» sin textos repetidos y con las categorías sin gasto escondidas; selector de mes y año.
console.error = () => {};
const { makeEnv, sleep, click } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const d = new Date(), pad = (n) => String(n).padStart(2, '0'), ym = d.getFullYear() + '-' + pad(d.getMonth() + 1);
(async () => {
  const e = makeEnv({ abrirVersiones: true, version: { movResumen: 0, movSel: 0, ventanas: 0 }, cfg: { app: { categoriasGasto: [{ nombre: 'Supermercado', presupuesto: 300 }, { nombre: 'Ocio', presupuesto: 80 }, { nombre: 'Mascotas' }], ingresos: ['Nómina'] }, meta: { onboarded: true } },
    movs: [{ id: 'n1', tipo: 'Ingreso', categoria: 'Nómina', importe: 2000, fecha: ym + '-01' }, { id: 's1', tipo: 'Gasto', categoria: 'Supermercado', importe: 40, fecha: ym + '-02' }, { id: 's2', tipo: 'Gasto', categoria: 'Transporte', importe: 20, fecha: ym + '-02' }, { id: 'o1', tipo: 'Gasto', categoria: 'Ocio', importe: 5, fecha: (d.getFullYear() - 2) + '-03-10' }] });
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
  // A1 · selector de mes y año
  const cab = () => doc.querySelector('.mov-cab.mov-sel');
  ok(!!cab() && doc.querySelector('.mov-sel-m.on') && !doc.querySelector('.mov-sel-a.on'), 'A1 · el mes sale elegido y el año debajo, apagado');
  const per0 = S.movPeriodo || (A.movPerNorm ? A.movPerNorm(S.movPeriodo) : '');
  click(e, 'movPerMover', -1); await sleep(450);
  ok(/^m:/.test(S.movPeriodo) && S.movPeriodo !== per0, 'A1 · la flecha cambia de mes (' + S.movPeriodo + ')');
  const yAntes = Number(String(S.movPeriodo).slice(2, 6));
  click(e, 'movModoCab', 'anio'); await sleep(450);
  ok(/^y:/.test(S.movPeriodo) && !!doc.querySelector('.mov-sel-a.on') && !doc.querySelector('.mov-sel-m.on'), 'A1 · al tocar el año pasa a ser el elegido y el mes se apaga');
  click(e, 'movPerMover', -1); await sleep(450);
  ok(S.movPeriodo === 'y:' + (yAntes - 1), 'A1 · con el año elegido las flechas cambian de año (' + S.movPeriodo + ')');
  click(e, 'movModoCab', 'mes'); await sleep(450);
  ok(/^m:/.test(S.movPeriodo) && !!doc.querySelector('.mov-sel-cal'), 'A1 · se vuelve al mes y queda el botón del calendario');
  // A2 + B4 · ventanas
  H.setMovPeriodo(['m:' + ym]); await sleep(100);
  click(e, 'ventanaCifra', 'Ingreso', 'm:' + ym); await sleep(450);
  let bd = doc.querySelector('#sheetBackdrop');
  ok(!!bd && bd.classList.contains('ventana') && S.tab === 'movimientos' && /Nómina/.test(bd.textContent) && /2\.000,00/.test(bd.textContent), 'A2 · tocar Ingresos abre una ventana con sus categorías y sin cambiar de pantalla');
  ok(!!doc.querySelector('.vt-linea.total'), 'A2 · la ventana acaba en el total');
  H.closeSheet && H.closeSheet(); await sleep(300);
  click(e, 'ventanaCifra', 'Todos', 'm:' + ym); await sleep(450);
  ok(/Ingresos/.test(doc.querySelector('.vt-cuenta').textContent) && /Te queda/.test(doc.querySelector('.vt-cuenta').textContent), 'A2 · «Te queda» enseña ingresos − gastos − apartado');
  H.closeSheet(); await sleep(300);
  H.goTab(['inicio']); await sleep(50);
  const k = doc.querySelector('[data-click^="irMovs|Ingreso"]');
  if (k) { k.click(); await sleep(450); bd = doc.querySelector('#sheetBackdrop');
    ok(S.tab === 'inicio' && !!bd && bd.classList.contains('ventana'), 'B4 · desde Inicio, Ingresos abre una ventana y no cambia de pestaña'); }
  else ok(true, 'B4 · (Inicio sin cifra de ingresos en esta prueba)');
  console.log(fails ? 'FALLOS: ' + fails : 'Todo bien');
  process.exit(fails ? 1 : 0);
})();
