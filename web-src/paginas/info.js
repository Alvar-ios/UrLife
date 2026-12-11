// Seguridad, Ayuda y contacto, Sobre nosotros y Novedades (docs/56 §1). Todo lo que se cuenta existe hoy en la app.
const fs = require('fs'), path = require('path'), vm = require('vm');
const { ic, u, esc, migas, navegador, MIGAS, S } = require('../plantilla.js');
const { faqHtml, faqLd, bandaDescarga } = require('./funciones.js');
const V = require('../vis.js');

const cab = (mig, eti, icn, h1, sub) => `${migas(mig)}
  <header class="pag-cab">
    <p class="eti entra">${ic(icn)}${eti}</p>
    <h1 class="entra" style="--d:1">${h1}</h1>
    <p class="pag-sub entra" style="--d:2">${sub}</p>
  </header>`;

// ---------- Seguridad ----------
const SEG_PUNTOS = [
  ['bank', 'No entramos en tu banco', 'PalomApp no se conecta con tu banco ni te pide sus claves. Los saldos los pones tú y los movimientos los apuntas tú, o los apuntan los avisos de tu banco en tu móvil.'],
  ['phone', 'Los avisos se leen en tu móvil', 'Solo de las apps de banco y de pago que tú eliges. El texto del aviso se descarta allí: a tu cuenta solo llega el movimiento (importe, comercio, fecha y cuenta). Nunca leemos mensajes, WhatsApp ni códigos de verificación.'],
  ['candado', 'Cada uno ve solo lo suyo', 'Tus datos van cifrados por la red y la base de datos solo te deja leer lo tuyo y lo que compartes en tus grupos. En Juntos, cada grupo ve solo sus gastos.'],
  ['shield', 'Copia cifrada en tu móvil', 'Las apps de Android e iPhone guardan una copia cifrada para funcionar sin conexión. La llave está en el almacén seguro del móvil y la copia se borra al cerrar sesión o borrar la cuenta.'],
  ['ojoNo', 'Sin publicidad ni seguimiento', 'No hay anuncios, no vendemos tus datos y la web no usa cookies. Contamos las visitas sin cookies y sin saber quién eres.'],
  ['trash', 'Bórralo todo cuando quieras', 'Desde la app: Tú → Tu cuenta → «Borrar mi cuenta». Se borran tu cuenta y tus datos. Y puedes descargar tus movimientos en Excel antes.'],
];
const SERVICIOS = [
  ['Supabase', 'Guarda tu cuenta y tus datos.'],
  ['Vercel', 'Sirve la web y la versión del navegador.'],
  ['Cloudflare Turnstile', 'Comprueba que no eres un robot al entrar. No ve tus datos de la app.'],
  ['Firebase (Google)', 'En Android, entrega los avisos de Juntos con la app cerrada.'],
  ['Anthropic', 'Solo si lees un ticket con una foto: la lee y no la guarda.'],
  ['EODHD y CoinGecko', 'Reciben solo el nombre de un activo para buscar su precio.'],
];
const SEG_FAQ = [
  ['¿PalomApp puede mover mi dinero?', 'No. PalomApp no se conecta con tu banco, así que no puede ver tu cuenta del banco ni mover nada. Solo guarda lo que apuntas.'],
  ['¿Qué pasa si pierdo el móvil?', 'La copia del móvil está cifrada con una llave guardada en el almacén seguro del teléfono. Además, puedes activar el bloqueo con huella o cara en la app. Tus datos siguen en tu cuenta: entra desde otro aparato y cambia la contraseña.'],
  ['¿Quién ve lo que comparto en Juntos?', 'Solo las personas de ese grupo. Lo que no compartes, no lo ve nadie más.'],
  ['¿Usáis mis datos para entrenar una inteligencia artificial?', 'No. La única vez que interviene una IA es si lees un ticket con una foto: se envía esa foto para leerla y no se guarda.'],
];
const seguridad = {
  ruta: '/seguridad/', titulo: 'Seguridad y privacidad', clase: 'p-fn',
  descripcion: 'Cómo protege PalomApp tus datos: no entra en tu banco, lee los avisos en tu móvil, sin publicidad ni seguimiento y con la cuenta borrable desde la app.',
  schema: [MIGAS([['Inicio', '/'], ['Seguridad', '/seguridad/']]), faqLd(SEG_FAQ)],
  cuerpo: () => `<div class="env pag">
  ${cab([['Inicio', '/'], ['Seguridad', '/seguridad/']], 'Seguridad y privacidad', 'shield', 'Tus datos son tuyos.<br>Y se quedan contigo.', 'Una app de dinero tiene que ganarse tu confianza. Así lo hacemos, sin letra pequeña.')}
  <ul class="seg-lista seg-pag">
    ${SEG_PUNTOS.map(([i, t, d], n) => `<li class="rev" style="--d:${n % 3}"><span class="seg-ic">${ic(i)}</span><div><h2>${t}</h2><p>${d}</p></div></li>`).join('')}
  </ul>
  <section class="fn-bloques" aria-label="Los avisos del banco">
    <article class="fn-b rev">
      <div class="fn-b-txt"><h2>Qué llega a tu cuenta de un aviso</h2><p>Cuando tu banco te avisa de un pago, el móvil lo lee, saca cuatro datos y tira el resto. Nada más.</p>
        <ul class="fn-pts">${['Importe', 'Comercio', 'Fecha', 'Cuenta'].map((p) => `<li>${ic('check')}<span>${p}</span></li>`).join('')}</ul></div>
      <div class="fv" aria-hidden="true">${V.aviso('Pago con tarjeta en MERCADONA por 23,40&nbsp;€', ['cart', 'var(--c-cat-1)', 'Mercadona', 'Súper · Apuntado solo', '−23,40&nbsp;€'])}</div>
    </article>
  </section>
  <section class="sec-s" aria-labelledby="t-serv">
    <header class="sec-cab rev"><p class="eti">Con quién trabajamos</p><h2 id="t-serv">Servicios que nos ayudan</h2></header>
    <div class="serv rev">${SERVICIOS.map(([t, d]) => `<div class="serv-it"><b>${t}</b><span>${d}</span></div>`).join('')}</div>
    <p class="seg-mas rev"><a class="enlace" href="${u('/privacidad/')}">Todo el detalle en la política de privacidad${ic('chevR')}</a></p>
  </section>
  ${faqHtml(SEG_FAQ, 'Lo que más nos preguntan sobre seguridad')}
  ${bandaDescarga()}
</div>`,
};

