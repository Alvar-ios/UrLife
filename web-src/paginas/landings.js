// Landings «Para quién» y comparativas (docs/56 §1). Todo lo que se cuenta de PalomApp existe hoy en la app.
// Comparativas: solo datos públicos y comprobables, con fecha y fuente; sin logos ajenos ni desprecios.
// Las marcas Splitwise y Tricount son de sus dueños; se citan solo para comparar.
const { ic, u, esc, navegador, PARA_QUIEN, S } = require('../plantilla.js');
const { faqHtml, faqLd, bandaDescarga } = require('./funciones.js');
const P = require('../pantallas.js');
const V = require('../vis.js');

const FECHA_COMP = '29 de noviembre de 2026';

// Vídeo de redes de cada landing (docs/64): el del tema que le toca.
const VIDEO_LAND = { '/gastos-en-pareja/': 'pareja', '/piso-compartido/': 'casa', '/viajes/': 'viajes', '/dividir-gastos/': 'dividir', '/apuntar-gastos-automaticamente/': 'apuntar' };
const VID = require('../videos.js');
function landing(L) {
  return {
    ruta: L.ruta, titulo: L.titulo, descripcion: L.desc, clase: 'p-fn p-land',
    schema: [faqLd(L.faq)].concat(VIDEO_LAND[L.ruta] ? VID.schemaDe(VIDEO_LAND[L.ruta]) : []),
    cuerpo: () => `<div class="env pag fn land">
  <section class="fn-hero land-hero">
    <div class="fn-hero-txt">
      <p class="eti entra">${ic(L.ic)}${L.eti}</p>
      <h1 class="entra" style="--d:1">${L.h1}</h1>
      <p class="pag-sub entra" style="--d:2">${L.sub}</p>
      <div class="fn-acc entra" style="--d:3"><a class="btn btn-pri" href="${u('/descargar/')}">Descargar gratis</a>${navegador('Probar en el navegador')}</div>
      ${L.chips ? `<ul class="land-chips entra" style="--d:4">${L.chips.map((c) => `<li>${ic('check')}${c}</li>`).join('')}</ul>` : ''}
    </div>
    <div class="fn-hero-vis" aria-hidden="true"><div class="halo"></div>${P.movil(L.pantalla, 'movil-fn')}</div>
  </section>

  ${L.comp ? compTabla(L.comp) : ''}

  <section class="fn-bloques" aria-label="Cómo te ayuda">
    ${L.bloques.map((b, i) => `<article class="fn-b rev${i % 2 ? ' fn-b-inv' : ''}">
      <div class="fn-b-txt"><h2>${b.t}</h2><p>${b.d}</p>${b.pts ? `<ul class="fn-pts">${b.pts.map((p) => `<li>${ic('check')}<span>${p}</span></li>`).join('')}</ul>` : ''}${b.enlace ? `<a class="enlace" href="${u(b.enlace[0])}">${b.enlace[1]}${ic('chevR')}</a>` : ''}</div>
      <div class="fv" aria-hidden="true">${b.vis}</div>
    </article>`).join('')}
  </section>

  ${VIDEO_LAND[L.ruta] ? VID.bloque(VIDEO_LAND[L.ruta]) : ''}
  ${faqHtml(L.faq)}
  ${bandaDescarga(L.cta || 'Empieza hoy', 'Gratis, sin anuncios y sin entrar en tu banco. En Android, en iPhone o en el navegador.')}
  ${otrasLandings(L.ruta)}
</div>`,
  };
}

function compTabla(c) {
  const celda = (v) => (v === true ? `<span class="cmp-si">${ic('check')}<span class="vh">Sí</span></span>` : v === false ? '<span class="cmp-no" aria-label="No">—</span>' : `<span>${v}</span>`);
  return `<section class="sec-s cmp" aria-labelledby="t-cmp">
  <header class="sec-cab rev"><p class="eti">Cara a cara</p><h2 id="t-cmp">${c.titulo}</h2></header>
  <div class="cmp-env rev"><table class="cmp-tabla">
    <thead><tr><th scope="col"><span class="vh">Qué</span></th><th scope="col" class="cmp-pa">PalomApp</th><th scope="col">${c.otra}</th></tr></thead>
    <tbody>${c.filas.map(([q, a, b]) => `<tr><th scope="row">${q}</th><td class="cmp-pa">${celda(a)}</td><td>${celda(b)}</td></tr>`).join('')}</tbody>
  </table></div>
  <p class="cmp-nota rev">Comparación hecha el ${FECHA_COMP} con la información pública de cada app${c.fuente ? ' y ' + c.fuente : ''}. Puede cambiar: si ves algo que ya no es así, <a href="mailto:${esc(S.correo)}">escríbenos</a> y lo corregimos. ${c.otra} es una marca de su dueño; la citamos solo para comparar.</p>
</section>`;
}

