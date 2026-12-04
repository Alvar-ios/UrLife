// 4/12/2026 · docs/62 A5: estadísticas del grupo (dentro de «Más»). Datos inventados.
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
console.error = () => {};
(async () => {
  const pad = (n) => String(n).padStart(2, '0'), d = new Date(), hoy = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const e = makeEnv({ version: { juntos: 1 }, cfg: { app: { nombre: 'Lucía' }, meta: { onboarded: true } }, session: { user: { email: 'a@a.com', id: 'uYo' } } });
  await sleep(150);
  const A = e.w.__APP__, H = A.H, S = A.S, doc = e.doc, sh = () => doc.querySelector('#sheetHost').textContent;
  S.user = Object.assign({}, S.user, { id: 'uYo' });
  const m = (u, nm, x) => Object.assign({ user_id: u, nombre: nm, rol: 'miembro' }, x || {});
  const yo = m('uYo', 'Lucía', { rol: 'admin' });
  S.grupos = [
    { id: 'g1', nombre: 'Piso', tipo: 'grupo', alias: {}, soyAdmin: true, miembros: [yo, m('uA', 'Ana'), m('uB', 'Bea')] },
    { id: 'g2', nombre: 'Lucía y Marta', tipo: 'grupo', alias: {}, soyAdmin: true, miembros: [yo, m('sM', 'Marta', { sinCuenta: true })] },
    { id: 'g3', nombre: 'Viaje', tipo: 'grupo', alias: {}, soyAdmin: true, miembros: [yo] }];
  S.grupos.forEach((g) => { g.todos = g.miembros; });
  const c = (id, gid, imp, pag, rep, desc) => ({ id, grupoId: gid, tipo: 'Gasto', categoria: 'Otros', descripcion: desc, importe: imp, pagadoPor: pag, reparto: rep, modo: 'igual', fecha: hoy, createdAt: new Date().toISOString() });
  const mes = (n) => { const x = new Date(d.getFullYear(), d.getMonth() - n, 10); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-10'; };
  S.carpetas = [{ id: 't1', grupoId: 'g1', nombre: 'Escapada', createdAt: new Date().toISOString() }, { id: 't2', grupoId: 'g1', nombre: 'Cumple', createdAt: new Date().toISOString() }];
  S.compartidos = [Object.assign(c('k1', 'g1', 300, 'uYo', { uYo: 100, uA: 100, uB: 100 }, 'Compra'), { categoria: 'Supermercado', fecha: mes(0) }), Object.assign(c('k2', 'g1', 100, 'uA', { uYo: 50, uA: 50 }, 'Cena'), { categoria: 'Restaurantes', fecha: mes(1), carpetaId: 't1' }),
    Object.assign(c('k3', 'g1', 60, 'uA', { uYo: 20, uA: 20, uB: 20 }, 'Tarta'), { categoria: 'Restaurantes', fecha: mes(1), carpetaId: 't2' }), Object.assign(c('k4', 'g1', 40, 'uYo', { uYo: 20, uA: 20 }, 'Pago'), { tipo: 'Liquidación', fecha: mes(1) }), c('k5', 'g2', 20, 'uYo', { uYo: 10, sM: 10 }, 'Cena')];
  S.objetivos = []; S.aportes = [];
  S.db = Object.assign(S.db || {}, { grupos: (S.db && S.db.grupos) || { listar: async () => ({ grupos: [], miembros: [] }), invitaciones: async () => [] }, compartidos: (S.db && S.db.compartidos) || { suscribir: () => () => {} }, rpc: async () => null });
  S.db.grupos.invitaciones = async () => [];
  S.db.grupos.listar = async () => { throw new Error('sin red'); }; // la prueba no recarga los grupos: se quedan los de arriba
  const abrir = async (gid) => { H.grupoVer([gid]); await sleep(60); };
  H.grupoVer(['g1']); await sleep(60);
  H.grupoTab(['mas']); await sleep(20);
  ok(!!doc.querySelector('#sheetHost [data-click="grupoTab|stats"]'), 'en «Más» hay «Estadísticas del grupo»');
  H.grupoTab(['stats']); await sleep(30);
  const t = sh();
  ok(/460,00 €/.test(t) && /3 gastos/.test(t), 'total: 460 € en 3 gastos (la liquidación no cuenta como gasto)');
  ok(doc.querySelectorAll('#sheetHost .st-card').length >= 3, 'salen por mes, quién ha adelantado y categorías');
  ok(/Quién ha adelantado/.test(t) && /Tú/.test(t) && /Ana/.test(t) && /65 %/.test(t) && /35 %/.test(t), 'quién ha adelantado: Tú 65 % y Ana 35 %, en tono neutro');
  ok(!/👑|ganador|el que más/i.test(t), 'sin coronas ni juicios');
  ok(/Supermercado/.test(t) && /Restaurantes/.test(t), 'categorías más usadas');
  ok(/Planes y viajes/.test(t) && /Escapada/.test(t) && /El más caro: Escapada/.test(t), 'ranking de planes y el más caro');
  ok(doc.querySelectorAll('#sheetHost .jv-tabs button.active')[0].textContent.trim() === 'Más', 'sigue marcada la pestaña Más');
  H.grupoTab(['mas']); await sleep(20); ok(!doc.querySelector('#sheetHost .st-card'), 'el enlace «Más» vuelve');
  H.grupoVer(['g3']); await sleep(40); H.grupoTab(['stats']); await sleep(20); ok(!doc.querySelector('#sheetHost .st-big'), 'un grupo sin gastos no enseña números');
  console.log(fails ? 'FALLOS: ' + fails : 'Todo bien'); process.exit(fails ? 1 : 0);
})();
