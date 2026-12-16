// Base común: abre el escenario con la app dentro (datos inventados, reloj virtual) y graba fotogramas a ffmpeg
const { chromium } = require('/opt/node-tools/node_modules/playwright'), fs = require('fs'), { spawn } = require('child_process');
const DATOS = fs.readFileSync(process.env.DATOS || '/home/claude/nochebuena/datos.js', 'utf8');
const AYUDA = fs.readFileSync('/home/claude/rrss/ayuda-app.js', 'utf8');
async function abrir(opts = {}) {
  const b = await chromium.launch({ args: (opts.args || []).concat(['--lang=es-ES']) });
  const ctx = await b.newContext({ viewport: { width: opts.w || 1080, height: opts.h || 1920 }, colorScheme: 'dark', locale: 'es-ES', hasTouch: true });
  await ctx.addInitScript({ path: '/home/claude/rrss/reloj.js' });
  await ctx.addInitScript('try{localStorage.clear()}catch(e){}');
  const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.route('**/*', (r) => { const u = r.request().url();
    if (/\.woff2$/.test(u)) return r.fulfill({ path: decodeURIComponent(u.replace('file://', '')), contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' } });
    if (/data-layer\.js$/.test(u)) return r.fulfill({ body: DATOS + '\n' + AYUDA, contentType: 'text/javascript' });
    if (/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: /css|fonts/.test(u) ? 'text/css' : 'text/javascript' });
    if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); return r.abort(); });
  await p.goto('file:///home/claude/nochebuena/stage.html');
  const f = p.frames().find((x) => x.url().includes('app.html'));
  const paso = async (ms) => { await f.evaluate((d) => window.__vt.advance(d), ms); await p.evaluate((d) => window.__vt.advance(d), ms); };
  for (let i = 0; i < 60; i++) { await paso(50); if (i % 6 === 0) await new Promise((r) => setTimeout(r, 25)); }
  await f.waitForFunction(() => window.__APP__ && window.__APP__.S && window.__APP__.S.config && document.querySelector('#app').textContent.length > 50);
  return { b, p, f, paso };
}
// guion: lista de [segundo, función async (ctx)] ; dur en segundos
async function grabar(ctx, salida, dur, guion, alFotograma) {
  const tmp = salida.replace(/\.mp4$/, '.tmp.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-vf', 'fade=t=out:st=' + (dur - 0.3).toFixed(2) + ':d=0.3', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30', tmp]);
  const fin = new Promise((r) => ff.on('close', r));
  const n = Math.round(dur * 30), g = guion.slice().sort((a, b) => a[0] - b[0]); let k = 0;
  for (let i = 0; i < n; i++) {
    const t = i / 30;
    while (k < g.length && g[k][0] <= t + 1e-6) { await g[k][1](ctx); k++; }
    if (alFotograma) await alFotograma(ctx, t);
    const img = await ctx.p.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r));
    await ctx.paso(1000 / 30);
    if (i % 60 === 0) console.log(salida.split('/').pop() + ' ' + (t).toFixed(1) + ' s');
  }
  ff.stdin.end(); const code = await fin; if (code !== 0) throw new Error('ffmpeg ' + code);
  fs.renameSync(tmp, salida);
}
module.exports = { abrir, grabar };
