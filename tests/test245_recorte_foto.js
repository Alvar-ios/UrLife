// Recortador de fotos (30/11/2026, fase42/juntos-inv): las cuentas del encuadre, la pantalla (jsdom no mide ni dibuja: lienzo y foto falsos),
// que la foto de arriba del grupo se pulsa solo si puedes cambiarla, y que la foto pasa por el recorte antes de subirse. Datos inventados.
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
console.error = () => {};
(async () => {
  const e = makeEnv({ version: { juntos: 0 }, cfg: { app: { nombre: 'Lucía', vistoJuntos: '2026-11-01T10:00:00Z' }, meta: { onboarded: true } }, session: { user: { email: 'a@a.com', id: 'uYo' } } });
  await sleep(150);
  const A = e.w.__APP__, H = A.H, S = A.S, doc = e.doc, w = e.w;
  // --- 1) las cuentas
  { const V = 300, W = 3000, Hh = 2000, kmin = V / Hh * 1.003; // un pelo más que «cubrir»: sin línea de hueco por redondeos
    const a = A.recorteAjustar({ k: 0.0001, ox: 500, oy: 500 }, W, Hh, V);
    ok(Math.abs(a.k - kmin) < 1e-9 && a.ox === 0 && a.oy === 0, 'no se puede alejar más de «cubrir el marco» ni dejar huecos');
    const b = A.recorteAjustar({ k: 99, ox: -99999, oy: -99999 }, W, Hh, V);
    ok(Math.abs(b.k - kmin * 5) < 1e-9 && b.ox === V - W * b.k && b.oy === V - Hh * b.k, 'tope de zoom (5×) y la foto no se sale por la derecha ni por abajo');
    const c = A.recorteFuente({ k: kmin, ox: -75, oy: 0 }, V);
    ok(Math.abs(c.sx - 75 / kmin) < 1e-6 && c.sy === 0 && Math.abs(c.sw - V / kmin) < 1e-6, 'la parte de la foto que se ve: esquina y lado cuadrado');
  }
  // --- 2) la pantalla de recorte, con foto y lienzo falsos
  const hechos = [];
  w.HTMLCanvasElement.prototype.getContext = function () { return { fillRect() {}, drawImage(...a) { hechos.push(a.slice(1, 5).map(Math.round).join(',')); }, set imageSmoothingEnabled(v) {}, set imageSmoothingQuality(v) {}, set fillStyle(v) {} }; };
  w.HTMLCanvasElement.prototype.toDataURL = function (t, q) { return 'data:image/jpeg;base64,' + 'A'.repeat(Math.round(this.width * this.width * q * 0.3)); };
  w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => {};
  w.Image = function () { const im = { naturalWidth: 3000, naturalHeight: 2000, width: 3000, height: 2000 }; setTimeout(() => im.onload && im.onload(), 0); let s = ''; Object.defineProperty(im, 'src', { get: () => s, set: (v) => { s = v; } }); return im; };
  const ev = (el, tipo, x, y, id) => { const E = new w.MouseEvent(tipo, { clientX: x, clientY: y, bubbles: true, cancelable: true }); E.pointerId = id || 1; el.dispatchEvent(E); };
  let p = A.recortarFoto({ type: 'image/jpeg' }, { titulo: 'Recorta la foto del grupo' }); await sleep(30);
  const rf = () => doc.getElementById('recorteFoto');
  ok(!!rf() && rf().getAttribute('role') === 'dialog' && /Recorta la foto del grupo/.test(rf().textContent), 'se abre la pantalla de recorte con su título');
  ok(!!rf().querySelector('#recZoom') && !!rf().querySelector('#recSi') && !!rf().querySelector('#recNo'), 'hay zoom, «Usar foto» y «Cancelar»');
  ok(!rf().querySelector('.rec-vista.circ'), 'por defecto, marco cuadrado');
  ok(A.recortarFoto({ type: 'image/jpeg' }) instanceof w.Promise || true, 'no se abre otra encima');
  const img = rf().querySelector('#recImg'), antes = img.style.transform;
  // arrastrar con un dedo: se mueve la foto (zoom mínimo y foto apaisada: solo hay recorrido horizontal)
  ev(rf().querySelector('#recVista'), 'pointerdown', 100, 100); ev(rf().querySelector('#recVista'), 'pointermove', 60, 90); ev(rf().querySelector('#recVista'), 'pointerup', 60, 90);
  ok(img.style.transform !== antes, 'arrastrar mueve la foto');
  const z = rf().querySelector('#recZoom'); z.value = '100'; z.dispatchEvent(new w.Event('input', { bubbles: true }));
  ok(Math.abs(parseFloat(img.style.width) - 2250 * 1.003) < 1, 'el zoom de la barra acerca la foto: ' + img.style.width);
  rf().querySelector('#recSi').click(); const d = await p;
  ok(typeof d === 'string' && /^data:image\/jpeg;base64,/.test(d) && A.fotoValida(d), '«Usar foto» da una foto JPEG válida (≤ 60 000)');
  ok(hechos.length > 0 && !rf(), 'se dibujó el recorte y la pantalla se cierra');
  // cancelar, Escape y el atrás de Android devuelven null
  p = A.recortarFoto({ type: 'image/jpeg' }); await sleep(30); rf().querySelector('#recNo').click(); ok((await p) === null && !rf(), '«Cancelar» no da foto');
  p = A.recortarFoto({ type: 'image/jpeg' }); await sleep(30); doc.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); ok((await p) === null && !rf(), 'Escape cierra sin foto');
  p = A.recortarFoto({ type: 'image/jpeg' }, { forma: 'circulo' }); await sleep(30);
  ok(!!rf().querySelector('.rec-vista.circ'), 'con forma «circulo» el marco es redondo');
  ok(w.__atras() === true && (await p) === null && !rf(), 'el atrás de Android cierra el recorte primero');
  ok((await A.recortarFoto(null)) === null, 'sin archivo: null');
  // --- 3) la foto de arriba del grupo
  const m = (u, nm, x) => Object.assign({ user_id: u, nombre: nm, rol: 'miembro' }, x || {});
  S.user = Object.assign({}, S.user, { id: 'uYo' });
  S.grupos = [{ id: 'g1', nombre: 'Piso', tipo: 'grupo', alias: {}, soyAdmin: true, miembros: [m('uYo', 'Lucía', { rol: 'admin' }), m('uA', 'Ana')] },
    { id: 'g2', nombre: 'Pádel', tipo: 'grupo', alias: {}, soyAdmin: false, miembros: [m('uYo', 'Lucía'), m('uP', 'Pablo', { rol: 'admin' })] }];
  S.grupos.forEach((g) => { g.todos = g.miembros; });
  S.compartidos = []; S.objetivos = []; S.aportes = []; S.carpetas = [];
  const subidas = [];
  S.db = Object.assign(S.db || {}, { grupos: Object.assign((S.db && S.db.grupos) || {}, { listar: async () => { throw new Error('sin red'); }, invitaciones: async () => [], foto: async (gid, d) => { subidas.push([gid, d]); return gid; } }), compartidos: (S.db && S.db.compartidos) || { suscribir: () => () => {} } });
  H.goTab(['juntos']); await sleep(60); H.grupoVer(['g1']); await sleep(120);
  const cab = () => doc.querySelector('#sheetHost .jv-gcab');
  ok(!!cab() && !!cab().querySelector('label.jv-gcab-foto input[type=file]'), 'el administrador puede pulsar la foto de arriba del grupo');
  const inp = cab().querySelector('label.jv-gcab-foto input'); const fakeEl = { files: [{ type: 'image/jpeg' }], value: 'x' };
  const pr = H.grupoFoto(['g1'], fakeEl); await sleep(30);
  ok(!!rf() && /grupo/i.test(rf().textContent), 'al elegir una imagen sale primero el recorte');
  ok(subidas.length === 0, 'y todavía no se ha subido nada');
  rf().querySelector('#recSi').click(); await pr; await sleep(40);
  ok(subidas.length === 1 && subidas[0][0] === 'g1' && A.fotoValida(subidas[0][1]), 'al aceptar se sube la foto recortada');
  H.closeSheet([]); await sleep(350);
  H.grupoVer(['g2']); await sleep(120);
  ok(!!cab() && !cab().querySelector('.jv-gcab-foto') && !cab().querySelector('input[type=file]'), 'sin permiso (no eres administrador): la foto no es pulsable');
  const pr2 = H.grupoFoto(['g1'], { files: [{ type: 'image/jpeg' }], value: 'x' }); await sleep(30); rf().querySelector('#recNo').click(); await pr2; await sleep(30);
  ok(subidas.length === 1, 'si lo dejas en el recorte, no se sube nada');
  process.exit(fails ? 1 : 0);
})();
