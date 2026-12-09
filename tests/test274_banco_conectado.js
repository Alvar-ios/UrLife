// 8/12 (docs/63): «Banco conectado (prueba)»: al volver del banco se guarda la conexión, se apuntan solos los movimientos nuevos
// (categoría como en los avisos, sin duplicar lo ya apuntado, sin traer el pasado, sin que vuelva lo borrado) y solo sale a quien la función deja entrar.
// Datos inventados.
const T = require('./toques_comun.js');
const { abrir, tocar, ok, paso, fin, sleep } = T;
T.fallosConocidos([]);
const HOY = T.diasAtras(0);
const MOVS = [
  { ref: 'r1', fecha: HOY, importe: '12.50', signo: 'DBIT', estado: 'BOOK', texto: 'COMPRA TARJ. 1234 CAFETERIA SOL', contraparte: '' },
  { ref: 'r2', fecha: HOY, importe: '23.40', signo: 'DBIT', estado: 'BOOK', texto: 'COMPRA MERCADONA', contraparte: '' },
  { ref: 'r3', fecha: HOY, importe: '50.00', signo: 'CRDT', estado: 'BOOK', texto: 'BIZUM DE ANA', contraparte: '' },
  { ref: 'r4', fecha: HOY, importe: '5.00', signo: 'DBIT', estado: 'PDNG', texto: 'PENDIENTE', contraparte: '' },
  { ref: 'r6', fecha: HOY, importe: '9.99', signo: 'DBIT', estado: 'BOOK', texto: '', contraparte: '', tipoBanco: 'Pago con tarjeta' },
  { ref: 'r7', fecha: HOY, importe: '21.78', signo: 'DBIT', estado: 'BOOK', texto: '', contraparte: '', mcc: '5812' },
  { ref: 'r5', fecha: T.diasAtras(30), importe: '99.00', signo: 'DBIT', estado: 'BOOK', texto: 'ANTIGUO', contraparte: '' },
];
const funciones = (permiso) => ({ 'banco-prueba': (b) => b.accion === 'permitido' ? (permiso ? { ok: true } : { error: 'no_autorizado' })
  : b.accion === 'bancos' ? { ok: true, bancos: [{ n: 'Banco inventado' }, { n: 'Otro banco' }] }
  : b.accion === 'sesion' ? { ok: true, sesion: { id: 'sesion-1', banco: 'Banco inventado', hasta: '2027-03-07T19:00:00Z', cuentas: [{ uid: 'cu1', iban: 'ES0000000000001234' }] } }
  : b.accion === 'leer' ? { ok: true, saldos: [], movimientos: MOVS, paginas: 1 } : { ok: true } });
