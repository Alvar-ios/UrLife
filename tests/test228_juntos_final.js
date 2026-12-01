// Juntos definitivo (29/11/2026, fase34/juntos-final): 1) sin recuadro de fuera en «Debes / Te deben», 2) Amigos en «Historias» o «Círculos» (los del 13/11),
// 3) fotos de grupo cuadradas 1:1 y nítidas. Datos inventados. jsdom no mide: las medidas reales están en tests/capturas/juntos_final.js (Chromium).
const fs = require('fs'), path = require('path');
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
console.error = () => {};
(async () => {
  const pad = (n) => String(n).padStart(2, '0'), d = new Date(), hoy = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const antes = '2026-11-01T10:00:00Z', despues = '2026-11-20T10:00:00Z', FOTO = 'data:image/jpeg;base64,/9j/AAA=';
  const e = makeEnv({ version: { juntos: 0 }, cfg: { app: { nombre: 'Lucía', vistoJuntos: antes }, meta: { onboarded: true } }, session: { user: { email: 'a@a.com', id: 'uYo' } } });
  await sleep(150);
  const A = e.w.__APP__, H = A.H, S = A.S, doc = e.doc;
  S.user = Object.assign({}, S.user, { id: 'uYo' });
  const m = (u, nm, x) => Object.assign({ user_id: u, nombre: nm, rol: 'miembro' }, x || {});
  const yo = m('uYo', 'Lucía', { rol: 'admin' });
  S.grupos = [
    { id: 'g1', nombre: 'Piso', tipo: 'grupo', alias: {}, soyAdmin: true, foto: FOTO, miembros: [yo, m('uA', 'Ana'), m('uB', 'Bea')] },
    { id: 'g2', nombre: 'Pádel', tipo: 'grupo', alias: {}, soyAdmin: true, miembros: [yo, m('uP', 'Pablo')] }];
  S.grupos.forEach((g) => { g.todos = g.miembros; });
  const c = (id, gid, imp, pag, rep, desc, cre) => ({ id, grupoId: gid, tipo: 'Gasto', categoria: 'Otros', descripcion: desc, importe: imp, pagadoPor: pag, creadoPor: pag, reparto: rep, modo: 'igual', fecha: hoy, createdAt: cre || antes });
  S.compartidos = [c('k1', 'g1', 30, 'uYo', { uYo: 10, uA: 10, uB: 10 }, 'Compra'), c('k2', 'g2', 20, 'uP', { uYo: 10, uP: 10 }, 'Pistas'), c('k4', 'g1', 8, 'uA', { uYo: 4, uA: 4 }, 'Pan', despues)];
  S.objetivos = []; S.aportes = []; S.carpetas = [];
  S.db = Object.assign(S.db || {}, { grupos: (S.db && S.db.grupos) || { listar: async () => ({ grupos: [], miembros: [] }) }, compartidos: (S.db && S.db.compartidos) || { suscribir: () => () => {} }, rpc: async () => null });
  S.db.grupos.listar = async () => { throw new Error('sin red'); }; S.db.grupos.invitaciones = async () => [];
  H.goTab(['juntos']); await sleep(60);
  const q = (s) => doc.querySelector('#content ' + s), qa = (s) => [...doc.querySelectorAll('#content ' + s)];
  const src = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8'), css = fs.readFileSync(path.join(__dirname, '..', 'look.css'), 'utf8');

  // 1) sin recuadro de fuera
  ok(/\.card\.jv5-cab\s*\{[^}]*background:\s*transparent[^}]*border:\s*0[^}]*box-shadow:\s*none[^}]*padding:\s*0/.test(css), 'look.css: la tarjeta de arriba pierde fondo, borde, sombra y relleno');
  ok(!!q('.jv5-cab .jv-fichas') && qa('.jv5-cab .jv-ficha').length === 2 && !!q('.jv5-cab .jv-compartir'), 'siguen las dos cajas y el botón «Compartir un gasto»');

  // 2) Amigos: siempre en círculos (30/11: sin «historias» ni selector)
  ok(!q('.jv6-vsel') && !q('.jv6-amigos') && !!q('.jv6-circ'), 'Amigos: solo círculos, sin selector ni historias');
  ok(!/juntosAmigosVista|JV_AMIGOS_DEF/.test(src), 'ya no queda el interruptor de historias en el código');
  const cs = qa('.jv6-circ .jv-c:not(.jv6-inv-c)');
  ok(!q('.jv6-amigos') && cs.length === 3, 'con «Círculos»: un círculo por amigo (Ana, Bea y Pablo): ' + cs.length);
  ok(!!q('.jv6-circ .jv6-inv-c') && q('.jv6-circ').firstElementChild.classList.contains('jv6-inv-c'), '«Invitar» sigue siendo el primero');
  const ana = cs.find((x) => /Ana/.test(x.textContent)), pab = cs.find((x) => /Pablo/.test(x.textContent));
  ok(!!ana && !!ana.querySelector('.ins-aro-v') && /te debe|le debes/.test(ana.textContent) && /€/.test(ana.textContent), 'el círculo lleva el aro con lo que debe y la cifra dentro');
  ok(!!pab && /€/.test(pab.textContent), 'Pablo (mi pago del pádel) también con cifra');
  { const norm = (c) => { const t = doc.createElement('i'); t.style.background = c; return t.style.background; };
    const aro = (x) => norm(x.style.getPropertyValue('--aro')), cara = (x) => x.querySelector('.jv-c-cara .avatar').style.background;
    ok(!!ana && !!aro(ana) && norm(A.degradePersona(ana.style.getPropertyValue('--aro'))) === cara(ana) && !!pab && norm(A.degradePersona(pab.style.getPropertyValue('--aro'))) === cara(pab), 'el aro lleva el color de la persona (su cara es el degradado de ese mismo color), no siempre el verde de «te debe»');
    ok(cs.length > 1 && new Set(cs.map(aro)).size > 1, 'personas distintas, aros de colores distintos');
    ok(/\.jv-c \.ins-aro-v\s*\{[^}]*stroke:\s*var\(--aro/.test(css) && /color-mix\(in srgb, var\(--aro, var\(--ic\)\) 78%, #fff\)/.test(css), 'look.css: aro con --aro y algo más claro en oscuro (contraste)');
    ok(/\.jv-c\.nuevo \.ins-aro::after[^}]*background:\s*var\(--accent\)/.test(css), 'el punto de novedad sigue aparte, con su color de aviso'); }
  ok(!!ana && !!ana.querySelector('.jv-c-cara .cara, .jv-c-cara .avatar'), 'la cara redonda abajo a la derecha, como el 13/11');
  ok(ana.classList.contains('nuevo') && qa('.jv6-circ .jv-c.nuevo').length === 1 && /novedades/.test(ana.getAttribute('aria-label')), 'lo nuevo de Ana se marca (punto) y se dice a los lectores');
  ok(/\.jv6-circ\b/.test(css.slice(css.indexOf(':is(.pill-row'), css.indexOf(':is(.pill-row') + 900)), 'el carrusel de círculos tiene overflow-y:hidden y no arrastra la hoja (lista de look.css)');
  ok(/\.jv-c\.nuevo \.ins-aro::after/.test(css), 'look.css: punto de «nuevo» distinto del aro de deuda');
  qa('.jv6-circ .jv-c')[1].click(); await sleep(80);
  ok(!!doc.querySelector('#sheetHost') && doc.querySelector('#sheetHost').textContent.length > 20, 'tocar un círculo abre la hoja de esa persona');
  H.closeSheet([]); await sleep(350);

  // 3) fotos cuadradas y nítidas
  ok(/\.jv6-img\s*\{[^}]*aspect-ratio:\s*1 \/ 1/.test(css) && /\.jv6-foto\s*\{[^}]*aspect-ratio:\s*1 \/ 1[^}]*object-fit:\s*cover/.test(css), 'la foto de la tarjeta del grupo es 1:1 y recorta centrada (cover)');
  ok(/\.jv-g-foto\.grande\s*\{[^}]*aspect-ratio:\s*1 \/ 1/.test(css) && /\.jv-g-foto\s*\{[^}]*aspect-ratio:\s*1 \/ 1/.test(css), 'cabecera del grupo y hoja de ajustes: también 1:1');
  ok(!/\.jv6-img\s*\{[^}]*height:\s*84px/.test(css) && !/\.jv6-grupos\.uno \.jv6-img\s*\{[^}]*height:\s*120px/.test(css), 'ya no hay alturas fijas que deformaban la foto');
  ok(!!q('.jv6-g img.jv6-foto') && q('.jv6-g img.jv6-foto').getAttribute('src') === FOTO, 'la tarjeta enseña la foto del grupo');
  ok(/FOTO_LADOS = \[400,/.test(src) && /FOTO_MAX = 60000/.test(src), 'la foto se guarda hasta 400 px (antes 192) y sigue dentro de los 60 000 caracteres de la base de datos');

  ok(/\.jv6-grupos\s*\{[^}]*grid-template-columns:\s*repeat\(3,/.test(css), 'los grupos van de 3 en fila');
  ok(/\.jv6-gn\s*\{[^}]*-webkit-line-clamp:\s*2/.test(css), 'el nombre del grupo ocupa como mucho 2 líneas');
  ok(/\.jv6-grupos\.uno\s*\{\s*grid-template-columns:\s*1fr/.test(css), 'un solo grupo sigue en una fila ancha');

  // fotoReducir con un lienzo falso: elige el tamaño más grande que cabe y baja calidad antes que tamaño
  { const w = e.w, tam = (L, q) => 'data:image/jpeg;base64,' + 'A'.repeat(Math.round(L * L * q * 0.55)), usados = [];
    w.HTMLCanvasElement.prototype.getContext = function () { const cv = this; return { fillRect() {}, drawImage() {}, set imageSmoothingEnabled(v) {}, set imageSmoothingQuality(v) {}, set fillStyle(v) {} }; };
    w.HTMLCanvasElement.prototype.toDataURL = function (t, q) { usados.push(this.width + '@' + q.toFixed(2)); return tam(this.width, q); };
    w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => {};
    const Img = w.Image; w.Image = function () { const im = { naturalWidth: 3000, naturalHeight: 2000, width: 3000, height: 2000 }; setTimeout(() => im.onload && im.onload(), 0); return im; };
    let r = null, er = null; try { r = await A.fotoReducir({}); } catch (x) { er = x; } w.Image = Img;
    ok(!er && A.fotoValida(r), 'fotoReducir devuelve una foto válida (≤ 60 000)' + (er ? ' · ' + er.message : ''));
    ok(usados.length > 0 && /^400@/.test(usados[0]), 'empieza por el tamaño grande (400) y la mejor calidad: ' + usados.slice(0, 3).join(', '));
    ok(r && r.length > 20000, 'aprovecha el tope (no se queda en una foto diminuta): ' + (r ? r.length : 0) + ' caracteres');
  }
  process.exit(fails ? 1 : 0);
})();
