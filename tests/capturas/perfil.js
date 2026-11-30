// 30/11/2026 · fase42/perfil. Capturas a 360 px (claro y oscuro) de Tú, «Tu perfil» (con foto y sin ella) y el recortador. Datos inventados; no va en `npm test`.
// Uso: node tests/capturas/perfil.js [--capturas=/tmp/carpeta]
//
//  1) Inicio: entre la tarjeta principal y lo que va justo debajo (avisos, invitación, guía, informe…) hay aire (≥ 12 px) y nada se solapa.
//  2) Scroll horizontal: todo contenedor con overflow-x tiene overflow-y recortado y overscroll contenido (nada que se mueva en vertical).
//  3) Brillos: ningún halo recortado por un overflow:hidden de su padre, ni con desplazamiento vertical grande.
// Uso: node tests/capturas/arreglos_visuales.js [--vp=390x844,360x740] [--oscuro] [--capturas=/tmp/carpeta]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARG = {}; process.argv.slice(2).forEach((a) => { const m = /^--([a-z0-9-]+)(?:=(.*))?$/.exec(a); if (m) ARG[m[1]] = m[2] === undefined ? true : m[2]; });
const RAIZ = path.join(__dirname, '..', '..'), URL_APP = 'file://' + path.join(RAIZ, 'index.html');
const DATOS = fs.readFileSync(path.join(__dirname, 'datos-falsos.js'), 'utf8') + `;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return[];}};})()`;
const VPS = String(ARG.vp || '390x844,360x740').split(',').map((s) => s.split('x').map(Number));
const PIX = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==';
let malos = 0; const mal = (m) => { malos++; console.log('  MAL ' + m); };
(async () => {
  const browser = await chromium.launch(); const salida = ARG.capturas || '/tmp/capturas-perfil'; fs.mkdirSync(salida, { recursive: true });
  for (const oscuro of [false, true]) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: oscuro ? 'dark' : 'light', locale: 'es-ES' });
    await ctx.addInitScript('try{localStorage.clear()}catch(e){}');
    const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
    await p.route('**/*', (r) => { const u = r.request().url();
      if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS, contentType: 'text/javascript' });
      if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: /css|fonts/.test(u) ? 'text/css' : 'text/javascript' });
      if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.abort(); });
    await p.goto(URL_APP);
    await p.waitForFunction(() => window.__APP__ && window.__APP__.S && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50, null, { timeout: 15000 });
    await p.waitForTimeout(500);
    const T = oscuro ? 'oscuro' : 'claro';
    await p.evaluate(() => { const A = window.__APP__; A.S.tab = 'tu'; A.render(); }); await p.waitForTimeout(600);
    await p.screenshot({ path: path.join(salida, 'tu-iniciales-' + T + '.png') });
    // tocar el avatar abre «Tu perfil»
    await p.tap('.tu2-av'); await p.waitForTimeout(700);
    if (!(await p.$('#sheetHost #perfilAv'))) mal(T + ': el avatar de Tú no abre «Tu perfil»');
    await p.screenshot({ path: path.join(salida, 'perfil-iniciales-' + T + '.png') });
    const col = await p.$$eval('.perfil-c', (bs) => bs.map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), /gradient/.test(b.style.background)]; }));
    if (col.some((c) => c[0] < 40 || c[1] < 40 || !c[2])) mal(T + ': colores pequeños o planos ' + JSON.stringify(col));
    const sobra = await p.evaluate(() => { const s = document.querySelector('#sheetHost .sheet'); return s ? s.scrollWidth - s.clientWidth : 0; }); if (sobra > 1) mal(T + ': la hoja se sale de lado (' + sobra + ' px)');
    // elegir una foto de verdad con un archivo (se genera uno en el navegador) y mirar el recortador
    await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = 600; c.height = 400; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 600, 400); g.addColorStop(0, '#f6a'); g.addColorStop(1, '#36c'); x.fillStyle = g; x.fillRect(0, 0, 600, 400); x.fillStyle = '#fff'; x.beginPath(); x.arc(300, 200, 90, 0, 7); x.fill();
      const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9)); const f = new File([b], 'prueba.jpg', { type: 'image/jpeg' }); const dt = new DataTransfer(); dt.items.add(f); const inp = document.querySelector('#perfilAv input[type=file]'); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true })); });
    await p.waitForSelector('#recorteHost', { timeout: 4000 }).catch(() => mal(T + ': no sale el recortador')); await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(salida, 'recortador-' + T + '.png') });
    const rc = await p.evaluate(() => { const r = document.querySelector('.recorte-in'), m = document.querySelector('.recorte-mar'); if (!r) return null; const a = r.getBoundingClientRect(), b = m.getBoundingClientRect(); return { dentro: a.left >= 0 && a.right <= innerWidth && a.bottom <= innerHeight, lado: Math.round(b.width) }; });
    if (!rc || !rc.dentro) mal(T + ': el recortador no cabe en pantalla ' + JSON.stringify(rc));
    // arrastrar un poco y acercar, y usar la foto
    const box = await (await p.$('.recorte-mar')).boundingBox(); await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.down(); await p.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2 + 10, { steps: 5 }); await p.mouse.up();
    await p.fill('#recZoom', '1.8'); await p.waitForTimeout(200); await p.screenshot({ path: path.join(salida, 'recortador-acercado-' + T + '.png') });
    await p.tap('#recSi'); await p.waitForTimeout(600);
    if (!(await p.$('#perfilAv img.perfil-foto'))) mal(T + ': tras «Usar foto» no sale la foto');
    await p.screenshot({ path: path.join(salida, 'perfil-foto-' + T + '.png') });
    await p.tap('[data-click="tuNombreGuardar"]'); await p.waitForTimeout(800);
    if (!(await p.$('.tu2-av img.perfil-foto'))) mal(T + ': la foto no sale en la cabecera de Tú');
    await p.screenshot({ path: path.join(salida, 'tu-foto-' + T + '.png') });
    await p.evaluate(() => { const A = window.__APP__; A.S.tab = 'inicio'; A.render(); }); await p.waitForTimeout(600);
    await p.screenshot({ path: path.join(salida, 'inicio-foto-' + T + '.png') });
    if (err.length) mal(T + ': errores de página: ' + err.slice(0, 3).join(' | '));
    await ctx.close();
  }
  await browser.close(); console.log(malos ? malos + ' avisos' : 'Todo bien · capturas en ' + salida); process.exit(malos ? 1 : 0);
})();
