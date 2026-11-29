// 29/11/2026 · rama fase39/kpis-plataforma. La app anota, como mucho una vez al día por aparato, en la configuración de la cuenta
// plataformas = { android|ios|web: 'AAAA-MM-DD' } (para kpis_plataformas, docs/57). Sin modelo, versión ni IP.
console.error = () => {};
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const arranca = (cfgApp, pre) => makeEnv({ cfg: { app: Object.assign({ nombre: 'Prueba' }, cfgApp || {}), meta: { onboarded: true } }, pre });
(async () => {
  /* ---------- A. web: se anota hoy, una sola vez ---------- */
  let e = arranca({}, (w) => { w.__plataformaTest = true; });
  await sleep(300);
  let A = e.w.__APP__, hoy = A.todayISO(), p = e.store.cfg.app.plataformas;
  ok(A.plataformaActual() === 'web', 'sin puente nativo, el aparato es «web»');
  ok(p && p.web === hoy && Object.keys(p).length === 1 && FECHA.test(p.web), 'web: se anota solo { web: hoy } con forma AAAA-MM-DD, nada más');
  const ref = e.store.cfg.app;
  A.anotarPlataforma(); e.w.document.dispatchEvent(new e.w.Event('visibilitychange')); await sleep(60);
  ok(e.store.cfg.app === ref, 'ya anotado hoy: ni al repetir ni al volver a la app se escribe otra vez');

  /* ---------- B. Android e iPhone ---------- */
  e = arranca({}, (w) => { w.__plataformaTest = true; w.__nativo = { android: true, ios: false }; });
  await sleep(300); A = e.w.__APP__;
  ok(A.plataformaActual() === 'android' && e.store.cfg.app.plataformas && e.store.cfg.app.plataformas.android === A.todayISO() && !e.store.cfg.app.plataformas.web, 'Android: se anota «android» (y no «web»)');
  e = arranca({}, (w) => { w.__plataformaTest = true; w.__nativo = { android: false, ios: true }; });
  await sleep(300); A = e.w.__APP__;
  ok(A.plataformaActual() === 'ios' && e.store.cfg.app.plataformas && e.store.cfg.app.plataformas.ios === A.todayISO() && !e.store.cfg.app.plataformas.web, 'iPhone: se anota «ios»');

  /* ---------- C. otro día y otros aparatos: se actualiza el suyo y se respetan los demás ---------- */
  e = arranca({ plataformas: { web: '2020-01-01', ios: '2026-02-02' } }, (w) => { w.__plataformaTest = true; });
  await sleep(300); A = e.w.__APP__; p = e.store.cfg.app.plataformas;
  ok(p.web === A.todayISO() && p.ios === '2026-02-02', 'otro día: se actualiza «web» y no se pierde lo anotado en iPhone');
  ok(Object.keys(p).every((k) => ['android', 'ios', 'web'].indexOf(k) >= 0) && Object.values(p).every((v) => FECHA.test(v)), 'solo claves android/ios/web y solo fechas');
  e = arranca({ plataformas: { web: '2026-02-02' } }, (w) => { w.__plataformaTest = true; w.__nativo = { android: true }; });
  await sleep(300); p = e.store.cfg.app.plataformas;
  ok(p.android === e.w.__APP__.todayISO() && p.web === '2026-02-02', 'un aparato nuevo se suma sin tocar la fecha de los otros');

  /* ---------- D. en las pruebas normales (jsdom sin marca) no escribe nada ---------- */
  e = arranca({}); await sleep(300);
  ok(!('plataformas' in e.store.cfg.app), 'en las pruebas automáticas no se escribe nada salvo en esta prueba');

  /* ---------- E. antes de tener la configuración o sin sesión: nada ---------- */
  e = makeEnv({ cfg: { app: { nombre: 'Prueba' }, meta: { onboarded: true } }, pre: (w) => { w.__plataformaTest = true; } });
  e.w.__APP__.anotarPlataforma(); // aún sin cargar
  ok(!('plataformas' in e.store.cfg.app), 'antes de cargar la configuración no hace nada');
  await sleep(300);
  console.log(fails ? 'FALLOS: ' + fails : 'OK');
  process.exit(fails ? 1 : 0);
})();
