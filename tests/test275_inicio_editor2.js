// 9/12/2026 (dueño): Inicio sin títulos en las piezas principales, «Añadir» arriba en Editar Inicio, tambaleo al entrar,
// papelera para soltar y quitar (con pregunta) y flechas de semana en «Tu semana». Datos inventados.
console.error = () => {};
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const hoy = new Date().toISOString().slice(0, 10);
  const e = makeEnv({ movs: [{ id: 'g0', tipo: 'Gasto', categoria: 'Comida', importe: 20, fecha: hoy }], version: { inicio: 0, inicioEd: 0 },
    cfg: { app: { categoriasGasto: [{ nombre: 'Comida' }], inicioWidgets: [{ t: 'asivas' }, { t: 'dias' }, { t: 'semana' }, { t: 'ultimos' }] }, meta: { onboarded: true } } });
  await sleep(200);
  const A = e.w.__APP__, S = A.S, H = A.H, doc = e.doc, cont = () => doc.querySelector('#content');
  // 1. sin títulos
  ok(!/Así vas/.test(cont().textContent) && !cont().querySelector('.asivas-cambiar') && !cont().querySelector('.dias-tit'), '«Así vas» y «Estos días» salen sin su título');
  // 3. Tu semana: flechas
  const etq = () => cont().querySelector('.iw-s-etq').textContent;
  ok(etq() === 'Esta semana' && cont().querySelector('[data-click="iwSemMover|1"]') && cont().querySelector('[data-click="iwSemMover|-1"]'), 'Tu semana: «Esta semana» con flechas a los lados');
  const dias0 = [...cont().querySelectorAll('.iw-sd b')].map((b) => b.textContent).join(',');
  H.iwSemMover([1]); await sleep(20);
  ok(etq() === 'La semana que viene' && [...cont().querySelectorAll('.iw-sd b')].map((b) => b.textContent).join(',') !== dias0 && !cont().querySelector('.iw-sd.hoy'), '→ pasa a la semana que viene (otros días, sin «hoy»)');
  ok(cont().querySelector('.iw-s.desde-der'), 'y los días entran deslizándose desde la derecha');
  H.iwSemMover([-1]); H.iwSemMover([-1]); await sleep(20);
  ok(etq() === 'La semana pasada', '← dos veces: la semana pasada');
  H.iwSemMover([-1]); await sleep(20);
  ok(/–/.test(etq()), 'más atrás: las fechas de la semana (' + etq() + ')');
  H.iwSemHoy([]); await sleep(20);
  ok(etq() === 'Esta semana' && cont().querySelector('.iw-sd.hoy'), 'tocar la etiqueta vuelve a esta semana');
  // 2. Editar Inicio: Añadir arriba, tambaleo, Cambiar en Así vas
  H.iwEditar([]); await sleep(20);
  const bar = cont().querySelector('.iw-e-bar');
  ok(bar && bar.querySelector('[data-click="iwAnadirIn"]') && !cont().querySelector('.iw-e-pie [data-click="iwAnadirIn"]'), '«Añadir» está arriba, en la barra fija (ya no abajo)');
  ok(doc.documentElement.classList.contains('iw-tambalea'), 'al entrar, las piezas se tambalean');
  await sleep(1100);
  ok(!doc.documentElement.classList.contains('iw-tambalea'), '…un momento y paran');
  ok(cont().querySelector('.iw-e [data-click="asiVasAbrir|-1"]'), '«Cambiar» de Así vas está en su caja del modo editar');
  // papelera: se enseña, se pregunta y se quita
  A.H.__papelera = 1; const P = e.w.document.getElementById('iwPapelera');
  ok(!P, 'la papelera no está hasta que arrastras');
  // simulamos lo que hace soltar encima de la papelera: pregunta…
  e.w.eval && 0;
  const ultimos = A.S.config.inicioWidgets.findIndex((x) => x.t === 'ultimos');
  H.iwQuitarIn && 0;
  // abrir la pregunta como al soltar en la papelera
  doc.querySelectorAll('#popupBackdrop').forEach((x) => x.remove());
  e.w.__APP__.H.iwQuitarConfirmar && 0;
  const pre = e.w.__APP__.iwPapeleraPreguntar; if (pre) pre(ultimos); await sleep(20);
  const pop = doc.querySelector('#popupBackdrop');
  ok(pop && /¿Quitar «Últimos movimientos» de Inicio\?/.test(pop.textContent) && pop.querySelector('[data-click="popupCerrar"]'), 'al soltar en la papelera pregunta antes de quitar');
  H.popupCerrar([]); await sleep(20);
  ok(A.S.config.inicioWidgets.some((x) => x.t === 'ultimos'), '«Cancelar» no quita nada');
  if (pre) pre(ultimos); await sleep(20);
  H.iwQuitarConfirmar([ultimos]); await sleep(30);
  ok(!A.S.config.inicioWidgets.some((x) => x.t === 'ultimos') && !doc.querySelector('#popupBackdrop'), '«Quitar» la quita de Inicio y cierra la pregunta');
  H.iwListo([]); await sleep(20);
  console.log(fails ? 'FAILED ' + fails : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})();
