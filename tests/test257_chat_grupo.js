// 4/12/2026 · docs/62 B6 fase 1: comentarios de un gasto y chat del grupo. Datos inventados.
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
console.error = () => {};
(async () => {
  const e = makeEnv({ version: { juntos: 1 }, cfg: { app: { nombre: 'Lucía' }, meta: { onboarded: true } }, session: { user: { email: 'a@a.com', id: 'uYo' } } });
  await sleep(150);
  const A = e.w.__APP__, H = A.H, S = A.S, doc = e.doc, sh = () => doc.querySelector('#sheetHost');
  S.user = Object.assign({}, S.user, { id: 'uYo' });
  const m = (u, nm, x) => Object.assign({ user_id: u, nombre: nm, rol: 'miembro' }, x || {});
  S.grupos = [{ id: 'g1', nombre: 'Piso', tipo: 'grupo', alias: {}, soyAdmin: true, miembros: [m('uYo', 'Lucía', { rol: 'admin' }), m('uA', 'Ana')] }];
  S.grupos.forEach((g) => { g.todos = g.miembros; });
  S.compartidos = [{ id: 'k1', grupoId: 'g1', tipo: 'Gasto', categoria: 'Otros', descripcion: 'Cena', importe: 40, pagadoPor: 'uA', reparto: { uYo: 20, uA: 20 }, modo: 'igual', fecha: '2026-11-20', createdAt: '2026-11-20T10:00:00Z' }];
  S.objetivos = []; S.aportes = []; S.carpetas = [];
  let nuevo = 0; const llamadas = []; let hay = true;
  const bd = [{ id: 'x1', autor: 'uA', texto: 'Era la cena del sábado', creado_en: '2026-11-21T10:00:00Z' }];
  S.db = Object.assign(S.db || {}, { grupos: { listar: async () => { throw new Error('x'); }, invitaciones: async () => [] }, compartidos: { suscribir: () => () => {} },
    rpc: async (n, a) => { llamadas.push(n); if (!hay) { const er = new Error('Could not find the function'); er.code = 'PGRST202'; throw er; }
      if (n === 'mensajes_grupo') return a.p_compartido ? bd.slice() : [];
      if (n === 'enviar_mensaje') { const r = { id: 'n' + (++nuevo), autor: 'uYo', texto: a.p_texto, creado_en: new Date().toISOString() }; if (a.p_compartido) bd.push(r); return [r]; }
      if (n === 'borrar_mensaje') return null; return null; } });
  // chat del grupo
  H.grupoVer(['g1']); await sleep(60); H.grupoTab(['mas']); await sleep(20);
  ok(!!doc.querySelector('[data-click="grupoTab|chat"]'), 'en «Más» sale «Chat del grupo»');
  H.grupoTab(['chat']); await sleep(120);
  ok(!!doc.querySelector('[data-msgbox="g1|chat"]') && /Aún no hay mensajes/.test(sh().textContent), 'el chat está vacío al principio');
  const inp = doc.querySelector('.msg-in'); inp.value = 'Hola, ¿pagamos la luz?'; await H.msgEnviar(['g1|chat']); await sleep(60);
  ok(/Hola, ¿pagamos la luz\?/.test(sh().textContent) && doc.querySelector('.msg-in').value === '', 'el mensaje sale en la lista y el campo se vacía');
  ok(!doc.querySelector('.msg-x'), 'ya no hay botón de borrar a la vista (evita toques sin querer)');
  await H.msgBorrar(['g1|chat', 'n1']); await sleep(40);
  ok(!/pagamos la luz/.test(sh().textContent) && llamadas.includes('borrar_mensaje'), 'al borrar, desaparece y se avisa al servidor');
  doc.querySelector('.msg-in').value = '   '; await H.msgEnviar(['g1|chat']); ok(llamadas.filter((x) => x === 'enviar_mensaje').length === 1, 'un mensaje en blanco no se envía');
  // comentarios del gasto
  H.closeSheet([]); await sleep(300);
  H.compAbrir(['k1']); await sleep(400);
  const caja = doc.querySelector('[data-msgbox="g1|k1"]');
  ok(!!caja, 'al abrir un gasto compartido hay «Comentarios»');
  await sleep(60);
  ok(/Era la cena del sábado/.test(doc.querySelector('[data-msgbox="g1|k1"]').textContent), 'se ve el comentario de Ana');
  doc.querySelector('[data-msgbox="g1|k1"] .msg-in').value = 'Vale, gracias'; await H.msgEnviar(['g1|k1']); await sleep(40);
  ok(/Vale, gracias/.test(doc.querySelector('[data-msgbox="g1|k1"]').textContent), 'mi comentario se añade');
  // sin las funciones en el servidor: no se enseña nada
  hay = false; S._msgs = {}; H.closeSheet([]); await sleep(300); H.grupoVer(['g1']); await sleep(60); H.grupoTab(['chat']); await sleep(150);
  const c2 = doc.querySelector('[data-msgbox="g1|chat"]'); ok(!c2 || (c2.textContent.trim() === ''), 'si el servidor aún no tiene las funciones, la caja queda vacía (sin errores)');
  // avisos con la app cerrada (lógica del servidor)
  const path = require('path'); const L = await import(path.join(__dirname, '..', 'supabase', 'functions', 'avisar', 'logica.js'));
  const mi = [{ user_id: 'uA', nombre: 'Ana' }, { user_id: 'uB', nombre: 'Bea' }, { user_id: 'uC', nombre: 'Carlos', baja: '2026-10-01' }];
  const dm = L.destinatariosMensaje({ autor: 'uA', compartido_id: null }, mi);
  ok(dm.length === 1 && dm[0].uid === 'uB' && dm[0].rol === 'mensaje', 'un mensaje avisa a los demás miembros activos, no a quien lo escribe ni a quien se fue');
  ok(L.destinatariosMensaje({ autor: 'uA', compartido_id: 'k1' }, mi)[0].rol === 'comentario', 'un comentario avisa como «comentario»');
  const ctx = { grupo: { nombre: 'Piso', tipo: 'grupo' }, nombres: { uA: 'Ana' } };
  ok(L.textoAviso(dm[0], 'es', ctx).texto === 'Ana ha escrito en Piso' && L.textoAviso({ rol: 'comentario', otro: 'uA' }, 'en', ctx).texto === 'Ana commented on an expense', 'los textos no llevan lo escrito (es y en)');
  ok(L.claveAviso({ evento: 'mensaje', grupo_id: 'g1', autor: 'uA', cubo: 'q5' }, dm[0], '2026-12-04') === 'ms:g1:uA:q5' && !('persona' in L.datosAviso({ grupo_id: 'g1' }, dm[0])), 'un solo aviso cada 15 min por persona y grupo; al tocarlo se abre el grupo');
  console.log(fails ? fails + ' FALLOS' : 'OK'); process.exit(fails ? 1 : 0);
})();
