// Páginas legales nuevas (docs/56 §1): Términos, Cookies, Aviso legal y Accesibilidad.
// Los datos del titular salen de sitio.js.
const { legal, u, esc, S } = require('../plantilla.js');

const T = S.titular, F = '29 de noviembre de 2026';
const correo = `<a href="mailto:${esc(S.correo)}">${esc(S.correo)}</a>`;

const terminos = legal({
  ruta: '/legal/terminos/', titulo: 'Términos de uso', fecha: F, migas: [['Términos de uso', '/legal/terminos/']],
  descripcion: 'Las condiciones para usar PalomApp: qué es, qué te pedimos, qué no hacemos y cómo terminar.',
  resumen: 'PalomApp te ayuda a llevar tu dinero y el que compartes, pero no es un banco ni un asesor. Lo que apuntas es tuyo y puedes borrarlo cuando quieras. Úsala con cabeza y sin hacer daño a nadie.',
  secciones: [
    { id: 'que-es', t: 'Qué es PalomApp', h: '<p>PalomApp es una app para apuntar tus gastos e ingresos, repartir gastos con otras personas, organizar tareas y ver cómo va tu dinero. Funciona en Android, en iPhone y en el navegador.</p><p>PalomApp <b>no es un banco</b>, no mueve tu dinero, no se conecta con tu banco y no da consejos de inversión. Las cifras que ves salen de lo que tú apuntas o de los avisos de tu banco que decides leer en tu móvil.</p>' },
    { id: 'cuenta', t: 'Tu cuenta', h: '<p>Para usarla necesitas una cuenta con tu correo. Cuida tu contraseña: lo que se haga con tu cuenta es responsabilidad tuya. Si crees que alguien ha entrado en ella, cámbiala y escríbenos.</p><p>Tienes que tener al menos 14 años para crear una cuenta.</p>' },
    { id: 'uso', t: 'Cómo debes usarla', h: '<ul><li>Usa PalomApp para lo que es: llevar tus cuentas y las que compartes.</li><li>No metas datos de otras personas sin motivo. En Juntos, basta con su nombre.</li><li>No intentes entrar en cuentas ajenas, saturar el servicio ni copiar la app.</li></ul><p>Si alguien la usa para hacer daño, podemos cerrar su cuenta.</p>' },
    { id: 'juntos', t: 'Lo que compartes en Juntos', h: '<p>Los gastos, pagos, metas y tareas que compartes en un grupo los ven las personas de ese grupo. Antes de compartir algo, piensa que lo verán. Quién puede cambiar o borrar cada cosa depende de los ajustes del grupo.</p>' },
    { id: 'datos', t: 'Tus datos', h: `<p>Lo que apuntas es tuyo. Cómo lo tratamos se explica en la <a href="${u('/privacidad.html')}">política de privacidad</a>. Puedes descargar tus datos y <a href="${u('/borrar-cuenta.html')}">borrar tu cuenta</a> cuando quieras.</p>` },
    { id: 'precio', t: 'Precio', h: '<p>Hoy PalomApp no cuesta nada. Algunas funciones tienen un límite de uso, como las lecturas de tickets con foto al mes. Si algún día hubiera algo de pago, lo diremos antes con claridad y nunca se cobrará sin que lo aceptes.</p>' },
    { id: 'garantias', t: 'Lo que no podemos garantizar', h: '<p>Hacemos lo posible para que PalomApp funcione bien y sin cortes, pero puede haber fallos. Revisa las cifras importantes antes de tomar decisiones con ellas. Los precios de las inversiones y de la gasolina son orientativos y pueden llegar con retraso.</p><p>No respondemos de decisiones de dinero tomadas solo con lo que muestra la app, salvo en lo que la ley no permita limitar.</p>' },
    { id: 'cambios', t: 'Cambios y fin del servicio', h: '<p>Podemos cambiar estas condiciones. Si el cambio es importante, te avisaremos en la app antes de que se aplique. Puedes dejar de usar PalomApp cuando quieras borrando tu cuenta.</p>' },
    { id: 'ley', t: 'Ley aplicable', h: `<p>Estas condiciones se rigen por la ley española. Para cualquier duda, escríbenos a ${correo}.</p>` },
  ],
});

