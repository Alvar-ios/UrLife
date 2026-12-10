const { chromium } = require('/opt/node-tools/node_modules/playwright');
const { spawn } = require('child_process'), fs = require('fs');
const FIN = 30.6, FPS = 30;
const muestras = process.argv.slice(2).map(Number);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('http://localhost:8790/stage.html');
  await p.waitForFunction(() => window.listo && window.listo(), null, { timeout: 20000 });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  if (muestras.length) {
    let i = 0;
    for (let f = 0; f <= Math.max(...muestras) * FPS; f++) { const t = f / FPS; await p.evaluate((t) => ir(t), t); if (muestras.some((m) => Math.abs(m - t) < 0.5 / FPS)) await p.screenshot({ path: `/tmp/lot-${t.toFixed(2)}.jpg`, type: 'jpeg', quality: 80 }); }
    await b.close(); return;
  }
  const tmp = '/home/claude/loteria/clip.tmp.mp4';
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), tmp]);
  const fin = new Promise((r) => ff.on('close', r));
  for (let f = 0; f < FIN * FPS; f++) { await p.evaluate((t) => ir(t), f / FPS); const img = await p.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r)); }
  ff.stdin.end(); if (await fin) throw new Error('ffmpeg'); fs.renameSync(tmp, '/home/claude/loteria/clip.mp4'); await b.close();
})();
