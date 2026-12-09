const { chromium } = require('/opt/node-tools/node_modules/playwright');
const { spawn } = require('child_process'), fs = require('fs');
async function grabar(p, nombre, w, h, segs, pinta) {
  const tmp = '/tmp/anim/' + nombre + '.tmp.mp4';
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', tmp]);
  const fin = new Promise((r) => ff.on('close', r));
  const n = Math.round(segs * 30);
  for (let i = 0; i < n; i++) { await p.evaluate(pinta, i / 30); const img = await p.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r)); }
  ff.stdin.end(); const code = await fin; if (code !== 0) throw new Error('ffmpeg ' + code);
  fs.renameSync(tmp, '/tmp/anim/' + nombre + '.mp4');
}
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1080 } });
  await p.goto('file:///home/claude/anim/anim.html');
  await p.evaluate(() => montar(1080, 1080));
  await grabar(p, 'palomapp-aleteo-1080', 1080, 1080, 6, (t) => aleteoFrame(t % 3, 3));
  await p.setViewportSize({ width: 1080, height: 1920 }); await p.evaluate(async () => { montar(1080, 1920); await prepararTexto(); });
  await grabar(p, 'palomapp-apertura-1080x1920', 1080, 1920, 7.5, (t) => aperturaFrame(t));
  await b.close();
})();
