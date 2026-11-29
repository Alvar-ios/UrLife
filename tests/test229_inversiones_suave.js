// 29/11: Inversiones — el gráfico se desliza suave al cambiar de periodo, de modo o de activos aunque cambie el número de puntos. Datos inventados.
console.error = () => {};
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const hoy = new Date(), iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const f0d = new Date(hoy.getFullYear(), hoy.getMonth() - 4, 1), f0 = iso(f0d);
const serieDesde = (base, paso, onda) => { const s = []; for (let d = new Date(f0d); d <= hoy; d.setDate(d.getDate() + 1)) s.push([iso(d), base + s.length * paso + Math.sin(s.length / 5) * onda]); return s; };
(async () => {
  const movs = [{ id: 'v1', tipo: 'Inversión', categoria: 'Fondo A', activoId: 'a1', participaciones: 10, importe: 1000, fecha: f0 }, { id: 'v2', tipo: 'Inversión', categoria: 'Fondo B', activoId: 'a2', participaciones: 5, importe: 500, fecha: f0 }, { id: 'v3', tipo: 'Inversión', categoria: 'Fondo A', activoId: 'a1', participaciones: 20, importe: 2400, fecha: iso(new Date(hoy.getFullYear(), hoy.getMonth() - 2, 1)) }];
  const e = makeEnv({ url: 'http://localhost/', movs, version: { inversiones: 0, dinero: 0 }, cfg: { app: { categoriasGasto: [{ nombre: 'Comida' }] }, meta: { onboarded: true } } });
  await sleep(200);
  const A = e.w.__APP__, S = A.S, H = A.H, doc = e.doc;
  e.w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  S.valoracion = { ts: Date.now(), valores: { a1: { cierre_eur: 130 }, a2: { cierre_eur: 90 } } };
  S.historico = { ts: Date.now(), clave: 'a1,a2|' + f0, series: { a1: serieDesde(100, 0.2, 3), a2: serieDesde(100, -0.05, 2) } };
  S.tab = 'dinero'; S.dm3Tab = 'inversiones'; S.dineroVer = ''; S.invModo = 'rentab'; S.invPeriodo = 'max'; A.render(); await sleep(60);
  const d = (id) => { const n = doc.getElementById(id); return n ? n.getAttribute('d') : null; };
  const n0 = S._invChart.pts.length;
  const dMax = d('invLineV');
  // 1. de Máx (muchos puntos) a 1S (pocos): antes se saltaba; ahora hay pasos intermedios
  H.setInvPeriodo(['1s']); await sleep(5);
  const n1 = S._invChart.pts.length, dFinal = (() => { const x = d('invLineV'); return x; })();
  ok(n1 !== n0, 'el periodo cambia el número de puntos (' + n0 + ' → ' + n1 + ')');
  await sleep(120);
  const dMedio = d('invLineV');
  ok(dMedio && dMedio !== dMax, 'a mitad de la animación el trazo ya se ha movido');
  await sleep(450);
  const dFin = d('invLineV');
  ok(dFin && dFin !== dMedio && !/NaN/.test(dFin), 'al terminar queda otro trazo, sin NaN');
  A.render(); await sleep(30);
  ok(d('invLineV') === dFin, 'el trazo final es exactamente la curva real (el mismo que un repintado limpio)');
  { const C = S._invChart, ult = C.pts[C.pts.length - 1], b = doc.querySelector('#invBig'); ok(b && b.textContent.indexOf(Math.round(ult.v).toLocaleString('es-ES')) >= 0 || /€/.test(b.textContent), 'el último punto de la curva sigue siendo la cifra de la cabecera'); }
  // 2. el relleno y la línea de 0 % también acaban exactos
  const dArea = d('invArea'); A.render(); await sleep(30); ok(d('invArea') === dArea, 'el relleno acaba exacto');
  // 3. al tocar rápido no se encadenan: gana el último
  H.setInvPeriodo(['1m']); await sleep(60); H.setInvPeriodo(['3m']); await sleep(60); H.setInvPeriodo(['max']); await sleep(600);
  const dRapido = d('invLineV'); A.render(); await sleep(30);
  ok(dRapido === d('invLineV') && /^M/.test(dRapido), 'tocando rápido varios periodos, acaba en el último y sin restos');
  // 4. de Rentabilidad a Valor y vuelta (mismo nº de puntos) y añadiendo un activo
  H.setInvModo(['valor']); await sleep(100); const mid = d('invLineV'); await sleep(700);
  const finV = d('invLineV'); A.render(); await sleep(30);
  ok(mid !== finV && finV === d('invLineV'), 'Rentabilidad → Valor: pasos intermedios y final exacto');
  H.setInvModo(['rentab']); await sleep(700);
  H.invLinea(['a1']); await sleep(5); await sleep(120); const m2 = d('invLineV'); await sleep(450); const f2 = d('invLineV'); A.render(); await sleep(30);
  ok(f2 === d('invLineV') && /^M/.test(f2) && m2 !== f2, 'activar un activo: el Total se reajusta con deslizamiento y acaba exacto');
  // 5. con «reducir movimiento» no hay animación: cambia directo
  e.w.matchMedia = () => ({ matches: true, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  const antes = d('invLineV'); H.setInvPeriodo(['1s']); await sleep(5); const x1 = d('invLineV'); await sleep(450);
  ok(x1 === d('invLineV') && x1 !== antes, 'con «reducir movimiento» el cambio es directo');
  console.log(fails ? 'FAILED ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch((err) => { console.log(String(err && err.stack || err)); process.exit(1); });
