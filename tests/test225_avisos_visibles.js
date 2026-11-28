// 28/11/2026 · Avisos del banco bien visibles: tarjeta grande en Inicio (Android e iPhone) para quien aún no los tiene, «Ahora no» (vuelve a los
// pocos días), «No me interesa» (nunca) y desaparece al activarlos; fila pequeña en Movimientos y en el +; texto honesto en iOS 26. Datos inventados.
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const body = (e) => e.w.document.body.textContent.replace(/\s+/g, ' ');
const tarjeta = (e) => !!e.w.document.querySelector('.avp');
async function entorno(modo, opts) {
  opts = opts || {};
  const est = { activo: !!opts.activo, permiso: !!opts.permiso }; const info = { ios: opts.ios || '27.1', usado: opts.usado || 0, prueba: 0 };
  const pre = (w) => {
    if (modo === 'android') w.__nativo = { android: true, avisosBanco: { estado: async () => est, abrirAjustes: async () => {}, configurar: async () => {}, pendientes: async () => [], quitar: async () => {}, vaciar: async () => {}, abiertoDesdeAviso: async () => false, alAbrirDesdeAviso: () => {} },
      notif: { permiso: async () => 'granted', pedir: async () => 'granted', programar: async () => 0, ahora: async () => 0 } };
    else if (modo === 'ios') w.__nativo = { ios: true, atajos: { pendientes: async () => [], quitar: async () => {}, info: async () => info, cuenta: async () => {} },
      notif: { permiso: async () => 'granted', pedir: async () => 'granted', programar: async () => 0, ahora: async () => 0 } };
  };
  const e = makeEnv({ url: 'https://palomapp.test/', version: { tu: 1, agenda: 0, crear: 1, inicio: 1 }, pre, session: { user: { id: 'u-1', email: 't@t.com' } },
    cfg: Object.assign({ app: { compararVersiones: false, cuentas: [{ id: 'c1', nombre: 'Cuenta Uno', banco: 'bbva', principal: true }] }, meta: { onboarded: true } }, opts.cfg || {}), movs: opts.movs });
  e.w.Data.moviles = { registrar: async (p) => p.id, quitar: async () => {}, quitarTodos: async () => {} };
  await e.w.__APP__.main(); await sleep(2300);
  return e;
}
(async () => {
  // 1 · Android sin avisos: tarjeta grande con la ventaja y UN botón «Activar»
  let e = await entorno('android'); let A = e.w.__APP__, H = A.H, S = A.S;
  ok(tarjeta(e) && /Que tus gastos se apunten solos/.test(body(e)) && /Son 3 minutos/.test(body(e)), 'Android sin avisos: Inicio enseña «Que tus gastos se apunten solos» y «Son 3 minutos»');
  ok(!!e.w.document.querySelector('.avp .btn.accent') && /Activar/.test(e.w.document.querySelector('.avp .btn.accent').textContent), 'hay un botón «Activar»');
  ok(/Cómo funciona/.test(e.w.document.querySelector('.avp').textContent) && /Deshacer/.test(e.w.document.querySelector('.avp .info-txt').textContent), 'la explicación va en la «i»');
  // «Activar» abre la guía
  H.avisosPromoActivar([]); await sleep(700); ok(!!S._guia, '«Activar» abre la guía de activación');
  if (e.w.closeSheet) try { e.w.closeSheet(); } catch (x) { /* */ } else { try { A.closeSheet && A.closeSheet(); } catch (x) { /* */ } }
  await sleep(400);
  // «Ahora no» → desaparece, vuelve tras unos días
  H.avisosPromoPausa([]); await sleep(300);
  ok(!tarjeta(e), '«Ahora no» quita la tarjeta');
  const q1 = A.cfg().avisosPromo || {}; ok(q1.n === 1 && q1.hasta > Date.now() + 3 * 86400000 && q1.hasta < Date.now() + 5 * 86400000, 'y vuelve a los 4 días');
  ok(!/Tus pagos pueden apuntarse solos/.test(body(e)), 'la tarjeta pequeña antigua tampoco sale sola');
  A.cfg().avisosPromo.hasta = Date.now() - 1000; A.render(); await sleep(150); ok(tarjeta(e), 'pasados los días, la tarjeta vuelve');
  // «No me interesa» → nunca
  H.avisosPromoNunca([]); await sleep(300); ok(!tarjeta(e) && A.cfg().avisosPromo.nunca === true, '«No me interesa» la quita para siempre');
  A.cfg().avisosPromo.hasta = 0; A.render(); await sleep(150); ok(!tarjeta(e), 'y no vuelve');
  ok(!/Actívalos/.test(body(e)), 'Tú no insiste tampoco (se mira en la pestaña Tú)');

  // 2 · Android con avisos activos: no hay tarjeta
  e = await entorno('android', { activo: true, permiso: true }); ok(!tarjeta(e), 'Android con avisos activos: sin tarjeta');
  // 3 · Android activado pero sin permiso: «se han parado», no la tarjeta de venta
  e = await entorno('android', { activo: true, permiso: false }); ok(!tarjeta(e) && /Los avisos del banco se han parado/.test(body(e)), 'Android sin permiso: sale «se han parado», no la propaganda');

  // 4 · iPhone iOS 27: la tarjeta habla de los avisos del banco
  e = await entorno('ios', { ios: '27.1' }); ok(tarjeta(e) && /Que tus gastos se apunten solos/.test(body(e)), 'iPhone con iOS 27: tarjeta «Que tus gastos se apunten solos»');
  // 5 · iPhone iOS 26: solo promete Apple Pay (honesto) y lo del banco queda en la «i» como iOS 27
  e = await entorno('ios', { ios: '26.2' }); const t26 = (e.w.document.querySelector('.avp') || {}).textContent || '';
  ok(/Apple Pay/.test(t26) && !/pago de tu banco aparece/.test(t26) && /iOS 27/.test(t26), 'iPhone con iOS 26: promete Apple Pay y dice que los avisos del banco piden iOS 27');
  // 6 · iPhone que ya recibió un aviso: sin tarjeta
  e = await entorno('ios', { usado: Date.now() - 3600000 }); ok(!tarjeta(e), 'iPhone que ya recibió un aviso: sin tarjeta');
  // 7 · En la web (sin app) no hay nada: allí no se pueden leer avisos
  e = await entorno('web'); ok(!tarjeta(e) && !e.w.document.querySelector('.avp-mini'), 'En la web no sale nada de esto');
  // 8 · apagado en «Mis herramientas»: no insiste
  e = await entorno('android', { cfg: { app: { compararVersiones: false, herramientas: { avisosBanco: false }, cuentas: [{ id: 'c1', nombre: 'Cuenta Uno', banco: 'bbva', principal: true }] }, meta: { onboarded: true } } });
  ok(!tarjeta(e), 'si lo apagó en Mis herramientas, no insiste');

  // 9 · Movimientos: vacío → tarjeta grande; pocos apuntes → fila pequeña «Apúntalos solos»; el +
  e = await entorno('android'); A = e.w.__APP__; A.H.goTab(['movimientos']); await sleep(300);
  ok(tarjeta(e), 'Movimientos vacío: la tarjeta grande');
  const hoy = new Date(); const f = hoy.getFullYear() + '-' + String(hoy.getMonth() + 1).padStart(2, '0') + '-' + String(hoy.getDate()).padStart(2, '0');
  e = await entorno('android', { movs: [{ id: 'g1', tipo: 'Gasto', categoria: 'Ocio', importe: 5, fecha: f, descripcion: 'Café' }] }); A = e.w.__APP__; A.H.goTab(['movimientos']); await sleep(300);
  ok(!!e.w.document.querySelector('.avp-mini') && /Apúntalos solos/.test(body(e)), 'Movimientos con pocos apuntes: fila «Apúntalos solos»');
  A.openCrear(); await sleep(500);
  ok(!!e.w.document.querySelector('#sheetHost .avp-mini'), 'el + lleva su fila discreta «Apúntalos solos»');
  console.log(fails ? '\n' + fails + ' FALLOS' : '\nTodo bien'); process.exit(fails ? 1 : 0);
})().catch((x) => { console.error(x); process.exit(1); });
