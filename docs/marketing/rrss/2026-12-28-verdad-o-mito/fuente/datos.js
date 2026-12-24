// Carrusel «¿Verdad o mito? Edición Inocentes» · 28/12/2026 · serie «¿Verdad o mito?»
// Fuentes (consultadas el 24/12/2026):
// - IRPF por tramos: Agencia Tributaria (escala progresiva; cada tramo paga su tipo).
// - IPC: INE vía BBVA Mi Jubilación y Vozpópuli (nov. 2026 definitivo: 4,0 %; media dic. 2025–nov. 2026: 3,5 %).
// - Pensiones 2027: +3,5 %, ≈774,5 € más al año la pensión media de jubilación (Seguridad Social, 27/11/2026).
// - Renta 2026: del 6 de abril al 30 de junio de 2027 (calendario del contribuyente de la AEAT, 16/12/2026).
// - Lotería: 40.000 € exentos por décimo y 20 % del resto (Agencia Tributaria).
// - 961 €: cálculo propio, 1.000 / 1,04.
const d = require('./dibujos.js'), lot = require('../../2026-12-loteria-carrusel/fuente/dibujos.js');
const paginas = [
  { tipo: 'portada', titulo: '¿Verdad o mito?', acento: 'Edición Inocentes', arte: d.monigote(),
    sub: 'Cinco frases de dinero que se oyen mucho. Alguna es una inocentada.', desliza: 'Piensa tu respuesta antes de deslizar →', fuente: 'Información general, no es asesoramiento financiero.' },
  { tipo: 'arte', titulo: '«Si me suben el sueldo y paso de tramo, <span>cobro menos</span>»', arte: d.sello('mito') + d.tarros(),
    nota: '<b>El IRPF va por tramos:</b> solo la parte que pasa al tramo de arriba paga más. Con una subida siempre cobras más que antes.', fuente: 'Fuente: Agencia Tributaria (escala del IRPF por tramos).' },
  { tipo: 'arte', titulo: '«El dinero en la cuenta <span>no pierde nada</span>»', arte: d.sello('mito') + d.inflacion(),
    nota: '<b>En noviembre los precios estaban un 4 % más altos</b> que un año antes: 1.000 € quietos compran como 961 €.', fuente: 'Fuente: INE, IPC de noviembre de 2026 (4,0 %). Cálculo propio: 1.000 / 1,04.' },
  { tipo: 'arte', titulo: '«La devolución de la renta <span>es dinero extra</span>»', arte: d.sello('mito') + d.renta(),
    nota: '<b>Es tu dinero:</b> lo que te retuvieron de más en las nóminas. Si te retuvieron de menos, toca pagar. La campaña empieza el 6 de abril.', fuente: 'Fuente: Agencia Tributaria, calendario del contribuyente 2027.' },
  { tipo: 'arte', titulo: '«Las pensiones suben <span>lo mismo que los precios</span>»', arte: d.sello('verdad') + d.pensiones(),
    nota: '<b>Suben con la media de la inflación</b> de diciembre a noviembre: un 3,5 % en 2027, unos 774 € más al año la pensión media de jubilación.', fuente: 'Fuentes: Seguridad Social e INE (27/11/2026).' },
  { tipo: 'arte', tiktok: false, titulo: '«Hacienda se queda <span>medio Gordo</span>»', arte: d.sello('mito') + lot.gordoPartido(),
    nota: '<b>Solo el 20 % de lo que pasa de 40.000 €</b> por décimo: 72.000 € de 400.000.', fuente: 'Fuente: Agencia Tributaria.' },
  { tipo: 'cierre', titulo: 'Tus cuentas,', acento: 'sin inocentadas', texto: 'En PalomApp ves lo que entra y lo que sale de verdad, mes a mes.', llamada: '¿Cuántas acertaste? Cuéntalo en comentarios', movil: 'movil-anio.png', fuente: 'Imagen de la app con datos de ejemplo.' },
];
module.exports = { serie: '¿Verdad o mito?', tema: 'navidad', icono: 'assets/icono-navidad-512.png', color: '#6C4CE6', color2: '#6C4CE6',
  fuente: 'Información general, no es asesoramiento financiero.', paginas: process.env.TIKTOK ? paginas.filter((p) => p.tiktok !== false) : paginas };
