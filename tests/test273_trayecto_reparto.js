// 8/12 (docs/62): «Gasolina de un viaje» v2. Repartir la gasolina ya pagada: no crea gasto nuevo ni toca tu banco,
// teclado de la app, opciones de sitios, combustible en tarjetas, panel de precio, guardar directo. Datos inventados.
const T = require('./toques_comun.js');
const { abrir, tocar, ok, paso, fin, sleep, deshacerToast } = T;
T.fallosConocidos([]);
const YO = 'u-yo', ANA = 'u-ana';
(async () => {
  const e = await abrir({
    cfg: { app: { nombre: 'Lucía', compararVersiones: false, categoriasGasto: [{ nombre: 'Transporte' }, { nombre: 'Otros' }], trayecto: { prod: 'g95', consumo: 6, provincia: '28', guardados: [] },
      cuentas: [{ id: 'c1', nombre: 'Banco inventado', saldo: 500, fecha: T.diasAtras(10) }] }, meta: { onboarded: true } },
    version: { trayecto: 0 },
    grupos: [{ id: 'g1', nombre: 'Golf inventado', tipo: 'grupo', edicion: 'todos', created_at: '2026-10-01T10:00:00Z' }],
    miembros: [{ grupo_id: 'g1', user_id: YO, nombre: 'Lucía', rol: 'admin', created_at: '2026-10-01T10:00:00Z' }, { grupo_id: 'g1', user_id: ANA, nombre: 'Ana', rol: 'miembro', created_at: '2026-10-01T10:01:00Z' }],
    movs: [{ id: 'm1', tipo: 'Gasto', categoria: 'Transporte', descripcion: 'Repostaje inventado', importe: 60, fecha: T.diasAtras(2) }],
    funciones: { trayecto: (b) => b.accion === 'buscar' ? { sitios: /^guad/i.test(b.texto) ? [{ n: 'Guadalajara', s: 'Guadalajara, Castilla-La Mancha', c: [-3.16, 40.63] }] : [{ n: 'Madrid', s: 'Madrid, Comunidad de Madrid', c: [-3.7, 40.41] }] }
      : b.accion === 'distancia' ? (b.deC && b.aC ? { km: 58.4, desde: 'Madrid', hasta: 'Guadalajara' } : { error: 'no_encontrado_de' }) : { ok: true } },
  });
  const A = e.A, H = A.H, S = e.S, sh = () => e.doc.querySelector('#sheetHost').textContent.replace(/\s+/g, ' ');
  S.preciosCarb = { prov: '28', cuando: Date.now(), datos: { g95: { precio: 1.529, provincia: '28', fecha: T.diasAtras(0) } } };
  const saldo0 = A.saldoCuenta(A.cfg().cuentas[0]), k0 = A.kpisMes(new Date().getFullYear(), new Date().getMonth() + 1).gastos;

  paso('Se abre explicando que no es un gasto nuevo y sin «Apuntar»');
  H.trAbrir([]); await sleep(40);
  ok(/Gasolina de un viaje/.test(sh()) && /no es un gasto nuevo/.test(sh()), 'título y frase «no es un gasto nuevo»');
  ok(!e.doc.querySelector('[data-click="trApuntar"]'), 'ya no hay botón «Apuntar»');
  ok(e.doc.querySelectorAll('.tr-fuel-o').length === 5 && e.doc.querySelector('.tr-fuel-o.on'), 'combustible en 5 tarjetas, con la elegida marcada');
  ok(!!e.doc.querySelector('#trPanel') && e.doc.querySelector('#trPanelV').textContent.replace(/\s/g, '') === '1,529' && e.doc.querySelectorAll('#trPanelV .tr-dig').length === 5, 'precio en panel de gasolinera, cifra a cifra');
  ok(A.form().dest === 'g:g1', 'con un solo grupo ya sale elegido');

  paso('Opciones al escribir y km solos');
  const de = e.doc.querySelector('#trDe'); de.value = 'Madr'; H.trDe2([], de); await sleep(450);
  ok(e.doc.querySelectorAll('.tr-sug-o').length === 1 && /Comunidad de Madrid/.test(sh()), 'al escribir salen opciones con su provincia');
  await tocar(e, 'trSugUsar', 'Madrid', 'hoja', 40);
  const a = e.doc.querySelector('#trA'); a.value = 'Guad'; H.trA2([], a); await sleep(450);
  await tocar(e, 'trSugUsar', 'Guadalajara', 'hoja', 120);
  ok(/Madrid → Guadalajara · 58 km/.test(sh()), 'al elegir los dos, confirma «Madrid → Guadalajara · 58 km»');
  ok(A.form().km === '58', 'y rellena los km');

  paso('Teclado de la app');
  await tocar(e, 'trTec', '', 'hoja', 40);
  ok(!!e.doc.querySelector('#tec') && !e.doc.querySelector('#tec').hidden, 'tocar los km abre el teclado de la app');
  H.tecK(['1']); H.tecK(['0']); H.tecK(['0']); await sleep(10);
  ok(A.form().km === '100' && /100/.test(e.doc.querySelector('#trC_km').textContent), 'teclear 100 cambia los km en el momento');
  H.tecK(['ok']); await sleep(10);
  H.trTec(['precio']); await sleep(20); H.tecK(['1']); H.tecK([',']); H.tecK(['6']); H.tecK(['9']); H.tecK(['9']); await sleep(10);
  ok(/1,699/.test(e.doc.querySelector('#trPanelV').textContent.replace(/\s/g, '')) || e.doc.querySelector('#trPanelV').textContent.replace(/\s/g, '') === '1,699', 'el panel enseña 1,699 (tres decimales)');
  ok(e.doc.querySelectorAll('#trPanelV .tr-dig.gira').length > 0, 'las cifras que cambian giran');
  H.tecK(['ok']); await sleep(10);

  paso('Conductor y repartir');
  ok(/10,19/.test(e.doc.querySelector('#trRes').textContent) && /te deben 5,10|te deben 5,09/.test(e.doc.querySelector('#trRes').textContent), 'resultado: 10,19 € y te deben la mitad');
  await tocar(e, 'trVa', 'u-yo', 'hoja', 20);
  ok(/te deben 10,19/.test(e.doc.querySelector('#trRes').textContent), 'si tú no pagas (pones el coche), te deben todo');
  await tocar(e, 'trVa', 'u-yo', 'hoja', 20);
  await tocar(e, 'trRevisar', '', 'hoja', 60);
  ok(/¿Lo guardo así\?/.test(sh()) && /Madrid/.test(sh()) && /Guadalajara/.test(sh()) && /Te deben/.test(sh()) && /Ana/.test(sh()), 'antes de guardar sale el resumen: ruta, cifras, cada uno y «Te deben»');
  await tocar(e, 'trPaso', 'Atrás', 'hoja', 30);
  ok(!/¿Lo guardo así\?/.test(sh()) && /Gasolina de un viaje/.test(sh()), '«Atrás» vuelve sin guardar');
  ok(!e.srv.comp.some((x) => A.cfg().repartos && A.cfg().repartos[x.id]), 'y no ha guardado nada');
  await tocar(e, 'trRevisar', '', 'hoja', 60);
  await tocar(e, 'trRepartir', '', 'hoja', 200);
  const c = e.srv.comp[e.srv.comp.length - 1];
  ok(c && c.pagadoPor === YO && c.importe === 10.19 && c.grupoId === 'g1' && Math.abs(c.reparto[ANA] + c.reparto[YO] - 10.19) < 0.001, 'se guarda directo en el grupo, pagado por ti y repartido');
  ok(!e.srv.llamadas.some((l) => /movimientos/.test(l[0])) && !S.movimientos.some((m) => m.compartidoId === (c && c.id)), 'no crea ningún movimiento tuyo (no se duplica el repostaje)');
  ok(A.cfg().repartos && A.cfg().repartos[c.id], 'queda marcado como reparto en tu configuración');
  ok(Math.abs(A.saldoCuenta(A.cfg().cuentas[0]) - saldo0) < 0.001, 'tu banco no cambia');
  const k1 = A.kpisMes(new Date().getFullYear(), new Date().getMonth() + 1).gastos;
  ok(Math.abs((k0 - k1) - c.reparto[ANA]) < 0.01, 'tus gastos bajan lo que te deben (' + (k0 - k1).toFixed(2) + ')');
  ok(/Repartido: te deben/.test((e.doc.querySelector('#toast') || {}).textContent || ''), 'aviso «Repartido: te deben…» con Deshacer');
  await deshacerToast(e); await sleep(80);
  ok(e.srv.llamadas.some((l) => l[0] === 'compartidos.borrar' && l[1] === c.id), 'Deshacer lo borra');
  paso('Peajes: apuntar uno nuevo lo crea en tu banco y entra en el reparto');
  H.trAbrir([]); await sleep(30); A.form().km = '50';
  await tocar(e, 'trExtraAbrir', '', 'hoja', 30);
  ok(/Peajes o parking/.test(sh()) && /Repostaje inventado/.test(sh()), 'se puede apuntar uno o elegir de tus movimientos');
  H.trTec(['extra']); await sleep(10); H.tecK(['6']); H.tecK([',']); H.tecK(['4']); await sleep(5);
  await tocar(e, 'trExNuevoOk', '', 'hoja', 30);
  ok(/Peaje · 6,40/.test(sh()), 'el peaje sale en la tarjeta');
  await tocar(e, 'trRevisar', '', 'hoja', 60);
  ok(/se apunta en tu banco/.test(sh()), 'el resumen dice que el peaje se apunta en tu banco');
  const n0 = S.movimientos.length;
  await tocar(e, 'trRepartir', '', 'hoja', 250);
  const c2 = e.srv.comp[e.srv.comp.length - 1];
  ok(S.movimientos.length === n0 + 1 && S.movimientos.some((m) => /^Peaje/.test(m.descripcion) && m.importe === 6.4), 'el peaje queda como gasto tuyo');
  ok(c2 && /peaje/.test(c2.descripcion) && c2.importe > 6.4, 'y el reparto incluye la gasolina y el peaje');
  fin();
})().catch((x) => { console.log('FAIL excepción: ' + x.stack); process.exit(1); });
