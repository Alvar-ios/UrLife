// Graba video.html fotograma a fotograma (30 fps) → mudo.mp4
const { chromium } = require('/opt/node-tools/node_modules/playwright'), { spawn } = require('child_process'), fs = require('fs');
const DUR = 21.0, FPS = 30;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('file:///home/claude/v2026/video.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-vf', 'fade=t=out:st=' + (DUR - 0.3) + ':d=0.3', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), 'mudo.tmp.mp4']);
  const fin = new Promise((r) => ff.on('close', r));
  const n = Math.round(DUR * FPS);
  for (let i = 0; i < n; i++) { await p.evaluate((t) => window.pintar(t), i / FPS);
    const img = await p.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 90 === 0) console.log((i / FPS).toFixed(1) + ' s'); }
  ff.stdin.end(); const c = await fin; await b.close(); if (c !== 0) throw new Error('ffmpeg ' + c); fs.renameSync('mudo.tmp.mp4', 'mudo.mp4'); console.log('mudo listo'); })();
