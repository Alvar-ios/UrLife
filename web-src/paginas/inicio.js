// Inicio: la presentación completa en una página (docs/56 §3.2). Todas las cifras y nombres son inventados.
const { ic, u, esc, tienda, navegador, redesIconos, APP, S } = require('../plantilla.js');

const { movil, barraEstado, fila, pantallaInicio, escenaTeclado, escenaAviso, escenaBalance, donut } = require('../pantallas.js');

const PASOS = [
  { t: 'Apunta en tres segundos', d: 'Escribe la cifra, toca la categoría y listo. Con su propio teclado, sin menús.', p: escenaTeclado },
  { t: 'O deja que se apunte solo', d: 'En Android, cada aviso de tu banco se convierte en un movimiento. En iPhone, con Atajos y Apple Pay.', p: escenaAviso },
  { t: 'Y mira tu mes', d: 'Lo que entró, lo que salió y lo que te queda. Cada mes se cierra como un balance.', p: escenaBalance },
];

const BENTO = [
  { id: 'movimientos', ic: 'list', t: 'Movimientos', h: 'Apunta en tres segundos', d: 'Resumen, lista y calendario. Tus categorías con su color, siempre el mismo.', cls: 'bt-mov',
    vis: `<div class="bt-mov-vis">${donut}<div class="bt-mov-ley">${[['Súper', 'var(--c-cat-1)', '546 €'], ['Comer fuera', 'var(--c-cat-2)', '344 €'], ['Transporte', 'var(--c-cat-3)', '258 €'], ['Casa', 'var(--c-cat-4)', '172 €']].map(([t, c, v]) => `<span><i style="background:${c}"></i>${t}<b>${v}</b></span>`).join('')}</div></div>` },
  { id: 'juntos', ic: 'users', t: 'Juntos', h: 'Cuentas claras', d: 'Grupos, pareja y amigos. Quién debe a quién, al céntimo.', cls: 'bt-jun',
    vis: `<div class="bt-jun-vis">${[['Tú', 'var(--p1)', '+40 €'], ['M', 'var(--p2)', '−20 €'], ['L', 'var(--p3)', '−20 €']].map(([n, c, v], i) => `<span class="bt-cara" style="--c:${c};--i:${i}"><b>${n}</b><small>${v}</small></span>`).join('')}</div>` },
  { id: 'dinero', ic: 'wallet', t: 'Dinero', h: 'Lo que tienes', d: 'Cuentas, metas, inversiones y deudas en una sola cifra.', cls: 'bt-din',
    vis: `<div class="bt-din-vis"><small>Lo que tienes</small><b>12.480&nbsp;€</b><svg viewBox="0 0 120 36" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="btGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--accent);stop-opacity:.28"/><stop offset="1" style="stop-color:var(--accent);stop-opacity:0"/></linearGradient></defs><path class="bt-area" d="M0 30 L15 27 L30 28 L45 22 L60 23 L75 16 L90 17 L105 9 L120 6 L120 36 L0 36Z"/><path class="bt-linea" pathLength="100" d="M0 30 L15 27 L30 28 L45 22 L60 23 L75 16 L90 17 L105 9 L120 6"/></svg></div>` },
  { id: 'agenda', ic: 'calendar', t: 'Agenda', h: 'Tu semana', d: 'Tareas y planes, también compartidos con quien vives.', cls: 'bt-age',
    vis: `<div class="bt-age-vis">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => `<span class="${i === 3 ? 'hoy' : ''}"><small>${d}</small><b>${24 + i}</b><i>${'<em></em>'.repeat([1, 0, 2, 1, 3, 1, 0][i])}</i></span>`).join('')}</div>` },
  { id: 'informes', ic: 'chart', t: 'Informes', h: 'Tu mes, cerrado', d: 'Un balance claro de cada mes y de cada año.', cls: 'bt-inf',
    vis: `<div class="bt-inf-vis">${[62, 48, 71, 55, 80, 66].map((h, i) => `<i style="--h:${h}%;--i:${i}"></i>`).join('')}</div>` },
  { id: 'se-apunta-solo', ic: 'bell', t: 'Se apunta solo', h: 'Tu banco avisa. PalomApp apunta.', d: 'Los avisos del banco se leen en tu móvil y se convierten en movimientos. Sin conectarnos a tu banco.', cls: 'bt-solo',
    vis: `<div class="bt-solo-vis"><div class="bt-solo-aviso"><span class="ap-aviso-ic">${ic('bank')}</span><span><small>Tu banco</small><b>Pago en ZARA por 39,95&nbsp;€</b></span></div><span class="bt-solo-fl">${ic('chevR')}</span>${fila('shirt', 'var(--c-cat-2)', 'Zara', 'Ropa · Apuntado solo', '−39,95&nbsp;€', 'bt-solo-fila')}</div>` },
];

