// Carrusel «Lotería de Navidad: lo que no sale en la tele» · serie «Curiosidades del dinero» · 22/12/2026 (día del sorteo)
// Fuentes (consultadas el 22/12/2026):
// - Gordo 11.076 y Aranda de Duero: EFE / Infobae y Telemadrid, 22/12/2026.
// - Probabilidades y 13,09 € de vuelta por décimo: Artículo 14, 17/12/2026 (programa oficial de premios de SELAE).
// - Hacienda (40.000 € exentos por décimo, 20 % del resto) y Gordo a medias: Agencia Tributaria vía Diario de Avisos, RTVC y BBVA Mi Jubilación.
// - Décimo compartido, plazo (22/03/2027) y cobro en BBVA y CaixaBank sin comisiones: OCU.
// - Gasto del premio el primer año: Fagereng, Holm y Natvik (datos fiscales de Noruega), citado por BBVA Mi Jubilación.
// - 911 €/mes: cálculo propio, 328.000 € / 360 meses, sin intereses.
module.exports = {
  serie: 'Curiosidades del dinero',
  tema: 'navidad',
  icono: 'assets/icono-navidad-512.png',
  color: '#1E7A4A',
  color2: '#1E7A4A',
  fuente: 'Fuentes: Loterías y Apuestas del Estado y Agencia Tributaria.',
  paginas: [
    { tipo: 'portada', titulo: 'Lotería de Navidad:', acento: 'lo que no sale en la tele', cifra: '11.076', tam: 210,
      sub: 'Es el Gordo de 2026. Ha caído casi entero en Aranda de Duero (Burgos): más de 800 millones.',
      desliza: 'Desliza y mira lo que viene después →', fuente: 'Fuente: EFE, 22/12/2026.' },
    { tipo: 'cifra', cifra: '86', unidad: '%', titulo: 'de los décimos <span>no cobran nada</span>',
      texto: 'Y la de que te toque el Gordo es de 1 entre 100.000. Comprar más décimos del mismo número no la sube: solo sube lo que cobras si toca.',
      fuente: 'Probabilidad por décimo según el programa oficial de premios. Fuente: Artículo 14 (17/12/2026).' },
    { tipo: 'cifra', cifra: '13', unidad: '€', titulo: 'vuelven, de media, <span>por cada 20&nbsp;€ jugados</span>',
      texto: 'El 70 % de lo vendido se reparte en premios, y a los grandes Hacienda les quita su parte.',
      fuente: 'Cálculo con el 70 % de la emisión destinado a premios, menos la retención de Hacienda. Fuente: Artículo 14.' },
    { tipo: 'barras', titulo: 'Lo que cobras <span>de verdad</span>', sub: 'Por décimo. Los primeros 40.000 € van libres; del resto, Hacienda se queda el 20 % al cobrar.', sufijo: ' €',
      filas: [['El Gordo', 328000, 'Hacienda: 72.000 €'], ['Segundo', 108000, 'Hacienda: 17.000 €'], ['Tercero', 48000, 'Hacienda: 2.000 €'], ['Cuarto', 20000, 'sin impuestos'], ['Quinto', 6000, 'sin impuestos']],
      fuente: 'Fuente: Agencia Tributaria. Gravamen especial del 20 % sobre lo que pasa de 40.000 € por décimo.' },
    { tipo: 'lista', titulo: '¿Era un décimo <span>compartido?</span>', items: [
      ['Los 40.000 € libres son por décimo', 'No por persona. A medias, el Gordo deja 164.000 € a cada uno.'],
      ['Id todos al banco', 'O que quien cobre lleve el DNI de todos. Si cobra uno y luego reparte, Hacienda puede verlo como una donación.'],
      ['Calcula cuánto le toca a cada uno', '', 'palomapp.es/loteria'] ],
      fuente: 'Fuentes: OCU y Agencia Tributaria. Información general, no es asesoramiento fiscal.' },
    { tipo: 'cifra', cifra: '911', unidad: '€', titulo: 'al mes: <span>eso da un Gordo en 30&nbsp;años</span>',
      texto: 'Son los 328.000 € repartidos en 30 años, sin contar intereses. Y quien gana suele gastarse la mitad el primer año.',
      fuente: 'Cálculo propio (328.000 € / 360 meses). Gasto el primer año: estudio de Fagereng, Holm y Natvik con datos fiscales de Noruega.' },
    { tipo: 'lista', titulo: 'Si te toca, <span>sin prisa</span>', items: [
      ['Déjalo quieto unas semanas', 'En una cuenta y sin decisiones grandes.'],
      ['Primero, las deudas caras', 'Después, un colchón de 4 a 6 meses de gastos.'],
      ['Ponle nombre a cada parte', '', 'Una meta para cada cosa'],
      ['Tienes 3 meses para cobrar', 'Hasta el 22 de marzo. Desde 2.000 €, en el banco y sin comisiones.'] ],
      fuente: 'Ideas generales, no son consejo financiero personalizado. Plazo y cobro: OCU.' },
    { tipo: 'cierre', titulo: '¿Lo compartís?', acento: 'Cuentas claras', texto: 'Apuntad quién puso qué en Juntos y que cada uno sepa lo suyo.', llamada: 'Pásaselo a quien guarda el décimo del grupo', movil: 'movil-juntos.png', fuente: 'Imagen de la app con datos de ejemplo.' },
  ],
};
