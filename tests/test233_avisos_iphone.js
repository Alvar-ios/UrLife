// 29/11/2026 · Avisos de Juntos en iPhone con la app cerrada (push de Apple directo desde «avisar», sin Firebase).
// 1. Lógica del servidor (logica.js): token de Apple, mensaje, firma del JWT, token que ya no vale.
// 2. La app con un iPhone simulado: token solo con permiso, un móvil = una fila, se olvida al cerrar sesión; Android/web igual.
// 3. Comprobaciones de archivos (AppDelegate, permisos, Fastfile, función). No se puede probar en un iPhone real. Datos inventados.
const path = require('path'), fs = require('fs'), crypto = require('crypto');
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const R = (...p) => fs.readFileSync(path.join(__dirname, '..', ...p), 'utf8');

(async () => {
  /* ---------------- 1. Lógica del servidor ---------------- */
  const L = await import(path.join(__dirname, '..', 'supabase', 'functions', 'avisar', 'logica.js'));
  const tokApple = 'ab12'.repeat(16);
  ok(L.esTokenApns(tokApple) && L.esTokenApns('A'.repeat(64)) && !L.esTokenApns('tok-' + 'a'.repeat(30)) && !L.esTokenApns('') && !L.esTokenApns(null) && !L.esTokenApns('a'.repeat(40)),
    'un token de Apple son 64 letras/cifras en hexadecimal; uno de Firebase o vacío no lo es');
  const datos = L.datosAviso({ evento: 'compartido', id: 'g1', grupo_id: 'gP' }, { rol: 'parte', otro: 'uA' });
  const dia = L.mensajeAPNs({ titulo: 'Piso', texto: 'Ana apuntó Cena · te toca 10,00 €' }, datos, false, 'es.palomapp.finanzas', 1000);
  ok(dia.headers['apns-topic'] === 'es.palomapp.finanzas' && dia.headers['apns-push-type'] === 'alert' && dia.headers['apns-priority'] === '10' && dia.headers['apns-expiration'] === String(1 + 86400),
    'cabeceras de Apple: tema = la app, tipo «alert», prioridad 10 de día, caduca en 24 h');
  ok(dia.payload.aps.alert.title === 'Piso' && /Ana apuntó/.test(dia.payload.aps.alert.body) && dia.payload.aps.sound === 'default' && dia.payload.aps['interruption-level'] === 'active' && dia.payload.aps['thread-id'] === 'juntos:gP',
    'de día: título y texto, con sonido, agrupado por grupo');
  ok(dia.payload.tipo === 'juntos' && dia.payload.grupo === 'gP' && dia.payload.persona === 'uA' && dia.payload.rol === 'parte', 'lleva grupo y persona para abrirlos al tocar');
  const noche = L.mensajeAPNs({ titulo: 'Piso', texto: 'x' }, datos, true, 'es.palomapp.finanzas', 1000);
  ok(!noche.payload.aps.sound && noche.payload.aps['interruption-level'] === 'passive' && noche.headers['apns-priority'] === '5', 'en el silencio de la noche: sin sonido, pasivo y prioridad baja');
  ok(L.apnsMalo(410, '') && L.apnsMalo(400, 'Unregistered') && !L.apnsMalo(400, 'BadDeviceToken') && !L.apnsMalo(500, '') && !L.apnsMalo(403, 'InvalidProviderToken'),
    'solo se borra el token si Apple dice que ya no existe (410); un fallo de clave o del servidor no lo borra');
  // firma del JWT con una clave inventada
  const kp = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const pem = kp.privateKey.export({ type: 'pkcs8', format: 'pem' });
  const jwt = await L.firmarJwtApns(pem, 'KEY1234567', 'TEAM123456', 1700000000);
  const [h, p, s] = jwt.split('.');
  const dec = (x) => JSON.parse(Buffer.from(x, 'base64url').toString());
  ok(dec(h).alg === 'ES256' && dec(h).kid === 'KEY1234567' && dec(p).iss === 'TEAM123456' && dec(p).iat === 1700000000, 'el JWT lleva el algoritmo, el Key ID y el Team ID');
  ok(crypto.verify('sha256', Buffer.from(h + '.' + p), { key: kp.publicKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(s, 'base64url')), 'la firma del JWT es válida (se comprueba con la clave pública)');
  let fallo = false; try { await L.firmarJwtApns('no es una clave', 'K', 'T', 1); } catch (e) { fallo = true; }
  ok(fallo, 'una clave mal pegada da error claro (no un aviso mudo)');

  /* ---------------- 2. La app con un iPhone simulado ---------------- */
  const reg = { token: [], quitar: [], olvidar: 0, register: 0 };
  let permiso = 'granted';
  const mk = (plat, extra) => (w) => {
    w.SUPABASE_CONFIG = { url: 'https://x.supabase.co', anonKey: 'publica' };
    w.__nativo = Object.assign({ notif: { permiso: async () => permiso, pedir: async () => permiso, programar: async () => 0, ahora: async () => 0 },
      push: { disponible: async () => true, token: async () => { reg.register++; return tokApple; }, olvidar: async () => { reg.olvidar++; }, pendiente: () => null } }, extra || {}, { [plat]: true });
  };
  const arranca = async (plat) => {
    const e = makeEnv({ version: { tu: 1, agenda: 0, crear: 1 }, pre: mk(plat), session: { user: { id: 'uYo', email: 't@t.com' } }, cfg: { app: { compararVersiones: false }, meta: { onboarded: true } } });
    e.w.Data.moviles = { registrar: async (p) => p.id, token: async (p) => { reg.token.push(p); return p.id; }, quitar: async (id) => { reg.quitar.push(id); }, quitarTodos: async () => {} };
    await e.w.__APP__.main(); await sleep(2600); return e;
  };
  const e = await arranca('ios');
  const r = reg.token[0] || {};
  ok(reg.token.length === 1 && r.token === tokApple && r.id && r.idioma === 'es', 'iPhone con permiso: se guarda el token de Apple una sola vez, con su idioma');
  ok((e.w.__APP__.S['_avDisp:uYo'] || '') === r.id, 'un móvil = una fila (mismo id que los demás avisos)');
  e.w.__pushToken(tokApple); await sleep(60);
  ok(reg.token.length === 1, 'el mismo token no se vuelve a mandar');
  e.w.__pushToken('cd34'.repeat(16)); await sleep(80);
  ok(reg.token.length === 2 && reg.token[1].id === r.id, 'si Apple cambia el token, se guarda en la misma fila');
  await e.w.__APP__.H.doLogout([]); await sleep(150);
  ok(reg.olvidar === 1 && reg.quitar.includes(r.id), 'al cerrar sesión se quita la fila del servidor y se olvida el token');
  // sin permiso
  permiso = 'denied'; reg.token.length = 0; reg.register = 0;
  await arranca('ios');
  ok(reg.register === 0 && reg.token.length === 0, 'sin permiso de avisos no se pide ni se guarda el token');
  // Android y web siguen igual
  permiso = 'granted'; reg.token.length = 0;
  await arranca('android');
  ok(reg.token.length === 1, 'Android sigue guardando su token como antes');
  reg.token.length = 0;
  const ew = makeEnv({ version: { tu: 1, agenda: 0, crear: 1 }, session: { user: { id: 'uYo', email: 't@t.com' } }, cfg: { app: { compararVersiones: false }, meta: { onboarded: true } } });
  ew.w.Data.moviles = { registrar: async (p) => p.id, token: async (p) => { reg.token.push(p); }, quitar: async () => {}, quitarTodos: async () => {} };
  await ew.w.__APP__.main(); await sleep(1500);
  ok(reg.token.length === 0, 'en la web no se guarda ningún token');

  /* ---------------- 3. Archivos ---------------- */
  const ad = R('movil', 'ios', 'App', 'App', 'AppDelegate.swift');
  ok(/didRegisterForRemoteNotificationsWithDeviceToken/.test(ad) && /capacitorDidRegisterForRemoteNotifications/.test(ad) && /didFailToRegisterForRemoteNotificationsWithError/.test(ad) && /capacitorDidFailToRegisterForRemoteNotifications/.test(ad),
    'iOS: AppDelegate pasa el token (o el fallo) de Apple al plugin de avisos');
  ok(/aps-environment/.test(R('movil', 'ios', 'App', 'App', 'App.entitlements')) && /group\.es\.palomapp\.finanzas/.test(R('movil', 'ios', 'App', 'App', 'App.entitlements')), 'permiso de avisos añadido y el grupo de widgets sigue');
  const ff = R('movil', 'ios', 'App', 'fastlane', 'Fastfile');
  ok(/aps-environment/.test(ff) && /PlistBuddy/.test(ff), 'Fastfile: si el perfil de Apple no trae avisos, se quita el permiso para no romper la subida');
  const nat = R('movil', 'nativo-src.js');
  ok(/N\.android \|\| N\.ios/.test(nat), 'el puente nativo activa los avisos también en iPhone');
  const idx = R('supabase', 'functions', 'avisar', 'index.ts');
  ok(/api\.push\.apple\.com/.test(idx) && /APNS_KEY_P8/.test(idx) && /esTokenApns/.test(idx) && /FCM_SERVICE_ACCOUNT/.test(idx), 'la función «avisar» envía a Apple con sus claves y sigue enviando a Android');
  ok(!/BEGIN (EC )?PRIVATE KEY/.test(idx + R('supabase', 'functions', 'avisar', 'logica.js') + R('docs', '60-avisos-juntos-iphone.md')), 'ninguna clave dentro del código ni de los documentos');
  console.log(fails ? fails + ' FALLOS' : 'TODO OK'); process.exit(fails ? 1 : 0);
})();

// 29/11 · el token de avisos guarda la plataforma real (no siempre «android»)
{
  const fs = require('fs'), path = require('path');
  const dl = fs.readFileSync(path.join(__dirname, '..', 'data-layer.js'), 'utf8'), ap = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  if (!/avisos_token'[^\n]*p_plataforma: p\.plataforma/.test(dl)) throw new Error('data-layer: avisos_token no manda la plataforma');
  if (!/Data\.moviles\.token\(\{[^}]*plataforma: plataformaActual\(\)/.test(ap)) throw new Error('app: pushGuardarToken no manda la plataforma');
}
