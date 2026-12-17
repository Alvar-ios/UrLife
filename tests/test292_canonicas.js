// 17/12/2026 · Search Console: las páginas sueltas (.html) dicen cuál es su versión buena para Google.
// privacidad/borrar-cuenta/soporte.html (las que enlazan las tiendas) apuntan a su página de la web; bienvenido.html a sí misma (también se sirve en /bienvenido).
const fs = require('fs'), path = require('path');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const W = 'https://www.palomapp.es';
for (const [f, c] of [['privacidad.html', '/privacidad/'], ['borrar-cuenta.html', '/borrar-cuenta/'], ['soporte.html', '/soporte/'], ['bienvenido.html', '/bienvenido.html']]) {
  const s = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  ok(s.includes('<link rel="canonical" href="' + W + c + '">'), f + ' → ' + c);
}
process.exit(fails ? 1 : 0);
