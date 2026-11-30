// Foto y color de perfil visibles en Juntos (30/11/2026, fase43/avatar-publico). Datos inventados.
// Comprueba: lo que se ve de los demás (solo lo válido), la carga en una sola llamada y con freno, lo que se publica de lo mío (solo si cambia),
// que todo siga funcionando si la migración aún no está aplicada, la nota de privacidad y la forma de la migración (SQL).
const fs = require('fs'), path = require('path');
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
console.error = () => {};
(async () => {
  const FOTO = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==';
  const sql = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'migrations', '2026-11-30_avatar_publico.sql'), 'utf8');
  const edge = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'functions', 'borrar-cuenta', 'index.ts'), 'utf8');
  const priv = fs.readFileSync(path.join(__dirname, '..', 'privacidad.html'), 'utf8');

  const e = makeEnv({ version: { juntos: 0 }, cfg: { app: { nombre: 'Lucía', perfil: { avatar: 'foto', foto: FOTO, color: '#13795A' } }, meta: { onboarded: true } }, session: { user: { email: 'a@a.com', id: 'uYo' } } });
  await sleep(150);
  const A = e.w.__APP__, S = A.S, doc = e.doc;
  S.user = Object.assign({}, S.user, { id: 'uYo' });

  // 1) lo que se ve de los demás
  S.perfilesPub = { uA: { avatar: FOTO, color: '#B83F6E' }, uB: { avatar: null, color: '#1D6A9E' }, uX: { avatar: 'data:image/png;base64,AAAA', color: 'url(javascript:1)' } };
  const cara = (u, n) => { const t = doc.createElement('div'); t.innerHTML = e.w.eval ? '' : ''; return t; };
  ok(A.fotoPersona('uA') === FOTO && A.fotoPersona('uB') === null && A.fotoPersona('uX') === null, 'la foto de otra persona solo se usa si existe y es válida (JPEG)');
  ok(A.fotoPersona('uYo') === FOTO, 'la mía sale de mi perfil');
  ok(A.colorPersona('uA') === '#B83F6E' && A.colorPersona('uB') === '#1D6A9E', 'el color de otra persona es el que publicó');
  ok(A.colorPersona('uX') !== 'url(javascript:1)' && /^#[0-9A-F]{6}$/i.test(A.colorPersona('uX')), 'un color raro (fuera de la paleta) se ignora y sale el de siempre');
  ok(A.colorPersona('uYo') === '#13795A', 'mi color es el que elegí en mi perfil');
  const h = A.caraHtml('uA', 'Ana', 'mini'), hb = A.caraHtml('uB', 'Bea', 'mini'), hx = A.caraHtml('uX', 'Xavi', 'mini');
  ok(/class="avatar cara con-foto mini"/.test(h) && /<img class="perfil-foto" src="data:image\/jpeg/.test(h) && !/>A</.test(h), 'con foto: el círculo lleva la foto, no las iniciales');
  ok(/>B</.test(hb) && !/<img/.test(hb) && !/con-foto/.test(hb), 'sin foto: iniciales como siempre (con su color)');
  ok(/>X</.test(hx) && !/<img/.test(hx), 'una foto no válida no se pinta (iniciales)');

  // 2) carga: una sola llamada, con freno, y solo lo válido
  let n = 0, filas = [{ user_id: 'uA', avatar: FOTO, color: '#B83F6E' }, { user_id: 'uB', avatar: null, color: '#1D6A9E' }, { user_id: 'uM', avatar: 'data:text/html;base64,AAA', color: 'rojo' }, { user_id: 'uN', avatar: null, color: null }];
  e.w.Data.perfiles = { miembros: async () => { n++; return filas; }, guardar: async () => {} };
  S.db = Object.assign(S.db || {}, { grupos: (S.db && S.db.grupos) || { listar: async () => ({ grupos: [], miembros: [] }) }, rpc: async () => null });
  S.perfilesPub = null; S._pubEn = 0; S._pubFallo = false;
  await A.cargarPerfilesPub(); await sleep(20);
  ok(n === 1 && Object.keys(S.perfilesPub).sort().join() === 'uA,uB', 'una sola llamada para todos mis grupos y se queda solo lo válido (' + Object.keys(S.perfilesPub) + ')');
  await A.cargarPerfilesPub(); await A.cargarPerfilesPub();
  ok(n === 1, 'otra vez enseguida: no vuelve a llamar (freno de 10 min)');
  await A.cargarPerfilesPub(true);
  ok(n === 2, 'si se fuerza, sí vuelve a leer');

  // 3) si la migración aún no está aplicada: se sigue con iniciales y no insiste
  let m = 0; e.w.Data.perfiles = { miembros: async () => { m++; throw new Error('Could not find the function public.perfil_publico_miembros without parameters in the schema cache'); }, guardar: async () => {} };
  S.perfilesPub = null; S._pubEn = 0; S._pubFallo = false;
  let lanzo = false; try { await A.cargarPerfilesPub(); await A.cargarPerfilesPub(true); } catch (x) { lanzo = true; }
  ok(!lanzo && m === 1 && S._pubFallo === true, 'sin migración: no falla, no insiste en esta sesión');
  ok(/>A</.test(A.caraHtml('uA', 'Ana', 'mini')), '…y las caras siguen con iniciales');

  // 4) lo mío se publica solo si cambia
  const g = []; e.w.Data.perfiles = { miembros: async () => [], guardar: async (a, c) => { g.push([a, c]); } };
  S._pubFallo = false; S._pubSync = false; S.loaded = Object.assign({}, S.loaded, { cfg: true });
  await A.perfilPubSync(); await sleep(60);
  ok(g.length === 1 && g[0][0] === FOTO && g[0][1] === '#13795A', 'publica mi foto y mi color (' + g.length + ')');
  await A.perfilPubSync(); await sleep(30);
  ok(g.length === 1, 'si no cambió, no vuelve a enviar nada');
  // quito la foto
  const cfgNow = S.config && (S.config.app || S.config); if (cfgNow && cfgNow.perfil) cfgNow.perfil = Object.assign({}, cfgNow.perfil, { avatar: 'iniciales', foto: null });
  const d = A.perfilPubDatos();
  ok(d.avatar === null && d.color === '#13795A', 'al quitar la foto, lo que se publica queda sin foto y con el color');
  await A.perfilPubSync(); await sleep(60);
  ok(g.length === 2 && g[1][0] === null && g[1][1] === '#13795A', 'quitar la foto la quita también del servidor');
  // error por falta de migración al publicar
  const cfg2 = S.config && (S.config.app || S.config); if (cfg2 && cfg2.perfil) cfg2.perfil = Object.assign({}, cfg2.perfil, { color: '#9A3BB0' });
  e.w.Data.perfiles.guardar = async () => { throw new Error('function perfil_publico_guardar does not exist'); }; S._pubFallo = false;
  let l2 = false; try { await A.perfilPubSync(); } catch (x) { l2 = true; }
  ok(!l2 && S._pubFallo === true, 'publicar sin migración: no falla (se queda como hasta ahora)');

  // 5) pantalla de Perfil y privacidad
  ok(/Tu nombre, tu foto y tu color los ven las personas con las que compartes un grupo/.test(fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8')), 'Perfil dice quién ve la foto');
  ok(/Tu foto de perfil y tu color/.test(priv) && /compartes algún grupo/.test(priv), 'privacidad.html lo explica');
  ok(/Tu foto de perfil y tu color/.test(fs.readFileSync(path.join(__dirname, '..', 'web', 'privacidad', 'index.html'), 'utf8')), 'y la web también (generada)');

  // 6) forma de la migración y del borrado
  ok(/create table public\.perfiles_publicos/.test(sql) && /enable row level security/.test(sql) && !/create policy/.test(sql), 'tabla nueva con seguridad por filas y SIN reglas (nadie la lee directamente)');
  ok(/revoke all on table public\.perfiles_publicos from public, anon, authenticated/.test(sql), 'sin permisos directos sobre la tabla');
  ok((sql.match(/security definer set search_path to ''/g) || []).length === 2, 'las dos funciones con search_path fijo vacío');
  const sinCom = sql.replace(/--.*$/gm, '').replace(/revoke[^;]*;/gi, '');
  ok(!/\bto (anon|public)\b/i.test(sinCom) && /grant execute on function public\.perfil_publico_guardar\(text, text\) to authenticated/.test(sql) && /grant execute on function public\.perfil_publico_miembros\(\) to authenticated/.test(sql), 'solo personas con sesión pueden llamarlas');
  ok(/v_uid uuid := auth\.uid\(\)/.test(sql) && /values \(v_uid,/.test(sql) && /on conflict \(user_id\)/.test(sql), 'guardar escribe solo la fila de quien llama');
  ok(/yo\.baja is null/.test(sql) && /el\.baja is null/.test(sql) && /el\.grupo_id = yo\.grupo_id/.test(sql) && /p\.user_id <> auth\.uid\(\)/.test(sql), 'leer: solo quienes están activos contigo en un mismo grupo');
  ok(/char_length\(avatar\) <= 16000/.test(sql) && /data:image\/jpeg;base64/.test(sql) && /\^#\[0-9A-Fa-f\]\{6\}\$/.test(sql), 'tope de tamaño, solo JPEG y color en formato #RRGGBB');
  ok(/drop table if exists public\.perfiles_publicos/.test(sql) && /Se deshace con/.test(sql), 'dice cómo se deshace');
  ok((edge.match(/perfiles_publicos/g) || []).length === 2, 'borrar mi cuenta también borra mi foto y mi color (antes y en el barrido final)');

  console.log(fails ? '\n' + fails + ' fallos' : '\nTodo bien');
  process.exit(fails ? 1 : 0);
})();
