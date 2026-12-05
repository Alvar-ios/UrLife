// 29/11/2026 · Guía de avisos pulida (docs/55): iPhone con iOS 27 (4 pasos, «Paso N de 4», «Atrás», prueba ✔/✘), iPhone con iOS 26
// (dice que hace falta iOS 27 y deja Apple Pay), Android (Paso N de M, «Si no llega») y el estado en Tú → Avisos. Simulados. Datos inventados.
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const arrancar = async (tipo, ios, extra) => {
  const st = { usado: 0, prueba: 0 };
  const pre = (w) => {
    try { w.localStorage.setItem('guiaAbre', '1'); } catch (x) { /* */ }
    const notif = { permiso: async () => 'granted', pedir: async () => 'granted', programar: async () => 0, ahora: async () => 0 };
    if (tipo === 'ios') w.__nativo = { ios: true, atajos: { pendientes: async () => [], quitar: async () => {}, info: async () => ({ ios, usado: st.usado, prueba: st.prueba }), cuenta: async () => {} }, notif };
    else w.__nativo = { android: true, avisosBanco: Object.assign({ estado: async () => (extra && extra.est) || { permiso: false, activo: false, bancos: [], vistos: [], instalador: 'otro', bateriaLibre: false, marca: 'xiaomi' }, abrirAjustes: async () => {}, abrirApp: async () => {}, configurar: async () => {}, pendientes: async () => [], quitar: async () => {}, vaciar: async () => {}, abiertoDesdeAviso: async () => false, alAbrirDesdeAviso: () => {}, huella: async () => 'f'.repeat(64), deshechos: async () => [] }), notif };
  };
  const e = makeEnv({ url: 'https://palomapp.test/', version: { tu: 1, agenda: 0, crear: 1 }, pre, session: { user: { id: 'u-1', email: 't@t.com' } }, cfg: { app: { compararVersiones: false }, meta: { onboarded: true } } });
  e.w.Data.moviles = { registrar: async (p) => p.id, quitar: async () => {}, quitarTodos: async () => {} };
  await e.w.__APP__.main(); await sleep(2200);
  e.H = e.w.__APP__.H; e.st = st; e.hoja = () => (e.w.document.querySelector('#sheetHost') || {}).textContent || ''; e.q = (s) => e.w.document.querySelector('#sheetHost ' + s);
  return e;
};
(async () => {
  // iOS 27
  let e = await arrancar('ios', '27.1');
  e.H.guiaAbrirDesde(['']); await sleep(600);
  ok(/Que se apunten solos/.test(e.hoja()) && !/necesitas iOS 27/.test(e.hoja()), 'iOS 27: la portada es la normal, sin pedir actualizar');
  e.H.guiaIr(['abrir']); await sleep(120);
  ok(/Paso 1 de 4/.test(e.hoja()) && /Abre Atajos/.test(e.hoja()), 'iOS 27: «Paso 1 de 4» y una sola cosa: abrir Atajos');
  e.H.guiaIr(['disparador']); await sleep(120);
  ok(/Paso 2 de 4/.test(e.hoja()) && /Notificación/.test(e.hoja()), 'iOS 27: paso 2 con el disparador «Notificación»');
  ok(!!e.q('[data-click^="guiaAtras"]'), 'hay un «Atrás» a partir del segundo paso');
  e.H.guiaIr(['accion']); await sleep(120); e.H.guiaIr(['inmediato']); await sleep(120);
  ok(/Paso 4 de 4/.test(e.hoja()) && /Ejecutar inmediatamente/.test(e.hoja()), 'iOS 27: paso 4 «Ejecutar inmediatamente»');
  e.H.guiaAtras([]); await sleep(120);
  ok(/Paso 3 de 4/.test(e.hoja()), '«Atrás» vuelve al paso anterior');
  e.H.guiaIr(['inmediato']); await sleep(80); e.H.guiaIr(['prueba']); await sleep(120);
  ok(/Comprobar ahora/.test(e.hoja()), 'el último paso es la prueba: «Comprobar ahora»');
  e.H.guiaCerrar([]); await sleep(400);
  // KO: «Arreglar» desde Tú → Avisos
  e.H.guiaAbrirDesde(['ayuda']); await sleep(700);
  ok(/No me ha llegado ningún aviso/.test(e.hoja()) && /Ejecutar inmediatamente/.test(e.hoja()) && /Probar otra vez/.test(e.hoja()), 'estado ✘: qué revisar y «Probar otra vez»');
  e.H.guiaCerrar([]); await sleep(400);
  // Tú → Avisos: ✘ sin avisos / ✔ con uno reciente
  e.H.goTab(['tu']); await sleep(60); await e.H.avAbrir([]); await sleep(300);
  ok(/No recibo avisos/.test(e.hoja()) && !!e.q('[data-click="guiaAbrirDesde|ayuda"]'), 'Tú → Avisos sin ninguno: «No recibo avisos» y «Arreglar»');
  e.st.usado = Date.now() - 3600000; await e.H.avAbrir([]); await sleep(300);
  ok(/Activado/.test(e.hoja()) && /Último aviso recibido: hace 1 h/.test(e.hoja()) && !/No recibo avisos/.test(e.hoja()), 'con uno reciente: «Activado» y «último aviso hace 1 h»');
  e.w.close();

  // iOS 26
  e = await arrancar('ios', '26.2');
  e.H.guiaAbrirDesde(['']); await sleep(600);
  ok(/Tu iPhone tiene iOS 26/.test(e.hoja()) && /necesitas iOS 27/.test(e.hoja()) && /actualizar es gratis/.test(e.hoja()), 'iOS 26: dice que hace falta iOS 27 y que actualizar es gratis');
  ok(!!e.q('[data-click="guiaIr|actualizar"]') && !!e.q('[data-click="guiaIr|applepay"]'), 'iOS 26: «Cómo actualizar» y la salida con Apple Pay');
  e.H.guiaIr(['actualizar']); await sleep(120);
  ok(/Actualización de software/.test(e.hoja()) && /iOS 27/.test(e.hoja()), 'iOS 26: «Cómo actualizar» enseña Ajustes → General → Actualización de software');
  e.H.guiaIr(['applepay']); await sleep(120);
  ok(/Apple Pay/.test(e.hoja()) && /Apuntar pago de Apple Pay/.test(e.hoja()), 'iOS 26: queda el camino de Apple Pay');
  e.H.guiaIr(['portada']); await sleep(120);
  ok(!!e.q('[data-click="guiaIr|abrir"]'), 'iOS 26: hay salida «Mi iPhone ya tiene iOS 27: empezar» por si la versión se lee mal');
  e.H.guiaIr(['abrir']); await sleep(120);
  ok(/Abrir Atajos/.test(e.hoja()) || !!e.q('a[href="shortcuts://"]'), 'iOS 26: con esa salida se entra a los pasos');
  e.w.close();

  // 5/12 · iPhone con iOS 27 cuyo navegador dice «iOS 18» (Apple lo congela): manda la versión de la app, no la del navegador
  e = await arrancar('ios', '27.2.1');
  try { Object.defineProperty(e.w.navigator, 'userAgent', { get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148', configurable: true }); } catch (x) { /* */ }
  e.H.guiaAbrirDesde(['']); await sleep(600);
  ok(!/Tu iPhone tiene iOS 18/.test(e.hoja()) && !!e.q('[data-click="guiaIr|abrir"]'), 'iOS 27.2.1 con navegador «iOS 18»: no se le dice que tiene iOS 18 y puede empezar');
  e.w.close();

  // Android
  e = await arrancar('android');
  e.H.guiaAbrirDesde(['']); await sleep(600);
  e.H.guiaIr(['acceso']); await sleep(150);
  ok(/Paso \d de \d/.test(e.hoja()), 'Android: cada paso dice «Paso N de M»');
  e.H.guiaIr(['prueba']); await sleep(150);
  ok(/Si no llega/.test(e.hoja()) && !!e.q('[data-click^="guiaAtras"]'), 'Android: la prueba trae «Si no llega» y «Atrás»');
  e.H.guiaCerrar([]); await sleep(400);
  e.H.goTab(['tu']); await sleep(60); await e.H.avAbrir([]); await sleep(300);
  ok(/No recibo avisos/.test(e.hoja()) && !!e.q('[data-click="guiaAbrirDesde|acceso"]'), 'Android sin activar: «No recibo avisos» y «Arreglar»');
  e.w.close();
  // Android activado
  e = await arrancar('android', null, { est: { permiso: true, activo: true, bancos: [], vistos: [], pendientes: 0, instalador: 'otro', bateriaLibre: true, marca: 'pixel' } });
  e.H.goTab(['tu']); await sleep(60); await e.H.avAbrir([]); await sleep(300);
  ok(/Activado/.test(e.hoja()) && !/No recibo avisos/.test(e.hoja()), 'Android activado: «Activado» sin alarma');
  e.w.close();
  console.log(fails ? '\n' + fails + ' FALLOS' : '\nTODO BIEN'); process.exit(fails ? 1 : 0);
})().catch((x) => { console.error(x); process.exit(1); });
