const { chromium } = require('/opt/node-tools/node_modules/playwright');
const { spawn } = require('child_process'), fs = require('fs');
const DUR = +(process.argv[2] || 7.4), SOLO = process.argv[3];
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1080, height: 1920 } })).newPage();
  await p.goto('file:///home/claude/nochebuena/historia.html'); await p.evaluate(() => document.fonts.ready);
  if (SOLO) { for (const t of SOLO.split(',')) { await p.evaluate((x) => frame(x), +t); await p.screenshot({ path: '/tmp/h-' + t + '.jpg', type: 'jpeg', quality: 80 }); } await b.close(); return; }
  const tmp = '/home/claude/nochebuena/clip-historia.tmp.mp4';
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30', tmp]);
  const fin = new Promise((r) => ff.on('close', r));
  for (let i = 0; i < DUR * 30; i++) { await p.evaluate((t) => frame(t), i / 30); const img = await p.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r)); }
  ff.stdin.end(); if (await fin) throw new Error('ffmpeg'); fs.renameSync(tmp, '/home/claude/nochebuena/clip-historia.mp4'); await b.close(); console.log('hecho');
})();
