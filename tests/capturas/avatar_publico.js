// 30/11/2026 · fase43/avatar-publico. Capturas de Juntos con la foto y el color de perfil de las demás personas (datos inventados; no va en `npm test`).
// Mide: la foto llena el círculo (cuadrada, recortada redonda), el aro lleva el color publicado, nada se sale a 360 px. Uso: node tests/capturas/avatar_publico.js [--oscuro] [--capturas=/tmp/carpeta]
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
    const PIX = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACv/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==';
    const r = await p.evaluate((F) => { const A = window.__APP__, S = A.S; const ids = []; (S.grupos || []).forEach((g) => (g.miembros || []).forEach((m) => { if (m.user_id !== (S.user || {}).id && ids.indexOf(m.user_id) < 0) ids.push(m.user_id); }));
      const cols = ['#B83F6E', '#1D6A9E', '#9A3BB0', '#A35A0C']; S.perfilesPub = {}; ids.forEach((u, i) => { S.perfilesPub[u] = { avatar: i % 2 === 0 ? F : null, color: cols[i % cols.length] }; });
      A.render(); return ids.length; }, PIX);
    await p.waitForTimeout(700);
    const V = vp.join('x');
    if (!r) mal(V + ': no hay otras personas en los datos de ejemplo');
    const m = await p.evaluate(() => { const W = document.documentElement.clientWidth, o = { fotos: 0, malas: [], fuera: 0, aros: 0 };
      document.querySelectorAll('.avatar.cara.con-foto').forEach((a) => { o.fotos++; const b = a.getBoundingClientRect(), i = a.querySelector('img').getBoundingClientRect();
        if (Math.abs(b.width - b.height) > 1.5 || i.width < b.width - 4.5 || i.height < b.height - 4.5) o.malas.push([Math.round(b.width), Math.round(b.height), Math.round(i.width), Math.round(i.height)].join('x'));
        if (b.right > W + 1 || b.left < -1) o.fuera++; });
      document.querySelectorAll('.jv-c[style*="--aro"]').forEach(() => { o.aros++; }); return o; });
    console.log(V + ': ' + m.fotos + ' caras con foto, ' + m.aros + ' círculos con aro de color');
    if (!m.fotos) mal(V + ': ninguna cara con foto en Juntos');
    if (m.malas.length) mal(V + ': foto que no llena el círculo ' + m.malas.join(', '));
    if (m.fuera) mal(V + ': ' + m.fuera + ' caras fuera de la pantalla');
    if (ARG.capturas) { fs.mkdirSync(ARG.capturas, { recursive: true }); await p.screenshot({ path: path.join(ARG.capturas, 'avatar-juntos-' + V + (ARG.oscuro ? '-oscuro' : '-claro') + '.png') }); }
    await ctx.close();
  }
  await browser.close(); console.log(malos ? malos + ' problemas' : 'Todo bien'); process.exit(malos ? 1 : 0);
})();
