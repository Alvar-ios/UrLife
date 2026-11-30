// Perfil con foto, degradados y sin dibujos (30/11/2026). Datos inventados; la imagen es un píxel de prueba.
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
console.error = () => {};
const PIX = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==';
(async () => {
  // Una persona que ya tenía «un dibujo» elegido: pasa a iniciales con su color, y sus datos viejos no se pierden.
  const e = makeEnv({ version: { tu: 1 }, cfg: { app: { nombre: 'Lucía Pérez', perfil: { avatar: 'dibujo', icono: 'ball', color: '#13795A' }, categoriasGasto: [{ nombre: 'Otros' }] }, meta: { onboarded: true } } });
  await sleep(150);
  const A = e.w.__APP__, H = A.H, doc = e.doc, w = e.w, sh = () => doc.querySelector('#sheetHost'), cfg = () => e.store.cfg.app;
  // Degradado: todas las paletas, el tono más claro mantiene el texto blanco legible
  const pal = ['#6D5BF0', '#13795A', '#B83F6E', '#A35A0C', '#1D6A9E', '#9A3BB0']; // la paleta de personas de ahora (la clásica está oculta)
  let minC = 99;
  pal.forEach((c) => { const g = A.degradePersona(c), hx = (g.match(/#[0-9a-f]{6}/gi) || []); ok(/^linear-gradient\(145deg,#[0-9a-f]{6},#[0-9a-f]{6}\)$/i.test(g) && hx.length === 2 && hx[0].toLowerCase() !== hx[1].toLowerCase(), 'degradado de dos tonos para ' + c);
    hx.forEach((h) => { const n = parseInt(h.slice(1), 16); minC = Math.min(minC, A.contrasteConBlanco([(n >> 16) & 255, (n >> 8) & 255, n & 255])); }); });
  ok(minC >= 4.5, 'texto blanco con contraste ≥ 4,5 en todos los tonos (mínimo ' + minC.toFixed(2) + ')');
  ok(A.degradePersona('raro') === 'raro', 'un color que no es #rrggbb no se toca');
  // Dibujo antiguo → iniciales con su color, sin borrar nada
  let pf = A.perfilCfg(); ok(pf.avatar === 'iniciales' && pf.color === '#13795A' && !pf.foto, 'quien tenía un dibujo ve ahora sus iniciales y conserva su color');
  H.goTab(['tu']); await sleep(20);
  const cab = doc.querySelector('.tu2-av');
  ok(cab && cab.tagName === 'BUTTON' && cab.textContent === 'LP' && !cab.querySelector('svg'), 'en Tú el avatar enseña iniciales (sin dibujo)');
  cab.click(); await sleep(30);
  ok(/Tu perfil/.test(sh().textContent), 'al pulsar el avatar de Tú se abre «Tu perfil»');
  ok(!sh().querySelector('.perfil-d, .perfil-modo, [data-click^="perfilModo"], [data-click^="perfilIcono"]'), 'sin selector de dibujos');
  ok(sh().querySelector('#perfilAv input[type="file"][accept="image/*"]') && /Poner una foto/.test(sh().textContent) && !sh().querySelector('[data-click="perfilFotoQuitar"]'), 'se puede poner una foto, y aún no hay «Quitar»');
  ok([...sh().querySelectorAll('.perfil-c')].every((b) => /linear-gradient/.test(b.getAttribute('style'))), 'los colores para elegir son degradados');
  // Elegir una foto: se abre el recortador (con la imagen y el canvas simulados)
  w.URL.createObjectURL = () => 'blob:prueba'; w.URL.revokeObjectURL = () => {};
  w.Image = class { set src(v) { this._s = v; setTimeout(() => { this.naturalWidth = 600; this.naturalHeight = 400; this.onload && this.onload(); }, 0); } get src() { return this._s; } };
  w.HTMLCanvasElement.prototype.getContext = () => ({ drawImage() {}, fillRect() {} }); w.HTMLCanvasElement.prototype.toDataURL = () => PIX;
  const fi = () => sh().querySelector('#perfilAv input[type="file"]');
  const elige = (t) => { Object.defineProperty(fi(), 'files', { value: [{ type: t, name: 'x' }], configurable: true }); fi().dispatchEvent(new w.Event('change', { bubbles: true })); };
  elige('application/pdf'); await sleep(20);
  ok(!doc.querySelector('#recorteHost') && /Elige una imagen/.test((doc.querySelector('#toast .toast-txt') || {}).textContent || ''), 'un archivo que no es imagen: «Elige una imagen»');
  elige('image/jpeg'); await sleep(40);
  ok(!!doc.querySelector('#recorteHost #recZoom') && !!doc.querySelector('#recorteHost #recImg'), 'al elegir una imagen sale el recortador (con control para acercar)');
  doc.querySelector('#recNo').click(); await sleep(20);
  ok(!doc.querySelector('#recorteHost') && !sh().querySelector('.perfil-av img.perfil-foto'), '«Cancelar» cierra el recortador y no pone nada');
  elige('image/jpeg'); await sleep(40);
  const z = doc.querySelector('#recZoom'); z.value = '2'; z.dispatchEvent(new w.Event('input', { bubbles: true }));
  doc.querySelector('#recSi').click(); await sleep(40);
  ok(!doc.querySelector('#recorteHost') && !!sh().querySelector('#perfilAv img.perfil-foto[src^="data:image/jpeg"]'), '«Usar foto» pone la foto en el perfil');
  ok(/Cambiar foto/.test(sh().textContent) && !!sh().querySelector('[data-click="perfilFotoQuitar"]'), 'y salen «Cambiar foto» y «Quitar foto»');
  await H.tuNombreGuardar([]); await sleep(30);
  ok(cfg().perfil.avatar === 'foto' && cfg().perfil.foto === PIX && cfg().perfil.color === '#13795A' && cfg().perfil.icono === 'ball', 'se guarda la foto, y el color y el dibujo viejo no se borran');
  ok(!!doc.querySelector('.tu2-av img.perfil-foto') && !!doc.querySelector('#tbAvatar img.perfil-foto'), 'la foto sale en Tú y en la barra de arriba');
  // Una «foto» rara en la configuración no se pinta
  e.store.cfg.app.perfil.foto = 'javascript:alert(1)'; await sleep(5);
  ok(A.perfilCfg().avatar === 'iniciales' && A.perfilCfg().foto === null, 'una foto que no es una imagen válida se descarta');
  e.store.cfg.app.perfil.foto = PIX; await sleep(5);
  // Quitar la foto
  doc.querySelector('.tu2-av').click(); await sleep(30);
  H.perfilFotoQuitar([]); await sleep(10);
  ok(!sh().querySelector('img.perfil-foto') && /Poner una foto/.test(sh().textContent), '«Quitar foto» vuelve a las iniciales');
  await H.tuNombreGuardar([]); await sleep(30);
  ok(cfg().perfil.avatar === 'iniciales' && cfg().perfil.foto === null && !doc.querySelector('.tu2-av img'), 'guardado: vuelven las iniciales');
  // En Juntos, las caras de los demás también son degradados (iniciales y su color)
  const S = A.S, m = (u, nm) => ({ user_id: u, nombre: nm, rol: 'miembro' });
  S.user = Object.assign({}, S.user, { id: 'uYo' });
  S.grupos = [{ id: 'g1', nombre: 'Piso', tipo: 'grupo', alias: {}, soyAdmin: true, foto: null, miembros: [m('uYo', 'Lucía'), m('uA', 'Ana'), m('uB', 'Bea')] }].map((g) => Object.assign(g, { todos: g.miembros }));
  S.compartidos = []; S.objetivos = []; S.aportes = []; S.carpetas = [];
  S.db = Object.assign(S.db || {}, { compartidos: (S.db && S.db.compartidos) || { suscribir: () => () => {} }, rpc: async () => null, grupos: { listar: async () => { throw new Error('sin red'); }, invitaciones: async () => [] } });
  H.goTab(['juntos']); await sleep(60);
  const cs = [...doc.querySelectorAll('#content .avatar')];
  ok(cs.length > 0 && cs.every((x) => /linear-gradient/.test(x.getAttribute('style') || '')), 'en Juntos todas las caras llevan degradado (' + cs.length + ')');
  process.exit(fails ? 1 : 0);
})().catch((err) => { console.log(String(err && err.stack || err)); process.exit(1); });
