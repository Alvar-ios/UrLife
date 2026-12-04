// 4/12/2026 · docs/62 B7: lista de marcas conocidas (sin conexión); lo tuyo (reglas e historial) gana.
console.error = () => {};
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const e = makeEnv({ cfg: { app: { nombre: 'Lucía' }, meta: { onboarded: true } }, movs: [{ id: 'h1', tipo: 'Gasto', categoria: 'Ocio', descripcion: 'Zara Home Madrid', importe: 20, fecha: '2026-11-02' }] });
  await sleep(150);
  const A = e.w.__APP__, mc = (d, t) => A.marcaCategoria(d, t || 'Gasto');
  const casos = [['COMPRA MERCADONA MADRID 0123', 'Supermercado'], ["McDonald's Majadahonda", 'Restaurantes y bares'], ['Tim Hortons Callao', 'Restaurantes y bares'], ['REPSOL ESTACION', 'Transporte'], ['Uber Eats help.uber.com', 'Restaurantes y bares'], ['UBER *TRIP', 'Transporte'],
    ['Amazon Prime Video', 'Suscripciones'], ['AMAZON EU SARL', 'Compras'], ['Spotify AB', 'Suscripciones'], ['DECATHLON MAJADAHONDA', 'Deporte'], ['Ryanair 0123', 'Viajes'], ['Iberdrola Clientes', 'Suministros'], ['Mapfre seguros', 'Seguros']];
  casos.forEach(([d, c]) => ok(mc(d) === c, d + ' → ' + c + ' (' + mc(d) + ')'));
  ok(mc('Cena con Juan') === '' && mc('Maximo') === '' && mc('Skylar') === '', 'palabras sueltas o parecidas no casan');
  ok(mc('Mercadona', 'Ingreso') === '', 'solo para gastos');
  ok(A.sugerirCategoria('Zara Home Madrid', 'Gasto') === 'Ocio', 'lo que ya apuntaste tú gana a la lista');
  ok(A.sugerirCategoria('Lidl Boadilla', 'Gasto') === 'Supermercado', 'sugerirCategoria usa la lista cuando no hay historial');
  console.log(fails ? 'FALLOS: ' + fails : 'Todo bien'); process.exit(fails ? 1 : 0);
})();