// ---------- Ayuda y contacto ----------
const AYUDA = [
  { id: 'empezar', t: 'Empezar', qs: [
    ['¿Cuánto cuesta PalomApp?', 'Hoy PalomApp no cuesta nada: no hay límite de gastos, de grupos ni de cuentas, y no hay anuncios. La lectura de tickets con foto tiene un número de lecturas al mes. Si algún día hubiera algo de pago, lo diremos antes y nunca se cobrará sin que lo aceptes.'],
    ['¿Dónde la descargo?', 'En iPhone, desde la App Store; en Android, la app está en pruebas en Google Play; y en el navegador, en palomapp.es. Con la misma cuenta en todos.'],
    ['¿Necesito crear una cuenta?', 'Sí, con tu correo. Así tus datos están en todos tus aparatos y no se pierden si cambias de móvil.'],
    ['¿Funciona sin internet?', 'En las apps de Android y iPhone, sí: lo que apuntas se guarda en el móvil y se sube cuando vuelve la conexión. La versión del navegador necesita conexión.'],
  ] },
  { id: 'apuntar', t: 'Apuntar y avisos', qs: [
    ['¿Cómo hago que los gastos se apunten solos?', 'En la app, en Tú → Avisos. En Android das permiso para leer los avisos de tu banco y eliges tus bancos. En iPhone se hace con la app Atajos: la propia app te guía paso a paso.'],
    ['¿Funciona con mi banco?', 'Con los bancos españoles más usados y apps de pago. Si el tuyo no está, la app te propone añadirlo.'],
    ['¿Puedo importar el extracto del banco?', 'Sí. Puedes importar el extracto o un Excel de tu banco. Se lee en tu aparato y eliges qué movimientos guardar.'],
    ['¿Cómo leo un ticket con una foto?', 'Al apuntar un gasto, toca la cámara y haz la foto. La app lee los artículos y el total, y tú confirmas.'],
  ] },
  { id: 'juntos', t: 'Juntos', qs: [
    ['¿Los demás tienen que instalar la app?', 'No. Basta con su nombre. Le mandas por WhatsApp un enlace con lo que le toca y lo ve en el navegador.'],
    ['¿Cómo saldo con alguien?', 'Abre a esa persona en Juntos y toca «Saldar todo». Se apunta un pago por cada grupo y se puede deshacer.'],
    ['¿Puedo recuperar un gasto borrado?', 'Sí. El historial del grupo guarda lo borrado durante 6 meses y desde ahí se puede recuperar.'],
  ] },
  { id: 'cuenta', t: 'Tu cuenta y tus datos', qs: [
    ['He olvidado mi contraseña', 'En la pantalla de entrar, toca «¿Olvidaste tu contraseña?» y te mandamos un correo para cambiarla.'],
    ['¿Cómo descargo mis datos?', 'En Tú puedes descargar tus movimientos en Excel cuando quieras.'],
    ['¿Cómo borro mi cuenta?', 'En la app, en Tú → Tu cuenta → «Borrar mi cuenta». Se borran tu cuenta y tus datos.'],
  ] },
];
const ayuda = {
  ruta: '/ayuda/', titulo: 'Ayuda y contacto', clase: 'p-fn',
  descripcion: 'Respuestas a las dudas más comunes sobre PalomApp: precio, avisos del banco, Juntos, tu cuenta y tus datos. Y cómo escribirnos.',
  schema: [MIGAS([['Inicio', '/'], ['Ayuda', '/ayuda/']]), faqLd(AYUDA.flatMap((g) => g.qs))],
  cuerpo: () => `<div class="env pag">
  ${cab([['Inicio', '/'], ['Ayuda', '/ayuda/']], 'Ayuda', 'info', '¿En qué te ayudamos?', 'Las dudas de siempre, resueltas. Y si no está aquí, escríbenos: contestamos nosotros, no un robot.')}
  <nav class="ay-temas entra" style="--d:3" aria-label="Temas">${AYUDA.map((g) => `<a href="#${g.id}">${g.t}</a>`).join('')}</nav>
  ${AYUDA.map((g) => `<section class="sec-s ay-grupo" id="${g.id}" aria-labelledby="t-${g.id}">
    <h2 id="t-${g.id}" class="rev">${g.t}</h2>
    <div class="faq-lista">${g.qs.map(([q, a]) => `<details class="faq-it rev"><summary>${q}<span class="faq-mas" aria-hidden="true"></span></summary><p>${a}</p></details>`).join('')}</div>
  </section>`).join('')}
  <section class="contacto rev" id="contacto" aria-labelledby="t-cont">
    <div><h2 id="t-cont">¿No lo encuentras?</h2><p>Escríbenos y te contestamos lo antes posible. Cuéntanos qué móvil usas si es un fallo.</p></div>
    <div class="contacto-acc"><a class="btn btn-pri" href="mailto:${esc(S.correo)}">${ic('send')}Escríbenos</a><a class="btn btn-sec" href="${u('/soporte/')}">Página de soporte${ic('chevR')}</a></div>
  </section>
</div>`,
};

