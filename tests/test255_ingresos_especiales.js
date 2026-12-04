// 4/12/2026 · docs/62 B5: Dividendos, Intereses, Cashback y Saveback; TAE con previsión de intereses; saveback = ingreso + aportación (nunca suma dos veces).
console.error = () => {};
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const hoy = new Date(), pad = (n) => String(n).padStart(2, '0'), f = hoy.getFullYear() + '-' + pad(hoy.getMonth() + 1) + '-' + pad(hoy.getDate());
(async () => {
  const NUEVAS = { tu: 1, agenda: 0, crear: 1, importe: 0 };
  // 1) categorías
  let e = makeEnv({ version: NUEVAS, cfg: { app: { nombre: 'Lucía', ingresos: ['Nómina', 'Intereses y dividendos', 'Otros ingresos'], ingresosSerie: 2, cuentas: [{ id: 'c1', nombre: 'Remunerada', tipo: 'ahorro', saldo: 3000, principal: true, fecha: f }] }, meta: { onboarded: true } }, movs: [{ id: 'i1', tipo: 'Inversión', categoria: 'Fondo indexado', importe: 100, fecha: f, tipoActivo: 'Fondo' }] });
  await sleep(250);
  let A = e.w.__APP__;
  ok(['Dividendos', 'Intereses', 'Cashback', 'Saveback'].every((n) => A.INGRESOS_SERIE.includes(n)) && !A.INGRESOS_SERIE.includes('Intereses y dividendos'), 'de serie hay 4 categorías de rendimientos y ya no la mezclada');
  ok(A.ingStd('Dividendos').n === 'Dividendos' && A.ingStd('Cashback Revolut').n === 'Cashback' && A.ingStd('Intereses y dividendos').n === 'Intereses y dividendos', 'se reconocen por nombre, y la vieja sigue reconocida');
  const lista = e.store.cfg.app.ingresos;
  ok(['Dividendos', 'Intereses', 'Cashback', 'Saveback'].every((n) => lista.includes(n)) && lista.includes('Intereses y dividendos') && e.store.cfg.app.ingresosSerie === 3, 'quien tenía la de serie recibe las 4 nuevas y conserva la suya: ' + lista.join(', '));
  // 2) TAE
  ok(A.taeMes({ tae: 3 }, 1000) === 2.5 && A.taeMes({}, 1000) === 0 && A.taeMes({ tae: 3 }, null) === 0, 'previsión = saldo × TAE ÷ 12 (3 % de 1.000 € → 2,50 €) y nada sin TAE');
  A.H.cuentaEditar([0]); await sleep(60);
  const ed = e.doc.querySelector('#sheetHost [aria-label="TAE"]');
  ok(!!ed, 'la cuenta de ahorro tiene el campo TAE');
  ed.value = '2,4'; A.H.cuentaCampo([0, 'tae'], ed); await sleep(40);
  ok(e.store.cfg.app.cuentas[0].tae === 2.4, 'la TAE se guarda (2,4)');
  A.H.cuentaVer(['c1']); await sleep(60);
  ok(/Previsión: este mes unos 6,00/.test(e.doc.querySelector('#sheetHost').textContent), 'la ficha enseña «Previsión: este mes unos 6,00 €» (3000 × 2,4 % ÷ 12)');
  A.H.closeSheet([]); await sleep(300);
  // 3) saveback: primera vez pregunta; luego solo se apunta
  A.savebackAportar({ importe: 4.2, fecha: f }); await sleep(600);
  ok(!!e.doc.querySelector('#sheetHost [data-click^="savebackElegir"]'), 'la primera vez pregunta en qué inversión se invierte');
  A.H.savebackElegir([0]); await sleep(120);
  const aport = () => Object.values(e.store.movimientos).filter((m) => m.tipo === 'Inversión' && m.descripcion === 'Saveback');
  ok(aport().length === 1 && aport()[0].categoria === 'Fondo indexado' && aport()[0].importe === 4.2 && e.store.cfg.app.savebackInversion === 'Fondo indexado', 'se apunta la aportación a esa inversión y se recuerda la elección');
  A.savebackAportar({ importe: 1.5, fecha: f }); await sleep(150);
  ok(aport().length === 2 && !e.doc.querySelector('#sheetHost [data-click^="savebackElegir"]'), 'la segunda vez no pregunta');
  const b = e.doc.querySelector('#toast .toast-btn'); ok(!!b, 'hay «Deshacer»'); if (b) { b.click(); await sleep(150); }
  ok(aport().length === 1, '«Deshacer» quita solo esa aportación');
  // 4) por el formulario: un ingreso nuevo en «Saveback» dispara la aportación
  const e2 = makeEnv({ version: NUEVAS, cfg: { app: { nombre: 'Lucía', ingresos: ['Nómina', 'Saveback'], ingresosSerie: 3, savebackInversion: 'Fondo indexado' }, meta: { onboarded: true } }, movs: [{ id: 'i1', tipo: 'Inversión', categoria: 'Fondo indexado', importe: 100, fecha: f, tipoActivo: 'Fondo' }] });
  await sleep(250); const B = e2.w.__APP__;
  B.H.crearIr(['ingreso']); await sleep(60); ['7', ',', '5'].forEach((k) => B.tecPulsar(k)); B.H.tecCat(['Saveback']); B.tecPulsar('ok'); await sleep(250);
  const ms = Object.values(e2.store.movimientos);
  ok(ms.some((m) => m.tipo === 'Ingreso' && m.categoria === 'Saveback' && m.importe === 7.5) && ms.some((m) => m.tipo === 'Inversión' && m.descripcion === 'Saveback' && m.importe === 7.5), 'guardar un ingreso «Saveback» apunta también la aportación (dos movimientos del mismo importe)');
  // 5) retención, informe y «Tu año»
  const mes = f.slice(0, 7);
  const e3 = makeEnv({ version: NUEVAS, cfg: { app: { nombre: 'Lucía', ingresos: ['Nómina', 'Dividendos', 'Intereses'], ingresosSerie: 3 }, meta: { onboarded: true } }, movs: [
    { id: 'd1', tipo: 'Ingreso', categoria: 'Dividendos', importe: 81, fecha: mes + '-02', descripcion: 'Dividendo' }, { id: 'd2', tipo: 'Ingreso', categoria: 'Intereses', importe: 6, fecha: mes + '-03' }, { id: 'n1', tipo: 'Ingreso', categoria: 'Nómina', importe: 1500, fecha: mes + '-01' },
    { id: 'g1', tipo: 'Gasto', categoria: 'Ocio', importe: 10, fecha: mes + '-04' }, { id: 'g2', tipo: 'Gasto', categoria: 'Ocio', importe: 10, fecha: mes + '-05' }] });
  await sleep(250); const C = e3.w.__APP__;
  C.H.openMovForm(['d1']); await sleep(450);
  const rf = e3.doc.querySelector('#sheetHost #fRetencion');
  ok(!!rf, 'un ingreso de Dividendos enseña el campo «Retención»');
  rf.value = '19'; await C.H.saveMov(); await sleep(250);
  ok(e3.store.cfg.app.retenciones && e3.store.cfg.app.retenciones.d1 === 19, 'la retención se guarda aparte (19 €)');
  const r = C.rendimientosDe(C.S.movimientos);
  ok(Math.abs(r.total - 87) < 0.01 && r.retenido === 19 && r.n === 2, 'rendimientos: 87 € recibidos, 19 € de retención, 2 pagos');
  C.H.openMovForm(['n1']); await sleep(450);
  ok(!e3.doc.querySelector('#sheetHost #fRetencion'), 'en una nómina no sale el campo');
  C.H.closeSheet([]); await sleep(300);
  const sl = C.taDatos(f.slice(0, 4)).find((x) => x.k === 'rend');
  ok(!!sl && sl.big === '2' && !/€|\d+,\d\d/.test(sl.txt + sl.big), '«Tu año»: solo cuántas veces (2), sin importes');
  console.log(fails ? 'FALLOS: ' + fails : 'Todo bien'); process.exit(fails ? 1 : 0);
})();
