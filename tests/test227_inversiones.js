// 29/11 (docs/54): Inversiones — rentabilidad en Inicio y en Dinero, pantalla nueva con «Antes», panel de pestañas sin pegarse e inversiones en los informes. Datos inventados.
console.error = () => {};
const fs = require('fs');
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const hoy = new Date(), iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const mesAtras = (n, dia) => iso(new Date(hoy.getFullYear(), hoy.getMonth() - n, dia || 10));
const claveMes = (n) => 'm:' + mesAtras(n, 1).slice(0, 7);
const serieDesde = (f0, base, paso) => { const s = []; for (let d = new Date(f0 + 'T00:00:00'); d <= hoy; d.setDate(d.getDate() + 1)) s.push([iso(d), base + s.length * paso]); return s; };
(async () => {
  const css = fs.readFileSync(__dirname + '/../look.css', 'utf8');
  ok(/\.dm3-tabs \{ position: static;/.test(css) && !/\.dm3-tabs \{ position: sticky/.test(css), 'el panel de pestañas de Dinero ya no es «sticky»');
  const f0 = mesAtras(3, 1);
  const movs = [{ id: 'i0', tipo: 'Ingreso', categoria: 'Nómina', importe: 1500, fecha: mesAtras(0, 2) }, { id: 'g0', tipo: 'Gasto', categoria: 'Comida', importe: 300, fecha: mesAtras(0, 2) },
    { id: 'v1', tipo: 'Inversión', categoria: 'Fondo A', activoId: 'a1', participaciones: 10, importe: 1000, fecha: f0 }, { id: 'v2', tipo: 'Inversión', categoria: 'Fondo B', activoId: 'a2', participaciones: 5, importe: 500, fecha: f0 }];
  const e = makeEnv({ movs, version: { inversiones: 0, dinero: 0, informe: 0, inicio: 0 }, cfg: { app: { categoriasGasto: [{ nombre: 'Comida' }], inicioWidgets: [{ t: 'inv' }] }, meta: { onboarded: true } } });
  await sleep(200);
  const A = e.w.__APP__, S = A.S, H = A.H, doc = e.doc;
  S.valoracion = { ts: Date.now(), valores: { a1: { cierre_eur: 130 }, a2: { cierre_eur: 90 } } }; // A1 +100, A2 −50 → vale 1.750, ganas 250 (+16,7 %)
  S.historico = { ts: Date.now(), clave: 'a1,a2|' + f0, series: { a1: serieDesde(f0, 100, 0.1), a2: serieDesde(f0, 100, -0.05) } };
  // 1. Inicio: la rentabilidad va primero
  A.render(); await sleep(20);
  const w = doc.querySelector('.iw-invb');
  ok(w && /\+16,67 %/.test(w.querySelector('.iw-ti-v').textContent), 'Inicio: la cifra grande es la rentabilidad (+16,67 %), no el valor');
  ok(/Valen/.test(w.textContent) && w.querySelector('.iw-inv-val'), 'Inicio: el valor pasa a pequeño («Valen …»)');
  ok(w.querySelector('.iw-ti-v').classList.contains('bueno'), 'Inicio: color de ingreso si ganas');
  // 2. Dinero → Inversiones, nueva: rentabilidad primero
  S.tab = 'dinero'; S.dm3Tab = 'inversiones'; S.dineroVer = ''; A.render(); await sleep(20);
  const gra = doc.querySelector('#invCard .tr-head');
  ok(gra && /\+16,7 %/.test(gra.textContent) && /has ganado/.test(gra.textContent), 'Dinero: el gráfico lleva la rentabilidad total (% y €) en su cabecera');
  ok(!doc.querySelector('.inv-hero'), 'ya no hay un bloque de rentabilidad aparte');
  ok(/Valor/.test(doc.querySelector('#invCard .tr-modo').textContent) && doc.querySelector('#invCard .tr-modo .active').textContent.indexOf('Rentabilidad') === 0, 'selector Rentabilidad | Valor, empieza en Rentabilidad');
  const orden = [...doc.querySelectorAll('#dmCuerpo > *')].map((n) => n.id + ' ' + n.className);
  ok(/invCard/.test(orden[0]) && /inv-3/.test(orden[1]), 'el gráfico va el primero y luego las tres cifras');
  ok(doc.querySelectorAll('.inv-3 > div').length === 3 && /Has metido/.test(doc.querySelector('.inv-3').textContent) && /Valen hoy/.test(doc.querySelector('.inv-3').textContent), 'tres cifras: Has metido / Valen hoy / Ganas');
  ok(doc.querySelector('.inv-rep-b') && doc.querySelectorAll('.inv-rep-b i').length === 2, 'barra de reparto por activo');
  ok(doc.querySelectorAll('.inv-f3').length === 2 && doc.querySelectorAll('details.inv-det').length === 2, 'lista de activos con «Ver detalle»');
  ok(doc.querySelector('.inv-det dl') && /Participaciones/.test(doc.querySelector('.inv-det').textContent) && /Aportaste/.test(doc.querySelector('.inv-det').textContent), 'el detalle sigue teniendo los datos técnicos');
  ok(doc.querySelector('.inv-cu') && /Desde que empezaste/.test(doc.querySelector('.inv-cu').textContent) && /Al año/.test(doc.querySelector('.inv-cu').textContent), 'se mantiene «Desde que empezaste | Al año»');
  ok(doc.querySelector('.tr-chart'), 'se mantiene la gráfica de evolución');
  // 3. el «Antes» sigue ahí
  S.verAnterior = Object.assign({}, S.verAnterior, { inversiones: 1 }); A.render(); await sleep(20);
  ok(!doc.querySelector('.inv-hero') && doc.querySelector('.dm-inv-pie') && doc.querySelector('.dm-reparto, .dm-inv'), '«Antes»: la pantalla de siempre');
  S.verAnterior.inversiones = 0; S.tab = 'inicio'; A.render(); await sleep(10);
  // 4. informes
  const cm = claveMes(0), P = A.infPeriodo(cm), inv = A.infInv(P);
  ok(inv && inv.estado === 'ok' && Math.abs(inv.vFin - 1750) < 1, 'informe: valor al acabar = lo de Dinero (1.750 €)');
  ok(inv.aport === 0 || Math.abs(inv.aport) < 0.01, 'informe: este mes no aportaste nada');
  ok(Math.abs(inv.gan - (inv.vFin - inv.vIni - inv.aport)) < 0.01, 'informe: ganado = valor final − valor inicial − aportado');
  ok(inv.mejor && inv.peor && inv.mejor.nombre === 'Fondo A' && inv.peor.nombre === 'Fondo B', 'informe: mejor y peor activo');
  H.infVer([cm]); await sleep(30);
  const card = doc.querySelector('.inf-card.inv');
  ok(card && /%/.test(card.textContent) && /Inversiones/.test(card.textContent), 'informe: tarjeta «Inversiones» con la rentabilidad del periodo');
  H.infHoja([cm, 'inv']); await sleep(30);
  ok(doc.querySelector('.inf-inv-g') && doc.querySelectorAll('.inf-kv').length === 4 && /Cada una/.test(doc.body.textContent), 'informe: hoja con su gráfica y el reparto por activo');
  H.infVer([cm]); await sleep(30);
  ok(/inversiones (ganaron|perdieron)/.test(doc.body.textContent), 'el asesor habla de las inversiones');
  // sin precio de aquel día: lo dice claro
  S.historico = { ts: Date.now(), clave: 'a1,a2|' + f0, series: { a1: serieDesde(mesAtras(0, 5), 100, 0.1), a2: serieDesde(f0, 100, -0.05) } };
  const t = A.infPeriodo(claveMes(1)), inv2 = A.infInv(t);
  ok(inv2 && inv2.estado === 'sin-precio', 'si falta el precio de aquel día no se inventa: «sin-precio»');
  H.infVer([claveMes(1)]); H.infHoja([claveMes(1), 'inv']); await sleep(30);
  ok(/No tengo el precio de Fondo A de ese día/.test(doc.body.textContent), 'la hoja lo explica');
  // sin inversiones: no hay tarjeta
  const e2 = makeEnv({ movs: movs.filter((m) => m.tipo !== 'Inversión'), version: { informe: 0 }, cfg: { app: { categoriasGasto: [{ nombre: 'Comida' }] }, meta: { onboarded: true } } });
  await sleep(200);
  e2.w.__APP__.H.infVer([cm]); await sleep(30);
  ok(!e2.doc.querySelector('.inf-card.inv') && e2.doc.querySelector('.inf-card'), 'sin inversiones no sale la tarjeta');

  // 5. 29/11: al elegir activos el Total no se mueve; sin etiquetas encima; % y euros coherentes
  S.tab = 'dinero'; S.dm3Tab = 'inversiones'; S.invModo = 'rentab'; S.invLineas = []; A.render(); await sleep(30);
  const dTot = () => doc.querySelector('#invLineV').getAttribute('d'), colTot = () => doc.querySelector('#invLineV').getAttribute('style');
  const d0 = dTot(), c0 = colTot(), ref0 = doc.querySelector('#invRef').getAttribute('d');
  H.invLinea(['a1']); await sleep(40); H.invLinea(['a2']); await sleep(40);
  ok(doc.querySelectorAll('.tr-linea-a').length === 2, 'con dos activos elegidos salen sus dos líneas');
  ok(dTot() === d0 && colTot() === c0, 'la línea del Total es exactamente la misma con o sin activos (forma, escala y color)');
  ok(doc.querySelector('#invRef').getAttribute('d') === ref0, 'el 0 % no se mueve');
  ok(!doc.querySelector('.tr-etq') && doc.querySelector('.tr-cero') && doc.querySelector('.tr-legend'), 'sin etiquetas sobre el gráfico; siguen el «0 %» y la leyenda');
  ok(/[+−]\d/.test(doc.querySelector('.tr-lineas .chip.active b').textContent), 'el % de cada activo elegido va en su botón');
  ok(doc.querySelector('#invChart svg').getAttribute('viewBox') === '0 0 320 150', 'misma altura del gráfico');
  H.invLinea(['a1']); H.invLinea(['a2']); await sleep(40);
  ok(dTot() === d0, 'al quitar los activos vuelve igual');
  // incoherencia: más dinero cuando estaba caro → el % sube pero en euros pierdes; debe decirlo y llevar el mismo signo que la explicación
  const f1 = mesAtras(3, 1), f2 = mesAtras(1, 1), dd = (a, b) => (new Date(b) - new Date(a)) / 864e5, p2 = 100 + dd(f1, f2) * 0.3, pr = (d) => (d < f2 ? 100 + dd(f1, d) * 0.3 : p2 - dd(f2, d) * 0.2), met2 = 100 + 9 * p2;
  const sr = []; for (let d = new Date(f1 + 'T00:00:00'); d <= hoy; d.setDate(d.getDate() + 1)) sr.push([iso(d), pr(iso(d))]);
  const eX = makeEnv({ movs: [{ id: 'w1', tipo: 'Inversión', categoria: 'Fondo A', activoId: 'a1', participaciones: 1, importe: 100, fecha: f1 }, { id: 'w2', tipo: 'Inversión', categoria: 'Fondo A', activoId: 'a1', participaciones: 9, importe: 9 * p2, fecha: f2 }], version: { inversiones: 0, dinero: 0, informe: 0, inicio: 0 }, cfg: { app: { categoriasGasto: [{ nombre: 'Comida' }] }, meta: { onboarded: true } } });
  await sleep(200);
  const A2 = eX.w.__APP__, S2 = A2.S, d2 = eX.doc, ult = sr[sr.length - 1][1];
  S2.valoracion = { ts: Date.now(), valores: { a1: { cierre_eur: ult } } };
  S2.historico = { ts: Date.now(), clave: 'a1|' + f1, series: { a1: sr } };
  S2.tab = 'dinero'; S2.dm3Tab = 'inversiones'; S2.invModo = 'rentab'; S2.invPeriodo = 'max'; A2.render(); await sleep(30);
  const R2 = { gan: 10 * ult - met2, pct: (10 * ult - met2) / met2 * 100 }, cab = d2.querySelector('#invCard .tr-head');
  const pctTxt = d2.querySelector('#invBig').textContent, eurTxt = d2.querySelector('#invChg').textContent;
  const pctPos = /^\+/.test(pctTxt), eurPos = !/perdido/.test(eurTxt);
  ok(R2.gan < 0 && /^\+/.test(d2.querySelector('#invBig').textContent), 'escenario: el % sube y en euros has perdido (' + R2.gan.toFixed(2) + ')');
  ok(/En euros has perdido/.test(eurTxt) && new RegExp('−' + Math.abs(R2.pct).toFixed(1).replace('.', ',') + ' %').test(eurTxt), 'los euros salen con su % de siempre (el mismo que Inicio y las tres cifras): ' + eurTxt);
  ok(pctPos === eurPos || (d2.querySelector('#invNota') && !d2.querySelector('#invNota').hidden && /en euros/.test(d2.querySelector('#invNota').textContent)), 'si el % y los euros van en sentidos distintos, lo explica a la vista (' + pctTxt + ' / ' + eurTxt + ')');
  ok(d2.querySelector('#invCard .tr-legend .info-i'), 'la «i» explica la diferencia');
  console.log(fails ? 'FAILED ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch((err) => { console.log(String(err && err.stack || err)); process.exit(1); });
