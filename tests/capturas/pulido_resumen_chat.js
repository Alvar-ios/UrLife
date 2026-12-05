// 4/12/2026 · Capturas en Chromium (no va en `npm test`): cabecera de Movimientos centrada, «En qué gastas» sin tarjeta, chat y hoja del calendario.
// Uso: node tests/capturas/pulido_resumen_chat.js [--capturas=/tmp/carpeta] [--oscuro]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARG = {}; process.argv.slice(2).forEach((a) => { const m = /^--([a-z0-9-]+)(?:=(.*))?$/.exec(a); if (m) ARG[m[1]] = m[2] === undefined ? true : m[2]; });
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};})();`;
const OUT = ARG.capturas || '/tmp/pulido'; fs.mkdirSync(OUT, { recursive: true });
let malos = 0; const mal = (m) => { malos++; console.log('  MAL ' + m); };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: ARG.oscuro === false ? 'light' : 'dark', locale: 'es-ES' });
  await ctx.addInitScript('try{localStorage.clear()}catch(e){}');
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  await p.route('**/*', (r) => { const u = r.request().url();
    if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS, contentType: 'text/javascript' });
    if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: /css|fonts/.test(u) ? 'text/css' : 'text/javascript' });
    if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.abort(); });
  await p.goto(URL_APP);
  await p.waitForFunction(() => window.__APP__ && window.__APP__.S && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50, null, { timeout: 15000 });
  await p.waitForTimeout(500);
  // 1) Movimientos · Resumen
  await p.evaluate(() => { const A = window.__APP__; if (!A.cfg().compararVersiones) A.H.compararToggle([]); A.S.tab = 'movimientos'; A.render(); }); await p.waitForTimeout(900);
  await p.screenshot({ path: path.join(OUT, 'mov-resumen.png') });
  await p.evaluate(() => { document.querySelectorAll('.kpi').forEach((k) => { if (!k.querySelector('.kpi-chip')) { const c = document.createElement('span'); c.className = 'kpi-chip baja'; c.textContent = '↓ 23 %'; k.appendChild(c); } }); });
  await p.screenshot({ path: path.join(OUT, 'mov-chips.png'), clip: { x: 0, y: 300, width: 390, height: 240 } });
  const ch2 = await p.evaluate(() => [...document.querySelectorAll('.kpi')].map((k) => { const c = k.querySelector('.kpi-chip'), l = k.querySelector('.l'), v = k.querySelector('.v'); if (!c) return null; const rc = c.getBoundingClientRect(), a = [l, v].filter(Boolean).map((e) => { const r = e.getBoundingClientRect(); const t = document.createRange(); t.selectNodeContents(e); const rt = t.getBoundingClientRect(); return !(rc.right < rt.left || rc.left > rt.right || rc.bottom < rt.top || rc.top > rt.bottom); }); return a.some(Boolean); }));
  console.log('chips pisan', JSON.stringify(ch2)); if (ch2.some((x) => x)) mal('la nota de fluctuación pisa un texto');
  await p.screenshot({ path: path.join(OUT, 'mov-mes.png'), clip: { x: 0, y: 0, width: 390, height: 330 } });
  const cab = await p.evaluate(() => { const m = document.querySelector('.mov-sel-m b'), c = document.querySelector('.mov-cab.mov-sel'); if (!m || !c) return null; const rm = m.getBoundingClientRect(), rc = c.getBoundingClientRect(), W = innerWidth, fl = [...document.querySelectorAll('.mov-cab .mov-flecha')].map((e) => e.getBoundingClientRect()); return { centro: Math.round((rm.left + rm.right) / 2), pantalla: W / 2, gapIzq: Math.round(rm.left - fl[0].right), gapDer: Math.round(fl[1].left - rm.right) }; });
  console.log('cabecera', JSON.stringify(cab));
  if (!cab) mal('no hay cabecera nueva'); else { if (Math.abs(cab.centro - cab.pantalla) > 4) mal('el mes no está centrado: ' + cab.centro + ' vs ' + cab.pantalla); if (cab.gapIzq > 40 || cab.gapDer > 40) mal('las flechas están lejos del mes'); }
  // animación mes → año: se ve el fantasma un instante
  await p.evaluate(() => window.__APP__.H.movModoCab(['anio'])); await p.waitForTimeout(120);
  await p.screenshot({ path: path.join(OUT, 'mov-mes-a-anio-medio.png'), clip: { x: 0, y: 40, width: 390, height: 220 } });
  await p.waitForTimeout(700);
  await p.screenshot({ path: path.join(OUT, 'mov-anio.png'), clip: { x: 0, y: 0, width: 390, height: 330 } });
  await p.evaluate(() => window.__APP__.H.movModoCab(['mes'])); await p.waitForTimeout(700);
  // 2) Chat
  await p.evaluate(() => { const A = window.__APP__, S = A.S; S.user = Object.assign({}, S.user, { id: 'uYo' });
    const m = (u, nm, x) => Object.assign({ user_id: u, nombre: nm, rol: 'miembro' }, x || {});
    S.grupos = [{ id: 'g1', nombre: 'Granjo', tipo: 'grupo', alias: {}, soyAdmin: true, miembros: [m('uYo', 'Álvaro', { rol: 'admin' }), m('uA', 'Paloma'), m('uB', 'Jorge'), m('uC', 'Alfredo')] }]; S.grupos.forEach((g) => { g.todos = g.miembros; });
    S.compartidos = []; const t = Date.now();
    const bd = [['uA', 'Hola, hay chat ahora', 50], ['uYo', 'Qué bien, ya era hora', 45], ['uB', '¿Quién pone la gasolina del finde?', 20], ['uYo', 'Yo, luego lo apunto', 5]].map((x, i) => ({ id: 'x' + i, autor: x[0], texto: x[1], creado_en: new Date(t - x[2] * 60000).toISOString() }));
    S.objetivos = []; S.aportes = []; S.carpetas = [];
    S.db = Object.assign(S.db || {}, { grupos: { listar: async () => { throw new Error('x'); }, invitaciones: async () => [] }, compartidos: { suscribir: () => () => {} }, rpc: async (n) => (n === 'mensajes_grupo' ? bd.slice().reverse() : null) });
    A.S.tab = 'juntos'; A.render(); A.H.grupoVer(['g1']); }); await p.waitForTimeout(700);
  await p.evaluate(() => window.__APP__.H.grupoTab(['chat'])); await p.waitForTimeout(900);
  console.log(await p.evaluate(() => JSON.stringify({ sheet: !!document.querySelector('.sheet'), tab: window.__APP__.S && document.querySelector('.sheet') ? document.querySelector('.sheet').textContent.slice(0, 120) : '', btn: !!document.querySelector('.jv-chat'), v4: window.__APP__.versionDe ? window.__APP__.versionDe('juntos') : '?' })));
  await p.screenshot({ path: path.join(OUT, 'chat.png') });
  const ch = await p.evaluate(() => { const l = document.querySelector('.msg-lista'), n = document.querySelector('.msg-nuevo'), s = document.querySelector('.sheet'); if (!l || !n) return null; const rl = l.getBoundingClientRect(), rn = n.getBoundingClientRect(); return { listaAlto: Math.round(rl.height), inputBajo: Math.round(rn.bottom), pantalla: innerHeight, burbujas: document.querySelectorAll('.msg-burbuja').length, chatBtn: !!document.querySelector('.jv-chat') }; });
  console.log('chat', JSON.stringify(ch)); if (!ch) mal('no sale el chat'); else { if (ch.listaAlto < 300) mal('la lista del chat es pequeña: ' + ch.listaAlto); if (ch.inputBajo > ch.pantalla - 10) mal('el campo del chat queda fuera de pantalla'); if (!ch.chatBtn) mal('no hay botón de chat junto al engranaje'); }
  await p.evaluate(() => { const i = document.querySelector('.msg-in'); i.focus(); }); await p.waitForTimeout(600);
  await p.screenshot({ path: path.join(OUT, 'chat-foco.png') });
  // 2b) Compartir un gasto con el teclado de la app
  await p.evaluate(() => { const A = window.__APP__; A.H.closeSheet([]); }); await p.waitForTimeout(500);
  await p.evaluate(() => { const A = window.__APP__; A.H.compRapido(['g:g1']); }); await p.waitForTimeout(900);
  for (const k of ['2', '4', ',', '5']) await p.evaluate((k) => { const b = document.querySelector('#sheetHost [data-click="tecK|' + k + '"]'); if (b) b.click(); }, k);
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(OUT, 'compartir-teclado.png') });
  const ct = await p.evaluate(() => { const n = document.querySelector('#sheetHost .tec-num'); return n ? { fs: parseFloat(getComputedStyle(n).fontSize), txt: n.textContent, tec: !!document.querySelector('#sheetHost #tec:not([hidden])') } : null; });
  console.log('compartir', JSON.stringify(ct)); if (!ct || ct.fs < 30 || !ct.tec) mal('la cifra de compartir es pequeña o falta el teclado de la app');
  // 2c) Debes / Te deben
  await p.evaluate(() => { const A = window.__APP__, S = A.S; A.H.closeSheet([]); S.compartidos = [{ id: 'c1', grupoId: 'g1', fecha: '2026-12-01', tipo: 'Gasto', categoria: 'Otros', descripcion: 'Cena', importe: 60, pagadoPor: 'uA', reparto: { uYo: 30, uA: 30 }, modo: 'igual', creadoPor: 'uA', createdAt: '2026-12-01T10:00:00Z' }, { id: 'c2', grupoId: 'g1', fecha: '2026-12-02', tipo: 'Gasto', categoria: 'Otros', descripcion: 'Gasolina', importe: 90, pagadoPor: 'uYo', reparto: { uYo: 30, uB: 30, uC: 30 }, modo: 'igual', creadoPor: 'uYo', createdAt: '2026-12-02T10:00:00Z' }]; S.tab = 'juntos'; S.juntosVer = ''; A.render(); }); await p.waitForTimeout(700);
  await p.screenshot({ path: path.join(OUT, 'juntos-cajas.png'), clip: { x: 0, y: 0, width: 390, height: 420 } });
  await p.evaluate(() => { const b = document.querySelector('button.jv-ficha.te'); if (b) b.click(); }); await p.waitForTimeout(700);
  await p.screenshot({ path: path.join(OUT, 'juntos-saldos.png') });
  await p.evaluate(() => { const b = document.querySelector('#sheetHost [data-click^="jsConfirmar|u"]'); if (b) b.click(); }); await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(OUT, 'juntos-saldos-confirmar.png') });
  const js = await p.evaluate(() => ({ filas: document.querySelectorAll('#sheetHost .jv-saldo').length, conf: /Confirmas/.test((document.querySelector('#sheetHost') || {}).textContent || '') })); console.log('saldos', JSON.stringify(js)); if (!js.filas) mal('la hoja de «Te deben» no sale');
  // 2d) Ingreso nuevo: ¿dónde se marca Saveback / Cashback?
  if (ARG.ingreso) {
    await p.evaluate(() => { const A = window.__APP__; A.H.closeSheet([]); A.S.tab = 'movimientos'; A.render(); }); await p.waitForTimeout(500);
    await p.evaluate(() => { const A = window.__APP__; A.H.openMovForm([]); }); await p.waitForTimeout(800);
    await p.evaluate(() => { try { window.__APP__.H.pickTipo(['Ingreso'], null); } catch (e) {} }); await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(OUT, 'ingreso.png') });
    console.log('chips', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#sheetHost .chip, #sheetHost .tec-cat, #sheetHost button')].map((b) => b.textContent.trim()).filter(Boolean).slice(0, 40))));
  }
  if (ARG.ingreso) {
    await p.evaluate(() => { const A = window.__APP__; A.H.closeSheet([]); A.S.movimientos = A.S.movimientos.concat([{ id: 'mEd1', fecha: '2026-12-02', tipo: 'Ingreso', categoria: 'Saveback', descripcion: 'Trade Republic', importe: 15 }]); A.H.openMovForm(['mEd1']); }); await p.waitForTimeout(900);
    await p.screenshot({ path: path.join(OUT, 'editar-ingreso.png') });
  }
  // 3) Calendario
  await p.evaluate(() => { const A = window.__APP__; A.S.db.rpc = async (n) => (n === 'calendario_enlace' ? 'a'.repeat(64) : null); window.SUPABASE_CONFIG = Object.assign({}, window.SUPABASE_CONFIG, { url: 'https://abc.supabase.co' }); A.H.closeSheet([]); }); await p.waitForTimeout(500);
  await p.evaluate(() => window.__APP__.H.calEnlaceAbrir([])); await p.waitForTimeout(900);
  await p.screenshot({ path: path.join(OUT, 'calendario.png') });
  if (err.length) mal('errores: ' + err.slice(0, 2).join(' | '));
  await browser.close(); console.log(malos ? 'HAY ' + malos + ' PROBLEMAS' : 'Todo bien'); process.exit(malos ? 1 : 0);
})();
