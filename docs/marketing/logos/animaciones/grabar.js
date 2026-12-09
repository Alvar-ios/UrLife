const { chromium } = require('/opt/node-tools/node_modules/playwright');
const { spawn } = require('child_process'), fs = require('fs');
async function grabar(p, nombre, segs, pinta, vf) {
  const tmp = '/tmp/anim/' + nombre + '.tmp.mp4';
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-'].concat(vf ? ['-vf', vf] : []).concat(['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30', '-movflags', '+faststart', tmp]));
  const fin = new Promise((r) => ff.on('close', r));
  for (let i = 0; i < Math.round(segs * 30); i++) { await p.evaluate(pinta, i / 30); const img = await p.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r)); }
  ff.stdin.end(); if (await fin) throw new Error('ffmpeg'); fs.renameSync(tmp, '/tmp/anim/' + nombre + '.mp4');
}
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1080 } });
  await p.goto('file:///home/claude/anim/anim2.html');
  await p.evaluate(() => montar(1080, 1080));
  await grabar(p, 'palomapp-aleteo-1080', 6, (t) => aleteoFrame(t % 3, 3));
  await p.evaluate(async () => { montar(1080, 1080); await prepararNombre(0.8); });
  await grabar(p, 'palomapp-nombre-1080', 4.5, (t) => nombreFrame(t));
  await p.setViewportSize({ width: 1080, height: 1920 });
  await p.evaluate(() => montar(1080, 1920));
  await grabar(p, 'palomapp-aleteo-1080x1920', 6, (t) => aleteoFrame(t % 3, 3));
  await p.evaluate(async () => { montar(1080, 1920); await prepararNombre(0.8); });
  await grabar(p, 'palomapp-nombre-1080x1920', 4.5, (t) => nombreFrame(t));
  await grabar(p, 'cierre2', 4.5, (t) => nombreFrame(t), 'fade=t=in:st=0:d=0.25');
  await b.close();
})();
