// 15/12/2026 · Capturas del feedback de Paloma (datos inventados, no va en `npm test`): viaje con foto y categoría elegida, Saldos por planes
// y «Posibles repetidos» del banco. Uso: node tests/capturas/feedback_paloma.js [--oscuro]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const OSC = process.argv.includes('--oscuro');
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'app.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return null}};})();`;
const FOTO = (() => { // JPEG cuadrado inventado: franja roja arriba, verde abajo (si se ven las dos franjas recortadas por igual, la foto ocupa todo)
  const { execFileSync } = require('child_process'); try { return execFileSync('python3', ['-c', "import base64,io\nfrom PIL import Image,ImageDraw\nim=Image.new('RGB',(400,400),(217,160,102));d=ImageDraw.Draw(im);d.rectangle([0,0,400,60],fill=(192,57,43));d.rectangle([0,340,400,400],fill=(39,174,96));d.ellipse([110,110,290,290],fill=(245,214,180))\nb=io.BytesIO();im.save(b,'JPEG',quality=80);print('data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode())"]).toString().trim(); } catch (e) { return ''; } })();
(async () => {
  const browser = await chromium.launch(); const D = '/tmp/fbp'; fs.mkdirSync(D, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: OSC ? 'dark' : 'light', locale: 'es-ES' });
  const p = await ctx.newPage();
  await p.route('**/*', (r) => { const u = r.request().url();
    if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS, contentType: 'text/javascript' });
    if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: 'text/javascript' });
    if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.abort(); });
  await p.goto(URL_APP);
  await p.waitForFunction(() => window.__APP__ && window.__APP__.S && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50, null, { timeout: 15000 });
  await p.evaluate((FOTO) => { const A = window.__APP__, S = A.S, yo = A.S.user && A.S.user.id || 'uYo'; S.user = Object.assign({}, S.user, { id: yo });
    const m = (u, nm) => ({ user_id: u, nombre: nm, rol: 'miembro' }), hoy = new Date(), iso = (n) => { const x = new Date(hoy); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
    S.grupos = [{ id: 'g1', nombre: 'Nosotros', tipo: 'grupo', alias: {}, miembros: [m(yo, 'Lucía'), m('uA', 'Tete')], todos: [m(yo, 'Lucía'), m('uA', 'Tete')] }];
    const c = (id, cat, imp, pag, rep, tid, d) => ({ id, grupoId: 'g1', tipo: 'Gasto', categoria: cat, descripcion: id, importe: imp, pagadoPor: pag, reparto: rep, modo: 'igual', creadoPor: pag, createdAt: '2026-12-11T10:00:00Z', fecha: iso(d), carpetaId: tid });
    S.compartidos = [c('Cena en el puerto', 'Restaurantes y bares', 96, yo, { [yo]: 48, uA: 48 }, 't1', -3), c('Pintxos', 'Restaurantes y bares', 38.5, 'uA', { [yo]: 19.25, uA: 19.25 }, 't1', -2),
      c('Surf', 'Deporte', 120, 'uA', { [yo]: 60, uA: 60 }, 't1', -2), c('Gasolina', 'Transporte', 64, 'uA', { [yo]: 32, uA: 32 }, 't1', -4), c('Imán', 'Regalos', 12, yo, { [yo]: 6, uA: 6 }, 't1', -2),
      c('Luz', 'Suministros', 70, yo, { [yo]: 35, uA: 35 }, null, -10), c('Hotel Cádiz', 'Viajes', 240, yo, { [yo]: 120, uA: 120 }, 't2', -30), c('Cena larga en la terraza del puerto de Cádiz', 'Restaurantes y bares', 90, yo, { [yo]: 45, uA: 45 }, 't2', -29), c('Super', 'Supermercado', 160, 'uA', { [yo]: 80, uA: 80 }, null, -6)];
    S.objetivos = []; S.aportes = [];
    S.carpetas = [{ id: 't2', grupoId: 'g1', nombre: 'Viaje a Cádiz', icono: 'plane', desde: iso(-31), hasta: iso(-28), cerrada: null, createdAt: '2026-11-01T09:00:00Z' }, { id: 't1', grupoId: 'g1', nombre: 'Viaje a Hondarribia', icono: 'plane', desde: iso(-4), hasta: iso(-2), cerrada: null, foto: FOTO, fotoCol: true, createdAt: '2026-12-10T09:00:00Z' }];
    S.db = Object.assign(S.db || {}, { carpetas: { suscribir: () => () => {}, editar: async () => ({}) }, grupos: Object.assign({}, S.db && S.db.grupos, { listar: async () => { throw new Error('x'); }, invitaciones: async () => [] }) });
    A.H.grupoVer(['g1']); }, FOTO);
  await p.waitForTimeout(500);
  await p.evaluate(() => { window.__APP__.H.temaVer(['t1']); }); await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(D, '1-viaje' + (OSC ? '-osc' : '') + '.png') });
  await p.evaluate(() => { window.__APP__.H.temaCatVer(['t1', 'Restaurantes y bares']); }); await p.waitForTimeout(600);
  await p.screenshot({ path: path.join(D, '2-categoria' + (OSC ? '-osc' : '') + '.png') });
  await p.evaluate(() => { const H = window.__APP__.H; H.temaVer(['']); H.grupoTab(['saldos']); H.saldosVer(['planes']); }); await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(D, '3-saldos-planes' + (OSC ? '-osc' : '') + '.png') });
  await p.evaluate(() => { const A = window.__APP__; A.H.closeSheet && A.H.closeSheet([]); A.H.compRapido(['g:g1']); const F = A.form(); F.importe = '48,50'; F.desc = 'Comida'; A.H.crInvito([]); }); await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(D, '4-invito-rapido' + (OSC ? '-osc' : '') + '.png') });
  await p.evaluate(() => { const A = window.__APP__; A.H.closeSheet && A.H.closeSheet([]); A.H.compNuevoEn(['g1']); }); await p.waitForTimeout(500);
  await p.evaluate(() => { const A = window.__APP__; const i = document.querySelector('#fImporte'); if (i) i.value = '48,50'; A.H.compModo(['invito']); const s = document.querySelector('#compField'); s && s.scrollIntoView(); }); await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(D, '5-invito-form' + (OSC ? '-osc' : '') + '.png') });
  // saldos de un grupo de dos (boceto del dueño): cerrado, a mitad de la transición y abierto; luego por categorías
  await p.evaluate(() => { const A = window.__APP__; A.H.closeSheet && A.H.closeSheet([]); A.S.compartidos.push({ id: 'Pago', grupoId: 'g1', tipo: 'Liquidación', categoria: 'Liquidación', importe: 20, pagadoPor: 'uA', reparto: { [A.S.user.id]: 20 }, modo: 'igual', creadoPor: 'uA', createdAt: '2026-12-12T10:00:00Z', fecha: new Date().toISOString().slice(0, 10) });
    A.H.grupoVer(['g1']); A.H.grupoTab(['saldos']); const c = document.querySelector('#saldosDos'); c && c.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(D, '6-saldo-cerrado' + (OSC ? '-osc' : '') + '.png') });
  await p.evaluate(() => window.__APP__.H.saldoAbrir([])); await p.waitForTimeout(220);
  await p.screenshot({ path: path.join(D, '7-saldo-mitad' + (OSC ? '-osc' : '') + '.png') });
  await p.waitForTimeout(700);
  await p.screenshot({ path: path.join(D, '8-saldo-abierto' + (OSC ? '-osc' : '') + '.png') });
  await p.evaluate(() => { window.__APP__.H.saldoSeg(['cats']); const c = document.querySelector('#saldosDos'); c && c.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(D, '9-saldo-cats' + (OSC ? '-osc' : '') + '.png') });
  // 15/12: tocar un trozo enseña sus movimientos
  await p.evaluate(() => { window.__APP__.H.saldoSeg(['planes']); }); await p.waitForTimeout(400);
  await p.evaluate(() => { const f = document.querySelector('#saldosDos .sd-f'); f && f.click(); const m = document.querySelector('#sdMovs'); m && m.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(700);
  console.log('movs', await p.evaluate(() => { const m = document.querySelector('#sdMovs'); return m ? m.querySelectorAll('.list > *').length : -1; }));
  await p.screenshot({ path: path.join(D, '10-saldo-movs' + (OSC ? '-osc' : '') + '.png') });
  console.log('desborde', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  await browser.close();
})();
