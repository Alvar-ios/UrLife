// 15/12/2026 · «Invito yo» (feedback de Paloma): quien paga invita; cuenta entero en el total del viaje, al invitado no le toca nada
// y, con «Ocultar», en su app sale un regalo en vez del importe (lista, ficha, «¿De dónde sale?» y notificación). Datos inventados.
const { makeEnv, sleep } = require('./harness.js');
const path = require('path');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
console.error = () => {};
const hoy = new Date().toISOString().slice(0, 10);
function montar(yo) {
  const e = makeEnv({ version: { juntos: 0, apuntar: 0 }, cfg: { app: { nombre: yo === 'uYo' ? 'Álvaro' : 'Paloma' }, meta: { onboarded: true } } });
  return e;
}
(async () => {
  // --- quien paga ---
  let e = montar('uYo'); await sleep(80);
  let A = e.w.__APP__, H = A.H, S = A.S, sh = () => e.doc.querySelector('#sheetHost'), txt = () => sh().textContent.replace(/\s+/g, ' ');
  const m = (u, nm) => ({ user_id: u, nombre: nm, rol: 'miembro' }), creados = [];
  const prep = (yo) => {
    S.user = Object.assign({}, S.user, { id: yo });
    S.grupos = [{ id: 'g1', nombre: 'Nosotros', tipo: 'grupo', alias: {}, miembros: [m('uYo', 'Álvaro'), m('uP', 'Paloma')], todos: [m('uYo', 'Álvaro'), m('uP', 'Paloma')] }];
    S.objetivos = []; S.aportes = []; S.carpetas = [{ id: 't1', grupoId: 'g1', nombre: 'Hondarribia', icono: 'plane', desde: hoy, hasta: hoy, cerrada: null, createdAt: '2026-12-10T09:00:00Z' }];
    S.db = Object.assign(S.db || {}, { grupos: { listar: async () => { throw new Error('x'); }, invitaciones: async () => [] }, rpc: async () => [], carpetas: { suscribir: () => () => {}, editar: async () => ({}) },
      compartidos: Object.assign({}, S.db && S.db.compartidos, { crear: async (o) => { creados.push(JSON.parse(JSON.stringify(o))); return Object.assign({ id: 'n' + creados.length, creadoPor: yo, createdAt: new Date().toISOString() }, o); }, editar: async (id, o) => Object.assign({ id }, o) }) });
  };
  prep('uYo'); S.compartidos = [];
  // compartir rápido
  H.compRapido(['g:g1']); await sleep(20);
  ok(/Invito yo/.test(txt()), 'compartir un gasto: sale «Invito yo»');
  A.form().importe = '48,50'; A.form().desc = 'Comida'; H.crInvito([]); await sleep(10);
  ok(A.form().comp.modo === 'invito' && A.form().comp.incl.uP === true && !A.form().comp.incl.uYo, 'al tocarlo, invitas a Paloma (no a ti)');
  ok(/Invitas a Paloma · nadie te debe nada/.test(txt()) && /Ocultar el importe/.test(txt()), 'resumen «Invitas a Paloma» y «Ocultar el importe» marcado');
  await H.crGuardar([]); await sleep(30);
  const c1 = creados[0] || {};
  ok(c1.importe === 48.5 && c1.reparto && c1.reparto.uYo === 48.5 && !c1.reparto.uP && c1.modo === 'importe', 'se guarda entero para ti (48,50) y a Paloma 0: cuenta en el total, nadie debe');
  ok(c1.invitacion && c1.invitacion.para.join() === 'uP' && c1.invitacion.oculto === true, 'y con la invitación: para Paloma, importe oculto');
  // formulario completo
  creados.length = 0; H.compNuevoEn(['g1']); await sleep(30);
  H.compModo(['invito']); await sleep(10);
  ok(/Invito yo/.test(txt()) && /¿A quién invitas\?/.test(txt()), 'formulario completo: «Invito yo» y «¿A quién invitas?»');
  const r = A.calcReparto(A.form().comp, 30, [{ uid: 'uYo' }, { uid: 'uP' }]);
  ok(r.reparto.uYo === 30 && r.invitados.join() === 'uP', 'el reparto de una invitación es todo de quien paga');
  A.form().comp.incl.uP = false; const r2 = A.calcReparto(A.form().comp, 30, [{ uid: 'uYo' }, { uid: 'uP' }]);
  ok(r2.error === 'Marca a quién invitas', 'sin nadie marcado, avisa');
  // volver a abrirla: sigue siendo invitación
  S.compartidos = [{ id: 'cI', grupoId: 'g1', tipo: 'Gasto', categoria: 'Restaurantes y bares', descripcion: 'Comida', importe: 48.5, pagadoPor: 'uYo', reparto: { uYo: 48.5 }, modo: 'importe', invitacion: { para: ['uP'], oculto: true }, creadoPor: 'uYo', createdAt: '2026-12-11T10:00:00Z', fecha: hoy, carpetaId: 't1' },
    { id: 'cC', grupoId: 'g1', tipo: 'Gasto', categoria: 'Restaurantes y bares', descripcion: 'Cena', importe: 60, pagadoPor: 'uP', reparto: { uYo: 30, uP: 30 }, modo: 'igual', creadoPor: 'uP', createdAt: '2026-12-11T11:00:00Z', fecha: hoy, carpetaId: 't1' }];
  H.openMovForm(['c:cI']); await sleep(30);
  ok(A.form().comp.modo === 'invito' && A.form().comp.incl.uP && A.form().comp.ocultar === true, 'al volver a abrirla sigue siendo «Invito yo» con el importe oculto');
  ok(Math.abs(A.miSaldo('g1') + 30) < 0.001, 'la invitación no cambia los saldos: solo cuenta la cena (debes 30)');
  H.closeSheet && H.closeSheet([]);

  // --- la invitada ---
  e = montar('uP'); await sleep(80); A = e.w.__APP__; H = A.H; S = A.S; prep('uP');
  S.compartidos = [{ id: 'cI', grupoId: 'g1', tipo: 'Gasto', categoria: 'Restaurantes y bares', descripcion: 'Comida', importe: 48.5, pagadoPor: 'uYo', reparto: { uYo: 48.5 }, modo: 'importe', invitacion: { para: ['uP'], oculto: true }, creadoPor: 'uYo', createdAt: '2026-12-11T10:00:00Z', fecha: hoy, carpetaId: 't1' },
    { id: 'cC', grupoId: 'g1', tipo: 'Gasto', categoria: 'Restaurantes y bares', descripcion: 'Cena', importe: 60, pagadoPor: 'uP', reparto: { uYo: 30, uP: 30 }, modo: 'igual', creadoPor: 'uP', createdAt: '2026-12-11T11:00:00Z', fecha: hoy, carpetaId: 't1' }];
  H.grupoVer(['g1']); await sleep(40); H.temaVer(['t1']); await sleep(20);
  const fila = [...sh().querySelectorAll('.list .row')].find((x) => /Comida/.test(x.textContent));
  ok(fila && /Invitación/.test(fila.textContent) && !/48,50/.test(fila.textContent) && /te invita/.test(fila.textContent), 'Paloma ve «Comida · Invitación · te invita», sin 48,50 €');
  ok(/108,50/.test(txt()), 'el total del viaje es el de verdad para los dos (108,50 €)');
  H.compAbrir(['cI', 'g1']); await sleep(20);
  ok(/Álvaro te invitó/.test(txt()) && /Comida/.test(txt()) && !/48,50/.test(txt()), 'al abrirla: «Álvaro te invitó», sin importe y sin formulario');
  ok(Math.abs(A.miSaldo('g1') - 30) < 0.001, 'Paloma no debe nada por la invitación');
  // sin ocultar, la ve con importe
  S.compartidos[0].invitacion = { para: ['uP'], oculto: false }; H.grupoVer(['g1']); await sleep(30); H.temaVer(['t1']); await sleep(20);
  const fila2 = [...sh().querySelectorAll('.list .row')].find((x) => /Comida/.test(x.textContent));
  ok(fila2 && /48,50/.test(fila2.textContent), 'si no se oculta, Paloma ve el importe');

  // --- notificación ---
  const L = await import(path.join(__dirname, '..', 'supabase', 'functions', 'avisar', 'logica.js'));
  const ds = L.destinatariosCompartido({ tipo: 'Gasto', importe: 48.5, pagado_por: 'uYo', creado_por: 'uYo', reparto: { uYo: 48.5 }, invitacion: { para: ['uP'], oculto: true } }, [{ user_id: 'uYo' }, { user_id: 'uP' }], []);
  const d = ds.find((x) => x.uid === 'uP');
  const t = d && L.textoAviso(d, 'es', { grupo: { nombre: 'Nosotros', tipo: 'grupo' }, nombres: { uYo: 'Álvaro' }, gasto: { descripcion: 'Comida' } });
  ok(t && t.texto === 'Álvaro te ha invitado a Comida 🎁' && !/€/.test(t.texto), 'la notificación de Paloma: «Álvaro te ha invitado a Comida 🎁», sin importe');
  console.log(fails ? '\n' + fails + ' FALLOS' : '\nTODO OK'); process.exit(fails ? 1 : 0);
})();
