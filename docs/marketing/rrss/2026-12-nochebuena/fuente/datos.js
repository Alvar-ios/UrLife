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
  var cfg = { app: { nombre: 'Lucía', onboarded: true, novedadesVistas: '9999-12-31', compararVersiones: false, informes: { on: true, vistos: ['9999'] },
    cuentas: [{ id: 'c1', nombre: 'Cuenta nómina', banco: 'santander', saldo: 2430.55, saldoFecha: md(0, 1), principal: true }, { id: 'c2', nombre: 'Ahorro', banco: 'myinvestor', saldo: 5200, saldoFecha: md(0, 1) }],
    ahorro: [{ id: 'mt1', nombre: 'Viaje a Japón', objetivo: 3000, fechaObjetivo: dia(240), previo: 1200, emoji: 'plane' }, { id: 'mt2', nombre: 'Colchón', objetivo: 5000, previo: 2300 }],
    deudas: [{ nombre: 'Préstamo del coche', objetivo: 9000, previo: 3000, cuotaMes: 250 }],
    categoriasGasto: [{ nombre: 'Supermercado', presupuesto: 300 }, { nombre: 'Restaurantes', presupuesto: 150 }, { nombre: 'Transporte' }, { nombre: 'Ocio', presupuesto: 80 }, { nombre: 'Hogar' }, { nombre: 'Suscripciones' }, { nombre: 'Salud' }, { nombre: 'Ropa' }] },
    meta: { onboarded: true } };
  var G = 'g-noche', DAN = 'u-dan', MAR = 'u-mar', MAM = 'u-mam';
  var grupos = [{ id: G, nombre: 'Navidad', tipo: 'grupo', edicion: 'todos', created_at: dia(-3) }];
  var miembros = [{ grupo_id: G, user_id: YO, nombre: 'Lucía', rol: 'admin' }, { grupo_id: G, user_id: DAN, nombre: 'Dani', rol: 'miembro' }, { grupo_id: G, user_id: MAR, nombre: 'Marta', rol: 'miembro' }, { grupo_id: G, user_id: MAM, nombre: 'Mamá', rol: 'miembro' }];
  var ts = function (n) { return new Date(Date.now() - n * 864e5).toISOString(); };
  var TODOS = [YO, DAN, MAR, MAM];
  var rep = function (imp) { var o = {}; TODOS.forEach(function (i) { o[i] = +(imp / 4).toFixed(2); }); return o; };
  var comp = [
    { id: 'k1', grupoId: G, fecha: dia(-2), tipo: 'Gasto', categoria: 'Supermercado', descripcion: 'Cordero y marisco', importe: 96, pagadoPor: YO, reparto: rep(96), modo: 'igual', creadoPor: YO, createdAt: ts(2) },
    { id: 'k2', grupoId: G, fecha: dia(-1), tipo: 'Gasto', categoria: 'Supermercado', descripcion: 'Vino y cava', importe: 38.4, pagadoPor: DAN, reparto: rep(38.4), modo: 'igual', creadoPor: DAN, createdAt: ts(1) },
    { id: 'k3', grupoId: G, fecha: dia(-1), tipo: 'Gasto', categoria: 'Supermercado', descripcion: 'Turrón y postres', importe: 27.6, pagadoPor: MAR, reparto: rep(27.6), modo: 'igual', creadoPor: MAR, createdAt: ts(1) }
  ];
  window.__ULTIMA = { imp: 18, rep: rep(18), G: G, MAM: MAM };
  var OBJ = []; var _x = [{ id: 'ob1', grupoId: G2, tipo: 'ahorro', nombre: 'Japón 2027', objetivo: 4000, fechaObjetivo: dia(330), previo: 0, hitos: [], usos: [], conseguida: null, forma: null, creadoPor: YO, createdAt: ts(2) }];
  var APO = []; var _y = [{ id: 'ap1', objetivoId: 'ob1', userId: YO, movId: 'mx1', fecha: dia(-2), tipo: 'Ahorro', importe: 150 }, { id: 'ap2', objetivoId: 'ob1', userId: ALF, movId: 'mx2', fecha: dia(-1), tipo: 'Ahorro', importe: 150 }];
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
  window.Auth = { onChange: function (f) { setTimeout(function () { f({ user: { email: 'lucia@example.invalid', id: YO } }); }, 0); }, getSession: async function () { return { user: { id: YO } }; }, signIn: function () {}, signOut: function () {}, resetPassword: function () {} };
  window.__CAPTURAS__ = { G1: G1 };
})();
;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return[];}};})();
