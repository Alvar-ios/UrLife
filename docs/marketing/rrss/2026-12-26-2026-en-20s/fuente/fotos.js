// Fotogramas sueltos para revisar (uso: node fotos.js 1.2 8.9 12.5 ...)
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => console.log('LOG', m.text()));
  await p.goto('file:///home/claude/v2026/video.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  for (const t of process.argv.slice(2)) { await p.evaluate((x) => window.pintar(+x), t); await p.screenshot({ path: `/tmp/f-${t}.jpg`, type: 'jpeg', quality: 80 }); }
  await b.close(); })();