const HECHOS = [['candado', 'No entra en tu banco'], ['trash', 'Borras tu cuenta cuando quieras'], ['phone', 'Android, iPhone y web'], ['pin', 'Hecha en España']];

const SEGURIDAD = [
  ['bank', 'No nos conectamos con tu banco', 'Ni te pedimos sus claves. Lo que apuntas, lo apuntas tú o lo apuntan tus avisos.'],
  ['phone', 'Los avisos se leen en tu móvil', 'El texto del aviso se descarta allí. A tu cuenta solo llega el movimiento.'],
  ['shield', 'Sin publicidad ni seguimiento', 'No vendemos tus datos ni los usamos para anuncios.'],
  ['trash', 'Bórralo todo cuando quieras', 'Tu cuenta y tus datos, desde la propia app.'],
];

const PREGUNTAS = [
  ['¿Cuánto cuesta?', 'Hoy PalomApp no cuesta nada. La lectura de tickets con foto tiene un número de lecturas al mes.'],
  ['¿Necesita entrar en mi banco?', 'No. PalomApp no se conecta con tu banco ni te pide sus claves. Apuntas tú o, si lo activas, lo apuntan los avisos de tu banco, que se leen en tu móvil.'],
  ['¿Mi pareja o mis amigos tienen que instalarla?', 'No. En Juntos basta con su nombre. Le mandas por WhatsApp un enlace con lo que le toca y lo ve sin instalar nada.'],
  ['¿Funciona en iPhone?', 'Sí. La app de iPhone ya está en la App Store, la de Android está en pruebas en Google Play y también funciona en el navegador. En iPhone, los pagos con Apple Pay se apuntan solos con Atajos, y desde iOS 27 también los avisos del banco.'],
  ['¿Puedo borrar mis datos?', 'Sí. En la app, en Tú → Tu cuenta → «Borrar mi cuenta». También te lo explicamos en la página «Borrar mi cuenta».'],
  ['¿Se puede usar sin internet?', 'En las apps de Android y iPhone, sí: lo que apuntas se guarda en el móvil y se sube cuando vuelve la conexión. La versión del navegador necesita conexión.'],
];

const BLOG = require('./blog.js');
const ULTIMOS = BLOG.ARTS.slice(0, 8); // el visor enseña 3 a la vez y se desliza con las flechas o con el dedo

const PALETAS = [['violeta', 'Violeta'], ['cobalto', 'Cobalto'], ['turquesa', 'Turquesa'], ['frambuesa', 'Frambuesa'], ['esmeralda', 'Esmeralda']];

