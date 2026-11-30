// 30/11 · Inicio como la pantalla del iPhone: mantener levanta la pieza SIN moverla, sin soltar se arrastra, al soltar queda guardado.
// También: logo en la cabecera de Inicio con aleteo, «Crear informe» en el + y «Informe» en la tarjeta del mes. Datos inventados.
console.error = () => {};
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const hoy = new Date().toISOString().slice(0, 10);
  const e = makeEnv({ movs: [{ id: 'g0', tipo: 'Gasto', categoria: 'Comida', importe: 20, fecha: hoy }, { id: 'i0', tipo: 'Ingreso', categoria: 'Nómina', importe: 1500, fecha: hoy }], version: { inicio: 0, inicioEd: 0, crear: 0 },
    cfg: { app: { categoriasGasto: [{ nombre: 'Comida' }], inicioWidgets: [{ t: 'asivas' }, { t: 'gastos' }, { t: 'ultimos' }, { t: 'meses' }] }, meta: { onboarded: true } } });
  await sleep(200);
  const A = e.w.__APP__, S = A.S, H = A.H, doc = e.doc, w = e.w;
  const ev = (el, tipo, x, y) => el.dispatchEvent(new w.MouseEvent(tipo, { bubbles: true, cancelable: true, clientX: x, clientY: y }));
  const orden = () => JSON.stringify(S.config.inicioWidgets.map((x) => x.t));
  const pzs = () => [...doc.querySelectorAll('#content .iw-p[data-iwi]')];
  const colocar = () => pzs().forEach((c, k) => { (c.firstElementChild || c).style.marginTop = '20px'; c.getBoundingClientRect = () => ({ top: k * 100, bottom: k * 100 + 80, height: 80, left: 0, right: 300, width: 300 }); });

  // --- colocación pura
  const c = [{ x: 0, y: 0, w: 300, h: 80, m: false }, { x: 0, y: 96, w: 145, h: 80, m: true }, { x: 155, y: 96, w: 145, h: 80, m: true }, { x: 0, y: 192, w: 300, h: 80, m: false }];
  const id = A.iwColocar(c, [0, 1, 2, 3], 16, 0, 145, 10), nu = A.iwColocar(c, [0, 3, 1, 2], 16, 0, 145, 10);
  ok(id[1].x === 0 && id[1].y === 96 && id[2].x === 155 && id[2].y === 96 && id[3].y === 192, 'iwColocar: el orden de ahora deja cada pieza donde está (las dos mitades en la misma fila)');
  ok(nu[3].y === 96 && nu[1].y === 192 && nu[2].y === 192 && nu[2].x === 155, 'iwColocar: si la de abajo sube, las dos mitades bajan juntas');
  ok(A.iwPuesto(c, 3, 150, 40, 300) === 0 && A.iwPuesto(c, 3, 150, 400, 300) === 3 && A.iwPuesto(c, 0, 100, 140, 300) === 1, 'iwPuesto: dónde cae según el centro (mitades por la x)');

  // --- las piezas llevan su envoltorio y no cambian de sitio
  ok(pzs().length === 4 && !doc.querySelector('.iw-e'), 'cada pieza va en su envoltorio y no hay modo editar');
  colocar();
  // --- mantener sin mover: se levanta, no cambia nada y no hay modo editar
  ev(pzs()[0], 'pointerdown', 10, 40); await sleep(250);
  ok(!pzs()[0].classList.contains('iw-alzada'), 'a los 250 ms todavía no se levanta');
  await sleep(200);
  ok(pzs()[0].classList.contains('iw-alzada') && !S.inicioEd && doc.documentElement.classList.contains('iw-levantando'), 'a los ~350 ms se levanta, sin entrar en el modo editar');
  ok(/translate\(0px,\s*0px\)/.test(pzs()[0].style.transform) && pzs().slice(1).every((x) => !x.style.transform), 'levantar no la mueve ni mueve a las demás');
  ev(doc, 'pointerup', 10, 40); await sleep(260);
  ok(!doc.querySelector('.iw-alzada') && !doc.documentElement.classList.contains('iw-levantando') && orden() === '["asivas","gastos","ultimos","meses"]', 'soltar sin mover lo deja todo igual y sin modo editar');

  // --- mantener, mover y soltar: ya está guardado
  colocar(); ev(pzs()[0], 'pointerdown', 10, 40); await sleep(420);
  ev(doc, 'pointermove', 10, 120); ev(doc, 'pointermove', 10, 280); await sleep(10);
  ok(pzs()[0].classList.contains('iw-alzada') && /translate\(0px,\s*240px\)/.test(pzs()[0].style.transform), 'sin soltar, la pieza sigue al dedo');
  ok(/translate\(0px,\s*-100px\)/.test(pzs()[1].style.transform) && /translate\(0px,\s*-100px\)/.test(pzs()[2].style.transform) && /translate\(0px,\s*0px\)/.test(pzs()[3].style.transform), 'las que quedan en medio se apartan hacia arriba y la de abajo no se mueve');
  ev(doc, 'pointerup', 10, 280); await sleep(400);
  ok(orden() === '["gastos","ultimos","asivas","meses"]' && !S.inicioEd, 'al soltar queda guardado el nuevo orden y no hay modo editar');
  ok(!doc.querySelector('.iw-alzada') && !doc.documentElement.classList.contains('iw-levantando') && pzs().every((x) => !x.style.transform), 'y no queda nada levantado ni desplazado');

  // --- el gesto cortado por el sistema no cambia nada
  colocar(); const antes = orden(); ev(pzs()[3], 'pointerdown', 10, 340); await sleep(420); ev(doc, 'pointermove', 10, 60); ev(doc, 'pointercancel', 10, 60); await sleep(260);
  ok(orden() === antes && !doc.querySelector('.iw-alzada'), 'si el sistema corta el gesto, el orden se queda como estaba');
  // --- moverse antes de tiempo es desplazar
  colocar(); ev(pzs()[2], 'pointerdown', 10, 240); ev(doc, 'pointermove', 10, 290); await sleep(420);
  ok(!pzs()[2].classList.contains('iw-alzada'), 'si el dedo se mueve antes de ~350 ms es desplazar: no levanta');
  ev(doc, 'pointerup', 10, 290); await sleep(20);
  // --- con una hoja abierta no se levanta
  H.openSheet && 0; H.onFab([]); await sleep(300);
  colocar(); ev(pzs()[1], 'pointerdown', 10, 140); await sleep(420);
  ok(!doc.querySelector('.iw-alzada'), 'con una hoja abierta no se levanta nada'); ev(doc, 'pointerup', 10, 140);
  // --- «Crear informe» en el +
  ok(/Crear informe/.test(doc.querySelector('#sheetHost').textContent), 'el + tiene «Crear informe»');
  const bi = doc.querySelector('#sheetHost .crear-inf'); ok(!!bi && /infVer\|m%3A\d{4}-\d{2}/.test(bi.getAttribute('data-click')), '«Crear informe» apunta al informe del mes de ahora (no al último cerrado)');
  if (bi) { bi.click(); await sleep(120); ok(/Informes/.test(doc.querySelector('#sheetHost').textContent) && /noviembre|diciembre|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre/i.test(doc.querySelector('#sheetHost').textContent), '«Crear informe» abre el informe del mes'); }
  H.closeSheet([]); await sleep(320);

  // --- cabecera con logo y fecha; el título para el lector sigue siendo «Inicio»
  H.goTab(['inicio']); await sleep(40);
  const tit = doc.querySelector('#pageTitle');
  ok(tit.querySelector('.tb-logo .marca-ico') && tit.textContent === 'Inicio' && /\d/.test(doc.querySelector('#pageSub').textContent), 'Inicio: logo de PalomApp en la cabecera, con la fecha debajo');
  H.goTab(['dinero']); await sleep(40);
  ok(!doc.querySelector('#pageTitle .tb-logo') && doc.querySelector('#pageTitle').textContent === 'Dinero', 'en las otras pantallas sigue el título de siempre');
  // --- aleteo: cada cierto tiempo, una vez, y solo si no hay nada encima
  w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); w.__logoTest = true; w.__logoMs = 60; H.goTab(['inicio']); await sleep(40); await sleep(120);
  ok(/vuela/.test(doc.querySelector('#pageTitle .tb-logo').className), 'el logo aletea (clase vuela) cuando toca');
  H.goTab(['dinero']); await sleep(200); w.__logoTest = false;

  // --- «Informe» en la tarjeta del mes
  H.goTab(['inicio']); await sleep(60);
  const hi = doc.querySelector('.hero2 .hero-inf'); ok(!!hi && /Informe de /.test(hi.textContent), 'la tarjeta del mes tiene «Informe de …»');
  if (hi) { hi.click(); await sleep(120); ok(/Informes/.test(doc.querySelector('#sheetHost').textContent), 'tocarlo abre el informe del mes'); }
  console.log(fails ? 'FAILED ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch((err) => { console.log(String(err && err.stack || err)); process.exit(1); });
