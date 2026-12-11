// Páginas de función (docs/56 §3.3, plantilla «Función») y el índice /funciones/.
// Todo lo que se cuenta aquí existe hoy en la app. Cifras y nombres de las maquetas: inventados.
const { ic, u, esc, migas, tienda, navegador, MIGAS, FUNCIONES, fnHref, S } = require('../plantilla.js');
const P = require('../pantallas.js');
const V = require('../vis.js');

const faqLd = (qs) => ({ '@type': 'FAQPage', mainEntity: qs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) });
const faqHtml = (qs, tit) => `<section class="sec-s faq" aria-labelledby="t-faq">
  <header class="sec-cab rev"><p class="eti">Preguntas</p><h2 id="t-faq">${tit || 'Lo que más nos preguntan'}</h2></header>
  <div class="faq-lista">${qs.map(([q, a]) => `<details class="faq-it rev"><summary>${q}<span class="faq-mas" aria-hidden="true"></span></summary><p>${a}</p></details>`).join('')}</div>
</section>`;
const bandaDescarga = (t, d) => `<section class="desc-caja fn-desc rev" aria-labelledby="t-desc">
  <div class="desc-txt"><h2 id="t-desc">${t || 'Pruébala hoy'}</h2><p>${d || 'En Android, en iPhone o en el navegador. Con la misma cuenta en todos.'}</p><div class="tiendas">${tienda('ios')}${tienda('android')}</div><p class="desc-nav">o <a class="enlace" href="${esc(S.appUrl)}">úsala en el navegador${ic('chevR')}</a></p></div>
  <figure class="qr"><img src="${u('/assets/qr-descargar.svg')}" width="168" height="168" alt="Código QR que abre palomapp.es/descargar" loading="lazy"><figcaption>Escanéalo con la cámara del móvil</figcaption></figure>
</section>`;

