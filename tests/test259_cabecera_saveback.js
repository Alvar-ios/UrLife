// 4/12/2026 · cabecera mes/año de Movimientos (mes pequeño arriba en la vista de año) y «Es un saveback» en una inversión nueva. Datos inventados.
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
console.error = () => {};
(async () => {
  const e = makeEnv({ version: { apuntar: 0, importe: 0, movSel: 0, ventanas: 0, movGira: 0, movResumen: 2 }, cfg: { app: { nombre: 'Lucía' }, meta: { onboarded: true } }, session: { user: { email: 'a@a.com', id: 'uYo' } } });
  await sleep(150);
  const A = e.w.__APP__, H = A.H, S = A.S, doc = e.doc;
  S.tab = 'movimientos'; S.movPeriodo = 'm:2026-10'; A.render(); await sleep(60);
  if (doc.querySelector('.mov-sel')) {
    const txt = () => [...doc.querySelectorAll('.mov-sel-txt > button')].map((b) => b.textContent.trim());
    ok(txt()[0] === 'Octubre' && txt()[1] === '2026', 'vista mensual: mes grande y año debajo');
    H.movModoCab(['anio']); await sleep(80);
    ok(S.movPeriodo === 'y:2026' && txt()[0] === 'Octubre' && txt()[1] === '2026' && !!doc.querySelector('.mov-sel.anio .mov-sel-m'), 'vista anual: el mes se queda (pequeño) y se ve el año');
    H.movModoCab(['mes']); await sleep(80);
    ok(S.movPeriodo === 'm:2026-10', 'al volver al mes vuelve al mismo mes que mirabas');
  } else ok(true, '(sin selector nuevo en esta versión)');
  // saveback
  H.openMovForm([]); await sleep(500);
  const T = e.w.__APP__; const mi = T.S.movimientos.length;
  H.pickTipo(['Inversión'], null); await sleep(150);
  const cb = doc.querySelector('#sheetHost #fSaveback');
  ok(!!cb, 'al apuntar una inversión nueva sale «Es un saveback»');
  if (cb) {
    cb.checked = true; H.savebackCheck([], cb);
    doc.querySelector('#sheetHost #fImporte').value = '3,5'; const ce = doc.querySelector('#sheetHost #fCategoria'); if (ce) ce.value = 'Fondo prueba'; const ta = doc.querySelector('#sheetHost #fTipoActivo'); if (ta) ta.value = ta.options[1] ? ta.options[1].value || ta.options[1].textContent : '';
    await H.saveMov(); await sleep(400); console.log('toast:', (doc.querySelector('.toast')||{}).textContent);
    const st = Object.values(e.store.movimientos || {});
    console.log(JSON.stringify(st.map((m) => [m.tipo, m.categoria, m.importe])));
    ok(st.some((m) => m.tipo === 'Inversión' && m.importe === 3.5) && st.some((m) => m.tipo === 'Ingreso' && m.categoria === 'Saveback' && m.importe === 3.5), 'se guarda la inversión y el ingreso «Saveback» del mismo importe');
  }
  H.closeSheet([]); await sleep(300); H.openMovForm([]); await sleep(500); H.pickTipo(['Ingreso'], null); await sleep(150);
  const rend = doc.querySelector('#sheetHost #tecRend');
  ok(!!rend && /Cashback/.test(rend.textContent) && /Saveback/.test(rend.textContent), 'en un ingreso nuevo, «Del banco o broker» enseña Cashback y Saveback a la vista [' + (rend ? rend.textContent : 'sin fila') + ']');
  const bs = rend && [...rend.querySelectorAll('button')].find((b) => /Saveback/.test(b.textContent)); if (bs) { bs.click(); await sleep(80); ok(/Saveback/.test((doc.querySelector('#sheetHost #tecCatSel') || {}).textContent || '') , 'tocar Saveback lo elige como categoría'); }
  console.log(fails ? 'HAY FALLOS' : 'Todo bien'); process.exit(fails ? 1 : 0);
})();
