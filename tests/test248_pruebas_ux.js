// 4/12/2026 · pruebas de uso en móvil (informe de BlueStacks). Datos inventados.
// Comprueba: anillo con nombres accesibles, etiqueta del informe sin partirse (CSS), zonas de toque ampliadas (CSS) y «Editar Inicio» sin salto desde el botón.
console.error = () => {};
const fs = require('fs'), path = require('path');
const { makeEnv, sleep, click } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const d = new Date(), pad = (n) => String(n).padStart(2, '0'), ym = d.getFullYear() + '-' + pad(d.getMonth() + 1);
(async () => {
  const e = makeEnv({ abrirVersiones: true, version: { inicio: 0, inicioEd: 0 }, cfg: { app: { categoriasGasto: [{ nombre: 'Supermercado' }], ingresos: ['Nómina'] }, meta: { onboarded: true } },
    movs: [{ id: 'n1', tipo: 'Ingreso', categoria: 'Nómina', importe: 2000, fecha: ym + '-01' }, { id: 's1', tipo: 'Gasto', categoria: 'Supermercado', importe: 40, fecha: ym + '-02' }, { id: 'o1', tipo: 'Gasto', categoria: 'Ocio', importe: 20, fecha: ym + '-02' }] });
  await sleep(150);
  const A = e.w.__APP__, H = A.H, S = A.S, doc = e.doc;
  // 1) Anillo: cada arco tiene nombre, y el centro solo es botón cuando hay una categoría abierta
  H.goTab(['movimientos']); await sleep(20);
  for (let i = 0; i < 3 && !doc.querySelector('#gcAnillo'); i++) { click(e, 'compararCambiar', 'movResumen'); await sleep(10); }
  const arcos = [...doc.querySelectorAll('circle.dn-s[data-click^="gcAbrir"]')];
  ok(arcos.length >= 1 && arcos.every((c) => c.getAttribute('role') === 'button' && (c.getAttribute('aria-label') || '').length > 0), '1 · cada arco del anillo es un botón con nombre (' + arcos.length + ')');
  const centro = () => doc.querySelector('circle.dn-centro');
  ok(centro() && !centro().getAttribute('data-click') && centro().getAttribute('aria-hidden') === 'true', '1 · sin categoría abierta, el centro no es un botón');
  H.gcAbrir(['Supermercado']); await sleep(10);
  ok(centro() && /gcAbrir/.test(centro().getAttribute('data-click')) && /Cerrar/.test(centro().getAttribute('aria-label') || ''), '1 · con una abierta, el centro es «Cerrar la categoría»');
  // 2) CSS: etiqueta del informe y zonas de toque
  const css = fs.readFileSync(path.join(__dirname, '..', 'look.css'), 'utf8');
  ok(/\.inf-card-l \{ white-space: nowrap; \}/.test(css) && /\.inf-card-go \{ position: absolute; right: 8px; bottom: 12px;/.test(css), '2 · «Apartaste e invertiste» cabe en una línea (flecha abajo, etiqueta sin partir)');
  ok(/\.switch::before \{[^}]*top: -7px; bottom: -7px/.test(css) && /\.tb-avatar::before/.test(css) && /\.sinc-bar button::before/.test(css) && /button\.gd-link \{ min-height: 44px/.test(css), '2 · interruptores, avatar, flechas, barra de cambios y «Atrás» con zona de 44 px');
  // 3) Editar Inicio desde el botón no salta arriba: con una pieza visible, se ancla en ella
  H.goTab(['inicio']); await sleep(20);
  const pieza = doc.querySelector('#content .iw, #content .ins-circ, #content .dias-lista');
  let saltos = [], ajustes = [];
  e.w.scrollTo = (x, y) => saltos.push([x, y]); e.w.scrollBy = (x, y) => ajustes.push([x, y]);
  if (pieza) {
    pieza.getBoundingClientRect = () => ({ top: 300, bottom: 420, left: 0, right: 300, width: 300, height: 120 });
    H.iwEditar([]); await sleep(30);
    ok(S.inicioEd && !saltos.some((s) => s[1] === 0), '3 · «Editar Inicio» desde el botón no sube la pantalla a 0');
  } else ok(false, '3 · hay una pieza en Inicio para anclar');
  console.log(fails ? 'FALLOS: ' + fails : 'Todo bien');
  process.exit(fails ? 1 : 0);
})();
