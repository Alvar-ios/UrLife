// 16/12/2026 · El nombre del grupo no se parte a mitad de palabra en la hoja del grupo («Nochebuen / a»):
// .sheet h2 deja 40px a la derecha para la X, pero la cabecera del grupo (.jv-gcab) ya deja ese hueco.
const fs = require('fs'), path = require('path');
const css = fs.readFileSync(path.join(__dirname, '..', 'look.css'), 'utf8');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
ok(/\.sheet \.jv-gcab-t h2 \{ padding-right: 0; overflow-wrap: break-word; \}/.test(css), 'el título del grupo usa todo su ancho y solo corta palabras que no caben');
process.exit(fails ? 1 : 0);