// ---------- Sobre nosotros ----------
const nosotros = {
  ruta: '/sobre-nosotros/', titulo: 'Sobre nosotros', clase: 'p-fn',
  descripcion: 'PalomApp la hace PalomApp Studios, desde Madrid: una app de dinero pensada para cómo vivimos en España, en pareja, en piso y con amigos.',
  schema: [MIGAS([['Inicio', '/'], ['Sobre nosotros', '/sobre-nosotros/']])],
  cuerpo: () => `<div class="env pag">
  ${cab([['Inicio', '/'], ['Sobre nosotros', '/sobre-nosotros/']], 'Sobre nosotros', 'heart', 'Hecha en Madrid,<br>para cómo vivimos aquí.', 'PalomApp nació para llevar las cuentas de una pareja sin hojas de cálculo. Hoy la usan parejas, pisos y grupos de amigos.')}
  <div class="nos">
    <section class="prosa rev">
      <h2>Por qué existe</h2>
      <p>Las apps de dinero que conocíamos estaban pensadas para otros países, pedían las claves del banco o servían para una sola cosa: o tus gastos, o los que compartes. Nosotros queríamos las dos en el mismo sitio, en español y sin entrar en el banco de nadie.</p>
      <p>Así salió PalomApp: tus gastos, lo que compartes con tu gente, tu dinero y tus tareas, en una app que se entiende a la primera.</p>
      <h2>Lo que nos importa</h2>
      <ul><li><b>Claridad.</b> Cifras explicadas, sin jerga y sin letra pequeña.</li><li><b>Confianza.</b> Nada de anuncios ni de vender datos. Lo que se borra, se puede deshacer.</li><li><b>Hecha con quien la usa.</b> Cada cambio sale de lo que nos contáis.</li></ul>
      <h2>Quiénes somos</h2>
      <p>PalomApp Studios es un equipo pequeño de Madrid. Si quieres contarnos algo, proponer una mejora o escribir sobre PalomApp, escríbenos a <a href="mailto:${esc(S.correo)}">${esc(S.correo)}</a>.</p>
    </section>
    <aside class="nos-datos rev" aria-label="PalomApp en datos">
      ${[['2026', 'Año en que nace'], ['Madrid', 'Desde donde la hacemos'], ['3', 'Android, iPhone y navegador'], ['0', 'Anuncios']].map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('')}
    </aside>
  </div>
  ${bandaDescarga('Pruébala tú', 'En Android, en iPhone o en el navegador.')}
</div>`,
};