function paginaFuncion(f) {
  const base = FUNCIONES.find((x) => x.id === f.id);
  const ruta = '/funciones/' + f.id + '/';
  const mig = [['Inicio', '/'], ['Funciones', '/funciones/'], [base.t, ruta]];
  const otras = f.otras.map((id) => FUNCIONES.find((x) => x.id === id));
  return {
    ruta, titulo: f.titulo, descripcion: f.desc, clase: 'p-fn',
    schema: [MIGAS(mig), faqLd(f.faq)],
    cuerpo: () => `<div class="env pag fn">
  ${migas(mig)}
  <section class="fn-hero">
    <div class="fn-hero-txt">
      <p class="eti entra">${ic(base.ic)}${base.t}</p>
      <h1 class="entra" style="--d:1">${f.h1}</h1>
      <p class="pag-sub entra" style="--d:2">${f.sub}</p>
      <div class="fn-acc entra" style="--d:3"><a class="btn btn-pri" href="${u('/descargar/')}">Descargar</a>${navegador()}</div>
    </div>
    <div class="fn-hero-vis" aria-hidden="true"><div class="halo"></div>${P.movil(f.pantalla, 'movil-fn')}</div>
  </section>

  <section class="fn-bloques" aria-label="Qué puedes hacer">
    ${f.bloques.map((b, i) => `<article class="fn-b rev${i % 2 ? ' fn-b-inv' : ''}">
      <div class="fn-b-txt"><h2>${b.t}</h2><p>${b.d}</p>${b.pts ? `<ul class="fn-pts">${b.pts.map((p) => `<li>${ic('check')}<span>${p}</span></li>`).join('')}</ul>` : ''}</div>
      <div class="fv" aria-hidden="true">${b.vis}</div>
    </article>`).join('')}
  </section>

  <section class="fn-pasos" aria-labelledby="t-pasos">
    <header class="sec-cab rev"><p class="eti">Cómo funciona</p><h2 id="t-pasos">${f.pasosT || 'En tres pasos'}</h2></header>
    <ol>${f.pasos.map(([t, d], i) => `<li class="rev" style="--d:${i}"><span class="hist-n">${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  </section>

  ${faqHtml(f.faq)}
  ${bandaDescarga()}

  <section class="fn-mas" aria-labelledby="t-mas">
    <h2 id="t-mas" class="rev">También te puede servir</h2>
    <div class="fn-mas-in">${otras.map((o, i) => `<a class="fn-mas-t rev" style="--d:${i}" href="${u(fnHref(o))}"><span class="fn-mas-ic">${ic(o.ic)}</span><span><b>${o.t}</b><small>${o.d}</small></span>${ic('chevR')}</a>`).join('')}</div>
  </section>
</div>`,
  };
}

const ROJO = 'var(--expense)', VERDE = 'var(--income)';

const FN = [
  {
    id: 'movimientos', titulo: 'Movimientos: apunta tus gastos en tres segundos',
    desc: 'Apunta gastos e ingresos con un teclado propio, míralos en resumen, lista o calendario e importa el extracto de tu banco.',
    h1: 'Apunta en tres segundos', sub: 'Escribe la cifra, toca la categoría y listo. Después, míralo como quieras: en resumen, en lista o en el calendario.',
    pantalla: P.pantallaMovs,
    bloques: [
      { t: 'Un teclado hecho para apuntar', d: 'La cifra grande se escribe con el teclado de la app, con coma y sin menús. Debajo, tus categorías con su icono.',
        vis: V.cifra('Nuevo gasto', '12,50&nbsp;€', 'Comer fuera · Hoy') + V.chips([['cart', 'Súper'], ['fork', 'Comer fuera'], ['car', 'Transporte'], ['heart', 'Salud'], ['home', 'Casa']], 1) },
      { t: 'En qué se te va el dinero', d: 'El Resumen te enseña tu mes con un anillo de colores. Cada categoría lleva siempre el mismo color, así la reconoces de un vistazo.', vis: V.anillo() },
      { t: 'Lista y calendario', d: 'Busca cualquier gasto, filtra por cuenta o por categoría y mira lo que pasó cada día en el calendario.',
        vis: V.lista([['cart', 'var(--c-cat-1)', 'Mercadona', 'Súper · Hoy', '−23,40&nbsp;€'], ['fork', 'var(--c-cat-2)', 'Pizza con Leo', 'Comer fuera · Ayer', '−14,00&nbsp;€'], ['swap', 'var(--c-cat-4)', 'Nómina', 'Ingreso · 28 nov', '+1.850,00&nbsp;€']], 'Esta semana') },
      { t: 'Tu mes empieza cuando cobras', d: 'Elige si tu mes va del 1 al 31 o desde el día que cobras. Las cuentas cuadran con tu vida, no con el calendario.',
        pts: ['Cobros y pagos fijos a la vista: nómina, alquiler, suscripciones', '«Lo de siempre»: repite el café o el metro con un toque', 'Importa el extracto o un Excel de tu banco'],
        vis: V.cifra('Te queda este mes', '412,30&nbsp;€', 'Del 28 de noviembre al 27 de diciembre', 78) },
    ],
    pasos: [['Toca «+»', 'Desde cualquier pantalla de la app.'], ['Escribe y elige', 'La cifra con el teclado de la app y la categoría con un toque.'], ['Listo', 'Ya cuenta en tu mes, en tu resumen y en tus informes.']],
    faq: [
      ['¿Puedo importar mis movimientos del banco?', 'Sí. Puedes importar el extracto de tu banco o un Excel. Se lee en tu aparato y tú eliges qué movimientos guardar.'],
      ['¿Puedo crear mis propias categorías?', 'Sí. Hay categorías de serie, cada una con su color, y puedes añadir las tuyas.'],
      ['¿Puedo descargar mis movimientos?', 'Sí. Desde Tú puedes descargar tus movimientos en Excel cuando quieras.'],
      ['¿Y si me equivoco al apuntar?', 'Lo cambias o lo borras en un momento. Al borrar, la app te deja deshacerlo.'],
    ],
    otras: ['se-apunta-solo', 'informes'],
  },
  {
    id: 'juntos', titulo: 'Juntos: gastos compartidos con tu pareja y amigos',
    desc: 'Reparte gastos con tu pareja, tu piso o tus amigos. Quién debe a quién al céntimo, «Saldar todo» y pedir por WhatsApp. Sin que nadie instale nada.',
    h1: 'Cuentas claras con quien compartes', sub: 'Pareja, piso, viajes o la cena del viernes. Apunta quién pagó y PalomApp calcula el resto, al céntimo.',
    pantalla: P.pantallaJuntos,
    bloques: [
      { t: 'Basta con su nombre', d: 'La otra persona no necesita instalar nada. Le mandas por WhatsApp un enlace con lo que le toca y lo ve en el navegador.',
        vis: V.whatsapp('Hola, Marta. De <b>Cena del viernes</b> te toca <b>20,00&nbsp;€</b>. Aquí tienes el detalle: palomapp.es/…', 'Pedir por WhatsApp') },
      { t: 'Repartir como quieras', d: 'A partes iguales, por porcentaje, por importe o por artículo del ticket. Cada grupo recuerda cómo reparte.',
        vis: V.personas([['Tú', 'var(--p1)', '+40,00&nbsp;€', 'pagaste'], ['Marta', 'var(--p2)', '−20,00&nbsp;€'], ['Leo', 'var(--p3)', '−20,00&nbsp;€']]) },
      { t: 'Saldar todo de una vez', d: 'Con cada persona ves una sola cifra, sume los grupos que sume. «Saldar todo» lo deja a cero con un toque, y se puede deshacer.',
        vis: V.cifra('Marta te debe', '40,00&nbsp;€', 'En 2 grupos · Saldar todo') },
      { t: 'Nada se pierde', d: 'Cada saldo tiene su «¿De dónde sale?», línea a línea. Y el historial del grupo guarda quién apuntó, cambió o borró cada gasto.',
        pts: ['Historial del grupo de los últimos 6 meses', 'Recuperar un gasto borrado', 'Foto del grupo, metas y planes compartidos'],
        vis: V.lista([['plus', 'var(--income)', 'Marta apuntó «Luz»', 'Hace 2 h', '38,20&nbsp;€'], ['edit', 'var(--c-cat-4)', 'Leo cambió «Súper»', 'Ayer', '52,10&nbsp;€'], ['history', 'var(--c-cat-2)', 'Recuperaste «Cena»', 'Lunes', '60,00&nbsp;€']], 'Historial del grupo') },
    ],
    pasos: [['Crea un grupo o elige a alguien', 'Tu pareja, tu piso, un viaje. Con su nombre basta.'], ['Apunta quién pagó', 'Y cómo se reparte. La app hace las cuentas.'], ['Salda cuando queráis', 'Con «Saldar todo» o pidiéndolo por WhatsApp.']],
    faq: [
      ['¿Los demás tienen que instalar PalomApp?', 'No. Pueden estar en un grupo sin cuenta: les mandas un enlace por WhatsApp con lo que les toca y lo ven en el navegador.'],
      ['¿Hay límite de gastos o de grupos?', 'Hoy no hay límite de gastos al día ni de grupos, y no hay anuncios. La lectura de tickets con foto sí tiene un número de lecturas al mes.'],
      ['¿Puedo repartir un ticket por artículos?', 'Sí. Haz una foto al ticket, la app lee los artículos y cada uno marca lo suyo.'],
      ['¿Funciona con otra moneda en un viaje?', 'Sí. Al apuntar en otra moneda, la app lo pasa a euros con el cambio del día, o con el que pongas tú o el que te cobró el banco.'],
    ],
    otras: ['movimientos', 'agenda'],
  },
  {
    id: 'dinero', titulo: 'Dinero: cuentas, metas, inversiones y deudas',
    desc: 'Todo tu dinero en una cifra: tus cuentas, tus metas de ahorro, tus inversiones con su rentabilidad y tus deudas.',
    h1: 'Todo tu dinero en una cifra', sub: 'Tus cuentas, tus metas, tus inversiones y tus deudas, juntas. «Lo que tienes» suma lo tuyo y resta lo que debes.',
    pantalla: P.pantallaDinero,
    bloques: [
      { t: 'Tus cuentas, con su banco', d: 'Apunta tus cuentas con el logo de tu banco y mueve dinero entre ellas con un traspaso. Tu saldo, siempre a la vista.',
        vis: V.lista([['bank', '#1F4FBF', 'Cuenta nómina', 'Banco', '3.240,00&nbsp;€'], ['piggy', 'var(--c-cat-1)', 'Ahorro', 'Banco', '6.900,00&nbsp;€'], ['card', 'var(--c-cat-3)', 'Tarjeta', 'Banco', '−184,30&nbsp;€']], 'Cuentas') },
      { t: 'Metas que se ven crecer', d: 'Un viaje, la entrada de un piso o un colchón para imprevistos. Ponles cifra, aporta cuando puedas y mira cuánto te falta.',
        vis: V.metas([['plane', 'Viaje a Japón', '1.350&nbsp;€', '3.000&nbsp;€', 45, 'var(--c-cat-4)'], ['home', 'Entrada del piso', '8.200&nbsp;€', '20.000&nbsp;€', 41, 'var(--c-cat-1)'], ['shield', 'Colchón', '2.700&nbsp;€', '3.000&nbsp;€', 90, 'var(--savings)']]) },
      { t: 'Inversiones con su rentabilidad', d: 'Apunta lo que tienes en fondos, acciones o cripto. La app busca el precio y te dice cuánto ganas o pierdes, en % y en euros.',
        vis: V.cifra('Desde que empezaste', '+6,1&nbsp;%', '+169,40&nbsp;€ · Valen 2.940&nbsp;€') },
      { t: 'Deudas bajo control', d: 'Un préstamo o un pago a plazos: apúntalo con su cuota y mira cuánto te queda por pagar cada mes.',
        pts: ['«Lo que tienes» resta tus deudas', 'Lo apartado para metas no se cuenta dos veces', 'Ocultar las cifras con un toque cuando hay gente delante'],
        vis: V.balance([['Pagado', '4.800&nbsp;€', 60, 'var(--income)'], ['Te queda', '3.200&nbsp;€', 40, 'var(--debt, #B8860B)']], '160&nbsp;€/mes', 'Cuota') },
    ],
    pasos: [['Añade tus cuentas', 'Con su saldo de hoy. Las de siempre en un minuto.'], ['Pon tus metas', 'Y aporta cuando puedas.'], ['Mira lo que tienes', 'Cuentas, inversiones y deudas en una sola cifra.']],
    faq: [
      ['¿PalomApp se conecta con mi banco?', 'No. No te pedimos las claves de tu banco. Los saldos los pones tú, y los movimientos los apuntas tú o los apuntan los avisos de tu banco en tu móvil.'],
      ['¿De dónde salen los precios de las inversiones?', 'De servicios de precios de mercado. Son orientativos y pueden llegar con retraso. Solo se envía el nombre del activo, nunca tus datos.'],
      ['¿La rentabilidad cuenta lo que he ido metiendo?', 'Sí. Se calcula sobre lo que has metido en cada momento, así que si has ganado sale en positivo y si has perdido, en negativo, en % y en euros.'],
      ['¿PalomApp me aconseja dónde invertir?', 'No. PalomApp te enseña tus números. No da consejos de inversión.'],
    ],
    otras: ['informes', 'movimientos'],
  },
  {
    id: 'agenda', titulo: 'Agenda: tareas y planes, también en pareja',
    desc: 'Tus tareas y planes en una semana clara y un calendario. Comparte tu agenda o una tarea con tu pareja o tu piso.',
    h1: 'Tu semana, sin olvidos', sub: 'Tareas y planes en una semana clara. Y si vives con alguien, compartidas: cada uno ve lo suyo y lo de los dos.',
    pantalla: P.pantallaAgenda,
    bloques: [
      { t: 'Apunta una tarea en una línea', d: 'Escribe «Pagar el alquiler el viernes» y listo. Tachar una tarea da gusto.',
        vis: V.semana([['Pagar el alquiler', 'Con Marta · Viernes', true], ['Recoger el paquete', 'Hoy · 18:30', false], ['Llamar al fontanero', 'Mañana', false, 'var(--c-cat-2)']]) },
      { t: 'Compartida con quien vives', d: 'Comparte tu agenda entera o solo una tarea. Encárgale algo a tu pareja y verás cuándo lo hace.',
        vis: V.personas([['Tú', 'var(--p1)', '3 tareas'], ['Marta', 'var(--p2)', '2 tareas', 'encargo nuevo']]) },
      { t: 'El mes de un vistazo', d: 'El calendario del mes con colores que se pueden filtrar. Un plan te lo llevas a tu calendario de siempre con un archivo .ics.',
        vis: V.barras([40, 70, 30, 90, 55, 20, 65], ['L', 'M', 'X', 'J', 'V', 'S', 'D']) },
    ],
    pasos: [['Escribe la tarea', 'En la casilla rápida, con su día si quieres.'], ['Compártela si hace falta', 'Con tu pareja, tu piso o tu grupo.'], ['Táchala', 'Y la semana se queda despejada.']],
    faq: [
      ['¿Puedo compartir solo algunas tareas?', 'Sí. Puedes compartir tu agenda entera o solo una tarea con quien quieras de tus grupos.'],
      ['¿Se ve en mi calendario del móvil?', 'Cada plan lo puedes guardar como archivo .ics y abrirlo con el calendario de tu móvil.'],
      ['¿La Agenda está en la misma app que mis gastos?', 'Sí. Todo está en PalomApp: tus gastos, lo que compartes y tus tareas.'],
    ],
    otras: ['juntos', 'movimientos'],
  },
  {
    id: 'se-apunta-solo', titulo: 'Gastos que se apuntan solos con tu banco',
    desc: 'En Android, cada aviso de tu banco se convierte en un movimiento. En iPhone, con Atajos y Apple Pay. Sin conectarnos a tu banco.',
    h1: 'Tu banco avisa. PalomApp apunta.', sub: 'Cada vez que pagas, tu banco te manda un aviso. PalomApp lo lee en tu móvil y lo convierte en un movimiento. Sin escribir nada.',
    pantalla: P.escenaAviso,
    bloques: [
      { t: 'En Android, los avisos de tu banco', d: 'Das permiso una vez y eliges tus bancos. Cada pago o ingreso que te avisa tu banco queda apuntado, con un botón «Deshacer».',
        vis: V.aviso('Pago con tarjeta en ZARA por 39,95&nbsp;€', ['shirt', 'var(--c-cat-2)', 'Zara', 'Ropa · Apuntado solo', '−39,95&nbsp;€']) },
      { t: 'En iPhone, con Atajos', d: 'Con la app Atajos de Apple, cada pago con Apple Pay se manda a PalomApp. Desde iOS 27, también los avisos de tu banco.',
        vis: V.aviso('Apple Pay · MERCADONA · 23,40&nbsp;€', ['cart', 'var(--c-cat-1)', 'Mercadona', 'Súper · Apple Pay', '−23,40&nbsp;€']) },
      { t: 'Un ticket con una foto', d: 'Haz una foto al ticket y la app lee los artículos. Ideal para repartir la compra por artículos en Juntos.',
        vis: V.lista([['receipt', 'var(--c-cat-1)', 'Leche, pan, huevos', '3 artículos', '6,85&nbsp;€'], ['receipt', 'var(--c-cat-3)', 'Detergente', '1 artículo', '4,20&nbsp;€'], ['receipt', 'var(--c-cat-4)', 'Fruta', '2 artículos', '5,10&nbsp;€']], 'Leído del ticket') },
      { t: 'Tu banco, lejos', d: 'No nos conectamos con tu banco ni te pedimos sus claves. El texto del aviso se lee y se descarta en tu móvil.',
        pts: ['Solo apps de bancos y de pagos: nunca mensajes ni WhatsApp', 'Nunca leemos códigos de verificación', 'Lo apagas cuando quieras'],
        vis: V.puntos([['candado', 'No entra en tu banco'], ['phone', 'Se lee en tu móvil'], ['trash', 'El texto se descarta']]) },
    ],
    pasos: [['Activa los avisos', 'En Tú → Avisos. La app te guía paso a paso.'], ['Elige tus bancos', 'Solo se leen los que tú elijas.'], ['Paga como siempre', 'Cada pago aparece en Movimientos, ya apuntado.']],
    faq: [
      ['¿Es seguro? ¿Entráis en mi banco?', 'No entramos en tu banco ni te pedimos sus claves. PalomApp lee en tu móvil los avisos de las apps de banco que elijas y a tu cuenta solo pasa el movimiento: importe, comercio, fecha y cuenta.'],
      ['¿Funciona en iPhone?', 'Sí, con la app Atajos de Apple. Los pagos con Apple Pay se apuntan solos en iOS 26. Para que se apunten los avisos del banco hace falta iOS 27.'],
      ['¿Qué bancos funcionan?', 'Los bancos españoles más usados y apps de pago. Si el tuyo no está, la app te propone añadirlo.'],
      ['¿Y si apunta algo mal?', 'Cada movimiento apuntado así trae «Deshacer», y lo puedes cambiar como cualquier otro.'],
    ],
    otras: ['movimientos', 'informes'],
  },
  {
    id: 'informes', titulo: 'Informes: tu mes y tu año, cerrados como un balance',
    desc: 'Cada mes se cierra como un balance: lo que entró, lo que gastaste, lo que apartaste y lo que te quedó. Con comparación y consejos claros.',
    h1: 'Tu mes, cerrado como un balance', sub: 'Lo que entró, lo que salió y lo que te quedó. Cada mes y cada año, claros, y comparados con lo que sueles hacer.',
    pantalla: P.escenaBalance,
    bloques: [
      { t: 'Cuatro cifras que lo dicen todo', d: 'Entró, gastaste, apartaste e invertiste, y el balance. Toca cada una y la ves por dentro.',
        vis: V.balance([['Entró', '1.850&nbsp;€', 100, 'var(--income)'], ['Gastaste', '1.312&nbsp;€', 71, 'var(--expense)'], ['Apartaste', '300&nbsp;€', 16, 'var(--savings)']], '238&nbsp;€') },
      { t: 'Comparado contigo', d: 'Con tu presupuesto o con la media de tus meses anteriores. Así sabes si este mes ha ido mejor o peor de lo normal.',
        vis: V.barras([62, 48, 71, 55, 80, 66], ['jun', 'jul', 'ago', 'sep', 'oct', 'nov']) },
      { t: 'Una frase clara', d: 'Cada informe te dice en una frase cómo fue: si gastaste más de lo normal, si te pasaste del presupuesto o si tus inversiones bajaron.',
        vis: V.cifra('Octubre', 'Buen mes', 'Te quedó un 13 % de lo que entró') },
    ],
    pasos: [['Apunta como siempre', 'O deja que se apunte solo.'], ['Llega fin de mes', 'El mes se cierra solo.'], ['Mira tu informe', 'Y compáralo con los anteriores.']],
    faq: [
      ['¿Los informes usan inteligencia artificial?', 'No. Se calculan con reglas fijas sobre lo que apuntas, siempre igual.'],
      ['¿Puedo ver el año entero?', 'Sí. Hay informe del mes, del trimestre y del año, y el año también se cierra como un balance.'],
      ['¿Se incluyen las inversiones?', 'Sí. El informe enseña cómo fueron tus inversiones en ese periodo con los precios guardados de aquellos días.'],
    ],
    otras: ['dinero', 'movimientos'],
  },
];

const paginas = FN.map(paginaFuncion);

// Índice de funciones: la rejilla de Inicio, cada tarjeta como enlace.
const indice = {
  ruta: '/funciones/', titulo: 'Funciones de PalomApp', clase: 'p-fn',
  descripcion: 'Todo lo que hace PalomApp: apuntar gastos, repartirlos en Juntos, ver todo tu dinero, organizar tareas, avisos que se apuntan solos e informes.',
  schema: [MIGAS([['Inicio', '/'], ['Funciones', '/funciones/']])],
  cuerpo: () => {
    const { BENTO } = require('./inicio.js');
    return `<div class="env pag">
  ${migas([['Inicio', '/'], ['Funciones', '/funciones/']])}
  <header class="pag-cab"><h1 class="entra">Todo lo que hace PalomApp</h1><p class="pag-sub entra" style="--d:1">Seis piezas que se entienden entre ellas. Toca una para verla de cerca.</p></header>
  <div class="bento bento-links">
    ${BENTO.map((b, n) => `<a class="bt ${b.cls} rev" href="${u('/funciones/' + b.id + '/')}" style="--d:${n % 3}">
      <div class="bt-vis" aria-hidden="true">${b.vis}</div>
      <div class="bt-txt"><p class="bt-eti">${ic(b.ic)}${b.t}</p><h2>${b.h}</h2><p>${b.d}</p><span class="enlace">Ver ${b.t}${ic('chevR')}</span></div>
    </a>`).join('')}
  </div>
  ${bandaDescarga()}
</div>`;
  },
};

module.exports = [indice].concat(paginas);
module.exports.faqHtml = faqHtml;
module.exports.faqLd = faqLd;
module.exports.bandaDescarga = bandaDescarga;
