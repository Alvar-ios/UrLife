// English version of the "How much does Christmas cost?" carousel (for the English blog post). Same data as datos.js.
const es = require('./datos.js');
module.exports = Object.assign({}, es, {
  serie: 'How much does…?',
  fuente: 'Source: OCU survey (Dec. 2026) of 2,000 people aged 18 to 74 in Spain. Planned spending per person.',
  paginas: [
    { tipo: 'portada', titulo: 'How much does', acento: 'Christmas cost?', cifra: '818', unidad: '€', sub: 'That is what each person in Spain plans to spend, on average, this holiday season. 3% more than last year.', desliza: 'Swipe to see where it goes →' },
    { tipo: 'barras', titulo: 'Where <span>the €818</span> goes', sufijo: ' €', filas: [['Gifts', 367], ['Meals and dinners', 134], ['Travel', 133], ['Parties', 77, 'Christmas Eve, New Year’s Eve…'], ['Lottery', 72], ['Decorations', 35]], total: ['Total per person', 818] },
    { tipo: 'duo', titulo: 'Gifts take <span>almost&nbsp;half</span>', a: { cifra: '176 €', texto: 'for Santa and Christmas Eve' }, b: { cifra: '192 €', texto: 'for the Three Kings' }, nota: 'The Kings still win, just about.' },
    { tipo: 'cifra', cifra: '52', unidad: '%', titulo: 'expect to <span>go over budget</span>', texto: 'One in two know it before they start.' },
    { tipo: 'lista', titulo: 'Five ideas to <span>stay on budget</span>', fuente: 'General ideas, not personal financial advice.', items: [
      ['Set a limit', '', 'See what you have left this month'],
      ['Snap every receipt', '', 'It logs it for you'],
      ['Shared dinners, no fuss', '', 'Together: who owes whom'],
      ['Lottery with clear numbers', '', 'Log who put in what'],
      ['Put something aside for January', '', 'A goal for the January slump'] ] },
    { tipo: 'cierre', titulo: 'This Christmas,', acento: 'clear accounts', texto: 'Log what you spend and split the dinners in PalomApp.', llamada: 'Save it and send it to whoever organises dinner', movil: 'movil-juntos.png', fuente: 'App image with sample data.' },
  ],
});
