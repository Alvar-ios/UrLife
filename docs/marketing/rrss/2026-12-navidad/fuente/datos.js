// Carrusel «¿Cuánto cuesta la Navidad?» · serie «¿Cuánto cuesta…?» · 16/12/2026 (2.ª versión, con tinte navideño)
// Datos: encuesta de OCU publicada el 10/12/2026 (2.000 personas de 18 a 74 años, previsión por persona).
// https://www.ocu.org/consumo-familia/derechos-consumidor/notas-de-prensa/encuestanavidad2026
module.exports = {
  serie: '¿Cuánto cuesta…?',
  tema: 'navidad',
  color: '#C9302C',
  color2: '#1E7A4A',
  fuente: 'Fuente: encuesta de OCU (dic. 2026) a 2.000 personas de 18 a 74 años. Previsión de gasto por persona.',
  paginas: [
    { tipo: 'portada', titulo: '¿Cuánto cuesta', acento: 'la Navidad?', cifra: '818', unidad: '€', sub: 'Es lo que piensa gastarse, de media, cada persona en España estas fiestas. Un 3 % más que el año pasado.', desliza: 'Desliza y mira en qué se va →' },
    { tipo: 'barras', titulo: 'En qué se van <span>los 818 €</span>', sufijo: ' €', filas: [['Regalos', 367], ['Comidas y cenas', 134], ['Viajes', 133], ['Fiestas', 77, 'Nochebuena, Nochevieja…'], ['Lotería', 72], ['Decoración', 35]], total: ['Total por persona', 818] },
    { tipo: 'duo', titulo: 'Los regalos se llevan <span>casi&nbsp;la&nbsp;mitad</span>', a: { cifra: '176 €', texto: 'para Papá Noel y Nochebuena' }, b: { cifra: '192 €', texto: 'para los Reyes Magos' }, nota: 'Los Reyes siguen ganando, por poco.' },
    { tipo: 'cifra', cifra: '52', unidad: '%', titulo: 'cree que se va a <span>pasar del presupuesto</span>', texto: 'Uno de cada dos lo sabe antes de empezar.' },
    { tipo: 'lista', titulo: 'Cinco ideas para <span>no pasarte</span>', fuente: 'Ideas generales, no son consejo financiero personalizado.', items: [
      ['Ponte un tope', '', 'Mira cuánto te queda este mes'],
      ['Haz foto a cada ticket', '', 'Te lo apunta solo'],
      ['Cenas a medias, sin líos', '', 'Juntos: quién debe a quién'],
      ['Lotería con cuentas claras', '', 'palomapp.es/loteria'],
      ['Aparta algo para enero', '', 'Una meta para la cuesta'] ] },
    { tipo: 'cierre', titulo: 'Esta Navidad,', acento: 'cuentas claras', texto: 'Apunta lo que gastas y reparte las cenas en PalomApp.', llamada: 'Guárdalo y mándaselo a quien organiza la cena', movil: 'movil-juntos.png', fuente: 'Imagen de la app con datos de ejemplo.' },
  ],
};