const cookies = legal({
  ruta: '/legal/cookies/', titulo: 'Cookies', fecha: F, migas: [['Cookies', '/legal/cookies/']],
  descripcion: 'Qué guarda la web de PalomApp en tu navegador: sin cookies de publicidad ni de seguimiento.',
  resumen: 'Esta web no usa cookies: ni de publicidad, ni de seguimiento, ni de medición. Por eso no te mostramos un aviso de cookies. Solo recuerda en tu navegador el tema y el color que elijas.',
  secciones: [
    { id: 'web', t: 'En esta web', h: '<p>La web no pone cookies. Si eliges un tema (claro u oscuro) o un color, lo guarda en tu navegador (almacenamiento local) para recordarlo la próxima vez. No sale de tu navegador y puedes borrarlo desde los ajustes del navegador.</p><p>Las letras y los dibujos se sirven desde la propia web, sin servicios de terceros.</p>' },
    { id: 'app', t: 'Al entrar en la app', h: `<p>La app en el navegador guarda en tu navegador tu sesión para que no tengas que entrar cada vez. Al entrar o crear la cuenta, Cloudflare Turnstile comprueba que no eres un robot y puede usar datos técnicos del navegador. Todo esto es necesario para que funcione y se explica en la <a href="${u('/privacidad.html')}">política de privacidad</a>.</p>` },
    { id: 'medir', t: 'Medición de visitas', h: '<p>Contamos las visitas a la web con Vercel Web Analytics, que <b>no usa cookies</b> ni guarda nada en tu navegador. Solo nos dice cifras de conjunto, como cuántas personas visitan cada página y desde qué tipo de aparato. No te sigue entre webs ni sirve para saber quién eres. Por eso no te pedimos permiso con un aviso de cookies.</p>' },
    { id: 'contacto', t: 'Contacto', h: `<p>Para cualquier duda, ${correo}.</p>` },
  ],
});

const aviso = legal({
  ruta: '/legal/aviso-legal/', titulo: 'Aviso legal', fecha: F, migas: [['Aviso legal', '/legal/aviso-legal/']],
  descripcion: 'Quién está detrás de PalomApp y de esta web: datos del titular y condiciones de uso de la web.',
  resumen: 'PalomApp la hace PalomApp Studios, desde Madrid. Aquí están sus datos, como pide la ley española de servicios de la sociedad de la información (LSSI).',
  secciones: [
    { id: 'titular', t: 'Titular', h: `<dl class="datos"><dt>Nombre</dt><dd>${esc(T.nombre)}</dd><dt>Domicilio</dt><dd>${esc(T.domicilio)}</dd><dt>Correo</dt><dd>${correo}</dd><dt>Web</dt><dd>${esc(S.url.replace('https://', ''))}</dd></dl>` },
    { id: 'objeto', t: 'Para qué es esta web', h: '<p>Esta web presenta PalomApp, explica cómo funciona y lleva a su descarga. El uso de la app se rige por los <a href="' + u('/legal/terminos/') + '">términos de uso</a> y la <a href="' + u('/privacidad.html') + '">política de privacidad</a>.</p>' },
    { id: 'propiedad', t: 'Propiedad intelectual', h: '<p>El nombre PalomApp, la paloma, los textos, los dibujos y el diseño de esta web y de la app son de su titular. Las marcas de terceros que se citen (bancos, tiendas de apps) son de sus dueños y solo se nombran para explicar con qué funciona PalomApp. Las letras usadas tienen licencia SIL Open Font License.</p>' },
    { id: 'enlaces', t: 'Enlaces a otras webs', h: '<p>Si enlazamos a otra web, no respondemos de lo que publique. Lo hacemos solo cuando creemos que te sirve.</p>' },
    { id: 'responsabilidad', t: 'Responsabilidad', h: '<p>Cuidamos que la información de esta web sea correcta y esté al día, pero puede haber errores. Lo que se explica aquí es información general y no un consejo financiero.</p>' },
    { id: 'ley', t: 'Ley aplicable', h: '<p>Esta web se rige por la ley española.</p>' },
  ],
});

const accesibilidad = legal({
  ruta: '/accesibilidad/', titulo: 'Accesibilidad', fecha: F, migas: [['Accesibilidad', '/accesibilidad/']],
  descripcion: 'Qué hacemos para que la web de PalomApp se pueda usar por todo el mundo y cómo avisarnos de un fallo.',
  resumen: 'Queremos que todo el mundo pueda usar esta web. Nuestro objetivo es cumplir las pautas WCAG 2.2 en su nivel AA. Si algo no te funciona, escríbenos y lo arreglamos.',
  secciones: [
    { id: 'que', t: 'Qué hacemos', h: '<ul><li>Texto con contraste suficiente, en claro y en oscuro.</li><li>Todo se puede usar con el teclado y se ve dónde estás.</li><li>Botones y enlaces de al menos 44 píxeles en el móvil.</li><li>Dibujos con su descripción cuando dicen algo, y ocultos al lector de pantalla cuando son decoración.</li><li>Si tu móvil o tu ordenador tiene activado «reducir movimiento», la web no anima nada.</li><li>Las letras se pueden agrandar sin que se corte el contenido.</li></ul>' },
    { id: 'estado', t: 'Cómo estamos', h: '<p>Revisamos la web con herramientas automáticas y a mano. Todavía no la ha revisado nadie de fuera, así que puede haber cosas que se nos escapen.</p>' },
    { id: 'avisar', t: 'Avisar de un fallo', h: `<p>Si algo no puedes leer, tocar o entender, escríbenos a ${correo} contándonos en qué página y qué pasó. Te contestamos y lo arreglamos.</p>` },
  ],
});

module.exports = [terminos, cookies, aviso, accesibilidad].map((p) => Object.assign(p, { clase: 'p-legal' }));
