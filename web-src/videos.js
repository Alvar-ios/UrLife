// Vídeos de nuestras redes, alojados en la propia web (web-src/videos/ → assets/videos/).
// No se usan los reproductores de Instagram o TikTok: ponen cookies y obligarían a un aviso de cookies (docs/56).
// enlaces: la publicación de cada red cuando ya está publicada; si falta, el botón lleva al perfil.
// temas: dónde encaja cada vídeo (los usan los artículos del blog, las calculadoras y las landings).
const { ic, esc, S, idioma } = require('./plantilla.js');

const VIDEOS = [
  { id: 'casi-lo-dejamos', t: 'Casi lo dejamos por 23,40 €', d: 'Alfredo y Pati casi lo dejan por llevar la cuenta de quién paga qué. No era por el dinero.', dur: 'PT40S', fecha: '2026-12-10',
    temas: ['pareja', 'casa'], enlaces: {} },
  { id: 'apunta-en-3-segundos', t: 'Apunta un gasto en 3 segundos', d: 'Un café son tres toques. Un ticket, una foto. Y la notificación del banco se apunta sola.', dur: 'PT24S', fecha: '2026-12-10',
    temas: ['apuntar', 'presupuesto'], enlaces: {} },
  { id: 'cuentas-claras', t: 'Se acabó el «¿cuánto te debo?»', d: 'La cena se reparte sola y quien no tiene la app lo recibe por WhatsApp con el detalle.', dur: 'PT23S', fecha: '2026-12-10',
    temas: ['amigos', 'viajes', 'loteria', 'dividir'], enlaces: {} },
  { id: 'tu-mes', t: 'Tu mes, de un vistazo', d: 'Cuánto te queda hasta fin de mes nada más abrir la app, y un informe con carita cuando acaba.', dur: 'PT22S', fecha: '2026-12-10',
    temas: ['presupuesto', 'ahorro'], enlaces: {} },
  { id: 'ahorra-para-japon', t: 'Ahorra para algo de verdad', d: 'Ahorrar «para algo» no funciona. Para Japón, sí: tu meta, tus inversiones y tus deudas en un sitio.', dur: 'PT23S', fecha: '2026-12-10',
    temas: ['ahorro', 'metas'], enlaces: {} },
];
const REDES = () => [['instagram', 'Instagram', S.redes.instagram], ['tiktok', 'TikTok', S.redes.tiktok], ['youtube', 'YouTube', S.redes.youtube]].filter((r) => r[2]);
const ruta = (v, ext) => '/assets/videos/' + v.id + '.' + ext;
const de = (tema) => VIDEOS.filter((v) => v.temas.includes(tema));
const RAIZ_URL = () => S.url;

// Un vídeo: póster, reproductor propio (sin cargar nada hasta que se pulsa) y los botones de las redes.
function tarjeta(v, u, opc) {
  opc = opc || {};
  const red = REDES().map(([k, n, perfil]) => `<a href="${esc(v.enlaces[k] || perfil)}" rel="noopener" target="_blank" aria-label="${n}: ${esc(v.t)}">${n}</a>`).join('');
  const seg = +(v.dur.match(/\d+/) || [0])[0];
  // Fachada ligera: solo la portada (que se carga al acercarse) y un botón; el vídeo se crea al pulsar (web.js).
  return `<figure class="rv${opc.ancho ? ' rv-ancho' : ''}">
      <div class="rv-vid"><button type="button" class="rv-play" data-rv="${u(ruta(v, 'mp4'))}" aria-label="Ver el vídeo «${esc(v.t)}»"><img src="${u(ruta(v, 'jpg'))}" alt="" width="540" height="960" loading="lazy" decoding="async"><span class="rv-boton" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24"><path d="M8 5.2v13.6L19 12z" fill="currentColor"/></svg></span><span class="rv-dur" aria-hidden="true">0:${String(seg).padStart(2, '0')}</span></button></div>
      <figcaption><b>${esc(v.t)}</b>${opc.desc ? `<span>${esc(v.d)}</span>` : ''}<span class="rv-red">${red}</span></figcaption>
    </figure>`;
}

// Bloque «Lo contamos en vídeo» para un tema (en artículos, calculadoras y landings). Solo en español: los vídeos están en español.
function bloque(tema, u) {
  const P = require('./plantilla.js');
  u = u || P.u;
  if (idioma() === 'en') return '';
  const vs = de(tema).slice(0, 1);
  if (!vs.length) return '';
  return `<section class="rv-bloque rev" aria-label="Vídeo">
    ${tarjeta(vs[0], u, { desc: true, ancho: true })}
  </section>`;
}

// Cuadrícula de la portada: todos los vídeos, con los enlaces a los perfiles.
function cuadricula(u) {
  const P = require('./plantilla.js');
  u = u || P.u;
  if (idioma() === 'en') return '';
  const perfiles = REDES().map(([k, n, url]) => `<a class="btn btn-sec btn-s" href="${esc(url)}" rel="noopener me" target="_blank">${ic(k === 'youtube' ? 'play' : k === 'tiktok' ? 'film' : 'camera')}${n}</a>`).join('');
  return `<section class="sec redes" id="redes" aria-labelledby="t-redes">
  <div class="env">
    <header class="sec-cab rev"><p class="eti">En redes</p><h2 id="t-redes">Lo que contamos en vídeo</h2><p class="sec-sub">Historias cortas sobre el dinero de todos los días. Síguenos como <b>@Palomapp_es</b>.</p></header>
    <div class="rv-rejilla rev">${VIDEOS.map((v) => tarjeta(v, u)).join('')}</div>
    <div class="redes-perfiles rev">${perfiles}</div>
  </div>
</section>`;
}

// Datos para Google (VideoObject) de los vídeos de un tema: van en las páginas que los enseñan.
function schemaDe(tema) {
  if (idioma() === 'en') return [];
  return de(tema).slice(0, 1).map((v) => ({ '@type': 'VideoObject', name: v.t, description: v.d, thumbnailUrl: RAIZ_URL() + ruta(v, 'jpg'), contentUrl: RAIZ_URL() + ruta(v, 'mp4'), uploadDate: v.fecha + 'T12:00:00+01:00', duration: v.dur, inLanguage: 'es', publisher: { '@id': S.url + '/#org' } }));
}

module.exports = { VIDEOS, de, tarjeta, bloque, cuadricula, schemaDe, ruta };
