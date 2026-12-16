// Carrusel «¿Cuánto cuesta la Navidad?» · serie «¿Cuánto cuesta…?» · 16/12/2026
// Datos: encuesta de OCU publicada el 10/12/2026 (2.000 personas de 18 a 74 años, previsión por persona).
// https://www.ocu.org/consumo-familia/derechos-consumidor/notas-de-prensa/encuestanavidad2026
module.exports = {
  serie: '¿Cuánto cuesta…?',
  color: '#6C4CE6',
  fuente: 'Fuente: encuesta de OCU (dic. 2026) a 2.000 personas de 18 a 74 años. Previsión de gasto por persona.',
  paginas: [
    { tipo: 'portada', titulo: '¿Cuánto cuesta', acento: 'la Navidad?', cifra: '818', unidad: '€', sub: 'Es lo que piensa gastarse, de media, cada persona en España estas fiestas. Un 3 % más que el año pasado.', desliza: 'Desliza y mira en qué se va →' },
    { tipo: 'barras', titulo: 'En qué se van <span>los 818 €</span>', sufijo: ' €', filas: [['Regalos', 367], ['Comidas y cenas', 134], ['Viajes', 133], ['Fiestas', 77, 'Nochebuena, Nochevieja…'], ['Lotería', 72], ['Decoración', 35]], total: ['Total por persona', 818] },
    { tipo: 'duo', titulo: 'Los regalos se llevan <span>casi&nbsp;la&nbsp;mitad</span>', a: { cifra: '176 €', texto: 'para Papá Noel y Nochebuena' }, b: { cifra: '192 €', texto: 'para los Reyes Magos' }, nota: 'Los Reyes siguen ganando, por poco.' },
    { tipo: 'cifra', cifra: '52', unidad: '%', titulo: 'cree que se va a <span>pasar del presupuesto</span>', texto: 'Uno de cada dos lo sabe antes de empezar.' },
    { tipo: 'duo', titulo: 'Y no es solo dinero', a: { cifra: '38 %', texto: 'dice que tener que comprar regalos le agobia' }, b: { cifra: '30 %', texto: 'dejará algún regalo para las rebajas de enero' }, nota: 'Decidir antes para quién y cuánto quita mucho de ese agobio.' },
    { tipo: 'lista', titulo: 'Cinco ideas para <span>no pasarte</span>', fuente: 'Ideas generales, no son consejo financiero personalizado.', items: [
      ['Ponte un tope antes de empezar', 'Y divídelo: regalos, cenas, lotería. Si no hay número, no hay forma de saber si te pasas.'],
      ['Amigo invisible en vez de regalos para todos', 'Un regalo mejor, menos gasto y menos agobio.'],
      ['Apuntad lo que paga cada uno', 'En las cenas compartidas, cuentas claras al final y nadie pone de más.'],
      ['Ojo con la lotería «por compromiso»', 'Los décimos del trabajo, del bar y de la familia suman rápido.'],
      ['Guarda algo para enero', 'La cuesta llega sola: deja un colchón para las facturas del mes.'] ] },
    { tipo: 'cierre', titulo: '¿Tú por cuánto', acento: 'vas a salir?', texto: 'Guárdalo para hacer la cuenta después de Reyes y mándaselo a quien organiza la cena.', firma: 'En PalomApp ves lo que se va en cada cosa<br>y lo que pone cada uno en las cenas.' },
  ],
};
