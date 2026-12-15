// 15/12/2026 (feedback de Paloma): en un viaje, «En qué se fue» se toca por categoría y la lista se queda con esos gastos;
// en Saldos, «Todo | Por planes» (cada plan y lo de fuera de planes); la foto del plan ocupa toda la cabecera. Datos inventados.
const { makeEnv, sleep } = require('./harness.js');
const fs = require('fs'), path = require('path');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
console.error = () => {};
const d = new Date(), iso = (x) => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
const mas = (n) => { const x = new Date(d); x.setDate(x.getDate() + n); return iso(x); };
(async () => {
  const e = makeEnv({ version: { juntos: 0 }, cfg: { app: { nombre: 'Lucía' }, meta: { onboarded: true } } });
  await sleep(80);
  const A = e.w.__APP__, H = A.H, S = A.S, sh = () => e.doc.querySelector('#sheetHost'), txt = () => sh().textContent.replace(/\s+/g, ' ');
  S.user = Object.assign({}, S.user, { id: 'uYo' });
  const m = (u, nm) => ({ user_id: u, nombre: nm, rol: 'miembro' });
  S.grupos = [{ id: 'g1', nombre: 'Amigas', tipo: 'grupo', alias: {}, miembros: [m('uYo', 'Lucía'), m('uA', 'Ana')], todos: [m('uYo', 'Lucía'), m('uA', 'Ana')] }];
  const c = (id, cat, imp, pag, rep, tid, tipo) => ({ id, grupoId: 'g1', tipo: tipo || 'Gasto', categoria: cat, descripcion: id, importe: imp, pagadoPor: pag, reparto: rep, modo: 'igual', creadoPor: pag, createdAt: '2026-10-01T10:00:00Z', fecha: mas(-1), carpetaId: tid || null });
  S.compartidos = [
    c('Cena', 'Restaurantes y bares', 60, 'uYo', { uYo: 30, uA: 30 }, 't1'), c('Tapas', 'Restaurantes y bares', 20, 'uA', { uYo: 10, uA: 10 }, 't1'),
    c('Tren', 'Transporte', 40, 'uA', { uYo: 20, uA: 20 }, 't1'), c('Luz', 'Suministros', 30, 'uYo', { uYo: 15, uA: 15 }, null),
    c('Pago', 'Liquidación', 5, 'uA', { uYo: 5 }, null, 'Liquidación')];
  S.objetivos = []; S.aportes = [];
  S.carpetas = [{ id: 't1', grupoId: 'g1', nombre: 'Roma', icono: 'plane', desde: mas(-3), hasta: mas(-1), cerrada: null, createdAt: '2026-10-01T09:00:00Z' }];
  S.db = Object.assign(S.db || {}, { grupos: { listar: async () => { throw new Error('sin conexión (prueba)'); }, invitaciones: async () => [] }, rpc: async () => [], carpetas: { suscribir: () => () => {}, editar: async () => ({}) } });

  // 1. «En qué se fue»: tocar una categoría filtra la lista
  H.grupoVer(['g1']); await sleep(40); H.temaVer(['t1']); await sleep(20);
  const bs = [...sh().querySelectorAll('.tema-cat-b')];
  ok(bs.length === 2 && /Restaurantes y bares/.test(bs[0].textContent), '«En qué se fue»: cada categoría es un botón');
  ok(sh().querySelectorAll('.tema-hero ~ .list .row, .list .row').length >= 3, 'sin elegir, salen los 3 gastos del viaje');
  H.temaCatVer(['t1', 'Transporte']); await sleep(20);
  const filas = () => [...sh().querySelectorAll('.list .row')].map((r) => r.textContent);
  ok(filas().length === 1 && /Tren/.test(filas()[0]), 'al tocar «Transporte» solo queda el tren');
  ok(/Transporte · 1 gasto · 40,00/.test(txt()) && /Ver todos/.test(txt()), 'arriba de la lista: categoría, número de gastos, total y «Ver todos»');
  ok(sh().querySelector('.tema-cat-b.on') && sh().querySelector('.tema-cat-b.on').getAttribute('aria-pressed') === 'true', 'la categoría elegida queda marcada');
  H.temaCatVer(['t1', 'Transporte']); await sleep(20);
  ok(filas().length === 3 && !sh().querySelector('#temaCatFiltro'), 'tocarla otra vez (o «Ver todos») vuelve a todos');
  H.temaCatVer(['t1', 'Restaurantes y bares']); H.temaVer(['']); H.temaVer(['t1']); await sleep(20);
  ok(filas().length === 3, 'al salir y volver a entrar en el viaje, sin filtro');

  // 2. Saldos: «Todo | Por planes»
  H.temaVer(['']); H.grupoTab(['saldos']); await sleep(20);
  ok(sh().querySelector('.jv-sal-ver') && /Todo/.test(sh().querySelector('.jv-sal-ver').textContent) && /Por planes/.test(sh().querySelector('.jv-sal-ver').textContent), 'Saldos: selector «Todo | Por planes»');
  // todo: Lucía pagó 60+30 = 90, le toca 30+10+20+15 = 75, recibió 5 → +10
  ok(/Tú\s*\+10,00/.test(txt()), 'Todo: tu saldo de verdad (+10 €, con el pago incluido)');
  H.saldosVer(['planes']); await sleep(20);
  const bloques = [...sh().querySelectorAll('.jv-plan-sal')].map((b) => b.textContent.replace(/\s+/g, ' '));
  ok(bloques.length === 2 && /Roma/.test(bloques[0]) && /Fuera de planes/.test(bloques[1]), 'Por planes: un bloque por plan y «Fuera de planes»');
  // Roma: Lucía pagó 60, le toca 30+10+20 = 60 → en paz; Ana pagó 60, le toca 60 → en paz
  ok(/Aquí estáis en paz/.test(bloques[0]) && /120,00/.test(bloques[0]), 'Roma: 120 € gastados y en paz');
  ok(/Tú\s*\+15,00/.test(bloques[1]) && /Ana\s*−15,00/.test(bloques[1]), 'Fuera de planes: la luz (+15 tú, −15 Ana); el pago no cuenta en ningún plan');
  H.saldosPlanVer(['t1']); await sleep(20);
  ok(sh().querySelector('.tema-hero h3') && /Roma/.test(sh().querySelector('.tema-hero h3').textContent), 'tocar el plan abre el viaje');
  // sin planes con gastos no sale el selector
  S.compartidos.forEach((x) => { x.carpetaId = null; }); H.temaVer(['']); H.grupoTab(['saldos']); await sleep(20);
  ok(!sh().querySelector('.jv-sal-ver'), 'sin planes con gastos no sale el selector');

  // 3. foto del plan a toda la cabecera
  const css = fs.readFileSync(path.join(__dirname, '..', 'look.css'), 'utf8');
  ok(/\.tema-portada img \{ position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover/.test(css), 'la foto del plan va por encima de todo el recuadro (no media foto)');
  console.log(fails ? '\n' + fails + ' FALLOS' : '\nTODO OK'); process.exit(fails ? 1 : 0);
})();
