// 24/12/2026 · «Tu año» rehecho: tarjeta grande en Inicio en diciembre y enero, año correcto en enero, «Para 2027» con acciones y el cartel final para compartir; nunca importes.
process.env.FECHA_ANCLA = process.env.FECHA_ANCLA || '2027-01-10';
console.error = () => {};
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const movs = [];
  for (let m = 1; m <= 12; m++) { const mm = String(m).padStart(2, '0');
    movs.push({ id: 'n' + m, tipo: 'Ingreso', categoria: 'Nómina', descripcion: 'Nómina', importe: 1777.77, fecha: '2026-' + mm + '-27' });
    movs.push({ id: 'a' + m, tipo: 'Ahorro', categoria: 'Fondo', descripcion: 'Hucha', importe: 222.22, fecha: '2026-' + mm + '-28' });
    for (let k = 0; k < 4; k++) movs.push({ id: 'g' + m + k, tipo: 'Gasto', categoria: k ? 'Supermercado' : 'Restaurantes', descripcion: k ? 'Mercadona' : 'Cena con Juan', importe: 33.33 + k + (m === 8 ? 400 : 0), fecha: '2026-' + mm + '-' + String(3 + k * 5).padStart(2, '0') });
    if (m % 2) movs.push({ id: 'r' + m, tipo: 'Gasto', categoria: 'Regalos', descripcion: 'Regalo Marta', importe: 20, fecha: '2026-' + mm + '-20' }, { id: 'r2' + m, tipo: 'Gasto', categoria: 'Regalos', descripcion: 'Regalo Marta', importe: 21, fecha: '2026-' + mm + '-21' });
    if (m <= 6) movs.push({ id: 'p' + m, tipo: 'Gasto', categoria: 'Supermercado', descripcion: 'Mercadona', importe: 44.44, fecha: '2025-' + mm + '-10' }); }
  const e = makeEnv({ cfg: { app: { categoriasGasto: [{ nombre: 'Supermercado' }, { nombre: 'Restaurantes' }], ingresos: ['Nómina'] }, meta: { onboarded: true } }, movs, version: { inicio: 0 } });
  await sleep(200);
  const A = e.w.__APP__, H = A.H, S = A.S, doc = e.doc;
  ok(A.taAnio() === '2026', 'en enero de 2027, «Tu año» es el de 2026');
  A.render(); await sleep(30);
  ok(!!doc.querySelector('.ta-banner'), 'en enero sale el aviso en Inicio');
  ok(/Tu 2026 en PalomApp/.test(doc.querySelector('.ta-banner').textContent), 'el aviso dice el año');
  H.tuAnioAbrir(); await sleep(40);
  ok(!!doc.querySelector('#tuAnio'), 'se abre');
  ok(e.store.cfg.app.tuAnioVisto === '2026', 'al abrirlo queda visto (cfg().tuAnioVisto)');
  const sl = S._ta.slides, ks = sl.map((s) => s.k);
  ok(ks.includes('mes') && ks.includes('cat') && ks.includes('ideas') && ks[ks.length - 1] === 'fin', 'mes, categoría, ideas y el cartel al final (' + ks.join(',') + ')');
  ok(ks.includes('comp'), 'con datos del año anterior, sale la comparación');
  ok(sl.find((s) => s.k === 'mes').big === 'Agosto', 'el mes más caro es agosto');
  const todo = sl.map((s) => [s.kick, s.big, s.txt, s.nota || '', (s.fichas || []).map((f) => f.join(' ')).join(' ')].join(' ')).join(' | ');
  ok(!/1\.?777|222|33,33|44,44|400|€/.test(todo.replace(/menos de 5 €/g, '')), 'ningún importe en historias, notas ni resumen');
  ok(!/Juan|Marta/.test(todo), 'ningún nombre de persona (ni «Regalo Marta», repetido 12 veces)');
  ok(sl.find((s) => s.k === 'comercio') && sl.find((s) => s.k === 'comercio').big === 'Mercadona', '«Tu costumbre» es un comercio conocido (Mercadona)');
  ok(sl.every((s) => !s.viz || /<svg/.test(s.viz)), 'los gráficos son SVG');
  // «Para 2027»: las acciones
  S._ta.i = ks.indexOf('ideas'); H.taIr([0]); await sleep(10);
  ok(doc.querySelectorAll('#tuAnio .ta-acc-b').length >= 2 && /Para 2027/i.test(doc.querySelector('#tuAnio .ta-kick').textContent), '«Para 2027» trae acciones');
  ok(!doc.querySelector('#tuAnio .ta-comp'), 'ahí no hay «Compartir»');
  // el cartel final (como el de Spotify)
  H.taIr([1]); await sleep(10);
  const car = doc.querySelector('#tuAnio #taCartel'), c = S._ta.slides[S._ta.i].cartel;
  ok(S._ta.slides[S._ta.i].k === 'fin' && !!car, 'al final, el cartel');
  ok(/Mi\s*2026/.test(car.querySelector('.tp-tit').textContent) && car.querySelectorAll('.tp-col').length === 1 && car.querySelectorAll('.tp-col li').length === 3, 'cartel: «Mi 2026» y mis categorías (sin sitios con un solo comercio)');
  ok(car.querySelector('.tp-col li').textContent.includes('Supermercado') && car.querySelectorAll('.tp-datos > div').length >= 2, 'la nº 1 es Supermercado y lleva datos del año');
  ok(!/1\.?777|222|33,33|44,44|400|€|Juan|Marta/.test(car.textContent), 'el cartel no lleva importes ni nombres de personas');
  const bts = [...doc.querySelectorAll('#tuAnio .ta-comp')];
  ok(bts.length === 2 && /Compartir con amigos/.test(bts[0].textContent) && /Guardar/.test(bts[1].getAttribute('aria-label')), 'botones «Compartir con amigos» y «Guardar la imagen»');
  ok(!doc.querySelector('#tuAnio .ta-zona.sig'), 'el cartel no pasa solo a ninguna parte');
  ok(c && c.cats[0] === 'Supermercado' && c.n > 50, 'los datos del cartel salen de los apuntes');
  S._ta.i = ks.indexOf('ideas'); H.taIr([0]); await sleep(10);
  H.taAccion(['anio']); await sleep(30);
  ok(!S._ta && S.tab === 'movimientos' && S.movPeriodo === 'y:2026', '«Mira tu 2026 en euros» abre Movimientos con el año');
  H.goTab(['inicio']); await sleep(20); A.render(); await sleep(20);
  ok(/Ver otra vez/.test((doc.querySelector('.ta-banner') || {}).textContent || ''), 'ya visto: la tarjeta sigue, ahora para verlo otra vez y compartirlo');
  // un toque largo no pasa de historia
  H.tuAnioAbrir(); await sleep(20); S._ta.largo = true; H.taIr([1]); ok(S._ta.i === 0, 'soltar tras mantener el dedo no pasa de historia');
  H.taIr([1]); ok(S._ta.i === 1, 'el siguiente toque sí'); H.taCerrar();
  // Calidad 24/12: «Compartir» sin argumento (act('taCompartir')) no rompe nada, ni en una historia ni en el cartel
  let roto = null; H.tuAnioAbrir(); await sleep(20);
  try { await H.taCompartir([]); S._ta.i = S._ta.slides.length - 1; A.taPintar(); await H.taCompartir([]); await H.taCompartir(['guardar']); } catch (err) { roto = err; }
  ok(!roto && !!S._ta, '«Compartir» y «Guardar» sin argumentos no fallan'); H.taCerrar();
  // Calidad 24/12: en «Editar Inicio» la tarjeta no sale (no es una pieza que se pueda mover)
  S.inicioEd = true; A.render(); await sleep(20);
  ok(!doc.querySelector('.ta-banner'), 'en «Editar Inicio» no sale la tarjeta de «Tu año»');
  H.iwListo(); await sleep(20);
  ok(!!doc.querySelector('.ta-banner'), 'al salir de «Editar Inicio» vuelve');
  // Tú: la fila está para todos (antes solo en pruebas)
  ok(A.taHay() >= 3, 'hay datos para la fila de Tú');
  // cerrar el aviso sin abrirlo
  const e2 = makeEnv({ cfg: { app: { categoriasGasto: [{ nombre: 'Supermercado' }] }, meta: { onboarded: true } }, movs, version: { inicio: 0 } }); await sleep(200);
  e2.w.__APP__.render(); await sleep(20);
  ok(!!e2.doc.querySelector('.ta-banner'), 'otra cuenta: el aviso sale');
  e2.doc.querySelector('.ta-banner .ta-bn-x').click(); await sleep(30); // tocando la X de verdad: no abre también «Tu año»
  ok(!e2.doc.querySelector('#tuAnio') && e2.store.cfg.app.tuAnioVisto !== '2026', 'tocar la X no abre «Tu año»');
  ok(!e2.doc.querySelector('.ta-banner') && e2.store.cfg.app.tuAnioNo === '2026', 'la X la quita y no vuelve');
  // pocos datos: sin aviso (y sin «mes más caro» con un solo mes)
  const pocos = [1, 2, 3, 4, 5, 6].map((i) => ({ id: 'q' + i, tipo: 'Gasto', categoria: 'Supermercado', descripcion: 'Mercadona', importe: 10 + i, fecha: '2026-12-' + String(10 + i).padStart(2, '0') }));
  const e3 = makeEnv({ cfg: { app: { categoriasGasto: [{ nombre: 'Supermercado' }] }, meta: { onboarded: true } }, movs: pocos, version: { inicio: 0 } }); await sleep(200);
  e3.w.__APP__.render(); await sleep(20);
  ok(!e3.doc.querySelector('.ta-banner'), 'con 6 gastos de un mes no sale el aviso');
  ok(!e3.w.__APP__.taDatos('2026').some((s) => s.k === 'mes'), 'ni la historia del mes más caro');
  const dsin = e3.w.__APP__.taDatos('2026').find((s) => s.k === 'sin'); ok(!dsin || /desde que empezaste/.test(dsin.txt), 'los días sin gastar cuentan desde que empezaste');
  // «Lo básico»: también sale (arriba, sin quitar sitio a «Primeros pasos»)
  const e4 = makeEnv({ cfg: { app: { categoriasGasto: [{ nombre: 'Supermercado' }], nivel: 'basico' }, meta: { onboarded: true } }, movs, version: { inicio: 0 } }); await sleep(200);
  e4.w.__APP__.render(); await sleep(20);
  ok(!!e4.doc.querySelector('.ta-banner'), 'en «Lo básico» también sale la tarjeta');
  // toque largo fuera de las zonas: el pase automático no se pierde
  H.tuAnioAbrir(); await sleep(20); const cab = doc.querySelector('#tuAnio .ta-top');
  cab.dispatchEvent(new e.w.Event('pointerdown', { bubbles: true })); await sleep(380); cab.dispatchEvent(new e.w.Event('pointerup', { bubbles: true }));
  ok(S._ta.largo === true, 'mantener el dedo en la cabecera cuenta como toque largo');
  await sleep(520); H.taIr([1]); ok(S._ta.i === 1, 'y la marca se borra sola: la historia sigue pasando'); H.taCerrar();
  console.log(fails ? 'FALLOS: ' + fails : 'Todo bien'); process.exit(fails ? 1 : 0);
})();
