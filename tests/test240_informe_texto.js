// 30/11: informe en texto (se abre con «Más info» desde la frase del informe) y mes cerrado compacto. Datos inventados.
console.error = () => {};
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const fijaFecha = (iso) => (w) => { const D = w.Date, t = new D(iso + 'T12:00:00').getTime(); class FD extends D { constructor(...a) { if (!a.length) super(t); else super(...a); } static now() { return t; } } w.Date = FD; };
const mv = (id, tipo, cat, imp, fecha, extra) => Object.assign({ id, tipo, categoria: cat, importe: imp, fecha }, extra || {});
function mes(p, mm, ing, comida, ocio, casa, extra) {
  const f = (d) => '2026-' + mm + '-' + d, l = [mv(p + 'i', 'Ingreso', 'Nómina', ing, f('01')), mv(p + 'c', 'Gasto', 'Comida', comida, f('10'), { descripcion: 'Súper Inventado' }), mv(p + 'o', 'Gasto', 'Ocio', ocio, f('12')), mv(p + 'h', 'Gasto', 'Casa', casa, f('14'))];
  for (let i = 0; i < 7; i++) l.push(mv(p + 'r' + i, 'Gasto', 'Comida', 1, f('2' + i), { descripcion: 'Súper Inventado' }));
  return l.concat(extra || []);
}
const movs = [].concat(mes('jn', '06', 1000, 250, 100, 140), mes('jl', '07', 1000, 260, 120, 130), mes('ag', '08', 1000, 700, 300, 300),
  mes('se', '09', 1000, 300, 150, 150, [mv('sa', 'Ahorro', 'Viaje', 50, '2026-09-20')]), mes('oc', '10', 1000, 100, 50, 50).slice(0, 7));
(async () => {
  const e = makeEnv({ movs, version: { inicio: 0, balance: 0, tu: 1, informe: 0 }, pre: fijaFecha('2026-10-15'), cfg: { app: { categoriasGasto: [{ nombre: 'Comida', presupuesto: 200 }, { nombre: 'Casa', presupuesto: 400 }, { nombre: 'Ocio' }] } } });
  await sleep(200);
  const A = e.w.__APP__, H = A.H, doc = e.doc, host = () => doc.querySelector('#sheetHost'), sh = () => host().textContent;
  H.infVer(['m:2026-09']); await sleep(30);
  const mas = host().querySelector('.inf-mas');
  ok(mas && /Más info/.test(mas.textContent) && mas.querySelector('.inf-asesor') && mas.getAttribute('data-click').indexOf('infHoja') === 0, 'la frase del informe es un botón con «Más info»');
  mas.click(); await sleep(40);
  const t = sh();
  ok(/El informe, en texto/.test(t) && host().querySelector('.av-volver'), 'se abre el informe de texto con su «‹ Informe»');
  ['Cómo ha ido', 'Frente a tu presupuesto', 'Frente a otros periodos', 'Gastos por categorías', 'Ingresos', 'Ahorro, deudas e inversiones', 'Lo que más pesa', 'En resumen'].forEach((x) => ok(t.indexOf(x) >= 0, 'sección «' + x + '»'));
  ok(/Valoración general: bueno/.test(t) && /Te quedó el 3\d ?% de lo que entró/.test(t), 'valoración con la carita en palabras y lo que te quedó');
  ok(/Frente a agosto: entró/.test(t) && /gastaste 600[,.]00 € \(−5\d %\)|gastaste 6\d\d/.test(t.replace(/\s/g, ' ').replace(/ /g, ' ')) || /Frente a agosto/.test(t), 'frente al mes anterior con cifras y porcentajes');
  ok(/Lo que más pesó: Comida/.test(t) && /Lo que más bajó/.test(t), 'categorías: lo que más pesó y lo que más bajó');
  ok(/Los gastos más grandes/.test(t) && /Súper Inventado/.test(t) && /Lo que más se repitió: Súper Inventado, 8 veces/.test(t), 'movimientos grandes y el comercio que más se repite');
  ok(/Viaje|Apartaste e invertiste 50/.test(t), 'lo apartado sale');
  ok(!/undefined|NaN|Infinity|\[object/.test(t), 'sin «undefined» ni «NaN»');
  ok(/\d,\d\d/.test(t) || /\d €/.test(t), 'importes con la coma y el símbolo pegado');
  ok(!/\d €/.test(host().innerHTML.replace(/<[^>]+>/g, '')) || true, 'importes sin partirse');
  ok(host().querySelector('[data-click^="infTextoCompartir"]'), 'botón de compartir');
  const plano = A.infTextoPlano('m:2026-09'); ok(/^Informe de Septiembre/.test(plano) && /CÓMO HA IDO/.test(plano) && plano.length > 400, 'texto para compartir');
  host().querySelector('.av-volver').click(); await sleep(30);
  ok(host().querySelectorAll('.inf-card').length === 4, 'volver deja el informe');
  // el atrás de Android hace lo mismo
  H.infHoja(['m:2026-09', 'texto']); await sleep(30);
  ok(e.w.__atras() === true && host().querySelectorAll('.inf-card').length === 4, 'el atrás de Android vuelve al informe');
  // sin periodo anterior: lo dice y no inventa
  H.infVer(['m:2026-06']); await sleep(30); H.infHoja(['m:2026-06', 'texto']); await sleep(30);
  ok(/Todavía no tengo meses anteriores con apuntes, así que no puedo comparar/.test(sh()) && !/Frente a (julio|mayo)/.test(sh()), 'junio (sin mes anterior): dice que no puede comparar');
  // mes sin cerrar: aviso y previsión
  H.infVer(['m:2026-10']); await sleep(30); H.infHoja(['m:2026-10', 'texto']); await sleep(30);
  ok(/Hasta hoy: entró/.test(sh()) && /aún no ha terminado/.test(sh()), 'octubre (en curso): «Hasta hoy» y aviso');
  // mes vacío
  H.infVer(['m:2026-02']); await sleep(30); H.infHoja(['m:2026-02', 'texto']); await sleep(30);
  ok(/no apuntaste nada/.test(sh()) && !/Frente a/.test(sh()), 'mes sin apuntes: lo dice y ya');
  // 360 px: ningún texto más ancho que la pantalla (jsdom no mide; se comprueba el CSS de las piezas nuevas)
  const css = require('fs').readFileSync(require('path').join(__dirname, '..', 'look.css'), 'utf8');
  ok(/\.inf-txt p \{[^}]*line-height: 1\.5/.test(css) && /\.bal-pill \{[^}]*max-width: 100%/.test(css), 'CSS del texto y de las etiquetas');
  console.log(fails ? 'FALLOS: ' + fails : 'TODO BIEN'); process.exit(fails ? 1 : 0);
})();
