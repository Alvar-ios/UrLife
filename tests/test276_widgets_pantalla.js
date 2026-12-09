// 9/12/2026 (dueño) · Widgets de la pantalla del móvil: la app deja en «extra» la foto de En qué gastas, Últimos movimientos,
// Juntos, Tu semana e Inversiones; con «Ocultar cifras» no sale ninguna cifra; cada widget abre su pantalla. Lado nativo simulado.
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const hoyISO = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
(async () => {
  const hoy = hoyISO(), L = { guardar: [], abrir: '', oyente: null };
  const pre = (w) => { w.__nativo = { android: true, widgets: { guardar: async (x) => { L.guardar.push(JSON.parse(JSON.stringify(x))); }, abrirCon: async () => { const q = L.abrir; L.abrir = ''; return q; }, alAbrir: (fn) => { L.oyente = fn; } } }; };
  const movs = [
    { id: 'i1', tipo: 'Ingreso', categoria: 'Nómina', importe: 1500, fecha: hoy, descripcion: 'Nómina' },
    { id: 'g1', tipo: 'Gasto', categoria: 'Supermercado', importe: 123.45, fecha: hoy, descripcion: 'Compra grande' },
    { id: 'g2', tipo: 'Gasto', categoria: 'Restaurantes y bares', importe: 40, fecha: hoy, descripcion: 'Cena' },
  ];
  const e = makeEnv({ version: { tu: 1, agenda: 0, crear: 1, importe: 0 }, pre, movs,
    cfg: { app: { compararVersiones: false, categoriasGasto: [{ nombre: 'Supermercado' }, { nombre: 'Restaurantes y bares' }, { nombre: 'Otros' }], ingresos: ['Nómina'] }, meta: { onboarded: true } } });
  const A = e.w.__APP__; await A.main(); await sleep(1600);
  const ult = () => L.guardar[L.guardar.length - 1] || {}, foto = () => { try { return JSON.parse(ult().extra || 'null'); } catch (er) { return null; } };
  let F = foto();
  ok(F && F.v === 1 && F.oculto === false, 'la app deja la foto de los widgets junto al resumen de siempre');
  ok(F && F.gastos && F.gastos.cats.length === 2 && F.gastos.cats[0].n === 'Supermercado' && /^#[0-9A-F]{6}$/.test(F.gastos.cats[0].c) && Math.abs(F.gastos.cats[0].p + F.gastos.cats[1].p - 1) < 0.01 && /163,45/.test(F.gastos.total), 'En qué gastas: categorías ordenadas, color #RRGGBB, partes que suman 1 y total (' + (F && F.gastos && F.gastos.total) + ')');
  ok(F && F.ultimos && F.ultimos.length === 3 && F.ultimos.some((x) => x.ing && /^\+/.test(x.imp)) && F.ultimos.every((x) => x.f === 'Hoy' && x.ic), 'Últimos movimientos: con fecha «Hoy», su icono y los ingresos con +');
  ok(F && F.semana && F.semana.dias.length === 7 && F.semana.dias.filter((d) => d.hoy).length === 1 && /–/.test(F.semana.etq), 'Tu semana: 7 días, uno es hoy, y la etiqueta de fechas');
  ok(F && !F.inv, 'sin inversiones no hay foto de Inversiones');
  // cifras ocultas: ninguna cifra en la foto (los números de los días de la semana y las partes del anillo sí)
  A.H.ocultarCifras([]); await sleep(1400); F = foto();
  const sinCifras = (o) => JSON.stringify(o || {}).match(/\d[\d.]*,\d\d/g);
  ok(F && F.oculto === true && F.gastos.total === '•••' && F.gastos.cats.every((c) => c.v === '•••') && F.ultimos.every((x) => x.imp === '•••') && !sinCifras(F), 'con «Ocultar cifras» la foto no lleva ninguna cifra en euros');
  A.H.ocultarCifras([]); await sleep(1400);
  // cada widget abre su pantalla
  const abre = async (q) => { L.abrir = q; L.oyente && L.oyente(); await sleep(60); };
  await abre('gastos'); ok(A.S.tab === 'movimientos' && A.S.movVista === 'resumen', '«En qué gastas» abre el resumen de Movimientos');
  await abre('ultimos'); ok(A.S.tab === 'movimientos' && A.S.movVista === 'lista', '«Últimos movimientos» abre la lista');
  await abre('juntos'); ok(A.S.tab === 'juntos', '«Juntos» abre Juntos');
  await abre('semana'); ok(A.S.tab === 'inicio' && A.S.inicioVista === 'calendario', '«Tu semana» abre el calendario');
  await abre('inv'); ok(A.S.tab === 'dinero', '«Inversiones» abre Dinero');
  // al cerrar sesión no queda nada
  e.w.Auth._f.forEach((f) => f(null)); await sleep(1300);
  ok(ult().sesion === false && !('extra' in ult()), 'al cerrar sesión se manda {sesion:false} sin foto (el móvil lo borra todo)');
  // Inversiones: los 4 periodos ya calculados, con su línea en puntos de 0 a 1
  {
    const iso = (d) => { const p = (n) => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
    const f0 = iso(new Date(Date.now() - 400 * 864e5)), serie = []; for (let d = new Date(f0 + 'T00:00:00'), k = 0; d <= new Date(); d.setDate(d.getDate() + 1), k++) serie.push([iso(d), 100 + k * 0.05]);
    const L2 = { guardar: [] };
    const pre2 = (w) => { w.__nativo = { android: true, widgets: { guardar: async (x) => { L2.guardar.push(JSON.parse(JSON.stringify(x))); }, abrirCon: async () => '', alAbrir: () => {} } }; };
    const e2 = makeEnv({ version: { inversiones: 0, dinero: 0 }, pre: pre2, movs: [{ id: 'v1', tipo: 'Inversión', categoria: 'Fondo A', activoId: 'a1', participaciones: 10, importe: 1000, fecha: f0 }],
      cfg: { app: { compararVersiones: false, categoriasGasto: [{ nombre: 'Otros' }] }, meta: { onboarded: true } } });
    const A2 = e2.w.__APP__; await A2.main(); await sleep(900);
    A2.S.historico = { ts: Date.now(), clave: 'a1|' + f0, series: { a1: serie } }; A2.S.valoracion = { ts: Date.now(), valores: { a1: { cierre_eur: serie[serie.length - 1][1] } } };
    A2.render(); await sleep(1400);
    const F2 = JSON.parse((L2.guardar[L2.guardar.length - 1] || {}).extra || '{}'), P = (F2.inv || {}).per || {};
    ok(['1s', '1m', '6m', '1a'].every((k) => P[k] && /^[+−][\d.,]+ %$/.test(P[k].pct) && /€/.test(P[k].eur) && P[k].pts.length >= 3 && P[k].pts.every((v) => v >= 0 && v <= 1)), 'Inversiones: semana, mes, 6 meses y año, cada uno con % , € y su línea de 0 a 1');
    ok(P['1a'] && P['1a'].bienPct === true && P['1a'].l === 'Año' && /€/.test(F2.inv.valor), 'subiendo, el año va en verde y lleva el valor de hoy (' + (P['1a'] && P['1a'].pct) + ')');
  }
  console.log(fails ? 'FAILED ' + fails : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})();
