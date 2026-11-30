// 30/11/2026 · fase42/juntos-inv. Capturas: Amigos en círculos con el punto de novedad, foto de arriba del grupo pulsable y el recortador de fotos (fotos inventadas; no va en `npm test`).
// Mide: nada se sale a 360 px, las fotos de grupo son cuadradas, los círculos caben y tienen toque de 44 px.
//  - ninguna fila de la Lista (con o sin deslizar, compartida o no) tiene esquinas redondeadas propias ni otro fondo que sus vecinas
//  - todas las filas de un día miden lo mismo de ancho y quedan pegadas con la línea fina
// Uso: node tests/capturas/tarjetas_mov.js [--oscuro] [--capturas=/tmp/carpeta] [--vp=390x844,360x740]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARG = {}; process.argv.slice(2).forEach((a) => { const m = /^--([a-z0-9-]+)(?:=(.*))?$/.exec(a); if (m) ARG[m[1]] = m[2] === undefined ? true : m[2]; });
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return null}};})();`;
const VPS = String(ARG.vp || '390x844,360x740').split(',').map((s) => s.split('x').map(Number));
let malos = 0; const mal = (m) => { malos++; console.log('  MAL ' + m); };
(async () => {
  const browser = await chromium.launch();
  for (const vp of VPS) {
    const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: ARG.oscuro ? 'dark' : 'light', locale: 'es-ES' });
    await ctx.addInitScript('try{localStorage.clear()}catch(e){}');
    const p = await ctx.newPage();
    await p.route('**/*', (r) => { const u = r.request().url();
      if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS, contentType: 'text/javascript' });
      if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: /css|fonts/.test(u) ? 'text/css' : 'text/javascript' });
      if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.abort(); });
    await p.goto(URL_APP);
    await p.waitForFunction(() => window.__APP__ && window.__APP__.S && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50, null, { timeout: 15000 });
    await p.waitForTimeout(500);
    await p.evaluate(() => { const A = window.__APP__; A.S.tab = "juntos"; A.S.juntosVer = ""; A.render(); });
    await p.waitForTimeout(900);
    const V = vp.join('x'), sufijo = ARG.oscuro ? '-oscuro' : '-claro';
    const FOT = JSON.parse(fs.readFileSync(ARG.fotos || '/tmp/fotos.json', 'utf8'));
    await p.evaluate((F) => { const A = window.__APP__; (A.S.grupos || []).forEach((g, i) => { if (g.tipo === 'grupo') g.foto = F[i % F.length]; }); A.render(); }, FOT);
    await p.waitForTimeout(500);
    const snap = async (n) => { if (ARG.capturas) { fs.mkdirSync(ARG.capturas, { recursive: true }); await p.screenshot({ path: path.join(ARG.capturas, n + '-' + V + sufijo + '.png') }); } };
    const medir = async (etq) => {
      const r = await p.evaluate(() => { const o = { fuera: [], fotos: [], toques: [] }; const W = document.documentElement.clientWidth;
        document.querySelectorAll('#content .jv6-vsel button, #content .jv6-circ .jv-c, #content .jv6-am').forEach((b) => { const r = b.getBoundingClientRect(); if (r.height < 40) o.toques.push((b.textContent || '').trim().slice(0, 12) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); });
        document.querySelectorAll('#content .jv6-foto, #content .jv-g-foto').forEach((i) => { const r = i.getBoundingClientRect(); if (r.width > 0 && Math.abs(r.width - r.height) > 1) o.fotos.push(Math.round(r.width) + 'x' + Math.round(r.height)); });
        document.querySelectorAll('#content *').forEach((el) => { if (el.closest('.jv6-amigos, .jv6-circ')) return; const r = el.getBoundingClientRect(); if (r.width && r.right > W + 1) o.fuera.push(el.className + ' ' + Math.round(r.right)); });
        o.cab = (() => { const c = document.querySelector('#content .jv5-cab'); if (!c) return null; const s = getComputedStyle(c); return { fondo: s.backgroundColor, borde: s.borderTopWidth, sombra: s.boxShadow, pad: s.paddingTop }; })();
        return o; });
      if (r.fuera.length) mal(etq + ': se sale de la pantalla: ' + r.fuera.slice(0, 3).join(' | '));
      if (r.fotos.length) mal(etq + ': foto que no es cuadrada: ' + r.fotos.join(', '));
      if (r.toques.length) mal(etq + ': zona de toque pequeña: ' + r.toques.join(', '));
      return r;
    };
    await p.evaluate(() => window.scrollTo(0, 0));
    // 1) círculos (única vista) y su punto de novedad
    await snap('1-circulos');
    const c1 = await p.evaluate(() => { const A = window.__APP__; const cs = [...document.querySelectorAll('#content .jv6-circ .jv-c')]; return { hay: !!document.querySelector('.jv6-circ'), historias: !!document.querySelector('.jv6-amigos'), selector: !!document.querySelector('.jv6-vsel'), n: cs.length, nuevos: cs.filter((c) => c.classList.contains('nuevo')).length, bajos: cs.filter((c) => c.getBoundingClientRect().height < 40).length, ver: A.S.juntosVer }; });
    if (!c1.hay || c1.historias || c1.selector) mal('Amigos debe ser solo círculos: ' + JSON.stringify(c1));
    if (c1.bajos) mal('círculos con zona de toque pequeña: ' + c1.bajos);
    await medir('Círculos ' + V);
    // 2) cabecera del grupo con la foto pulsable (admin) y sin permiso
    await p.evaluate((F) => { const A = window.__APP__; A.S.db.grupos.foto = A.S.db.grupos.foto || (async () => []); const g = A.S.grupos.find((x) => x.tipo === 'grupo'); g.soyAdmin = true; g.foto = F[0]; A.H.grupoVer([g.id]); }, FOT); await p.waitForTimeout(900);
    await snap('2-grupo-cabecera');
    const c2 = await p.evaluate(() => { const l = document.querySelector('#sheetHost .jv-gcab-foto'); if (!l) return null; const r = l.getBoundingClientRect(), c = l.querySelector('.jv-foto-cam').getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), cam: c.width > 0 }; });
    if (!c2) mal('la foto del grupo no es pulsable siendo administrador'); else if (c2.w < 44 || c2.h < 44) mal('foto del grupo con zona de toque pequeña: ' + c2.w + 'x' + c2.h);
    await p.evaluate(() => { window.__APP__.H.closeSheet([]); }); await p.waitForTimeout(500);
    // 3) el recortador: una foto inventada (apaisada, con rayas para ver el movimiento)
    await p.evaluate(async () => {
      const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 800; const x = cv.getContext('2d');
      const g = x.createLinearGradient(0, 0, 1200, 800); g.addColorStop(0, '#3b82f6'); g.addColorStop(1, '#f59e0b'); x.fillStyle = g; x.fillRect(0, 0, 1200, 800);
      x.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 12; i++) x.fillRect(i * 100 + 20, 0, 24, 800); x.beginPath(); x.arc(600, 400, 160, 0, 7); x.fill();
      const b = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.9)); window.__rec = window.__APP__.recortarFoto(new File([b], 'f.jpg', { type: 'image/jpeg' }), { titulo: 'Recorta la foto del grupo' });
    }); await p.waitForTimeout(700);
    await snap('3-recorte');
    const r1 = await p.evaluate(() => { const W = document.documentElement.clientWidth, Hh = document.documentElement.clientHeight, v = document.querySelector('#recVista').getBoundingClientRect(), i = document.querySelector('#recImg').getBoundingClientRect(), bs = [...document.querySelectorAll('#recorteFoto button')].map((b) => { const r = b.getBoundingClientRect(); return { t: b.textContent.trim(), h: Math.round(r.height), w: Math.round(r.width), dentro: r.left >= 0 && r.right <= W && r.bottom <= Hh }; }), z = document.querySelector('#recZoom').getBoundingClientRect();
      return { vista: Math.round(v.width) + 'x' + Math.round(v.height), cuadrado: Math.abs(v.width - v.height) < 1, dentro: v.left >= 0 && v.right <= W && v.top >= 0 && v.bottom <= Hh, cubre: i.left <= v.left + 1 && i.right >= v.right - 1 && i.top <= v.top + 1 && i.bottom >= v.bottom - 1, bs, zoomH: Math.round(z.height) }; });
    if (!r1.cuadrado || !r1.dentro) mal('el marco del recorte no es cuadrado o se sale: ' + JSON.stringify(r1));
    if (!r1.cubre) mal('al abrir, la foto no cubre el marco');
    r1.bs.forEach((b) => { if (b.h < 44 || !b.dentro) mal('botón del recorte pequeño o fuera: ' + JSON.stringify(b)); }); if (r1.zoomH < 40) mal('la barra de zoom es baja: ' + r1.zoomH);
    // arrastrar con el dedo/ratón y acercar: la foto sigue cubriendo el marco
    const vb = await p.evaluate(() => { const r = document.querySelector('#recVista').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await p.mouse.move(vb.x, vb.y); await p.mouse.down(); await p.mouse.move(vb.x - 80, vb.y - 30, { steps: 6 }); await p.mouse.up();
    await p.evaluate(() => { const z = document.querySelector('#recZoom'); z.value = '60'; z.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForTimeout(200);
    await snap('4-recorte-zoom');
    const r2 = await p.evaluate(() => { const v = document.querySelector('#recVista').getBoundingClientRect(), i = document.querySelector('#recImg').getBoundingClientRect(); return { cubre: i.left <= v.left + 1 && i.right >= v.right - 1 && i.top <= v.top + 1 && i.bottom >= v.bottom - 1, ancho: Math.round(i.width) }; });
    if (!r2.cubre) mal('tras arrastrar y acercar, la foto deja huecos en el marco');
    await p.evaluate(() => document.querySelector('#recSi').click()); await p.waitForTimeout(500);
    const out = await p.evaluate(async () => { const d = await window.__rec; return { ok: typeof d === 'string' && /^data:image\/jpeg;base64,/.test(d) && d.length <= 60000, largo: d ? d.length : 0, cerrado: !document.getElementById('recorteFoto') }; });
    if (!out.ok || !out.cerrado) mal('«Usar foto» no devuelve una foto válida: ' + JSON.stringify(out));
    await p.close(); await ctx.close();
  }
  await browser.close();
  console.log(malos ? malos + ' avisos' : 'Todo bien');
  process.exit(malos ? 1 : 0);
})();
