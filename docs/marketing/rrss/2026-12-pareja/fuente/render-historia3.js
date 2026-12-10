const { chromium } = require('/opt/node-tools/node_modules/playwright');
const { spawn } = require('child_process'), fs = require('fs');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1080, height: 1920 } });
  const p = await ctx.newPage(); await p.route('**/*.woff2', (r) => r.fulfill({ path: decodeURIComponent(r.request().url().replace('file://', '')), contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' } }));
  await p.goto('file:///home/claude/pareja/historia3.html'); await p.evaluate(() => document.fonts.ready);
  const tmp = '/home/claude/pareja/clip-historia3.tmp.mp4';
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30', tmp]);
  const fin = new Promise((r) => ff.on('close', r));
  for (let i = 0; i < 18.5 * 30; i++) { await p.evaluate((t) => frame(t), i / 30); const img = await p.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r)); }
  ff.stdin.end(); if (await fin) throw new Error('ffmpeg'); fs.renameSync(tmp, '/home/claude/pareja/clip-historia3.mp4'); await b.close(); console.log('hecho');
})();