const cuerpo = `
<section class="hero">
  <div class="env hero-in">
    <div class="hero-txt">
      <p class="eti entra" style="--d:0">iPhone · Android · Navegador</p>
      <h1 class="entra" style="--d:1">Tu dinero y el que compartes</h1>
      <p class="hero-sub entra" style="--d:2">Apunta tus gastos, repártelos con tu pareja y tus amigos y mira cuánto te queda este mes.</p>
      <div class="hero-acc entra" style="--d:3">
        <div class="tiendas">${tienda('ios')}${tienda('android')}</div>
        ${navegador()}
        ${redesIconos('hero-redes')}
      </div>
    </div>
    <div class="hero-vis">
      <div class="halo" aria-hidden="true"></div>
      ${movil(pantallaInicio, 'movil-hero')}
    </div>
  </div>
  <ul class="env hechos" aria-label="Lo básico">
    ${HECHOS.map(([i, t], n) => `<li class="rev" style="--d:${n}">${ic(i)}<span>${t}</span></li>`).join('')}
  </ul>
</section>

<section class="sec" id="funciones" aria-labelledby="t-funciones">
  <div class="env">
    <header class="sec-cab rev"><p class="eti">Funciones</p><h2 id="t-funciones">Todo en un solo sitio</h2><p>Seis piezas que se entienden entre ellas.</p></header>
    <div class="bento">
      ${BENTO.map((b, n) => `<article class="bt ${b.cls} rev" id="${b.id}" style="--d:${n % 3}">
        <div class="bt-vis">${b.vis}</div>
        <div class="bt-txt"><p class="bt-eti">${ic(b.ic)}${b.t}</p><h3>${b.h}</h3><p>${b.d}</p></div>
      </article>`).join('')}
    </div>
  </div>
</section>

<section class="sec historia" aria-labelledby="t-historia">
  <div class="env">
    <header class="sec-cab rev"><p class="eti">En el día a día</p><h2 id="t-historia">Tres segundos y listo</h2></header>
    <div class="hist">
      <ol class="hist-pasos">
        ${PASOS.map((p, i) => `<li class="hist-paso" data-paso="${i}">
          <span class="hist-n">${i + 1}</span>
          <h3>${p.t}</h3><p>${p.d}</p>
          <div class="hist-mini">${movil(p.p, 'movil-mini')}</div>
        </li>`).join('')}
      </ol>
      <div class="hist-fijo" aria-hidden="true">
        <div class="movil movil-hist"><div class="movil-pant">${PASOS.map((p, i) => `<div class="hist-esc${i === 0 ? ' on' : ''}" data-esc="${i}">${p.p}</div>`).join('')}</div></div>
      </div>
    </div>
  </div>
</section>

<section class="banda" id="juntos-demo" aria-labelledby="t-juntos">
  <div class="env banda-in">
    <div class="banda-txt rev">
      <p class="eti">Juntos</p>
      <h2 id="t-juntos">Cuentas claras con quien compartes</h2>
      <p>Pareja, piso, viajes o la cena del viernes. Apunta quién pagó y PalomApp calcula el resto.</p>
      <p class="banda-dest">${ic('check')}La otra persona no necesita instalar nada.</p>
    </div>
    <div class="demo rev" data-demo>
      <div class="demo-cab">
        <span class="demo-ic">${ic('fork')}</span>
        <label class="demo-imp"><span>Cena del viernes</span><span class="demo-campo"><input type="text" inputmode="decimal" value="60" aria-label="Importe de la cena en euros" data-demo-imp maxlength="7">€</span></label>
        <small>Pagaste tú · a partes iguales</small>
      </div>
      <div class="demo-caras">
        ${[['Tú', 'var(--p1)', 'tu'], ['Marta', 'var(--p2)', 'm'], ['Leo', 'var(--p3)', 'l']].map(([n, c, k]) => `<div class="demo-cara" style="--c:${c}" data-cara="${k}"><span class="demo-av">${n === 'Tú' ? 'Tú' : n[0]}</span><b>${n}</b><small data-parte>20,00&nbsp;€</small></div>`).join('')}
      </div>
      <template data-ic-ok>${ic('checkCircle')}</template>
      <div class="demo-res" aria-live="polite"><span data-demo-res>Te deben <b>40,00&nbsp;€</b></span></div>
      <div class="demo-acc">
        <button type="button" class="btn btn-claro" data-demo-saldar>Saldar todo</button>
        <button type="button" class="btn btn-fant" data-demo-otra hidden>Volver a empezar</button>
      </div>
      <div class="demo-wa" aria-label="Mensaje de ejemplo por WhatsApp">
        <p>Hola, Marta. De <b>Cena del viernes</b> te toca <b data-demo-wa>20,00&nbsp;€</b>. Aquí tienes el detalle: palomapp.es/…</p>
        <span>Pedir por WhatsApp</span>
      </div>
    </div>
  </div>
</section>

<section class="sec gusto" aria-labelledby="t-gusto">
  <div class="env gusto-in">
    <div class="rev">
      <p class="eti">A tu gusto</p>
      <h2 id="t-gusto">Elige tu color</h2>
      <p class="gusto-p">Cinco colores, en claro o en oscuro. Pruébalos: cambian esta web igual que cambian la app.</p>
      <div class="paletas" role="radiogroup" aria-label="Color">
        ${PALETAS.map(([k, n], i) => `<button type="button" role="radio" aria-checked="${i === 0}" class="pal pal-${k}" data-paleta="${k}" aria-label="${n}"><span></span></button>`).join('')}
      </div>
      <div class="tema gusto-tema" role="group" aria-label="Claro u oscuro"><button type="button" data-tema="auto" aria-pressed="true">Auto</button><button type="button" data-tema="claro" aria-pressed="false">Claro</button><button type="button" data-tema="oscuro" aria-pressed="false">Oscuro</button></div>
    </div>
    <div class="gusto-vis rev" role="group" aria-label="Pruébalo tú">
      <div class="gusto-tarjeta"><small>Te queda este mes</small><b data-queda>412,30&nbsp;€</b><div class="ap-barra"><i data-barra></i></div></div>
      <div class="gusto-chips" role="tablist">${[['res', 'Resumen'], ['lis', 'Lista'], ['cal', 'Calendario']].map(([k, t], i) => `<button type="button" role="tab" aria-selected="${i === 0}" class="${i === 0 ? 'on' : ''}" data-gv="${k}">${t}</button>`).join('')}</div>
      <div class="gusto-cuerpo">
        <div class="gv on" data-gvp="res">${donut}<div class="gv-ley">${[['var(--c-cat-1)', 'Súper', '38 %'], ['var(--c-cat-2)', 'Comer fuera', '24 %'], ['var(--c-cat-3)', 'Salud', '18 %']].map(([c, t, v]) => `<span><i style="background:${c}"></i>${t}<b>${v}</b></span>`).join('')}</div></div>
        <div class="gv" data-gvp="lis"><div class="ap-lista" data-lista>${fila('cart', 'var(--c-cat-1)', 'Mercadona', 'Súper', '−23,40&nbsp;€')}${fila('fork', 'var(--c-cat-2)', 'Café', 'Comer fuera', '−2,80&nbsp;€')}${fila('heart', 'var(--c-cat-3)', 'Farmacia', 'Salud', '−8,95&nbsp;€')}</div></div>
        <div class="gv" data-gvp="cal"><div class="gv-cal">${Array.from({ length: 28 }, (_, n) => `<span class="${n === 11 ? 'hoy' : ''}${[2, 5, 9, 11, 14, 18, 21, 25].includes(n) ? ' con' : ''}">${n + 1}</span>`).join('')}</div></div>
      </div>
      <button type="button" class="gusto-btn" data-apuntar>${ic('plus')}Apuntar<span class="gusto-flota" aria-hidden="true"></span></button>
      <template data-nuevas>${[['car', 'var(--c-cat-4)', 'Taxi', 'Transporte', '−12,90&nbsp;€'], ['fork', 'var(--c-cat-2)', 'Cena', 'Comer fuera', '−28,00&nbsp;€'], ['cart', 'var(--c-cat-1)', 'Panadería', 'Súper', '−2,40&nbsp;€'], ['fork', 'var(--c-cat-2)', 'Menú del día', 'Comer fuera', '−11,50&nbsp;€'], ['heart', 'var(--c-cat-3)', 'Gimnasio', 'Salud', '−9,80&nbsp;€']].map((r) => fila(...r)).join('')}</template>
    </div>
  </div>
</section>

<section class="sec" id="seguridad" aria-labelledby="t-seg">
  <div class="env seg">
    <header class="sec-cab rev"><p class="eti">Seguridad y privacidad</p><h2 id="t-seg">Tus datos son tuyos</h2></header>
    <ul class="seg-lista">
      ${SEGURIDAD.map(([i, t, d], n) => `<li class="rev" style="--d:${n}"><span class="seg-ic">${ic(i)}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}
    </ul>
    <p class="seg-mas rev"><a class="enlace" href="${u('/privacidad/')}">Lee la política de privacidad${ic('chevR')}</a></p>
  </div>