(async () => {
  const base = { cfg: { app: { nombre: 'Lucía', compararVersiones: false, cuentas: [{ id: 'c1', nombre: 'Banco inventado', saldo: 500, fecha: T.diasAtras(10) }] }, meta: { onboarded: true } },
    movs: [{ id: 'm1', tipo: 'Gasto', categoria: 'Supermercado', descripcion: 'Mercadona', importe: 23.4, fecha: HOY, creadoEn: Date.now() - 3600e3 }] };

  paso('Sin permiso de la función: no sale nada');
  const e0 = await abrir(Object.assign({ funciones: funciones(false) }, base)); await sleep(300);
  ok(e0.A.S.movimientos.length === 1 && !/Banco conectado/.test(e0.doc.body.textContent), 'no sale la fila «Banco conectado»');

  paso('Al volver del banco: se guarda la conexión y se apuntan los movimientos');
  const e = await abrir(Object.assign({ funciones: funciones(true), url: 'https://palomapp.es/?code=CODIGO&state=pa-w-abc' }, base)); await sleep(700);
  const A = e.A, S = e.S, H = A.H;
  const c = A.cfg().bancoConexion;
  ok(c && c.id === 'sesion-1' && c.cuentas[0].cuentaId === 'c1' && c.cuentas[0].fin === '1234' && c.creada === HOY, 'conexión guardada, con su cuenta de PalomApp y sin el IBAN entero');
  ok(e.srv.fetch.some(([u, b]) => /banco-prueba/.test(u) && b && b.accion === 'sesion' && b.code === 'CODIGO'), 'cambió el código por la sesión');
  const del = S.movimientos.filter((m) => m.origen === 'banco');
  ok(del.length === 4, 'apuntó 4 (la compra, el Bizum, el que solo trae el tipo y el que solo trae el código de comercio): ' + del.map((m) => m.descripcion).join(' | '));
  ok(del.every((m) => m.cuentaId === 'c1' && m.fecha === HOY), 'en su cuenta y con la fecha del banco');
  ok(del.some((m) => m.tipo === 'Gasto' && m.importe === 12.5 && /cafeter/i.test(m.descripcion) && !/1234/.test(m.descripcion)), 'la compra sale como gasto, con el comercio limpio');
  ok(del.some((m) => m.tipo === 'Ingreso' && m.importe === 50 && !/ana/i.test(m.descripcion)), 'el Bizum sale como ingreso, sin el nombre');
  ok(!S.movimientos.some((m) => m.origen === 'banco' && m.importe === 23.4), 'lo que ya apuntaste a mano (Mercadona) no se duplica');
  ok(!S.movimientos.some((m) => m.importe === 5 || m.importe === 99), 'ni lo pendiente ni lo anterior a la conexión');

  paso('Leer otra vez no duplica y lo borrado no vuelve');
  H.bkLeer([]); await sleep(300);
  ok(S.movimientos.filter((m) => m.origen === 'banco').length === 4, 'sigue habiendo 4');
  ok(S.movimientos.some((m) => m.origen === 'banco' && m.importe === 21.78 && m.descripcion === 'Restaurante' && m.categoria === 'Restaurantes y bares'), 'sin nombre pero con código de comercio: «Restaurante» en Restaurantes y bares');
  ok(S.movimientos.some((m) => m.origen === 'banco' && m.importe === 9.99 && /tarjeta/i.test(m.descripcion || '')), 'sin nombre ni concepto, usa el tipo de operación que da el banco');
  const id = del.find((m) => m.tipo === 'Gasto').id;
  H.avBorrar([id]); await sleep(500); // borrado de verdad (también en el servidor de mentira)
  ok(!S.movimientos.some((m) => m.id === id), 'se borró');
  H.bkLeer([]); await sleep(500);
  ok(!S.movimientos.some((m) => m.id === id), 'el que quitaste no vuelve a aparecer');

  paso('La fila sale en Tú (Por temas → Tus datos) y en la búsqueda');
  H.goTab(['tu']); await sleep(40); H.tuIr(['datos']); await sleep(60);
  ok(/Banco conectado \(prueba\)/.test(e.doc.body.textContent), 'sale en Tus datos');
  H.tuIr(['']); await sleep(40);
  paso('La hoja y Tú');
  await tocar(e, 'bkAbrir', '', 'body', 60).catch(() => H.bkAbrir([]));
  await sleep(60);
  const hoja = e.doc.querySelector('#sheetHost').textContent.replace(/\s+/g, ' ');
  ok(/Banco inventado/.test(hoja) && /ermiso hasta/.test(hoja) && /Apuntar lo nuevo ahora/.test(hoja) && /Ver antes de apuntar/.test(hoja) && /No guarda nada/.test(hoja) && /Traer también el último mes/.test(hoja) && /Desconectar el banco/.test(hoja) && /apunto solo los movimientos nuevos/.test(hoja), 'la hoja dice qué hace y explica cada opción');
  await tocar(e, 'bkVer', '', '#sheetHost', 300);
  const hv = e.doc.querySelector('#sheetHost').textContent;
  ok(/Así lo apuntaría/.test(hv) && /Restaurante/.test(hv) && /Restaurantes y bares/.test(hv), '«Ver antes de apuntar» enseña nombre y categoría como se apuntarían');
  const antesLeer = e.srv.fetch.filter(([u, b]) => b && b.accion === 'leer').length;
  await tocar(e, 'bkLeer', '', '#sheetHost', 400);
  ok(e.srv.fetch.filter(([u, b]) => b && b.accion === 'leer').length > antesLeer && S.movimientos.filter((m) => m.origen === 'banco').length === 3, 'tocar «Apuntar lo nuevo ahora» lee el banco y no duplica: ' + antesLeer + '→' + e.srv.fetch.filter(([u, b]) => b && b.accion === 'leer').length + ' / ' + S.movimientos.filter((m) => m.origen === 'banco').length);
  ok(!!e.doc.querySelector('#sheetHost [data-click^="bkAntes"]') && !!e.doc.querySelector('#sheetHost [data-click^="bkDesconectar"]'), 'los cuatro botones están en la hoja');
  await tocar(e, 'bkDesconectar', '', '#sheetHost', 150);
  ok(!A.cfg().bancoConexion && e.srv.fetch.some(([u, b]) => b && b.accion === 'cerrar' && b.id === 'sesion-1'), 'desconectar quita la conexión y cierra la sesión en el banco');
  ok(S.movimientos.filter((m) => m.origen === 'banco').length >= 1, 'lo ya apuntado se queda');

  paso('Vuelta del banco en iPhone: la app solo acepta el permiso que ella empezó');
  const W = e.doc.defaultView;
  W.localStorage.setItem('bkInicio', JSON.stringify({ state: 'pa-n-xyz', t: Date.now() }));
  W.__bancoVuelve('OTRO', 'pa-n-falso'); await sleep(200);
  ok(!A.cfg().bancoConexion, 'con un «state» que no es el suyo no conecta nada');
  W.localStorage.setItem('bkInicio', JSON.stringify({ state: 'pa-n-xyz', t: Date.now() }));
  W.__bancoVuelve('CODIGO2', 'pa-n-xyz'); await sleep(700);
  ok(A.cfg().bancoConexion && A.cfg().bancoConexion.id === 'sesion-1' && e.srv.fetch.some(([u, b]) => b && b.accion === 'sesion' && b.code === 'CODIGO2'), 'con el suyo conecta');
  paso('«Traer los últimos 30 días»');
  await tocar(e, 'bkAntes', '', '#sheetHost', 500);
  ok(!e.doc.querySelector('#sheetHost [data-click^="bkAntes"]'), 'después, «Traer también el último mes» ya no sale');
  ok(A.cfg().bancoConexion.antes === true && A.cfg().bancoConexion.creada === T.diasAtras(30), 'la conexión pasa a leer desde hace 30 días');
  ok(S.movimientos.some((m) => m.origen === 'banco' && m.importe === 99), 'trae también lo antiguo');
  fin(e);
})();
