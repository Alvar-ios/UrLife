// 6/12/2026 · «Tu año» nuevo (docs/64): quiz, adivina el %, rasca y descubre, reto, tarjeta final; nada de importes ni nombres
console.error = () => {};
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const Y = new Date().getFullYear(), movs = [];
  for (let i = 0; i < 40; i++) { const d = String(Y) + '-' + String(1 + (i % 6)).padStart(2, '0') + '-' + String(3 + (i % 20)).padStart(2, '0');
    movs.push({ id: 'g' + i, tipo: 'Gasto', categoria: i % 3 ? 'Supermercado' : i % 2 ? 'Restaurantes' : 'Ocio', descripcion: i < 8 ? 'Mercadona' : 'Cena con Juan', importe: i < 20 ? 4.5 + i : 12345.67 + i, fecha: d }); }
  movs.push({ id: 'n1', tipo: 'Ingreso', categoria: 'Nómina', importe: 98765.43, fecha: Y + '-01-01' }, { id: 'a1', tipo: 'Ahorro', categoria: 'Fondo', importe: 40000, fecha: Y + '-01-02' });
  const e = makeEnv({ cfg: { app: { categoriasGasto: [{ nombre: 'Supermercado' }, { nombre: 'Restaurantes' }, { nombre: 'Ocio' }], ingresos: ['Nómina'] }, meta: { onboarded: true } }, movs, version: { tuAnio: 0 } });
  await sleep(150);
  const A = e.w.__APP__, H = A.H, doc = e.doc, S = A.S;
  const d0 = new Date(), enFecha = d0.getMonth() === 11 || (d0.getMonth() === 0 && d0.getDate() <= 15), html0 = A.taInicioHtml();
  ok(enFecha ? /Tu \d{4} en PalomApp/.test(html0) : html0 === '', 'tarjeta de Inicio: ' + (enFecha ? 'sale en diciembre' : 'solo en diciembre/enero'));
  H.tuAnioAbrir([]); await sleep(40);
  ok(A.taInicioHtml() === '', 'al abrir «Tu año», la tarjeta de Inicio desaparece');
  const sl = S._ta.slides, ks = sl.map((s) => s.k);
  ok(ks[0] === 'intro' && ks[ks.length - 1] === 'fin', 'empieza y acaba (' + ks.join(',') + ')');
  ok(['quiz', 'mes', 'pers', 'reto'].every((k) => ks.includes(k)), 'salen quiz, adivina el %, personalidad y reto');
  const ir = (k) => { while (S._ta && S._ta.slides[S._ta.i].k !== k) H.taIr([1]); };
  ir('quiz'); ok(doc.querySelectorAll('.ta-op').length >= 2 && /número 1/.test(doc.querySelector('#tuAnio').textContent), 'el quiz pregunta y da opciones');
  ok(doc.querySelector('.ta-comp').disabled, 'sin jugar no se puede compartir');
  const bien = sl.find((s) => s.k === 'quiz').ok; H.taQuiz([bien]); await sleep(20);
  ok(/Exacto/.test(doc.querySelector('#tuAnio').textContent) && !doc.querySelector('.ta-comp').disabled, 'acertar: lo dice y deja compartir');
  ir('mes'); ok(!!doc.querySelector('.ta-rango'), 'sale la barra para adivinar el %');
  H.taMm([], { value: '35' }); ok(/35 %/.test(doc.querySelector('#taMmV').textContent), 'la barra cambia el número sin repintar'); H.taMmOk([]); await sleep(20);
  ok(/Tu apuesta: 35 %/.test(doc.querySelector('#tuAnio').textContent) && /Tu mes más caro/.test(doc.querySelector('#tuAnio').textContent), 'comprobar enseña el % real');
  ir('pers'); ok(!!doc.querySelector('.ta-rasca') && !!doc.querySelector('[data-click="taRasca"]'), 'rasca y descubre (con botón «Destapar»)');
  H.taRasca([]); await sleep(20); ok(!doc.querySelector('.ta-rasca') && !doc.querySelector('.ta-comp').disabled, 'al destapar sale la personalidad y se puede compartir');
  ir('reto'); ok(doc.querySelectorAll('.ta-op').length === 3, 'tres retos para elegir');
  H.taReto([0]); await sleep(40); ok(!!(S.config || {}) && /Reto aceptado/.test(doc.querySelector('#tuAnio').textContent), 'elegir un reto lo acepta');
  await sleep(300); ok(/retoAnio/.test(JSON.stringify(e.store)), 'el reto queda guardado en la configuración');
  const todo = sl.map((s) => [s.kick, s.big, s.txt, (s.lineas || []).join(' '), s.rev ? JSON.stringify(s.rev({ resp: 0, val: 30 })) : ''].join(' ')).join(' | ');
  ok(!/12\.?345|98\.?765|40\.?000|€/.test(todo), 'ninguna historia lleva importes ni «€»');
  ok(!/Juan/.test(todo), 'ningún nombre de persona');
  ir('fin'); ok((sl[sl.length - 1].lineas || []).length >= 1 && !doc.querySelector('.ta-comp').disabled, 'la tarjeta final lleva sus datos y se puede compartir');
  H.taCerrar([]); await sleep(10);
  // versión anterior
  H.tuAnioAntes([]); await sleep(40); ok(S._ta && !S._ta.slides.some((s) => s.k === 'quiz'), '«Antes» abre las historias de siempre'); H.taCerrar([]);
  ok(!(S.verAnterior || {}).tuAnio, 'al cerrar vuelve a la nueva');
  // tarjeta de Inicio: solo en diciembre / primera quincena de enero
  console.log(fails ? 'FALLOS: ' + fails : 'Todo bien'); process.exit(fails ? 1 : 0);
})();
