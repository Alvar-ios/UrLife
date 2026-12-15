// 15/12/2026 · Saldos de dos: al tocar un trozo salen sus movimientos (revisión del código y del estilo)
const fs = require('fs'), path = require('path');
const s = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8'), css = fs.readFileSync(path.join(__dirname, '..', 'look.css'), 'utf8');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
ok(/saldoFila: \(\[k\]\)/.test(s), 'existe la acción saldoFila');
ok(/function saldosDosMovsHtml/.test(s) && /sel \? saldosDosMovsHtml\(sel, frase\)/.test(s), 'la lista sale al elegir un trozo');
ok(/FORM\.saldoSel = null/.test(s), 'al cambiar de modo o cerrar se quita la elección');
ok(/\.sd-movs \{/.test(css) && /\.sd-f\.apag/.test(css), 'tiene estilos');
process.exit(fails ? 1 : 0);
