const { chromium } = require('/opt/node-tools/node_modules/playwright');
const { spawn } = require('child_process'), fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file:///home/claude/anim/anim3.html');
  await p.evaluate(async () => { montar(1080, 1920); await prepararNombre(0.8); await prepararPregunta('Calcula lo tuyo en<br><span style="color:#FFC93C">palomapp.es/loteria</span>'); });
  const tmp = '/home/claude/loteria/cierre-cta.tmp.mp4';
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-vf', 'fade=t=in:st=0:d=0.3', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30', tmp]);
  const fin = new Promise((r) => ff.on('close', r));
  for (let i = 0; i < 5.0 * 30; i++) { await p.evaluate((t) => preguntaFrame(t), i / 30); const img = await p.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r)); }
  ff.stdin.end(); if (await fin) throw new Error('ffmpeg'); fs.renameSync(tmp, '/home/claude/loteria/cierre-cta.mp4'); await b.close();
})();
