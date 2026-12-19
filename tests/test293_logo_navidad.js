// Logo de Navidad: del 19/12/2026 al 7/1/2027 los iconos cambian solos; fuera de esas fechas no.
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..');
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('FAIL ' + m); } };
for (const f of ['index.html', 'app.html', 'bienvenido.html', 'ayuda/index.html', 'en/index.html']) {
  const h = fs.readFileSync(path.join(R, f), 'utf8');
  const m = h.match(/<script>(\(function\(\)\{var t=Date\.now\(\);if\(t<Date\.UTC.*?)<\/script>/);
  ok(m, f + ': falta el cambio de icono');
  if (!m) continue;
  const clases = [];
  const prueba = (ms) => {
    clases.length = 0;
    const links = [{ href: '/assets/icono.svg' }, { href: '/assets/icono-180.png' }, { href: 'marca/icono-32.png' }]
      .map((l) => ({ href: l.href, getAttribute() { return this.href; } }));
    const Dt = class extends Date { static now() { return ms; } };
    vm.runInNewContext(m[1], { Date: Dt, document: { querySelectorAll: () => links, documentElement: { classList: { add: (c) => { clases.push(c); } } } } });
    return links.map((l) => l.href);
  };
  const dentro = prueba(Date.UTC(2026, 11, 25, 12));
  ok(dentro[0] === '/assets/icono-navidad.svg' && dentro[1] === '/assets/icono-navidad-180.png' && dentro[2] === 'marca/icono-navidad-32.png', f + ': dentro de fechas no cambia bien ' + dentro);
  ok(clases.includes('navidad'), f + ': dentro de fechas falta la clase navidad');
  ok(prueba(Date.UTC(2026, 11, 10))[0] === '/assets/icono.svg' && !clases.length, f + ': antes de fechas no debe cambiar');
  ok(prueba(Date.UTC(2027, 0, 9))[0] === '/assets/icono.svg', f + ': después del 7/1 no debe cambiar');
}
for (const f of ['marca/icono-navidad.svg', 'marca/icono-navidad-32.png', 'marca/icono-navidad-180.png', 'marca/icono-navidad-512.png', 'assets/icono-navidad.svg', 'assets/icono-navidad-512.png'])
  ok(fs.existsSync(path.join(R, f)), 'falta ' + f);
if (fallos) process.exit(1);
console.log('OK');