const otrasLandings = (ruta) => {
  const otras = PARA_QUIEN.filter((q) => q.r !== ruta).slice(0, 4);
  return `<section class="fn-mas" aria-labelledby="t-otras"><h2 id="t-otras" class="rev">PalomApp también es para</h2>
  <div class="fn-mas-in">${otras.map((o, i) => `<a class="fn-mas-t rev" style="--d:${i}" href="${u(o.r)}"><span class="fn-mas-ic">${ic(o.ic)}</span><span><b>${o.t}</b><small>${o.d}</small></span>${ic('chevR')}</a>`).join('')}</div></section>`;
};

const repartoPareja = V.personas([['Tú', 'var(--p1)', '+45,00&nbsp;€', 'pagaste'], ['Marta', 'var(--p2)', '−45,00&nbsp;€']]);

const L = [
  {
    ruta: '/gastos-en-pareja/', ic: 'heart', eti: 'En pareja',
    titulo: 'Gastos en pareja: la app para llevar las cuentas de los dos',
    desc: 'Reparte el alquiler, la compra y las cenas con tu pareja a partes iguales o por porcentaje. Cada uno ve lo suyo y lo de los dos, sin hojas de cálculo.',
    h1: 'Lo de los dos, claro.<br>Lo tuyo, tuyo.', sub: 'Alquiler, compra, facturas y cenas: apunta quién pagó y PalomApp reparte. Sin «ya te lo paso» que se olvidan.',
    chips: ['50/50 o por porcentaje', 'Agenda compartida', 'Tus gastos personales, aparte'],
    pantalla: P.pantallaJuntos,
    bloques: [
      { t: 'Repartid como os parezca justo', d: 'A partes iguales o según lo que gana cada uno. El grupo de los dos recuerda cómo repartís y cada gasto se divide solo.', vis: repartoPareja,
        enlace: ['/blog/repartir-gastos-en-pareja/', 'Las 3 formas de repartir en pareja'] },
      { t: 'Una sola cifra entre los dos', d: 'Arriba ves quién debe a quién, sume lo que sume. Cuando queráis, «Saldar todo» lo deja a cero, y se puede deshacer.', vis: V.cifra('Marta te debe', '45,00&nbsp;€', 'Saldar todo') },
      { t: 'Y lo tuyo sigue siendo tuyo', d: 'PalomApp también lleva tus gastos personales, tus metas y tu mes. Tu pareja solo ve lo que compartís.', vis: V.metas([['plane', 'Viaje juntos', '1.350&nbsp;€', '3.000&nbsp;€', 45, 'var(--c-cat-4)'], ['home', 'Entrada del piso', '8.200&nbsp;€', '20.000&nbsp;€', 41, 'var(--c-cat-1)']]) },
      { t: 'Las tareas de casa, también', d: 'Comparte la Agenda y encárgale algo a tu pareja. Verás cuándo lo hace.', vis: V.semana([['Pagar el alquiler', 'Con Marta · Viernes', true], ['Comprar regalo de Leo', 'Marta · Sábado', false, 'var(--c-cat-2)']]) },
    ],
    faq: [
      ['¿Mi pareja tiene que instalar la app?', 'No hace falta: podéis llevarlo con solo su nombre y mandarle por WhatsApp lo que le toca. Si la instala, ve el grupo y apunta ella también.'],
      ['¿Mi pareja ve todos mis gastos?', 'No. Solo ve lo que compartís en vuestro grupo. Tus gastos personales, tus cuentas y tus metas son solo tuyos.'],
      ['¿Podemos repartir según lo que gana cada uno?', 'Sí. Puedes repartir por porcentaje (por ejemplo, 60/40) y el grupo lo recuerda para los siguientes gastos.'],
    ],
    cta: 'Empezad hoy',
  },
  {
    ruta: '/piso-compartido/', ic: 'home', eti: 'Piso compartido',
    titulo: 'App para gastos de piso compartido: alquiler, luz y compra',
    desc: 'Lleva los gastos del piso compartido: alquiler, facturas y compra común, quién debe a quién y el historial de cada cambio. Sin que nadie instale nada.',
    h1: 'El piso, en orden.<br>Sin discusiones.', sub: 'Alquiler, luz, agua, internet y la compra común. Cada uno ve lo que debe y nadie tiene que perseguir a nadie.',
    chips: ['Compañeros sin instalar nada', 'Historial de cambios', 'Tareas de casa'],
    pantalla: P.pantallaJuntos,
    bloques: [
      { t: 'Todo el piso en un grupo', d: 'Crea el grupo del piso y añade a tus compañeros solo con su nombre. Cada factura se reparte como digáis.',
        vis: V.lista([['bolt', 'var(--c-cat-3)', 'Luz · octubre', 'Pagó Marta · entre 3', '62,40&nbsp;€'], ['home', 'var(--c-cat-1)', 'Alquiler', 'Pagó Leo · entre 3', '1.200,00&nbsp;€'], ['cart', 'var(--c-cat-2)', 'Compra común', 'Pagaste tú · entre 3', '18,90&nbsp;€']], 'Piso Lavapiés') },
      { t: 'Nadie se queda sin cobrar', d: 'Cada uno ve una sola cifra. «Pedir por WhatsApp» manda a cada compañero lo que le toca, con el detalle.', vis: V.whatsapp('Hola, Leo. Del piso te toca <b>27,10&nbsp;€</b> (luz y compra). Aquí tienes el detalle: palomapp.es/…', 'Pedir por WhatsApp') },
      { t: 'Cuentas que se pueden revisar', d: 'El historial del grupo guarda quién apuntó, cambió o borró cada gasto, y cada saldo tiene su «¿De dónde sale?».',
        vis: V.lista([['plus', 'var(--income)', 'Marta apuntó «Luz»', 'Hace 2 h', '62,40&nbsp;€'], ['edit', 'var(--c-cat-4)', 'Leo cambió «Internet»', 'Ayer', '35,00&nbsp;€'], ['history', 'var(--c-cat-2)', 'Recuperaste «Compra»', 'Lunes', '18,90&nbsp;€']], 'Historial del grupo') },
    ],
    faq: [
      ['¿Mis compañeros tienen que instalar PalomApp?', 'No. Puedes añadirlos solo con su nombre y mandarles por WhatsApp un enlace con lo que les toca.'],
      ['¿Qué pasa si alguien borra un gasto?', 'Queda en el historial del grupo durante 6 meses y se puede recuperar.'],
      ['¿Podemos repartir el alquiler según la habitación?', 'Sí. Puedes repartir por porcentaje o por importe, y el grupo lo recuerda.'],
    ],
  },
  {
    ruta: '/viajes/', ic: 'plane', eti: 'Viajes con amigos',
    titulo: 'Dividir gastos de un viaje con amigos, en cualquier moneda',
    desc: 'Apunta los gastos del viaje con tus amigos, en euros o en otra moneda, y al volver cada uno ve lo que debe. Sin límites y sin que nadie instale nada.',
    h1: 'Viaja ligero.<br>Las cuentas, hechas.', sub: 'Gasolina, alojamiento, cenas y entradas. Cada uno ve lo que debe al momento, también si pagáis en otra moneda.',
    chips: ['En otra moneda', 'Ticket por artículos', 'Gasolina del trayecto'],
    pantalla: P.pantallaJuntos,
    bloques: [
      { t: 'En euros o en la moneda del país', d: 'Apunta en dólares, libras o la moneda que toque. La app lo pasa a euros con el cambio del día, o con el que te cobró el banco.', vis: V.cifra('Cena en Londres', '84,00&nbsp;£', '= 96,30&nbsp;€ · cambio del día') },
      { t: 'El ticket, repartido por artículos', d: 'Haz una foto al ticket y cada uno marca lo suyo. Quien no bebió vino no paga el vino.',
        vis: V.lista([['receipt', 'var(--c-cat-1)', '2 pizzas', 'Tú y Marta', '24,00&nbsp;€'], ['receipt', 'var(--c-cat-3)', 'Botella de vino', 'Leo y Ana', '18,00&nbsp;€'], ['receipt', 'var(--c-cat-4)', 'Postres', 'Todos', '12,00&nbsp;€']], 'Leído del ticket') },
      { t: 'La gasolina, calculada', d: 'Pon de dónde a dónde vais y la app calcula cuánto cuesta la gasolina con los precios del día de tu provincia, y cuánto toca a cada uno.', vis: V.cifra('Madrid → Valencia', 'unos 64&nbsp;€', 'Ida y vuelta · 16&nbsp;€ cada uno') },
    ],
    faq: [
      ['¿Hay un límite de gastos por viaje?', 'No. Puedes apuntar todos los gastos que quieras, sin esperas ni anuncios. Lo único con límite es la lectura de tickets con foto, que tiene un número de lecturas al mes.'],
      ['¿Funciona sin internet en el extranjero?', 'En las apps de Android y iPhone, lo que apuntas se guarda en el móvil y se sube cuando vuelve la conexión. En Juntos, sin conexión puedes mirar tus grupos; para apuntar en ellos hace falta conexión.'],
      ['¿Cómo saldamos al volver?', 'Cada persona ve una sola cifra. Con «Saldar todo» se apunta el pago y queda a cero.'],
    ],
    cta: 'Llévala en tu próximo viaje',
  },
  {
    ruta: '/dividir-gastos/', ic: 'users', eti: 'Dividir gastos',
    titulo: 'Dividir gastos entre amigos: la app gratis y sin límites',
    desc: 'Divide gastos entre amigos sin límite de gastos al día ni anuncios: a partes iguales, por porcentaje, por importe o por artículo del ticket.',
    h1: 'Divide cualquier gasto.<br>En segundos.', sub: 'La cena del viernes, el regalo de cumpleaños o la porra del partido. Apunta quién pagó y PalomApp hace las cuentas al céntimo.',
    chips: ['Sin límite de gastos', 'Sin anuncios', 'Sin instalar nada los demás'],
    pantalla: P.pantallaJuntos,
    bloques: [
      { t: 'Cuatro formas de repartir', d: 'A partes iguales, por porcentaje, por importe o por artículo del ticket. Lo que haga falta en cada caso.', vis: V.chips([['users', 'A partes iguales'], ['chart', 'Por porcentaje'], ['coin', 'Por importe'], ['receipt', 'Por artículo']], 0) },
      { t: 'Basta con su nombre', d: 'Tus amigos no tienen que instalar nada. Les mandas por WhatsApp lo que les toca y lo ven en el navegador.', vis: V.whatsapp('Hola, Leo. Del <b>regalo de Ana</b> te toca <b>12,50&nbsp;€</b>. Aquí tienes el detalle: palomapp.es/…', 'Pedir por WhatsApp') },
      { t: 'Con cada amigo, una cifra', d: 'Aunque compartáis varios grupos, con cada persona ves una sola cifra. «Saldar todo» y listo.', vis: V.personas([['Tú', 'var(--p1)', '+37,50&nbsp;€', 'te deben'], ['Leo', 'var(--p3)', '−12,50&nbsp;€'], ['Ana', 'var(--p2)', '−25,00&nbsp;€']]) },
    ],
    faq: [
      ['¿Es gratis?', 'Sí, hoy PalomApp no cuesta nada. No hay límite de gastos ni de grupos, ni anuncios. La lectura de tickets con foto tiene un número de lecturas al mes.'],
      ['¿Y si solo quiero dividir una cuenta una vez?', 'Usa la herramienta gratis «Dividir una cuenta» de esta web: sin cuenta y sin instalar nada.'],
      ['¿Puedo saber de dónde sale lo que debo?', 'Sí. Cada saldo tiene un «¿De dónde sale?» con los gastos y pagos que lo forman, línea a línea.'],
    ],
  },
  {
    ruta: '/apuntar-gastos-automaticamente/', ic: 'bell', eti: 'Que se apunte solo',
    titulo: 'Apuntar gastos automáticamente, sin dar las claves de tu banco',
    desc: 'Tus gastos se apuntan solos con los avisos de tu banco en Android, y con Atajos y Apple Pay en iPhone. Sin conectar nada a tu banco.',
    h1: 'Pagas. Y ya está apuntado.', sub: 'PalomApp lee en tu móvil los avisos de tu banco y convierte cada pago en un movimiento. Sin escribir nada y sin darle a nadie las claves de tu banco.',
    chips: ['Android: avisos del banco', 'iPhone: Atajos y Apple Pay', 'Sin claves del banco'],
    pantalla: P.escenaAviso,
    bloques: [
      { t: 'Tu banco avisa, PalomApp apunta', d: 'Cada pago o ingreso que te avisa tu banco aparece en Movimientos con su categoría y un botón «Deshacer».', vis: V.aviso('Pago con tarjeta en ZARA por 39,95&nbsp;€', ['shirt', 'var(--c-cat-2)', 'Zara', 'Ropa · Apuntado solo', '−39,95&nbsp;€']) },
      { t: 'También en iPhone', d: 'Con la app Atajos de Apple: los pagos con Apple Pay desde iOS 26, y los avisos del banco desde iOS 27. La app te guía paso a paso.', vis: V.aviso('Apple Pay · MERCADONA · 23,40&nbsp;€', ['cart', 'var(--c-cat-1)', 'Mercadona', 'Súper · Apple Pay', '−23,40&nbsp;€']) },
      { t: 'Tu banco, lejos', d: 'No nos conectamos con tu banco. El texto del aviso se lee y se descarta en tu móvil: a tu cuenta solo llega el movimiento.', vis: V.puntos([['candado', 'Sin claves del banco'], ['phone', 'Se lee en tu móvil'], ['trash', 'El texto se descarta']]),
        enlace: ['/blog/apuntar-gastos-automaticamente/', 'Cómo funciona, paso a paso'] },
    ],
    faq: [
      ['¿Qué bancos funcionan?', 'Los bancos españoles más usados y apps de pago. Si el tuyo no está, la app te propone añadirlo.'],
      ['¿Lee mis mensajes?', 'No. Solo los avisos de las apps de banco y de pago que tú eliges. Nunca mensajes, WhatsApp ni códigos de verificación.'],
      ['¿Y lo que pago en efectivo?', 'Lo apuntas en tres segundos con el teclado de la app o con una foto del ticket.'],
    ],
  },
  {
    ruta: '/alternativa-splitwise/', ic: 'swap', eti: 'Alternativa a Splitwise',
    titulo: 'Alternativa a Splitwise gratis y sin límite de gastos al día',
    desc: 'PalomApp, la alternativa española a Splitwise: apunta todos los gastos compartidos que quieras, sin esperas ni anuncios, y lleva también tus gastos personales.',
    h1: 'Apunta todos los gastos que quieras.<br>Hoy y mañana.', sub: 'Sin límite de gastos al día, sin esperas y sin anuncios. Y además de lo que compartes, tus gastos personales, tus metas y tus cuentas.',
    chips: ['Sin límite diario', 'Ticket por artículos', 'Hecha en España'],
    pantalla: P.pantallaJuntos,
    comp: {
      titulo: 'PalomApp y Splitwise', otra: 'Splitwise', fuente: 'reseñas de sus usuarios en Trustpilot (consultadas en octubre de 2026)',
      filas: [
        ['Gastos al día en la versión gratis', 'Sin límite', 'Con límite (desde finales de 2023, según sus usuarios)'],
        ['Leer un ticket con una foto', 'Sí, con un número de lecturas al mes', 'En la versión de pago'],
        ['Repartir el ticket por artículos', true, 'En la versión de pago'],
        ['Gastos en otra moneda pasados a euros', true, 'En la versión de pago'],
        ['Tus gastos personales y tu mes', true, false],
        ['Gastos que se apuntan solos con los avisos del banco', 'Sí (Android; iPhone con Atajos)', false],
        ['Precio', 'Hoy no cuesta nada', 'Gratis con límites, o de pago'],
      ],
    },
    bloques: [
      { t: 'Sin contar cuántos gastos llevas', d: 'Apunta la cena, el taxi y las entradas el mismo día, sin esperas. Lo único con límite es leer tickets con foto, y te avisamos antes de que se acabe.', vis: V.lista([['fork', 'var(--c-cat-2)', 'Cena', 'Hoy · entre 4', '86,00&nbsp;€'], ['car', 'var(--c-cat-3)', 'Taxi', 'Hoy · entre 4', '22,40&nbsp;€'], ['film', 'var(--c-cat-4)', 'Entradas', 'Hoy · entre 4', '48,00&nbsp;€']], 'Hoy') },
      { t: 'Más que gastos compartidos', d: 'PalomApp lleva también tus gastos personales, tus cuentas, tus metas y tus tareas. Todo en una sola app.', vis: V.anillo() },
      { t: 'Tus amigos, sin instalar nada', d: 'Añádelos con su nombre y mándales por WhatsApp lo que les toca. Lo ven en el navegador.', vis: V.whatsapp('Hola, Ana. Del <b>viaje a Lisboa</b> te toca <b>64,20&nbsp;€</b>. Aquí tienes el detalle: palomapp.es/…', 'Pedir por WhatsApp') },
    ],
    faq: [
      ['¿Puedo pasar mis grupos de Splitwise a PalomApp?', 'Todavía no hay una importación directa de grupos. Lo más rápido es saldar en Splitwise y empezar el grupo nuevo en PalomApp.'],
      ['¿PalomApp será siempre gratis?', 'Hoy no cuesta nada. Si algún día hubiera algo de pago, lo diremos antes con claridad y nunca se cobrará sin que lo aceptes.'],
      ['¿Funciona fuera de España?', 'Sí, y puedes apuntar en otra moneda. La app está en español y pensada para cómo vivimos aquí.'],
    ],
    cta: 'Cámbiate hoy',
  },
  {
    ruta: '/alternativa-tricount/', ic: 'swap', eti: 'Alternativa a Tricount',
    titulo: 'Alternativa a Tricount: gastos compartidos y también los tuyos',
    desc: 'PalomApp, la alternativa española a Tricount que no es de un banco: reparte gastos con tu gente y lleva también tus gastos personales, tus metas y tus cuentas.',
    h1: 'Tus cuentas compartidas.<br>Sin un banco detrás.', sub: 'Reparte con tu gente y, en la misma app, lleva tus gastos, tus metas y tus cuentas. Sin vender tarjetas y sin anuncios.',
    chips: ['No es un banco', 'Historial y recuperar', 'Tus gastos personales'],
    pantalla: P.pantallaJuntos,
    comp: {
      titulo: 'PalomApp y Tricount', otra: 'Tricount',
      filas: [
        ['Repartir gastos con tu gente', true, true],
        ['Quién está detrás', 'PalomApp Studios, Madrid', 'bunq, un banco'],
        ['Tus gastos personales, tu mes e informes', true, false],
        ['Metas de ahorro, inversiones y deudas', true, false],
        ['Gastos que se apuntan solos con los avisos del banco', 'Sí (Android; iPhone con Atajos)', false],
        ['Agenda y tareas compartidas', true, false],
        ['Precio', 'Hoy no cuesta nada', 'Gratis'],
      ],
    },
    bloques: [
      { t: 'Cifras que se explican', d: 'Cada saldo tiene su «¿De dónde sale?», línea a línea. Y el historial guarda quién apuntó, cambió o borró cada gasto.',
        vis: V.lista([['plus', 'var(--income)', 'Cena del sábado', 'Pagaste tú · tu parte 20&nbsp;€', '+40,00&nbsp;€'], ['swap', 'var(--c-cat-4)', 'Bizum de Marta', 'Pago', '−20,00&nbsp;€']], '¿De dónde sale?') },
      { t: 'Y además, lo tuyo', d: 'Tus gastos personales, tus cuentas, tus metas y un informe de cada mes. Lo compartido y lo tuyo, en el mismo sitio.', vis: V.balance([['Entró', '1.850&nbsp;€', 100, 'var(--income)'], ['Gastaste', '1.312&nbsp;€', 71, 'var(--expense)'], ['Apartaste', '300&nbsp;€', 16, 'var(--savings)']], '238&nbsp;€') },
      { t: 'Nadie te vende nada', d: 'PalomApp no es un banco, no tiene anuncios y no vende tus datos. Solo te ayuda con tus cuentas.', vis: V.puntos([['bank', 'No es un banco'], ['ojoNo', 'Sin anuncios'], ['shield', 'Sin vender datos']]) },
    ],
    faq: [
      ['¿Puedo pasar mis grupos de Tricount a PalomApp?', 'Todavía no hay una importación directa de grupos. Lo más rápido es saldar en Tricount y empezar el grupo nuevo en PalomApp.'],
      ['¿Mis amigos tienen que instalar PalomApp?', 'No. Puedes añadirlos con su nombre y mandarles por WhatsApp lo que les toca.'],
      ['¿Necesito abrir una cuenta en un banco?', 'No. PalomApp no es un banco ni se conecta con el tuyo. Solo necesitas tu correo.'],
    ],
    cta: 'Cámbiate hoy',
  },
];

module.exports = L.map(landing);
