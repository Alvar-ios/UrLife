// 14/12/2026 (pulido pedido por el dueño): anillo con trozos pequeños redondeados (arcosMin), presupuestos con barras, planes y viajes en tarjetas,
// cabecera del viaje, informe al finalizar, foto solo si la base de datos la admite y «Más» ordenado. Datos inventados.
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
console.error = () => {};
const d = new Date(), iso = (x) => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'), hoy = iso(d);
const mas = (n) => { const x = new Date(d); x.setDate(x.getDate() + n); return iso(x); };
(async () => {
  const e = makeEnv({ version: { presupuestos: 0, juntos: 0 }, cfg: { app: { nombre: 'Lucía', categoriasGasto: [{ nombre: 'Restaurantes' }, { nombre: 'Supermercado' }, { nombre: 'Otros' }] }, meta: { onboarded: true } } });
  await sleep(80);
  const A = e.w.__APP__, H = A.H, doc = e.doc, S = A.S, sh = () => doc.querySelector('#sheetHost');
  const creados = [], editados = [], rpcs = [], temasCreados = [];
  let n = 0;
  S.user = Object.assign({}, S.user, { id: 'uYo' });
  const m = (u, nm) => ({ user_id: u, nombre: nm, rol: 'miembro' });
  S.grupos = [{ id: 'g1', nombre: 'Viaje', tipo: 'grupo', alias: {}, miembros: [m('uYo', 'Lucía'), m('uA', 'Ana')], todos: [m('uYo', 'Lucía'), m('uA', 'Ana')] },
    { id: 'g2', nombre: 'Casa', tipo: 'grupo', alias: {}, miembros: [m('uYo', 'Lucía'), m('uB', 'Bea')], todos: [m('uYo', 'Lucía'), m('uB', 'Bea')] }];
  S.compartidos = [
    { id: 'k1', grupoId: 'g1', tipo: 'Gasto', categoria: 'Restaurantes', descripcion: 'Cena', importe: 60, pagadoPor: 'uYo', reparto: { uYo: 30, uA: 30 }, modo: 'igual', creadoPor: 'uYo', createdAt: '2026-10-01T10:00:00Z', fecha: mas(-1), carpetaId: null },
    { id: 'k2', grupoId: 'g1', tipo: 'Gasto', categoria: 'Supermercado', descripcion: 'Agua', importe: 10, pagadoPor: 'uA', reparto: { uYo: 5, uA: 5 }, modo: 'igual', creadoPor: 'uA', createdAt: '2026-10-01T11:00:00Z', fecha: mas(-30), carpetaId: null }];
  S.objetivos = []; S.aportes = [];
  S.carpetas = [{ id: 't1', grupoId: 'g1', nombre: 'Roma', icono: 'plane', desde: mas(-2), hasta: mas(3), cerrada: null, createdAt: '2026-10-01T09:00:00Z' },
    { id: 't2', grupoId: 'g1', nombre: 'Compra', icono: 'cart', desde: null, hasta: null, cerrada: null, createdAt: '2026-10-01T08:00:00Z' },
    { id: 't9', grupoId: 'g2', nombre: 'Luz', icono: 'home', desde: null, hasta: null, cerrada: null, createdAt: '2026-10-01T08:00:00Z' }];
  S.db = Object.assign(S.db || {}, {
    grupos: { listar: async () => { throw new Error('sin conexión (prueba)'); }, invitaciones: async () => [] },
    rpc: async (fn, p) => { rpcs.push([fn, p]); return p && p.p_ids ? p.p_ids.length : null; },
    compartidos: Object.assign({}, (S.db && S.db.compartidos) || {}, { crear: async (o) => { creados.push(o); return Object.assign({ id: 'nuevo' + (++n), creadoPor: 'uYo', createdAt: new Date().toISOString() }, o); }, editar: async (id, o) => { editados.push([id, o]); return Object.assign({}, S.compartidos.find((c) => c.id === id), o); } }),
    carpetas: { suscribir: () => () => {}, crear: async (o) => { temasCreados.push(o); return Object.assign({ id: 'tn' + temasCreados.length, cerrada: null, desde: null, hasta: null, createdAt: new Date().toISOString() }, o); },
      editar: async (id, o) => Object.assign({}, S.carpetas.find((t) => t.id === id), o), borrar: async () => [{ id: 'x' }], restaurar: async (id) => null },
  });
  rpcs.length = 0;
  S.db.rpc = async (fn, p) => { rpcs.push([fn, JSON.parse(JSON.stringify(p))]); if (fn === 'poner_carpeta') return p.p_ids.length; return []; };

  // 1. anillo: ningún trozo por debajo del mínimo y el total se conserva
  const L = A.arcosMin([500, 1.5, 3, 200], 377, 18.7);
  ok(L.every((x) => x >= 18.69) && Math.abs(L.reduce((a, b) => a + b, 0) - 377) < 0.01, 'anillo: los trozos pequeños tienen el mínimo para dibujarse redondeados');
  ok(L[0] > L[3] && L[3] > L[2], 'anillo: se mantiene el orden de tamaños');
  // 2. planes y viajes en tarjetas
  H.grupoVer(['g1']); await sleep(40);
  const cards = sh().querySelectorAll('.tema-carrusel .tema-card:not(.nuevo)');
  ok(cards.length === 2 && /Planes y viajes/.test(sh().textContent) && sh().querySelector('.tema-card.nuevo'), 'tarjetas de planes y viajes y la de «Nuevo plan o viaje»');
  ok(/De viaje/.test(cards[0].textContent) || /De viaje/.test(cards[1].textContent), 'el viaje de estos días sale «De viaje»');
  ok(sh().querySelector('.jv-dia-t'), 'los gastos del grupo van agrupados por día');
  // 3. dentro del viaje: cabecera grande, sin foto si la tabla aún no la tiene
  H.temaVer(['t1']); await sleep(20);
  ok(sh().querySelector('.tema-hero h3') && /Roma/.test(sh().querySelector('.tema-hero h3').textContent), 'cabecera grande con el nombre del viaje');
  ok(!sh().querySelector('.tema-hero input[type=file]'), 'sin la columna de la foto, no se ofrece poner foto');
  S.compartidos[0].carpetaId = 't1'; S.carpetas[0].fotoCol = true; H.temaVer(['t1']); await sleep(20);
  ok(sh().querySelector('.tema-hero input[type=file]'), 'con la columna, sale el botón de la foto');
  const fin = sh().querySelector('.tema-fin-b');
  ok(fin && /Finalizar viaje/.test(fin.textContent), 'botón «Finalizar viaje»');
  // 4. informe
  H.temaInformeAbrir(['t1']); await sleep(20);
  const t = sh().textContent;
  ok(/Informe del viaje/.test(t) && /Gastasteis entre los dos/.test(t) && /60,00/.test(t), 'informe con el total');
  ok(/Al día/.test(t) && /Por persona/.test(t) && /Tu parte/.test(t), 'informe: al día, por persona y tu parte');
  ok(/Quién pagó y cuánto le tocaba/.test(t) && /puso 30,00\s€ de más/.test(t), 'informe: quién puso de más');
  ok(/El gasto más grande/.test(t) && /Cena/.test(t), 'informe: el gasto más grande');
  ok(sh().querySelector('[data-click="temaCerrar|t1"]') && /Cerrar el viaje/.test(t) && sh().querySelectorAll('.actions').length === 1, 'informe: botón «Cerrar el viaje» (una sola barra de botones)');
  ok(/gastamos 60,00\s€ entre 2/.test(A.temaInformeTexto(A.grupoDe("g1"), A.temaPorId("t1"))), 'resumen para WhatsApp');
  H.temaInformeCerrar([]); await sleep(20);
  ok(sh().querySelector('.tema-hero') && !/Informe del viaje/.test(sh().textContent), 'volver del informe al viaje');
  H.temaVer(['']); await sleep(20);
  // 5. «Más» ordenado
  H.grupoTab(['mas']); await sleep(20);
  ok(sh().querySelectorAll('.jv-tiles .jv-tile').length >= 2 && /Las cuentas, claras/.test(sh().textContent) && /Traer lo de antes/.test(sh().textContent), '«Más» con tarjetas y dos bloques');
  H.closeSheet([]); await sleep(260);
  // 6. presupuestos con barras
  H.openListEditor(['categoriasGasto']); await sleep(30);
  ok(/Presupuestos/.test(sh().textContent) && sh().querySelectorAll('.pr-fila .pr-slider').length >= 14 && doc.querySelector('#prTotal'), 'presupuestos: una barra por categoría y el total');
  const fila = Array.from(sh().querySelectorAll('.pr-fila')).find((f) => f.dataset.cat === 'Supermercado'), sl = fila.querySelector('.pr-slider');
  const v = Math.round(Number(sl.max) / 2 / 5) * 5; sl.value = String(v); sl.dispatchEvent(new e.w.Event('input', { bubbles: true })); await sleep(10);
  ok(new RegExp(String(v)).test(fila.querySelector('.pr-num').value) && new RegExp(String(v)).test(doc.querySelector('#prTotal').textContent), 'al arrastrar cambian la cifra y el total');
  sl.dispatchEvent(new e.w.Event('change', { bubbles: true })); await sleep(30);
  ok((S.config.categoriasGasto || []).some((c) => c.nombre === 'Supermercado' && c.presupuesto === v), 'al soltar se guarda');
  const nueva = doc.querySelector('#catNuevaIn');
  ok(nueva && nueva.closest('.pr-nueva'), 'el campo de nueva categoría tiene su formato');
  console.log(fails ? 'FAILED ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch((err) => { console.log(String(err && err.stack || err)); process.exit(1); });
