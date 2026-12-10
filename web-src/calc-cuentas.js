// Cuentas de las calculadoras de la web, en un solo sitio para las páginas (tablas de ejemplo) y las pruebas.
// web.js hace las mismas cuentas en el navegador; la prueba 277 comprueba que dan lo mismo.

// Premios por décimo (20 €). [clave, nombre, importe]; importe 0 = «Otro importe» (lo escribe la persona).
const PREMIOS = {
  navidad: [['gordo', 'El Gordo', 400000], ['segundo', 'Segundo premio', 125000], ['tercero', 'Tercer premio', 50000], ['cuarto', 'Cuarto premio', 20000], ['quinto', 'Quinto premio', 6000], ['pedrea', 'Pedrea', 100], ['reintegro', 'Reintegro', 20], ['otro', 'Otro importe', 0]],
  nino: [['primero', 'Primer premio', 200000], ['segundo', 'Segundo premio', 75000], ['tercero', 'Tercer premio', 25000], ['reintegro', 'Reintegro', 20], ['otro', 'Otro importe', 0]],
};
const EXENTO = 40000, TIPO = 0.2;

// Reparte «cent» céntimos según los pesos, sin que se pierda ni sobre ninguno (los céntimos sueltos, a los restos más grandes).
function repartir(cent, pesos) {
  const tot = pesos.reduce((a, b) => a + b, 0);
  if (!(tot > 0)) return pesos.map(() => 0);
  const exacto = pesos.map((p) => (cent * p) / tot), base = exacto.map(Math.floor);
  let sobra = cent - base.reduce((a, b) => a + b, 0);
  exacto.map((x, i) => [x - base[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, i]) => { if (sobra > 0) { base[i]++; sobra--; } });
  return base;
}

// premio: € por décimo; decimos: cuántos décimos premiados; partes: lo que puso cada uno (o [1,1,1] a partes iguales).
// Devuelve euros (bruto, hacienda, neto) y lo de cada uno (cada, en euros, y haciendaDe).
function loteria({ premio, decimos, partes }) {
  const brutoC = Math.round(premio * 100) * decimos;
  const hacC = Math.round(Math.max(0, premio - EXENTO) * TIPO * 100) * decimos;
  const netoC = brutoC - hacC;
  const cada = repartir(netoC, partes), hacCada = repartir(hacC, partes);
  return { bruto: brutoC / 100, hacienda: hacC / 100, neto: netoC / 100, cada: cada.map((c) => c / 100), haciendaDe: hacCada.map((c) => c / 100) };
}

// «Con eso te da para…»: precios aproximados (diciembre de 2026) para comparar un premio con cosas del día a día.
// [clave, precio en €, singular, plural]. El GTA VI es su precio oficial; el resto, aproximaciones redondas que se explican en la página.
const DA_PARA = [
  ['coche', 25000, 'coche nuevo', 'coches nuevos'],
  ['alquiler', 12000, 'año de alquiler (a 1.000 € al mes)', 'años de alquiler (a 1.000 € al mes)'],
  ['moto', 3500, 'moto de 125', 'motos de 125'],
  ['telaviv', 900, 'viaje a Tel Aviv', 'viajes a Tel Aviv'],
  ['gimnasio', 480, 'año de gimnasio (que no vas a pisar)', 'años de gimnasio (que no vas a pisar)'],
  ['gta', 79.99, 'GTA VI', 'GTA VI'],
  ['decimo', 20, 'décimo para el año que viene', 'décimos para el año que viene'],
  ['cafe', 1.6, 'café en el bar', 'cafés en el bar'],
];
// Elige hasta tres: lo más caro que te da (sin contar Tel Aviv), Tel Aviv, el GTA VI y, si queda sitio, décimos o cafés en cantidades absurdas.
function daPara(euros) {
  const n = (k) => { const it = DA_PARA.find((x) => x[0] === k); return Math.floor(Math.round(euros * 100) / Math.round(it[1] * 100)); };
  const out = [];
  const poner = (k) => { if (!k || out.some((x) => x[0] === k) || n(k) < 1) return; out.push([k, n(k)]); };
  poner((DA_PARA.find((x) => x[1] >= 480 && x[0] !== 'telaviv' && n(x[0]) >= 1) || [])[0]);
  poner(n('telaviv') >= 1 ? 'telaviv' : 'gta');
  if (out.length < 2) poner('decimo');
  poner('gta');
  poner('cafe');
  return out.slice(0, 3).map(([k, c]) => { const it = DA_PARA.find((x) => x[0] === k); return [k, c, c === 1 ? it[2] : it[3]]; });
}

module.exports = { PREMIOS, EXENTO, TIPO, repartir, loteria, DA_PARA, daPara };
