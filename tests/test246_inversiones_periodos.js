// 30/11 · Inversiones: «Rentabilidad» a la izquierda y «Valor» a la derecha; de serie Rentabilidad sale en 1 mes y Valor en Máx.,
// y cada gráfico recuerda el periodo que elegiste (cfg().invPeriodos). Datos inventados.
console.error = () => {};
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const hoy = new Date(), iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const f0d = new Date(hoy.getFullYear(), hoy.getMonth() - 4, 1), f0 = iso(f0d);
const serie = (base, paso) => { const s = []; for (let d = new Date(f0d); d <= hoy; d.setDate(d.getDate() + 1)) s.push([iso(d), base + s.length * paso + Math.sin(s.length / 5) * 2]); return s; };
async function monta(cfgApp) {
  const movs = [{ id: 'v1', tipo: 'Inversión', categoria: 'Fondo A', activoId: 'a1', participaciones: 10, importe: 1000, fecha: f0 }];
  const e = makeEnv({ url: 'http://localhost/', movs, version: { inversiones: 0, dinero: 0 }, cfg: { app: Object.assign({ categoriasGasto: [{ nombre: 'Comida' }] }, cfgApp || {}), meta: { onboarded: true } } });
  await sleep(200);
  const A = e.w.__APP__, S = A.S; e.w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  S.valoracion = { ts: Date.now(), valores: { a1: { cierre_eur: 130 } } };
  S.historico = { ts: Date.now(), clave: 'a1|' + f0, series: { a1: serie(100, 0.2) } };
  S.tab = 'dinero'; S.dm3Tab = 'inversiones'; S.dineroVer = ''; A.render(); await sleep(60);
  return { e, A, S, H: A.H, doc: e.doc };
}
const act = (doc) => (doc.querySelector('.tr-chips .active') || {}).textContent;
const modo = (doc) => (doc.querySelector('.tr-modo .active') || {}).textContent || '';
(async () => {
  let { A, S, H, doc } = await monta();
  const botones = [...doc.querySelectorAll('.tr-modo button')].map((b) => b.textContent.replace(/NUEVO|MEJORADO/g, '').trim());
  ok(botones[0] === 'Rentabilidad' && botones[1] === 'Valor', 'Rentabilidad a la izquierda y Valor a la derecha: ' + botones.join(' | '));
  ok(/^Rentabilidad/.test(modo(doc)) && act(doc) === '1M', 'de serie: Rentabilidad en 1 mes (' + act(doc) + ')');
  H.setInvModo(['valor']); await sleep(60);
  ok(/^Valor/.test(modo(doc)) && act(doc) === 'Máx', 'de serie: Valor en Máx (' + act(doc) + ')');
  H.setInvPeriodo(['1a']); await sleep(40);
  ok(act(doc) === '1A' && A.cfg().invPeriodos && A.cfg().invPeriodos.valor === '1a', 'elegir 1A en Valor se guarda (cfg().invPeriodos.valor)');
  H.setInvModo(['rentab']); await sleep(60);
  ok(act(doc) === '1M', 'Rentabilidad no se mueve: sigue en 1M (' + act(doc) + ')');
  H.setInvPeriodo(['3m']); await sleep(40);
  ok(A.cfg().invPeriodos.rentab === '3m' && A.cfg().invPeriodos.valor === '1a', 'cada gráfico guarda el suyo: rentabilidad 3m, valor 1a');
  H.setInvModo(['valor']); await sleep(60);
  ok(act(doc) === '1A', 'al volver a Valor: 1A, lo último que puse ahí (' + act(doc) + ')');
  // otra sesión: lo guardado se respeta; un valor raro cae al de serie
  ({ A, S, H, doc } = await monta({ invPeriodos: { rentab: '6m', valor: '3m' } }));
  ok(act(doc) === '6M', 'al abrir otra vez: Rentabilidad en 6M, la última elegida (' + act(doc) + ')');
  H.setInvModo(['valor']); await sleep(60);
  ok(act(doc) === '3M', 'y Valor en 3M (' + act(doc) + ')');
  ({ A, S, H, doc } = await monta({ invPeriodos: { rentab: 'rara', valor: 5 } }));
  ok(act(doc) === '1M', 'un valor raro guardado cae a 1M en Rentabilidad (' + act(doc) + ')');
  H.setInvModo(['valor']); await sleep(60);
  ok(act(doc) === 'Máx', 'y a Máx en Valor (' + act(doc) + ')');
  process.exit(fails ? 1 : 0);
})();