// ---------- Novedades (de NOVEDADES en app.js) ----------
function leerNovedades() {
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'app.js'), 'utf8');
  const ini = src.indexOf('const NOVEDADES = ['), fin = src.indexOf('\n];', ini);
  try { return vm.runInNewContext('(' + src.slice(ini + 'const NOVEDADES = '.length, fin + 2) + ')', { ic: () => '' }); } catch (e) { return []; }
}
const limpio = (t) => String(t || '').replace(/<[^>]+>/g, '');
const fechaLarga = (id) => { const [y, m, d] = id.slice(0, 10).split('-').map(Number); return `${d} de ${['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][m - 1]} de ${y}`; };
const novedades = {
  ruta: '/novedades/', titulo: 'Novedades de PalomApp', clase: 'p-fn',
  descripcion: 'Todo lo nuevo de PalomApp, versión a versión: lo que hemos añadido y mejorado.',
  schema: [MIGAS([['Inicio', '/'], ['Novedades', '/novedades/']])],
  cuerpo: () => {
    const N = leerNovedades().filter((n) => /^\d{4}-\d{2}-\d{2}/.test(n.id));
    return `<div class="env pag">
  ${cab([['Inicio', '/'], ['Novedades', '/novedades/']], 'Novedades', 'sparkle', 'Lo nuevo de PalomApp', 'La app mejora cada pocas semanas. Aquí tienes cada versión, con lo más importante primero.')}
  <ol class="nov">
    ${N.map((n, i) => {
      const [num, tit] = String(n.titulo).split(' · ');
      return `<li class="nov-it rev" id="v-${n.id}">
      <div class="nov-fecha"><time datetime="${n.id.slice(0, 10)}">${fechaLarga(n.id)}</time>${tit ? `<span>${esc(num)}</span>` : ''}</div>
      <div class="nov-cuerpo">
        <h2>${esc(tit || num)}</h2>
        ${(n.destacados || []).length ? `<div class="nov-dest">${n.destacados.map((d) => `<div><h3>${esc(limpio(d.titulo))}</h3><p>${esc(limpio(d.texto))}</p></div>`).join('')}</div>` : ''}
        ${(n.items || []).length ? `<ul class="nov-items">${n.items.map((it) => `<li><b>${esc(limpio(it[1]))}.</b> ${esc(limpio(it[2]))}</li>`).join('')}</ul>` : ''}
      </div>
    </li>`;
    }).join('')}
  </ol>
</div>`;
  },
};

module.exports = [seguridad, ayuda, nosotros, novedades];
