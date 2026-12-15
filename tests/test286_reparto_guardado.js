// 15/12/2026 (Paloma): un gasto compartido con reparto especial (importes o %) se respeta al volver a abrirlo; no vuelve a 50/50.
// Base de servidor simulado copiada de test59. Datos inventados.
// (origen: Confianza en Juntos (18/10/2026): «¿De dónde sale?» línea a línea y «Deshacer» al borrar un gasto o un pago compartido.
// Servidor simulado (como test55). Datos inventados.
const { makeEnv, sleep, click } = require('./harness.js');
const { JSDOM } = require('jsdom'), fs = require('fs'), path = require('path');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const HOY = new Date().toISOString().slice(0, 10);
const DB = {
  grupos: [{ id: 'g1', nombre: 'Piso', tipo: 'grupo', reparto: null, edicion: 'todos', created_at: '2026-10-01' },
    { id: 'g2', nombre: '', tipo: 'directo', reparto: null, edicion: 'todos', created_at: '2026-10-01' }],
  miembros: [{ grupo_id: 'g1', user_id: 'uA', nombre: 'Ana', rol: 'admin', created_at: '2026-10-01' }, { grupo_id: 'g1', user_id: 'uB', nombre: 'Bea', rol: 'miembro', created_at: '2026-10-02' },
    { grupo_id: 'g2', user_id: 'uA', nombre: 'Ana', rol: 'admin', created_at: '2026-10-01' }, { grupo_id: 'g2', user_id: 'uB', nombre: 'Bea', rol: 'miembro', created_at: '2026-10-01' }],
  sc: [],
  enl: [], comp: [], movs: { uA: {}, uB: {}, uC: {} },
};
let seq = 0; const LIST = []; const notifyComp = () => LIST.forEach((f) => f());
const err = (m) => { throw new Error(m); };
const activo = (g, u) => DB.miembros.some((m) => m.grupo_id === g && m.user_id === u && !m.baja);
const esPart = (g, id, ins) => DB.miembros.some((m) => m.grupo_id === g && m.user_id === id && (!m.baja || !ins)) ||
  DB.sc.some((i) => i.grupo_id === g && i.id === id && (!ins || (!i.baja && !i.reclamado_por)));
function validar(c, ins) {
  if (!esPart(c.grupoId, c.pagadoPor, ins)) err('pagador_no_valido');
  const ks = Object.keys(c.reparto || {}); let t = 0;
  ks.forEach((k) => { if (!esPart(c.grupoId, k, ins)) err('reparto_no_valido'); t += c.reparto[k]; });
  if (!ks.length || Math.abs(t - c.importe) > 0.01) err('reparto_no_cuadra');
}
function server(uid, sinMigracion) {
  const ver = (c) => !c.borrado && activo(c.grupoId, uid);
  return {
    grupos: {
      listar: async () => {
        const r = { grupos: DB.grupos.filter((g) => activo(g.id, uid)).map((g) => { const x = Object.assign({}, g); if (sinMigracion) delete x.edicion; return x; }), miembros: DB.miembros.filter((m) => activo(m.grupo_id, uid)).map((m) => Object.assign({}, m)) };
        if (!sinMigracion) r.sinCuenta = DB.sc.filter((i) => activo(i.grupo_id, uid) || i.reclamado_por === uid).map((i) => Object.assign({}, i));
        return r;
      },
      invitaciones: async () => [], renombrar: async () => [], miNombre: async () => [], reparto: async () => [{}], edicion: async () => [{}],
    },
    compartidos: {
      suscribir: (next) => { const f = () => next(DB.comp.filter(ver).map((c) => JSON.parse(JSON.stringify(c)))); LIST.push(f); setTimeout(f, 0); return () => {}; },
      crear: async (o) => { if (!activo(o.grupoId, uid)) err('row-level security'); const c = Object.assign({ id: 'c' + (++seq), creadoPor: uid, createdAt: new Date(Date.now() + seq).toISOString() }, JSON.parse(JSON.stringify(o))); validar(c, true); DB.comp.push(c); setTimeout(notifyComp, 5); return JSON.parse(JSON.stringify(c)); },
      editar: async () => err('no'), borrar: async (id) => { const c = DB.comp.find((x) => x.id === id); if (!c) err('no'); c.borrado = true; setTimeout(notifyComp, 5); return true; },
    },
    objetivos: { suscribir: (next) => { setTimeout(() => next([]), 0); return () => {}; } },
    aportes: { suscribir: (next) => { setTimeout(() => next([]), 0); return () => {}; } },
    rpc: async (fn, p) => {
      if (sinMigracion) err('Could not find the function public.' + fn + ' in the schema cache');
      if (fn === 'historial_grupo' || fn === 'historial_nuevos') return [];
      if (fn === 'recuperar_compartido') { const c = DB.comp.find((x) => x.id === p.p_id); if (!c || !activo(c.grupoId, uid)) err('no_autorizado'); if (!c.borrado) err('no_borrado'); c.borrado = false; setTimeout(notifyComp, 5); return null; }
      if (fn === 'crear_directo') { const g = DB.grupos.find((x) => x.tipo === 'directo' && activo(x.id, uid) && activo(x.id, p.p_user)); if (!g) err('no_es_amigo'); return g.id; }
      if (fn === 'enlace_sin_cuenta') { const t = 'SOY' + (++seq) + 'abcdefghijklmnopq'; DB.enl.push({ token: t, invitado_id: p.p_id }); return t; }
      if (fn === 'ver_enlace_sin_cuenta') { const e = DB.enl.find((x) => x.token === p.p_token), i = DB.sc.find((x) => x.id === e.invitado_id); return { valida: true, grupo: i.grupo_id, nombre_grupo: 'Piso', nombre: i.nombre, gastos: 1 }; }
      if (fn === 'reclamar_sin_cuenta') { const e = DB.enl.find((x) => x.token === p.p_token), i = DB.sc.find((x) => x.id === e.invitado_id);
        DB.miembros.push({ grupo_id: i.grupo_id, user_id: uid, nombre: i.nombre, rol: 'miembro', created_at: '2026-10-17' }); i.reclamado_por = uid; i.historial = p.p_historial; e.usado = true; setTimeout(notifyComp, 5); return i.grupo_id; }
      err('?' + fn);
    },
  };
}
function env(uid, opts) {
  opts = opts || {};
  const cfgApp = { categoriasGasto: [{ nombre: 'Restaurantes' }] };
  if (opts.cuentas) cfgApp.cuentas = opts.cuentas;
  const e = makeEnv({ url: opts.url || 'https://urlife-zeta.vercel.app/', cfg: { app: cfgApp, meta: { onboarded: true } }, session: { user: { email: uid + '@ejemplo.com', id: uid } }, pre: (w) => {
    w.history.replaceState = () => {};
    const ls = {}; Object.defineProperty(w, 'localStorage', { value: { getItem: (k) => (ls[k] == null ? null : ls[k]), setItem: (k, v) => { ls[k] = String(v); }, removeItem: (k) => { delete ls[k]; } }, configurable: true });
  } });
  const orig = e.w.Data, st = DB.movs[uid] || {}, s = server(uid, opts.sinMigracion);
  e.w.Data = { doc: orig.doc, grupos: s.grupos, compartidos: s.compartidos, objetivos: s.objetivos, aportes: s.aportes, rpc: s.rpc, uid: () => uid,
    collection: (n) => (n !== 'movimientos' ? orig.collection(n) : ({ onSnapshot: (cb) => { setTimeout(() => cb({ docs: Object.entries(st).map(([id, v]) => ({ id, data: () => v })) }), 0); return () => {}; },
      add: async (d) => { const k = 'n' + (++seq); st[k] = d; return { id: k }; }, doc: (id) => ({ id: id || 'n' + (++seq), set: async () => {}, delete: async () => {} }) })) };
  return e;
}
const sh = (e) => e.doc.querySelector('#sheetHost').textContent.replace(/\s+/g, ' ');
const toastTxt = (e) => (e.doc.querySelector('#toast') || {}).textContent || '';
const clicks = (e, pre) => [...e.doc.querySelectorAll('[data-click^="' + pre + '"]')].map((x) => decodeURIComponent(x.getAttribute('data-click')));




