// 4/12/2026 · docs/62 B1: «Empezar con saldos» e «Importar de Splitwise». Datos inventados.
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
console.error = () => {};
(async () => {
  const e = makeEnv({ version: { juntos: 1 }, cfg: { app: { nombre: 'Lucía' }, meta: { onboarded: true } }, session: { user: { email: 'a@a.com', id: 'uYo' } } });
  await sleep(150);
  const A = e.w.__APP__, H = A.H, S = A.S, doc = e.doc;
  S.user = Object.assign({}, S.user, { id: 'uYo' });
  const m = (u, nm, x) => Object.assign({ user_id: u, nombre: nm, rol: 'miembro' }, x || {});
  S.grupos = [{ id: 'g1', nombre: 'Piso', tipo: 'grupo', alias: {}, soyAdmin: true, miembros: [m('uYo', 'Lucía', { rol: 'admin' }), m('uA', 'Ana'), m('uB', 'Bea')] }];
  S.grupos.forEach((g) => { g.todos = g.miembros; });
  S.compartidos = []; S.objetivos = []; S.aportes = []; S.carpetas = [];
  const creados = [], borrados = []; let n = 0;
  S.db = Object.assign(S.db || {}, { grupos: { listar: async () => { throw new Error('x'); }, invitaciones: async () => [] }, rpc: async () => null,
    compartidos: { suscribir: () => () => {}, crear: async (d) => { const c = Object.assign({ id: 'n' + (++n), createdAt: new Date().toISOString() }, d); creados.push(c); return c; }, borrar: async (id) => { borrados.push(id); } } });
  H.grupoVer(['g1']); await sleep(60); H.grupoTab(['mas']); await sleep(20);
  ok(!!doc.querySelector('[data-click="saldosIniAbrir|g1"]') && !!doc.querySelector('[data-click="swAbrir|g1"]'), 'en «Más» salen las dos entradas');
  // saldos iniciales
  H.saldosIniAbrir(['g1']); await sleep(60);
  ok(/Empezar con saldos/.test(doc.querySelector('#sheetHost').textContent), 'se abre la hoja');
  const ins = doc.querySelectorAll('#sheetHost input[type=text]');
  ok(ins.length === 2, 'una fila por cada otra persona');
  ins[0].value = '25,50'; H.saldosIniVal(['uA'], ins[0]);
  H.saldosIniDir(['uB', 'le']); await sleep(30);
  const ins2 = doc.querySelectorAll('#sheetHost input[type=text]'); ins2[1].value = '10'; H.saldosIniVal(['uB'], ins2[1]);
  H.saldosIniGuardar([]); await sleep(150);
  ok(creados.length === 2, 'se crean dos pagos');
  const a = creados.find((c) => c.reparto.uA), b = creados.find((c) => c.reparto.uYo);
  ok(a && a.tipo === 'Liquidación' && a.pagadoPor === 'uYo' && a.importe === 25.5 && a.descripcion === 'Saldo inicial', 'Ana me debe 25,50: pago de mí a Ana');
  ok(b && b.pagadoPor === 'uB' && b.importe === 10 && b.reparto.uYo === 10, 'Bea: yo le debo 10');
  const t = doc.querySelector('#toast .toast-btn'); if (t) { t.click(); await sleep(150); }
  ok(borrados.length === 2 && S.compartidos.length === 0, '«Deshacer» los quita');
  // Splitwise
  const csv = 'Fecha,Descripción,Categoría,Coste,Moneda,Lucía,Ana,Bea\n' +
    '2026-11-01,Compra,Groceries,30.00,EUR,20.00,-10.00,-10.00\n' +
    '2026-11-03,Cena,Dining out,40.00,EUR,-20.00,20.00,0.00\n' +
    '2026-11-05,Payment,Payment,15.00,EUR,15.00,-15.00,0.00\n' +
    '2026-11-06,Viaje USD,Travel,50.00,USD,-25.00,25.00,0.00\n' +
    '2026-11-07,Dos pagan,Other,60.00,EUR,10.00,10.00,-20.00\n' +
    '\n2026-11-30,Total balance, ,, ,5.00,-5.00,0.00\n';
  const D = A.swLeer(csv);
  ok(D && D.personas.join() === 'Lucía,Ana,Bea' && D.filas.length === 5, 'lee las 3 personas y 5 filas (sin «Total balance»)');
  ok(A.swLeer('a,b\n1,2') === null, 'un archivo que no es de Splitwise se rechaza');
  const plan = A.swPlan(D, { 0: 'uYo', 1: 'uA', 2: 'uB' }, 'g1');
  const g = plan.ok.filter((x) => x.d.tipo === 'Gasto'), p = plan.ok.filter((x) => x.d.tipo === 'Liquidación');
  ok(g.length === 2 && p.length === 1 && plan.no.moneda === 1 && plan.no.varios === 1, '2 gastos, 1 pago; fuera: 1 otra moneda y 1 con varios pagadores');
  const compra = g.find((x) => x.d.descripcion === 'Compra').d;
  ok(compra.pagadoPor === 'uYo' && compra.importe === 30 && compra.reparto.uYo === 10 && compra.reparto.uA === 10 && compra.reparto.uB === 10 && compra.categoria === 'Supermercado', 'Compra: pagó yo, 10 cada uno, Supermercado');
  const cena = g.find((x) => x.d.descripcion === 'Cena').d;
  ok(cena.pagadoPor === 'uA' && cena.reparto.uYo === 20 && cena.reparto.uA === 20 && cena.categoria === 'Restaurantes y bares', 'Cena: pagó Ana, 20 y 20');
  ok(p[0].d.pagadoPor === 'uYo' && p[0].d.reparto.uA === 15 && p[0].d.importe === 15, 'Pago: de mí a Ana 15');
  ok(A.swPlan(D, { 0: 'uYo', 1: 'uA' }, 'g1').no.persona >= 1, 'sin asignar a Bea, se quedan fuera las filas con ella');
  // flujo completo por la hoja
  H.swAbrir(['g1']); await sleep(60);
  const inp = doc.querySelector('#swFile'); ok(!!inp, 'hay selector de archivo');
  Object.defineProperty(inp, 'files', { value: [{ size: 300, name: 'x.csv', text: async () => csv }] });
  await H.swArchivo([], inp); await sleep(60);
  ok(/Voy a importar 2 gastos y 1 pago/.test(doc.querySelector('#sheetHost').textContent), 'la vista previa cuenta 2 gastos y 1 pago (nombres reconocidos solos)');
  creados.length = 0; borrados.length = 0; S.compartidos = [];
  await H.swImportar([]); await sleep(200);
  ok(creados.length === 3 && S.compartidos.length === 3, 'se importan 3 apuntes');
  const sw = e.store.cfg.app.swImportado && e.store.cfg.app.swImportado.g1; ok(sw && sw.length === 3, 'se guardan 3 huellas');
  H.swAbrir(['g1']); await sleep(60);
  const inp2 = doc.querySelector('#swFile'); Object.defineProperty(inp2, 'files', { value: [{ size: 300, name: 'x.csv', text: async () => csv }] });
  await H.swArchivo([], inp2); await sleep(60);
  ok(/No hay nada que importar/.test(doc.querySelector('#sheetHost').textContent), 'repetir el archivo no duplica nada');
  console.log(fails ? fails + ' FALLOS' : 'OK'); process.exit(fails ? 1 : 0);
})();
