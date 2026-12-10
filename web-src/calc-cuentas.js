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

// Fechas de los sorteos (los dos son fijos cada año: 22 de diciembre y 6 de enero).
const SORTEOS = { navidad: { fecha: '2026-12-22', txt: '22 de diciembre de 2026', corto: '22 dic' }, nino: { fecha: '2027-01-06', txt: '6 de enero de 2027', corto: '6 ene' } };

// «¿Qué me compro con esto?»: cosas concretas con precio aproximado (compras-ilus.js). Candidatas para un importe:
// las que cuestan entre un octavo de lo que te toca y lo que te toca; si no hay ninguna, la más cara que te da; si no te da ni un café, ninguna.
const { COMPRAS } = require('./compras-ilus.js');
function candidatas(euros) {
  const c = Math.round(euros * 100);
  const da = COMPRAS.filter((x) => Math.round(x[3] * 100) <= c);
  if (!da.length) return [];
  const buenas = da.filter((x) => Math.round(x[3] * 100) * 8 >= c);
  return (buenas.length ? buenas : [da[da.length - 1]]).map((x) => x[0]);
}

module.exports = { PREMIOS, EXENTO, TIPO, repartir, loteria, SORTEOS, COMPRAS, candidatas };
