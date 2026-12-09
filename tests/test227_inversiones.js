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
  // 9/12 (dueño): un solo indicador (rentabilidad del periodo, ponderada por tiempo como en Dinero) que con un toque pasa a euros,
  // línea suave y la tarjetita del periodo que cambia con cada toque
  ok(w && /^\+[\d,]+ %$/.test(w.querySelector('.iw-inv-v').textContent) && w.querySelector('.iw-inv-v').classList.contains('bueno'), 'Inicio: un solo indicador en % (y color de ingreso si ganas): ' + (w && w.querySelector('.iw-inv-v').textContent));
  ok(/ C/.test(w.querySelector('path.ln').getAttribute('d')), 'Inicio: la línea es suave (curvas, no rectas)');
  ok(w.querySelector('.iw-inv-per').textContent === 'Mes', 'Inicio: la tarjetita del periodo dice «Mes»');
  H.iwInvModo([0]); await sleep(20);
  ok(/€/.test(doc.querySelector('.iw-inv-v').textContent) && A.cfg().inicioWidgets[0].o.modo === 'eur', 'un toque en la cifra la pasa a euros y se acuerda');
  H.iwInvPer([0]); await sleep(20);
  ok(doc.querySelector('.iw-inv-per').textContent === '6 meses' && A.cfg().inicioWidgets[0].o.per === '6m', 'un toque en la tarjetita pasa al siguiente periodo');
  H.iwInvPer([0]); await sleep(20); H.iwInvPer([0]); await sleep(20);
  ok(doc.querySelector('.iw-inv-per').textContent === 'Semana', '…año y vuelta a semana');
  H.iwInvModo([0]); await sleep(20);
  // 2. Dinero → Inversiones, nueva: rentabilidad primero
  S.tab = 'dinero'; S.dm3Tab = 'inversiones'; S.dineroVer = ''; S.invPer = { rentab: 'max' }; A.render(); await sleep(20); // 30/11: de serie Rentabilidad sale en 1 mes; estas cuentas son desde el inicio
  const gra = doc.querySelector('#invCard .tr-head');
  ok(gra && /1\.750,00 €/.test(doc.querySelector('#invBig').textContent) && /▲ 16,67 %/.test(doc.querySelector('#invChg').textContent) && !doc.querySelector('#invNota'), 'Dinero: arriba el valor y a su lado UN cambio (▲ 16,67 %), sin notas de signos');
  H.invCambioAlt([]); await sleep(20);
  ok(/▲ 250,00 €/.test(doc.querySelector('#invChg').textContent), 'al tocar el cambio pasa a euros (+250 €, mismo signo y misma base)');
  ok(A.cfg().invCambio === 'eur', 'y se acuerda la elección');
  H.invCambioAlt([]); await sleep(20);
  { const C0 = S._invChart, ult0 = C0.pts[C0.pts.length - 1]; ok(Math.abs(ult0.r - 16.6667) < 0.01 && Math.abs(ult0.v - 1750) < 0.01, 'el último punto de la curva es exactamente la cifra de la cabecera'); }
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

  // 5. 29/11: al elegir activos el eje se reajusta para que entren todas las líneas; sin etiquetas encima; % y euros coherentes
  S.tab = 'dinero'; S.dm3Tab = 'inversiones'; S.invModo = 'rentab'; S.invLineas = []; A.render(); await sleep(30);
  const dTot = () => doc.querySelector('#invLineV').getAttribute('d');
  const ys = (d) => (d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number).filter((_, i) => i % 2 === 1);
  const dentro = () => [...doc.querySelectorAll('#invLineV, .tr-linea-a')].every((pa) => ys(pa.getAttribute('d')).every((y) => y >= -3 && y <= 153));
  const d0 = dTot();
  H.invLinea(['a1']); await sleep(400); H.invLinea(['a2']); await sleep(400);
  ok(doc.querySelectorAll('.tr-linea-a').length === 2, 'con dos activos elegidos salen sus dos líneas');
  ok(dentro(), 'todas las líneas (total y activos) caben en el marco');
  ok(dTot() !== d0, 'el eje se reajusta: el total cambia de escala para dejar sitio');
  ok(!doc.querySelector('.tr-etq') && doc.querySelector('.tr-cero') && doc.querySelector('.tr-legend'), 'sin etiquetas sobre el gráfico; siguen el «0 %» y la leyenda');
  ok(/[+−]\d/.test(doc.querySelector('.tr-lineas .chip.active b').textContent), 'el % de cada activo elegido va en su botón');
  H.invCambioAlt([]); await sleep(20);
  ok(/€/.test(doc.querySelector('.tr-lineas .chip.active b').textContent), 'y con el cambio en euros, los activos también');
  H.invCambioAlt([]); await sleep(20);
  ok(doc.querySelector('#invChart svg').getAttribute('viewBox') === '0 0 320 150', 'misma altura del gráfico');
  H.invLinea(['a1']); H.invLinea(['a2']); await sleep(400);
  ok(dTot() === d0, 'al quitar los activos vuelve igual');
  // incoherencia: más dinero cuando estaba caro → el % sube pero en euros pierdes; debe decirlo y llevar el mismo signo que la explicación
  const f1 = mesAtras(3, 1), f2 = mesAtras(1, 1), dd = (a, b) => (new Date(b) - new Date(a)) / 864e5, p2 = 100 + dd(f1, f2) * 0.3, pr = (d) => (d < f2 ? 100 + dd(f1, d) * 0.3 : p2 - dd(f2, d) * 0.2), met2 = 100 + 9 * p2;
  const sr = []; for (let d = new Date(f1 + 'T00:00:00'); d <= hoy; d.setDate(d.getDate() + 1)) sr.push([iso(d), pr(iso(d))]);
  const eX = makeEnv({ movs: [{ id: 'w1', tipo: 'Inversión', categoria: 'Fondo A', activoId: 'a1', participaciones: 1, importe: 100, fecha: f1 }, { id: 'w2', tipo: 'Inversión', categoria: 'Fondo A', activoId: 'a1', participaciones: 9, importe: 9 * p2, fecha: f2 }], version: { inversiones: 0, dinero: 0, informe: 0, inicio: 0 }, cfg: { app: { categoriasGasto: [{ nombre: 'Comida' }] }, meta: { onboarded: true } } });
  await sleep(200);
  const A2 = eX.w.__APP__, S2 = A2.S, d2 = eX.doc, ult = sr[sr.length - 1][1];
  S2.valoracion = { ts: Date.now(), valores: { a1: { cierre_eur: ult } } };
  S2.historico = { ts: Date.now(), clave: 'a1|' + f1, series: { a1: sr } };
  S2.tab = 'dinero'; S2.dm3Tab = 'inversiones'; S2.invModo = 'rentab'; S2.invPeriodo = 'max'; S2.invPer = { rentab: 'max' }; A2.render(); await sleep(30);
  const R2 = { gan: 10 * ult - met2, pct: (10 * ult - met2) / met2 * 100 };
  const chgTxt = d2.querySelector('#invChg').textContent, C2 = S2._invChart, f2p = C2.pts[C2.pts.length - 1];
  ok(R2.gan < 0 && /^\s*▼/.test(chgTxt), 'escenario: metiste más cuando estaba caro y has perdido → ▼ (' + R2.gan.toFixed(2) + ')');
  ok(chgTxt.indexOf(Math.abs(R2.pct).toFixed(2).replace('.', ',')) >= 0, 'el % del cambio es el de los euros ÷ lo metido: ' + chgTxt);
  ok(f2p.r < 0 && Math.abs(f2p.r - R2.pct) < 0.01, 'y la curva acaba en ese mismo % negativo (' + f2p.r.toFixed(2) + ')');
  ok(!d2.querySelector('#invNota') && /^[▲▼]/.test(d2.querySelector('#invChg').textContent.trim()), 'no hay nota de signos opuestos: no puede haberlos');
  A2.H.invCambioAlt([]); await sleep(20);
  ok(/^\s*▼ /.test(d2.querySelector('#invChg').textContent) && d2.querySelector('#invChg').textContent.indexOf(Math.abs(R2.gan).toFixed(2).replace('.', ',')) >= 0, 'en euros: ▼ ' + Math.abs(R2.gan).toFixed(2));
  ok(d2.querySelector('#invCard .tr-legend .info-i'), 'la «i» explica cómo se calcula');
  console.log(fails ? 'FAILED ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch((err) => { console.log(String(err && err.stack || err)); process.exit(1); });
