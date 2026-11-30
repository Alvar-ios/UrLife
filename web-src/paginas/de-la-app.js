// Privacidad, Borrar mi cuenta y Soporte con el diseño de la web (29/11/2026).
// El TEXTO no se escribe aquí: se lee de privacidad.html, borrar-cuenta.html y soporte.html (los de la raíz, junto a la app),
// que siguen donde estaban porque Google Play, la app y los correos los enlazan. Así hay un solo texto y no se descuadra.
// Solo se usa el bloque en español (data-version="es"); el inglés se queda en las páginas de la raíz.
const fs = require('fs'), path = require('path');
const { legal, u, esc, ic, migas, MIGAS, S } = require('../plantilla.js');
const { faqHtml, faqLd, bandaDescarga } = require('./funciones.js');

const RAIZ = path.join(__dirname, '..', '..');
function bloqueEs(archivo) {
  const h = fs.readFileSync(path.join(RAIZ, archivo), 'utf8');
  const m = h.match(/<div data-version="es">([\s\S]*?)<\/div>\s*<div data-version="en"/);
  if (!m) throw new Error('No encuentro el bloque en español de ' + archivo);
  return m[1]
    .replace(/class="tabla"/g, 'class="tabla-env" tabindex="0" role="region" aria-label="Tabla de datos"')
    .replace(/href="privacidad\.html"/g, 'href="' + u('/privacidad/') + '"')
    .replace(/href="borrar-cuenta\.html"/g, 'href="' + u('/borrar-cuenta/') + '"')
    .replace(/href="soporte\.html"/g, 'href="' + u('/soporte/') + '"');
}
const slug = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Trocea el bloque: título, subtítulo, lo de antes del primer «h2» y cada sección.
function trocear(archivo) {
  const b = bloqueEs(archivo);
  const titulo = (b.match(/<h1>([\s\S]*?)<\/h1>/) || [])[1], sub = (b.match(/<p class="sub">([\s\S]*?)<\/p>/) || [])[1];
  if (!titulo) throw new Error('Falta el h1 en ' + archivo);
  const resto = b.replace(/<h1>[\s\S]*?<\/h1>/, '').replace(/<p class="sub">[\s\S]*?<\/p>/, '');
  const [intro, ...secs] = resto.split('<h2>');
  const secciones = secs.map((s) => { const i = s.indexOf('</h2>'), t = s.slice(0, i).trim(); return { id: slug(t), t, h: s.slice(i + 5).trim() }; });
  return { titulo, sub, intro: intro.trim(), secciones };
}

const priv = trocear('privacidad.html');
const fechaPriv = ((priv.sub || '').match(/actualizaci[oó]n:\s*(.+)$/) || [])[1] || '29 de noviembre de 2026';
const primerP = (priv.intro.match(/<p>([\s\S]*?)<\/p>/) || [])[1] || '';
const privacidad = legal({
  ruta: '/privacidad/', titulo: 'Privacidad', fecha: fechaPriv, migas: [['Privacidad', '/privacidad/']],
  descripcion: 'Qué datos guarda PalomApp, para qué, quién los ve y cómo borrarlos. Sin publicidad, sin seguimiento y sin vender tus datos.',
  resumen: primerP, secciones: priv.secciones,
});

const borr = trocear('borrar-cuenta.html');
const borrar = legal({
  ruta: '/borrar-cuenta/', titulo: 'Borrar mi cuenta', sinFecha: true, migas: [['Borrar mi cuenta', '/borrar-cuenta/']],
  descripcion: 'Cómo borrar tu cuenta de PalomApp y tus datos desde la app o por correo, y qué se borra y qué se conserva.',
  resumen: 'Puedes borrar tu cuenta y tus datos tú mismo desde la app. Si no puedes entrar, nos lo pides por correo y lo hacemos en un máximo de 30 días.',
  secciones: borr.secciones,
});

// Soporte: la presentación y las preguntas de siempre, con el diseño de «Ayuda».
const sop = trocear('soporte.html');
const preguntas = (sop.secciones[0] ? sop.secciones[0].h : '').split('</p>').map((p) => p.match(/<p><b>([\s\S]*?)<\/b>\s*([\s\S]*)$/)).filter(Boolean).map((m) => [m[1].replace(/\.$/, '').trim(), m[2].trim()]);
if (!preguntas.length) throw new Error('No encuentro las preguntas de soporte.html');
const migSop = [['Inicio', '/'], ['Soporte', '/soporte/']];
const soporte = {
  ruta: '/soporte/', titulo: 'Soporte y contacto', clase: 'p-fn',
  descripcion: 'Escríbenos si algo no te funciona en PalomApp o quieres proponer una mejora. Contestamos en uno o dos días laborables.',
  schema: [MIGAS(migSop), faqLd(preguntas)],
  cuerpo: () => `<div class="env pag">
  ${migas(migSop)}
  <header class="pag-cab"><p class="eti entra">${ic('send')}Soporte</p><h1 class="entra" style="--d:1">Soporte y contacto</h1><p class="pag-sub entra" style="--d:2">${sop.intro.replace(/^<p>|<\/p>$/g, '')}</p></header>
  <div class="contacto-acc entra" style="--d:3"><a class="btn btn-pri" href="mailto:${esc(S.correo)}?subject=PalomApp">${ic('send')}Escríbenos</a><a class="btn btn-sec" href="${u('/ayuda/')}">Ver la ayuda${ic('chevR')}</a></div>
  ${faqHtml(preguntas, 'Cosas que suelen preguntarse')}
  ${bandaDescarga()}
</div>`,
};

module.exports = [privacidad, borrar, soporte].map((p) => Object.assign(p, { clase: p.clase || 'p-legal' }));