(async () => {
  DB.grupos[0].reparto = { uA: 50, uB: 50 };
  DB.comp.push({ id: 'cX', grupoId: 'g1', fecha: HOY, tipo: 'Gasto', categoria: 'Restaurantes', descripcion: 'Cena', importe: 60, pagadoPor: 'uA', reparto: { uA: 40, uB: 20 }, modo: 'importe', creadoPor: 'uA', createdAt: '2026-10-17T10:00:00Z' });
  DB.comp.push({ id: 'cP', grupoId: 'g1', fecha: HOY, tipo: 'Gasto', categoria: 'Restaurantes', descripcion: 'Taxi', importe: 50, pagadoPor: 'uA', reparto: { uA: 35, uB: 15 }, modo: 'porcentaje', creadoPor: 'uA', createdAt: '2026-10-17T10:00:00Z' });
  for (const ver of [0, 1]) {
    const a = env('uA', {}); await sleep(250); const A = a.w.__APP__;
    A.S.verAnterior.apuntar = ver; A.S.verAnterior.importe = ver;
    A.H.openMovForm(['c:cX']); await sleep(60);
    const imp = a.doc.querySelector('#fImporte'); if (imp && !imp.value) imp.value = '60';
    A.H.onImporteInput([]); if (A.tecSync) A.tecSync(); await sleep(10);
    let F = A.form();
    ok(F.comp.modo === 'importe' && Number(F.comp.vals.uA) === 40 && Number(F.comp.vals.uB) === 20, 'v' + ver + ' · al abrir un gasto «Por importe» (40/20) el reparto se queda como estaba');
    const r = A.calcReparto(F.comp, 60, [{ uid: 'uA' }, { uid: 'uB' }]);
    ok(r.reparto && r.reparto.uA === 40 && r.reparto.uB === 20, 'v' + ver + ' · al guardar sin tocar nada se guarda 40/20');
    if (A.form().tec) { A.form().tec.txt = '90'; A.tecSync(); } else { a.doc.querySelector('#fImporte').value = '90'; A.H.onImporteInput([]); }
    await sleep(10); F = A.form();
    ok(Number(F.comp.vals.uA) === 60 && Number(F.comp.vals.uB) === 30, 'v' + ver + ' · si cambias el total a 90, el reparto sigue la proporción (60/30)');
    A.H.openMovForm(['c:cP']); await sleep(60); A.H.onImporteInput([]); F = A.form();
    ok(F.comp.modo === 'porcentaje' && Number(F.comp.vals.uA) === 70 && Number(F.comp.vals.uB) === 30, 'v' + ver + ' · un gasto «Por %» (70/30) también se respeta');
  }
  console.log(fails ? '\n' + fails + ' FALLOS' : '\nTODO OK'); process.exit(fails ? 1 : 0);
})();
