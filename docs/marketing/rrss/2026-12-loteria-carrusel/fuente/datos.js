const fs = require('fs'), path = require('path'), d = require('./dibujos.js');
const mapa = fs.readFileSync(path.join(__dirname, 'mapa.svg'), 'utf8');
// Carrusel «Lotería de Navidad: lo que no sale en la tele» · serie «Curiosidades del dinero» · 22/12/2026 (día del sorteo)
// Fuentes (consultadas el 22/12/2026):
// - Gordo 11.076 y Aranda de Duero: EFE / Infobae y Telemadrid, 22/12/2026.
// - Probabilidades y 13,09 € de vuelta por décimo: Artículo 14, 17/12/2026 (programa oficial de premios de SELAE).
// - Hacienda (40.000 € exentos por décimo, 20 % del resto) y Gordo a medias: Agencia Tributaria vía Diario de Avisos, RTVC y BBVA Mi Jubilación.
// - Décimo compartido, plazo (22/03/2027) y cobro en BBVA y CaixaBank sin comisiones: OCU.
// - Gasto del premio el primer año: Fagereng, Holm y Natvik (datos fiscales de Noruega), citado por BBVA Mi Jubilación.
// - 911 €/mes: cálculo propio, 328.000 € / 360 meses, sin intereses.
// - Reparto por localidades: Loterías y Apuestas del Estado vía EFE y Canal Sur (202 series en Aranda, 1,9 en Cádiz, 1 en Málaga, 1 décimo en Plasencia).
// - El número salió del cumpleaños de un trabajador (lo repartió el sindicato USO): Infobae, 22/12/2026.
// Dibujos en dibujos.js; el mapa sale de mapa.mjs (→ mapa.svg).
module.exports = {
  serie: 'Curiosidades del dinero',
  tema: 'navidad',
  icono: 'assets/icono-navidad-512.png',
  color: '#1E7A4A',
  color2: '#1E7A4A',
  fuente: 'Fuentes: Loterías y Apuestas del Estado y Agencia Tributaria.',
  paginas: [
    { tipo: 'portada', titulo: 'Lotería de Navidad:', acento: 'lo que no sale en la tele', arte: d.bolas('11076'),
      sub: 'Es el Gordo de 2026, cantado el 22 de diciembre en el Teatro Real.',
      desliza: 'Desliza y mira lo que viene después →', fuente: 'Fuente: Loterías y Apuestas del Estado, 22/12/2026.' },
    { tipo: 'arte', sinCopos: true, titulo: 'Dónde ha caído <span>el Gordo</span>', sub: 'Casi entero en una sola administración de Aranda de Duero (Burgos).', arte: mapa,
      nota: 'Curiosidad: el número lo eligió un sindicato por el cumpleaños de un trabajador.',
      fuente: 'Fuentes: Loterías y Apuestas del Estado, EFE e Infobae (22/12/2026). Canarias, desplazada en el mapa.' },
    { tipo: 'cifra', cifra: '86', unidad: '%', tam: 220, titulo: 'de los décimos <span>no cobran nada</span>',
      texto: 'Y el Gordo, 1 entre 100.000. Más décimos del mismo número no suben tus opciones: solo lo que cobras.', arte: d.decimos100(),
      fuente: 'Probabilidad por décimo según el programa oficial de premios. Fuente: Artículo 14 (17/12/2026).' },
    { tipo: 'cifra', cifra: '13', unidad: '€', tam: 220, titulo: 'vuelven, de media, <span>por cada 20&nbsp;€ jugados</span>',
      texto: 'El 70 % de lo vendido se reparte en premios, y a los grandes Hacienda les quita su parte.', arte: d.monedas(),
      fuente: 'Cálculo con el 70 % de la emisión destinado a premios, menos la retención de Hacienda. Fuente: Artículo 14.' },
    { tipo: 'barras', titulo: 'Lo que cobras <span>de verdad</span>', sub: 'Por décimo. Los primeros 40.000 € van libres; del resto, Hacienda se queda el 20 % al cobrar.', sufijo: ' €',
      filas: [['El Gordo', 328000, 'Hacienda: 72.000 €'], ['Segundo', 108000, 'Hacienda: 17.000 €'], ['Tercero', 48000, 'Hacienda: 2.000 €'], ['Cuarto', 20000, 'sin impuestos'], ['Quinto', 6000, 'sin impuestos']],
      arte: d.gordoPartido(),
      fuente: 'Fuente: Agencia Tributaria. Gravamen especial del 20 % sobre lo que pasa de 40.000 € por décimo.' },
    { tipo: 'lista', titulo: '¿Era un décimo <span>compartido?</span>', arte: d.compartido(), items: [
      ['Los 40.000 € libres son por décimo', 'No por persona: se reparten entre todos.', '', d.icono('users')],
      ['Id todos al banco', 'O con el DNI de todos. Si cobra uno y reparte, Hacienda puede verlo como donación.', '', d.icono('bank')],
      ['Calcula cuánto le toca a cada uno', '', 'palomapp.es/loteria', d.icono('pie')] ],
      fuente: 'Fuentes: OCU y Agencia Tributaria. Información general, no es asesoramiento fiscal.' },
    { tipo: 'cifra', cifra: '911', unidad: '€', tam: 200, titulo: 'al mes: <span>eso da un Gordo en 30&nbsp;años</span>',
      texto: 'Sin contar intereses. Y quien gana suele gastarse la mitad el primer año.', arte: d.meses(),
      fuente: 'Cálculo propio (328.000 € / 360 meses). Gasto el primer año: estudio de Fagereng, Holm y Natvik con datos fiscales de Noruega.' },
    { tipo: 'lista', titulo: 'Si te toca, <span>sin prisa</span>', items: [
      ['Déjalo quieto unas semanas', 'En una cuenta y sin decisiones grandes.', '', d.icono('clock')],
      ['Primero, las deudas caras', 'Después, un colchón de 4 a 6 meses de gastos.', '', d.icono('card')],
      ['Ponle nombre a cada parte', '', 'Una meta para cada cosa', d.icono('target')],
      ['Tienes 3 meses para cobrar', 'Hasta el 22 de marzo. Desde 2.000 €, en el banco y sin comisiones.', '', d.icono('calendar')] ],
      fuente: 'Ideas generales, no son consejo financiero personalizado. Plazo y cobro: OCU.' },
    { tipo: 'cierre', titulo: '¿Lo compartís?', acento: 'Cuentas claras', texto: 'Apuntad quién puso qué en Juntos y que cada uno sepa lo suyo.', llamada: 'Pásaselo a quien guarda el décimo del grupo', movil: 'movil-juntos.png', fuente: 'Imagen de la app con datos de ejemplo.' },
  ],
};
