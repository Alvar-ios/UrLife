// Capa de datos inventada para las capturas (tests/capturas). Nada de datos reales. Sustituye a data-layer.js.
(function () {
  var hoy = new Date(), iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var dia = function (n) { var d = new Date(hoy); d.setDate(d.getDate() + n); return iso(d); };
  var YO = 'u-yo', ALF = 'u-alf', ANA = ALF, LEO = 'u-leo', SER = 'u-ser', G1 = 'g-piso', G2 = 'g-pareja', G3 = 'g-lisboa';
  var movs = {}, n = 0, add = function (o) { movs['m' + (++n)] = Object.assign({ metodoPago: 'Tarjeta', creadoEn: Date.now() - n * 1000 }, o); };
  var md = function (mAtras, d) { var x = new Date(hoy.getFullYear(), hoy.getMonth() - mAtras, d, 12); return iso(x); };
  var GASTOS = [['Supermercado', 62.4, 2, 'Mercadona'], ['Restaurantes', 2.4, 3, 'Café'], ['Transporte', 40, 3, 'Abono transporte'], ['Suscripciones', 9.99, 4, 'Spotify'], ['Supermercado', 38.9, 5, 'Fruta y verdura'], ['Restaurantes', 34, 6, 'Cena con Ana'], ['Ocio', 24, 7, 'Cine'], ['Restaurantes', 2.4, 8, 'Café'], ['Salud', 12.5, 9, 'Farmacia'],
    ['Supermercado', 55.2, 12, 'Compra semanal'], ['Ropa', 39.95, 14, 'Zapatillas'], ['Restaurantes', 18, 16, 'Brunch'], ['Ocio', 30, 19, 'Concierto'], ['Supermercado', 47.1, 21, 'Compra semanal'], ['Transporte', 22, 24, 'Gasolina'], ['Restaurantes', 26, 27, 'Pizza']];
  for (var m = 3; m >= 0; m--) {
    add({ tipo: 'Ingreso', categoria: 'Nómina', importe: 1650, fecha: md(m, 1), descripcion: 'Nómina' });
    add({ tipo: 'Factura', categoria: 'Luz', importe: 48.3 + m, fecha: md(m, 4), descripcion: 'Luz' });
    add({ tipo: 'Ahorro', categoria: 'Viaje a Japón', importe: 200, fecha: md(m, 2), descripcion: '' });
    add({ tipo: 'Ahorro', categoria: 'Colchón', importe: 150, fecha: md(m, 3), descripcion: '' });
    add({ tipo: 'Deuda', categoria: 'Préstamo del coche', importe: 250, fecha: md(m, 5), descripcion: '' });
    GASTOS.forEach(function (g) { if (m === 0 && g[2] > hoy.getDate()) return; add({ tipo: 'Gasto', categoria: g[0], importe: +(g[1] * (m ? (0.9 + (m * 7 + g[2]) % 5 / 20) : 1)).toFixed(2), fecha: md(m, g[2]), descripcion: g[3] }); });
  }
  var f0inv = iso(new Date(hoy.getFullYear() - 1, hoy.getMonth(), 1));
  [['a1', 'Fondo indexado mundial', 30, 3000, 'Fondos'], ['a2', 'Bitcoin', 0.01, 600, 'Cripto'], ['a3', 'Acciones España', 40, 1200, 'Acciones']].forEach(function (x, i) { movs['iv' + i] = { tipo: 'Inversión', categoria: x[1], activoId: x[0], participaciones: x[2], importe: x[3], fecha: f0inv, tipoActivo: x[4], descripcion: '', creadoEn: Date.now() - 9e9 }; });
  var tareas = {
    t1: { nombre: 'Reservar el hotel de Lisboa', estado: 'Pendiente', prioridad: 'Alta', fechaLimite: dia(0), categoria: 'Viaje' },
    t2: { nombre: 'Regalo de cumple de Leo', estado: 'Pendiente', prioridad: 'Media', fechaLimite: dia(2) },
    t3: { nombre: 'Pagar la comunidad', estado: 'Pendiente', prioridad: 'Media', fechaLimite: dia(3) },
    t4: { nombre: 'Llamar al seguro', estado: 'Completado', prioridad: 'Media', fechaLimite: dia(-1) },
  };
  var cfg = { app: { nombre: 'Pati', onboarded: true, novedadesVistas: '9999-12-31', compararVersiones: false, informes: { on: true, vistos: ['9999'] },
    cuentas: [{ id: 'c1', nombre: 'Cuenta nómina', banco: 'santander', saldo: 2430.55, saldoFecha: md(0, 1), principal: true }, { id: 'c2', nombre: 'Ahorro', banco: 'myinvestor', saldo: 5200, saldoFecha: md(0, 1) }],
    ahorro: [{ id: 'mt1', nombre: 'Viaje a Japón', objetivo: 3000, fechaObjetivo: dia(240), previo: 1200, emoji: 'plane' }, { id: 'mt2', nombre: 'Colchón', objetivo: 5000, previo: 2300 }],
    deudas: [{ nombre: 'Préstamo del coche', objetivo: 9000, previo: 3000, cuotaMes: 250 }],
    categoriasGasto: [{ nombre: 'Supermercado', presupuesto: 300 }, { nombre: 'Restaurantes', presupuesto: 150 }, { nombre: 'Transporte' }, { nombre: 'Ocio', presupuesto: 80 }, { nombre: 'Hogar' }, { nombre: 'Suscripciones' }, { nombre: 'Salud' }, { nombre: 'Ropa' }] },
    meta: { onboarded: true } };
  var grupos = [{ id: G2, nombre: '', tipo: 'directo', edicion: 'todos', created_at: dia(-95) }];
  var miembros = [{ grupo_id: G2, user_id: YO, nombre: 'Pati', rol: 'admin' }, { grupo_id: G2, user_id: ALF, nombre: 'Alfredo', rol: 'miembro' }];
  var ts = function (n) { return new Date(Date.now() - n * 864e5).toISOString(); };
  var rep = function (imp, ids) { var o = {}; ids.forEach(function (i) { o[i] = +(imp / ids.length).toFixed(2); }); return o; };
  var comp = [
    { id: 'k0', grupoId: G2, fecha: dia(-88), tipo: 'Gasto', categoria: 'Suscripciones', descripcion: 'Netflix', importe: 13.98, pagadoPor: YO, reparto: rep(13.98, [YO, ALF]), modo: 'igual', creadoPor: YO, createdAt: ts(88) },
    { id: 'k1', grupoId: G2, fecha: dia(-83), tipo: 'Gasto', categoria: 'Restaurantes', descripcion: 'Pizza del viernes', importe: 25.8, pagadoPor: YO, reparto: rep(25.8, [YO, ALF]), modo: 'igual', creadoPor: YO, createdAt: ts(83) },
    { id: 'k2', grupoId: G2, fecha: dia(-80), tipo: 'Gasto', categoria: 'Transporte', descripcion: 'Gasolina', importe: 51.48, pagadoPor: YO, reparto: rep(51.48, [YO, ALF]), modo: 'igual', creadoPor: YO, createdAt: ts(80) },
    { id: 'k3', grupoId: G2, fecha: dia(-76), tipo: 'Gasto', categoria: 'Transporte', descripcion: 'Gasolina', importe: 58.52, pagadoPor: ALF, reparto: rep(58.52, [YO, ALF]), modo: 'igual', creadoPor: ALF, createdAt: ts(76) },
    { id: 'k4', grupoId: G2, fecha: dia(-70), tipo: 'Gasto', categoria: 'Hogar', descripcion: 'Butano', importe: 20.16, pagadoPor: YO, reparto: rep(20.16, [YO, ALF]), modo: 'igual', creadoPor: YO, createdAt: ts(70) },
    { id: 'k5', grupoId: G2, fecha: dia(-64), tipo: 'Gasto', categoria: 'Supermercado', descripcion: 'Compra del súper', importe: 76.94, pagadoPor: YO, reparto: rep(76.94, [YO, ALF]), modo: 'igual', creadoPor: YO, createdAt: ts(64) },
    { id: 'k6', grupoId: G2, fecha: dia(-60), tipo: 'Gasto', categoria: 'Restaurantes', descripcion: 'Pizza del viernes', importe: 22.34, pagadoPor: YO, reparto: rep(22.34, [YO, ALF]), modo: 'igual', creadoPor: YO, createdAt: ts(60) },
    { id: 'k7', grupoId: G2, fecha: dia(-55), tipo: 'Gasto', categoria: 'Transporte', descripcion: 'Gasolina', importe: 59.86, pagadoPor: ALF, reparto: rep(59.86, [YO, ALF]), modo: 'igual', creadoPor: ALF, createdAt: ts(55) },
    { id: 'k8', grupoId: G2, fecha: dia(-49), tipo: 'Gasto', categoria: 'Hogar', descripcion: 'Internet', importe: 35, pagadoPor: ALF, reparto: rep(35, [YO, ALF]), modo: 'igual', creadoPor: ALF, createdAt: ts(49) },
    { id: 'k9', grupoId: G2, fecha: dia(-45), tipo: 'Gasto', categoria: 'Salud', descripcion: 'Farmacia', importe: 9.66, pagadoPor: YO, reparto: rep(9.66, [YO, ALF]), modo: 'igual', creadoPor: YO, createdAt: ts(45) },
    { id: 'k10', grupoId: G2, fecha: dia(-39), tipo: 'Gasto', categoria: 'Suscripciones', descripcion: 'Netflix', importe: 13.98, pagadoPor: ALF, reparto: rep(13.98, [YO, ALF]), modo: 'igual', creadoPor: ALF, createdAt: ts(39) },
    { id: 'k11', grupoId: G2, fecha: dia(-33), tipo: 'Gasto', categoria: 'Restaurantes', descripcion: 'Cena', importe: 42.32, pagadoPor: ALF, reparto: rep(42.32, [YO, ALF]), modo: 'igual', creadoPor: ALF, createdAt: ts(33) },
    { id: 'k12', grupoId: G2, fecha: dia(-28), tipo: 'Gasto', categoria: 'Supermercado', descripcion: 'Mercado', importe: 30.88, pagadoPor: YO, reparto: rep(30.88, [YO, ALF]), modo: 'igual', creadoPor: YO, createdAt: ts(28) },
    { id: 'k13', grupoId: G2, fecha: dia(-23), tipo: 'Gasto', categoria: 'Supermercado', descripcion: 'Compra del súper', importe: 87.68, pagadoPor: YO, reparto: rep(87.68, [YO, ALF]), modo: 'igual', creadoPor: YO, createdAt: ts(23) },
    { id: 'k14', grupoId: G2, fecha: dia(-18), tipo: 'Gasto', categoria: 'Supermercado', descripcion: 'Mercado', importe: 37.9, pagadoPor: YO, reparto: rep(37.9, [YO, ALF]), modo: 'igual', creadoPor: YO, createdAt: ts(18) },
    { id: 'k15', grupoId: G2, fecha: dia(-14), tipo: 'Gasto', categoria: 'Restaurantes', descripcion: 'Pizza del viernes', importe: 24.14, pagadoPor: YO, reparto: rep(24.14, [YO, ALF]), modo: 'igual', creadoPor: YO, createdAt: ts(14) },
    { id: 'k16', grupoId: G2, fecha: dia(-11), tipo: 'Gasto', categoria: 'Transporte', descripcion: 'Gasolina', importe: 66.34, pagadoPor: ALF, reparto: rep(66.34, [YO, ALF]), modo: 'igual', creadoPor: ALF, createdAt: ts(11) },
    { id: 'k17', grupoId: G2, fecha: dia(-8), tipo: 'Gasto', categoria: 'Salud', descripcion: 'Farmacia', importe: 21.62, pagadoPor: ALF, reparto: rep(21.62, [YO, ALF]), modo: 'igual', creadoPor: ALF, createdAt: ts(8) },
    { id: 'k18', grupoId: G2, fecha: dia(-4), tipo: 'Gasto', categoria: 'Supermercado', descripcion: 'Compra del súper', importe: 55.04, pagadoPor: ALF, reparto: rep(55.04, [YO, ALF]), modo: 'igual', creadoPor: ALF, createdAt: ts(4) }
  ];
  window.__ULTIMA = { imp: 72.88 };
  var OBJ = [{ id: 'ob1', grupoId: G2, tipo: 'ahorro', nombre: 'Japón 2027', objetivo: 4000, fechaObjetivo: dia(330), previo: 0, hitos: [], usos: [], conseguida: null, forma: null, creadoPor: YO, createdAt: ts(2) }];
  var APO = [{ id: 'ap1', objetivoId: 'ob1', userId: YO, movId: 'mx1', fecha: dia(-2), tipo: 'Ahorro', importe: 150 }, { id: 'ap2', objetivoId: 'ob1', userId: ALF, movId: 'mx2', fecha: dia(-1), tipo: 'Ahorro', importe: 150 }];
  var hist = [];
  var store = { movimientos: movs, tareas: tareas, golf: {} };
  var vacio = function (next) { setTimeout(function () { next([]); }, 0); return function () {}; };
  var lista = function (o) { return Object.keys(o).map(function (id) { return { id: id, data: function () { return o[id]; } }; }); };
  window.Data = {
    uid: function () { return YO; },
    doc: function (p) { var k = p.split('/')[1]; return { get: async function () { return { exists: !!cfg[k], data: function () { return cfg[k]; } }; }, set: async function (v) { cfg[k] = v; }, update: async function (v) { cfg[k] = Object.assign({}, cfg[k], v); },
      onSnapshot: function (cb) { setTimeout(function () { cb({ exists: !!cfg[k], data: function () { return cfg[k]; } }); }, 0); return function () {}; } }; },
    collection: function (nm) { var o = store[nm] || (store[nm] = {}); var ls = (window.__oyentes = window.__oyentes || {}); ls[nm] = ls[nm] || []; var avisa = function () { ls[nm].forEach(function (cb) { setTimeout(function () { cb({ docs: lista(o) }); }, 30); }); };
      return { onSnapshot: function (cb) { ls[nm].push(cb); setTimeout(function () { cb({ docs: lista(o) }); }, 0); return function () {}; },
      add: async function (d) { var id = 'n' + Date.now(); o[id] = d; avisa(); return { id: id }; }, doc: function (id) { return { id: id, set: async function (d) { o[id] = d; avisa(); }, update: async function (d) { o[id] = Object.assign({}, o[id], d); avisa(); }, delete: async function () { delete o[id]; avisa(); } }; } }; },
    grupos: { listar: async function () { return { grupos: grupos, miembros: miembros, sinCuenta: [] }; }, invitaciones: async function () { return []; } },
    compartidos: { suscribir: function (next) { window.__compNext = function (o) { comp = [o].concat(comp); next(comp.slice()); }; setTimeout(function () { next(comp); }, 0); return function () {}; }, crear: async function (o) { return Object.assign({ id: 'n' + Math.round(Math.random() * 1e9), createdAt: new Date().toISOString(), creadoPor: YO }, o); }, editar: async function (id, o) { return o; }, borrar: async function () { return true; } },
    objetivos: { suscribir: function (next) { setTimeout(function () { next(OBJ); }, 0); return function () {}; } }, aportes: { suscribir: function (next) { setTimeout(function () { next(APO); }, 0); return function () {}; } }, carpetas: { suscribir: vacio },
    agenda: { suscribir: vacio }, agendaPermisos: { listar: async function () { return []; }, ocultas: async function () { return []; }, conmigo: async function () { return []; }, deOtro: async function () { return []; } },
    divisas: { cambio: async function (m) { return m === 'USD' ? { fecha: dia(-1), porEur: 1.0811 } : null; } },
    rpc: async function (fn) { if (fn === 'historial_grupo') return hist; return []; },
  };
  window.Auth = { onChange: function (f) { setTimeout(function () { f({ user: { email: 'pati@example.invalid', id: YO } }); }, 0); }, getSession: async function () { return { user: { id: YO } }; }, signIn: function () {}, signOut: function () {}, resetPassword: function () {} };
  window.__CAPTURAS__ = { G1: G1 };
})();
;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return[];}};})();