</section>

<section class="sec descarga" id="descarga" aria-labelledby="t-desc">
  <div class="env">
    <div class="desc-caja rev">
      <div class="desc-txt">
        <h2 id="t-desc">Llévala contigo</h2>
        <p>En Android, en iPhone o en el navegador. Tus datos, los mismos en todos.</p>
        <div class="tiendas">${tienda('ios')}${tienda('android')}</div>
        <p class="desc-nav">o <a class="enlace" href="${esc(S.appUrl)}">úsala en el navegador${ic('chevR')}</a></p>
      </div>
      <figure class="qr"><img src="${u('/assets/qr-descargar.svg')}" width="168" height="168" alt="Código QR que abre palomapp.es/descargar"><figcaption>Escanéalo con la cámara del móvil</figcaption></figure>
    </div>
  </div>
</section>

<section class="sec" id="preguntas" aria-labelledby="t-faq">
  <div class="env faq">
    <header class="sec-cab rev"><p class="eti">Preguntas</p><h2 id="t-faq">Lo que más nos preguntan</h2></header>
    <div class="faq-lista">
      ${PREGUNTAS.map(([q, a]) => `<details class="faq-it rev"><summary>${q}<span class="faq-mas" aria-hidden="true"></span></summary><p>${a}</p></details>`).join('')}
    </div>
  </div>
