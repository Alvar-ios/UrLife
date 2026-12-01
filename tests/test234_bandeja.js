// 1/12/2026 · «¿Qué es?» (docs/44, rama fase44/bandeja): la bandeja de lo que el lector de Android no ha clasificado.
// Lo «por revisar» NUNCA se apunta solo; Ingreso/Gasto abren el formulario con lo del aviso y solo al guardar sale de la
// bandeja; «Ignorar» lo pasa a «Ignoradas» y «Deshacer» lo devuelve. Android se simula. Datos inventados.
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const dia = (h) => Date.now() - h * 3600e3;
  let cola = [
    { id: 'b1', pkg: 'es.bancosantander.apps', app: 'Santander', importe: 12.5, entra: false, comercio: '', tipo: 'sinClasificar', ts: dia(3), uid: 'u-1', porRevisar: true },
    { id: 'b2', pkg: 'es.bancosantander.apps', app: 'Santander', importe: 30, entra: true, comercio: '', tipo: 'sinClasificar', ts: dia(1), uid: 'u-1', porRevisar: true },
    { id: 'a1', pkg: 'es.bancosantander.apps', app: 'Santander', importe: 4.2, entra: false, comercio: 'CAFETERIA', tipo: 'compra', ts: dia(2), uid: 'u-1' },
  ];
  let ign = [];
  const reg = { quitar: [], ignorar: [], restaurar: [] };
  const est = { permiso: true, activo: true, avisarme: true, bancos: ['es.bancosantander.apps'], candidatos: [], pendientes: 0, prueba: true, vistos: [], muestras: [] };
  const pre = (w) => {
    w.__nativo = { android: true, avisosBanco: {
      estado: async () => est, abrirAjustes: async () => {}, abrirApp: async () => {}, configurar: async () => {},
      pendientes: async () => cola.map((x) => Object.assign({}, x)), ignoradas: async () => ign.map((x) => Object.assign({}, x)),
      quitar: async (ids) => { reg.quitar.push(...ids); cola = cola.filter((x) => !ids.includes(x.id)); },
      ignorar: async (ids) => { reg.ignorar.push(...ids); const m = cola.filter((x) => ids.includes(x.id) && x.porRevisar); ign.push(...m); cola = cola.filter((x) => !m.includes(x)); },
      restaurar: async (ids) => { reg.restaurar.push(...ids); const m = ign.filter((x) => ids.includes(x.id)); cola.push(...m); ign = ign.filter((x) => !m.includes(x)); },
      vaciar: async () => {}, abiertoDesdeAviso: async () => false, alAbrirDesdeAviso: () => {}, huella: async () => 'f'.repeat(64), deshechos: async () => [] },
      notif: { permiso: async () => 'granted', pedir: async () => 'granted', programar: async () => 0, ahora: async (l) => l.length } };
  };
  const e = makeEnv({ version: { tu: 1, agenda: 0, crear: 1 }, pre, session: { user: { id: 'u-1', email: 't@t.com' } }, cfg: { app: { compararVersiones: false }, meta: { onboarded: true } } });
  e.w.Data.moviles = { registrar: async (p) => p.id, quitar: async () => {}, quitarTodos: async () => {} };
  await e.w.__APP__.main(); await sleep(2300);
  const A = e.w.__APP__;
  const document0 = (e) => (e.w.document.querySelector('.sheet') || e.w.document.body).textContent;
  const sinAuto = () => cola.some((x) => x.id === 'b1') && cola.some((x) => x.id === 'b2') && !reg.quitar.some((id) => id === 'b1' || id === 'b2'); // la compra a1 sí se apunta sola, como siempre
  e.w.__avisosVolver(); await sleep(200);
  ok(sinAuto(), 'lo «por revisar» NO se apunta solo al recoger (sigue en la cola, sin quitar)');
  await A.H.avAbrir([]); await sleep(300);
  const txt = () => (e.w.document.querySelector('.sheet') || e.w.document.body).textContent;
  ok(/Por revisar: 2/.test(txt()), 'Tú → Avisos enseña «Por revisar: 2»');
  ok(e.w.document.querySelectorAll('.bj-ficha').length === 2, 'la tarjeta tiene las dos fichas (carrusel, una al lado de otra)');
  ok(e.w.document.querySelector('.bj-carrusel') !== null, 'el carrusel de la bandeja existe');
  ok(!document0(e).includes('CAFETERIA'), 'la bandeja solo enseña lo no clasificado (no sale la compra ya apuntada)');
  // Ignorar y Deshacer
  await A.H.bandejaIgnorar(['b1']); await sleep(120);
  ok(reg.ignorar.includes('b1') && ign.some((x) => x.id === 'b1'), 'Ignorar pasa el aviso a «Ignoradas»');
  ok(cola.some((x) => x.id === 'b2') && !cola.some((x) => x.id === 'b1'), 'Ignorar quita solo ese de la bandeja');
  await A.H.bandejaDeshacer(['b1']); await sleep(120);
  ok(reg.restaurar.includes('b1') && cola.some((x) => x.id === 'b1') && !ign.some((x) => x.id === 'b1'), 'Deshacer devuelve el aviso a la bandeja');
  // Gasto: abre el formulario y solo al guardar sale de la bandeja
  await A.H.bandejaGasto(['b1']); await sleep(400);
  ok(!!e.w.document.querySelector('#fImporte') || !!e.w.document.querySelector('.sheet'), 'Gasto abre el formulario de apuntar');
  ok(cola.some((x) => x.id === 'b1') && !reg.quitar.includes('b1'), 'abrir el formulario NO saca el aviso de la bandeja');
  await A.H.bandejaIngreso(['b2']); await sleep(400);
  ok(/30/.test((e.w.document.querySelector('#fImporte') || {}).value || ''), 'Ingreso abre el formulario con el importe del aviso');
  await A.H.saveMov([]); await sleep(500);
  ok(reg.quitar.includes('b2') && !cola.some((x) => x.id === 'b2'), 'al GUARDAR el ingreso, ese aviso sale de la bandeja (y solo ese)');
  ok(cola.some((x) => x.id === 'b1'), 'el otro aviso «por revisar» se queda donde estaba');
  console.log(fails ? fails + ' FALLOS' : 'TODO OK'); process.exit(fails ? 1 : 0);
})();
