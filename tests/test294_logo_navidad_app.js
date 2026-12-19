// Logo de Navidad dentro de la app: bola roja del 19/12/2026 al 7/1/2027; fuera de esas fechas, la moneda amarilla de siempre.
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
let fallos = 0; const ok = (c, m) => { if (!c) { fallos++; console.log('FAIL ' + m); } };
const m = src.match(/function navidadLogo\(\) \{[^\n]*\}\nfunction marcaHtml\(px, cls\) \{[^\n]*\}/);
ok(m, 'no encuentro navidadLogo y marcaHtml');
if (m) {
  const mk = (ms) => new Function('window', 'Date', m[0] + '; return marcaHtml(30);')({ __ahoraLogo: () => ms }, Date);
  const dentro = mk(Date.UTC(2026, 11, 25, 12)), antes = mk(Date.UTC(2026, 11, 10)), despues = mk(Date.UTC(2027, 0, 9));
  ok(/#DB2336/.test(dentro) && !/r="48" fill="#FFC93C"/.test(dentro), 'dentro de fechas debe salir la bola roja');
  ok(/r="48" fill="#FFC93C"/.test(antes) && !/#DB2336/.test(antes), 'antes de fechas debe salir la moneda amarilla');
  ok(/r="48" fill="#FFC93C"/.test(despues) && !/#DB2336/.test(despues), 'después del 7/1 debe salir la moneda amarilla');
}
const R = path.join(__dirname, '..', 'movil');
for (const f of ['android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png', 'android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_foreground.png', 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'])
  ok(fs.statSync(path.join(R, f)).size > 500, 'falta ' + f);
if (fallos) process.exit(1);
console.log('OK');