</section>

${require('../videos.js').cuadricula()}

<section class="sec blog-prox" aria-labelledby="t-blog">
  <div class="env">
    <header class="sec-cab sec-cab-fl rev"><div><p class="eti">Blog</p><h2 id="t-blog">Últimos artículos</h2></div>
      <div class="vis-flechas" data-vis-fl><button type="button" class="vis-fl" data-vis="-1" aria-label="Artículos anteriores" disabled>${ic('chevL')}</button><button type="button" class="vis-fl" data-vis="1" aria-label="Más artículos">${ic('chevR')}</button></div></header>
    <div class="visor rev" data-visor role="region" aria-label="Últimos artículos del blog" tabindex="0">
      <div class="visor-pista">
      ${ULTIMOS.map((a, n) => `<a class="blog-t visor-t" href="${u(a.ruta)}"><p class="blog-cat">${esc(BLOG.catTxt(a.categoria))}</p><h3>${esc(a.titulo)}</h3><p class="blog-desc">${esc(a.descripcion)}</p><p class="blog-pie">${BLOG.propio(BLOG.minLectura(a.minutos))}</p></a>`).join('')}
      </div>
    </div>
    <p class="seg-mas rev"><a class="enlace" href="${u('/blog/')}">Ver todos los artículos${ic('chevR')}</a></p>
  </div>
</section>`;

const FAQ = { '@type': 'FAQPage', mainEntity: PREGUNTAS.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };

module.exports = {
  ruta: '/',
  titulo: 'PalomApp · Tu dinero y el que compartes',
  descripcion: 'Apunta tus gastos, repártelos con tu pareja y tus amigos y mira cuánto te queda este mes. Para Android, iPhone y navegador.',
  clase: 'p-inicio',
  cuerpo,
  schema: [APP(), FAQ],
  PREGUNTAS,
  BENTO,
};
