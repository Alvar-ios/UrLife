// 5/12/2026 · pantalla de movimiento nueva (docs/57): 4 tipos, Rendimiento (Saveback con su inversión, Dividendos con su activo) y Ahorro e inversión. Datos inventados.
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
console.error = () => {};
(async () => {
  const e = makeEnv({ version: { apuntar: 0, importe: 0, movNuevo: 0 }, cfg: { app: { nombre: 'Lucía' }, meta: { onboarded: true } }, session: { user: { email: 'a@a.com', id: 'uYo' } } });
  await sleep(150);
  const A = e.w.__APP__, H = A.H, S = A.S, doc = e.doc, sh = (q) => doc.querySelector('#sheetHost ' + q);
  const teclear = (t) => { for (const c of t) H.tecK([c]); };
  const abrir = async (id) => { H.closeSheet([]); await sleep(450); H.openMovForm(id ? [id] : []); await sleep(500); };
  const guardados = () => Object.values(e.store.movimientos || {});
  // 1) la fila de 4 tipos
  await abrir();
  const nombres = [...doc.querySelectorAll('#sheetHost #mvVistas .mv-v')].map((b) => b.textContent.trim());
  ok(nombres.join('|') === 'Gasto|Ingreso|Rendimiento|Ahorro e inversión', 'hay 4 tipos: ' + nombres.join(', '));
  ok(!sh('#tipoToggle'), 'ya no sale el «Tipo» de antes');
  // 2) un gasto sale igual de rápido
  teclear('12,4'); H.tecCat(['Supermercado']); await sleep(100);
  ok(/Supermercado/.test(sh('#tecCats').textContent) && /Todas/.test(sh('#tecCats').textContent), 'las categorías salen con su nombre completo y «Todas»');
  const n0 = guardados().length; H.tecK(['ok']); await sleep(500);
  ok(guardados().length === n0 + 1 && guardados().some((m) => m.tipo === 'Gasto' && m.importe === 12.4 && m.categoria === 'Supermercado'), 'se guarda el gasto');
  // 3) ingreso: sin las de rendimiento
  await abrir(); H.v3Vista(['i']); await sleep(100);
  const ing = sh('#tecCats').textContent;
  ok(/Nómina/.test(ing) && !/Saveback|Dividendos|Cashback|Intereses/.test(ing), 'Ingreso no mezcla Dividendos, Intereses, Cashback ni Saveback');
  // 4) rendimiento: cashback y TAE son un ingreso; no hay tecla de menos
  H.v3Vista(['r']); await sleep(100);
  ok([...doc.querySelectorAll('#sheetHost #tecCats .tec-cat')].map((b) => b.textContent.trim()).join('|') === 'Intereses|Dividendos|Cashback|Saveback', 'Rendimiento: Intereses, Dividendos, Cashback y Saveback');
  ok(!sh('.tec-neg') || sh('.tec-neg').disabled, 'en Rendimiento no hay tecla de menos');
  teclear('5'); H.tecCat(['Cashback']); await sleep(80); H.tecK(['ok']); await sleep(500);
  ok(guardados().some((m) => m.tipo === 'Ingreso' && m.categoria === 'Cashback' && m.importe === 5), 'Cashback se guarda como ingreso');
  // 5) saveback: hay que elegir en qué; se guardan dos apuntes iguales
  S.movimientos = S.movimientos.concat([{ id: 'inv1', fecha: '2026-10-01', tipo: 'Inversión', categoria: 'Fondo prueba', importe: 100, tipoActivo: 'ETF' }]);
  await abrir(); H.v3Vista(['r']); teclear('3,85'); H.tecCat(['Saveback']); await sleep(100);
  ok(/En qué te lo invierten/.test(sh('#v3Campo').textContent) && /no cambia/.test(sh('#v3Campo').textContent), 'Saveback pregunta en qué te lo invierten y dice que «Te queda» no cambia');
  ok(/Elige en qué/.test(sh('#tecOkTxt').textContent), 'la tecla dice qué falta');
  const nS = guardados().length; H.tecK(['ok']); await sleep(300);
  ok(guardados().length === nS, 'sin elegir inversión no se guarda');
  H.v3Activo(['Fondo prueba']); await sleep(80); H.tecK(['ok']); await sleep(700);
  const st = guardados();
  ok(st.some((m) => m.tipo === 'Ingreso' && m.categoria === 'Saveback' && m.importe === 3.85) && st.some((m) => m.tipo === 'Inversión' && m.categoria === 'Fondo prueba' && m.importe === 3.85 && m.descripcion === 'Saveback'), 'Saveback guarda el ingreso y la inversión del mismo importe');
  // 6) dividendos: el activo queda en «¿De qué?»
  await abrir(); H.v3Vista(['r']); teclear('2'); H.tecCat(['Dividendos']); await sleep(80); H.v3Activo(['Fondo prueba']); await sleep(50);
  ok(sh('#fDesc').value === 'Fondo prueba', 'Dividendos: la inversión se apunta en «¿De qué?»');
  H.tecK(['ok']); await sleep(500);
  ok(guardados().some((m) => m.tipo === 'Ingreso' && m.categoria === 'Dividendos' && m.descripcion === 'Fondo prueba'), 'se guarda el dividendo con su inversión');
  // 7) ahorro e inversión: los tres caminos
  await abrir(); H.v3Vista(['a']); await sleep(100);
  ok(!sh('#mvSub').hidden && [...doc.querySelectorAll('#sheetHost #mvSub .chip')].map((b) => b.textContent.trim()).join('|') === 'Apartar|Invertir|Pagar deuda', 'Ahorro e inversión: Apartar, Invertir y Pagar deuda');
  ok(sh('#tecRapido').hidden, 'en Ahorro e inversión no salen las categorías de gasto');
  H.v3Sub(['Inversión']); await sleep(100); ok(S && doc.querySelector('#sheetHost #movFormTit').textContent === 'Nueva inversión', 'Invertir cambia el título');
  ok(!sh('#fSaveback'), 'la casilla «Es un saveback» ya no está en Invertir');
  H.v3Sub(['Deuda']); await sleep(100); ok(doc.querySelector('#sheetHost #movFormTit').textContent === 'Pago de deuda', 'Pagar deuda cambia el título');
  // 8) cambiar de tipo no arrastra la categoría
  await abrir(); H.tecCat(['Supermercado']); H.v3Vista(['i']); await sleep(80);
  ok(sh('#fCategoria').value === '', 'al pasar de Gasto a Ingreso la categoría se vacía');
  // 9) editar: la misma pantalla, cada cosa en su sitio
  S.movimientos = S.movimientos.concat([
    { id: 'e1', fecha: '2026-11-02', tipo: 'Ingreso', categoria: 'Intereses', importe: 4 },
    { id: 'e2', fecha: '2026-11-03', tipo: 'Ingreso', categoria: 'Nómina', importe: 1500 },
    { id: 'e3', fecha: '2026-11-04', tipo: 'Factura', categoria: 'Suministros', subcategoria: 'Luz', importe: 40 },
    { id: 'e4', fecha: '2026-11-05', tipo: 'Inversión', categoria: 'Fondo prueba', importe: 50, tipoActivo: 'ETF' },
    { id: 'e5', fecha: '2026-11-06', tipo: 'Ingreso', categoria: 'Saveback', importe: 3 }]);
  const vista = async (id) => { await abrir(id); return (sh('#mvVistas .mv-v.on') || { className: '' }).className.replace(/.*\bv-(\w).*/, '$1'); };
  ok(await vista('e1') === 'r', 'un ingreso de Intereses se abre en Rendimiento');
  ok(await vista('e2') === 'i', 'una nómina se abre en Ingreso');
  ok(await vista('e3') === 'g' && !sh('#mfDet').hidden, 'un pago fijo se abre en Gasto con los detalles abiertos');
  ok(await vista('e4') === 'a' && doc.querySelector('#sheetHost #movFormTit').textContent === 'Editar movimiento', 'una inversión se abre en Ahorro e inversión');
  ok(await vista('e5') === 'r' && /Cambia también la inversión/.test(sh('#v3Campo').textContent) && !sh('#v3Activos'), 'un saveback ya guardado avisa de que hay que cambiar también la inversión');
  await abrir('e2'); teclear('0'); ok(!!sh('.actions') && !sh('.actions').hidden, 'al editar sale «Cancelar · Guardar»');
  // 10) se repite: cada semana, mes, 3 meses, 6 meses o año; sin duplicar
  const rep = async (v, el) => { const f = sh('#fRepite'); f.value = v; H.v3Repite([], f); await sleep(50); };
  await abrir(); teclear('120'); H.tecCat(['Seguros']); await sleep(60); await rep('3'); sh('#fSub').value = 'Seguro del coche'; H.tecK(['ok']); await sleep(600);
  let fac = (A.cfg().facturas || []).find((x) => x.nombre === 'Seguro del coche');
  ok(!!fac && fac.regla.t === 'meses' && fac.regla.cada === 3 && fac.importe === 120, 'Se repite cada 3 meses crea el pago fijo con su regla · ' + JSON.stringify(fac && fac.regla));
  ok(guardados().some((m) => m.tipo === 'Factura' && m.subcategoria === 'Seguro del coche'), 'y el apunte queda como pago fijo');
  await abrir(); teclear('120'); H.tecCat(['Seguros']); await sleep(60); await rep('3'); sh('#fSub').value = 'Seguro del coche'; H.tecK(['ok']); await sleep(600);
  ok((A.cfg().facturas || []).filter((x) => x.nombre === 'Seguro del coche').length === 1, 'si ya existe, no se crea otro igual');
  await abrir(); H.v3Vista(['i']); teclear('900'); H.tecCat(['Alquileres cobrados']); await sleep(60); await rep('m');
  H.tecK(['ok']); await sleep(600);
  const cob = (A.cfg().cobros || []).find((x) => x.nombre === 'Alquileres cobrados');
  ok(!!cob && cob.regla.t === 'dia' && cob.importe === 900, 'un ingreso que se repite cada mes entra en los cobros fijos');
  await abrir(); teclear('5'); H.tecCat(['Supermercado']); await sleep(60); await rep('s'); sh('#fDesc').value = ''; sh('#fSub').value = '';
  const nR = guardados().length; H.tecK(['ok']); await sleep(300);
  ok(guardados().length === nR, 'si repites algo sin decir qué es, no se guarda');
  // 10b) tanda 2: un saveback son dos apuntes; editar o borrar toca los dos si hay pareja exacta
  const sem = [
    { id: 's1', fecha: '2026-11-10', tipo: 'Ingreso', categoria: 'Saveback', importe: 3, descripcion: 'Saveback' },
    { id: 's2', fecha: '2026-11-10', tipo: 'Inversión', categoria: 'Fondo prueba', importe: 3, descripcion: 'Saveback', tipoActivo: 'ETF' },
    { id: 's3', fecha: '2026-11-12', tipo: 'Ingreso', categoria: 'Saveback', importe: 7, descripcion: 'Saveback' }];
  S._movsRaw = (S._movsRaw || S.movimientos).concat(sem); S.movimientos = S.movimientos.concat(sem);
  await abrir('s1'); sh('#fImporte').value = '35'; H.saveMov([]); await sleep(600);
  const g = (id) => (e.store.movimientos || {})[id];
  ok(g('s1') && g('s2') && g('s1').importe === 35 && g('s2').importe === 35, 'al editar un saveback cambia también su inversión: ' + (g('s1') || {}).importe + ' / ' + (g('s2') || {}).importe);
  await abrir('s3'); sh('#fImporte').value = '71'; H.saveMov([]); await sleep(600);
  ok(g('s3') && g('s3').importe === 71 && Object.keys(e.store.movimientos).filter((k) => /^s/.test(k)).length === 3, 'sin pareja exacta, solo cambia ese');
  H.closeSheet([]); await sleep(450);
  H.movBorrar(['s1']); await sleep(500);
  ok(/Quito también la inversión/.test((doc.querySelector('#sheetHost') || {}).textContent || ''), 'al borrar el ingreso de un saveback pregunta por la inversión');
  H.sbDelDos([]); await sleep(600);
  ok(!(e.store.movimientos || {}).s1 && !(e.store.movimientos || {}).s2, '«Quitar los dos» borra las dos mitades');
  H.closeSheet([]); await sleep(450); H.movBorrar(['s3']); await sleep(500);
  ok(!/Quito también/.test((doc.querySelector('#sheetHost') || {}).textContent || ''), 'sin pareja, borra sin preguntar');
  // 11) la versión de antes sigue ahí
  S.verAnterior = Object.assign({}, S.verAnterior, { movNuevo: 1 }); await abrir();
  ok(!!sh('#tipoToggle') || !!sh('.type-toggle') || /Tipo/.test(sh('#mfMas').textContent), 'con «Antes» sale la pantalla de siempre');
  console.log(fails ? 'HAY FALLOS: ' + fails : 'TODO BIEN'); process.exit(fails ? 1 : 0);
})();
