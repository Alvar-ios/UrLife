// Piezas comunes de la web: iconos (los mismos de la app), cabecera, pie y la página entera.
const fs = require('fs'), path = require('path');
const S = require('./sitio.js');

// Iconos: se leen de ICONS en app.js, así la web y la app usan exactamente los mismos dibujos.
const ICONOS = (() => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  const ini = src.indexOf('const ICONS = {'), fin = src.indexOf('\n};', ini);
  const out = {};
  src.slice(ini, fin).split('\n').forEach((l) => {
    const m = l.match(/^\s*(\w+):\s*'(<svg[\s\S]*<\/svg>)',?\s*$/);
    if (m) out[m[1]] = m[2];
  });
  return out;
})();
function ic(n, cls) {
  const s = ICONOS[n];
  if (!s) throw new Error('Icono que no existe en app.js: ' + n);
  return s.replace('<svg ', '<svg aria-hidden="true" focusable="false" class="ic' + (cls ? ' ' + cls : '') + '" ');
}

let BASE = '/';
// Idioma de este montaje: 'es' (la web de siempre) o 'en' (bajo /en/). En inglés, BASE termina en «en/» y RAIZ es la base de la web en español.
let LANG = 'es', RAIZ = '/';
const ponerBase = (b) => { BASE = b; RAIZ = b.replace(/en\/$/, ''); };
const ponerIdioma = (l) => { LANG = l; };
const idioma = () => LANG;
// Páginas que solo existen en español: en inglés se enlazan tal cual (con «(Spanish)» en el texto).
const soloEs = (r) => S.paginasDeLaApp.includes(r) || r.startsWith('/legal/') || r === '/accesibilidad/' || r === '/novedades/' || r === '/privacidad/' || r === '/borrar-cuenta/' || r === '/soporte/' || r === '/herramientas/gasolina/' || r === '/herramientas/' || r === '/herramientas/loteria-compartida/';
// Ruta en inglés de cada página (las que no están aquí se llaman igual, como /blog/…).
const RUTAS_EN = require('./idiomas/rutas.js');
const EXTRA_EN = {}; // rutas en inglés que añade el blog al cargarse (artículos y categorías en español → su hermano en inglés)
const registrarRutasEn = (m) => Object.assign(EXTRA_EN, m);
const rutaEn = (r) => EXTRA_EN[r] || RUTAS_EN[r] || r;
// Equivalencias entre idiomas de este montaje (las pone construir.js): es2en[claveEs] = claveEn; en2es[claveEn] = claveEs.
let ES2EN = {}, EN2ES = {};
const ponerEquivalencias = (a, b) => { ES2EN = a; EN2ES = b; };
// Dónde está la misma página en el otro idioma (para el selector y hreflang). Siempre rutas completas desde la raíz del sitio.
function otroIdioma(ruta) {
  if (LANG === 'es') { const k = ES2EN[ruta]; return k ? RAIZ + 'en' + rutaEn(k) : null; }
  const k = EN2ES[ruta] || ruta; return RAIZ.replace(/\/$/, '') + k;
}
const estaEs = (ruta) => (LANG === 'es' ? BASE.replace(/\/$/, '') + ruta : RAIZ.replace(/\/$/, '') + (EN2ES[ruta] || ruta));
const estaEn = (ruta) => { const k = LANG === 'en' ? ruta : ES2EN[ruta]; return k ? RAIZ + 'en' + rutaEn(k) : null; };
// Rutas que existen en este montaje: los menús solo enlazan a páginas que ya están hechas.
let RUTAS = null;
const ponerRutas = (lista) => { RUTAS = new Set(lista); };
const hay = (r) => !RUTAS || /^(https?:|mailto:)/.test(r) || S.paginasDeLaApp.includes(r.split('#')[0]) || RUTAS.has(r.split('#')[0]);
// Enlace interno respetando la base (para poder montar la web en una subcarpeta de prueba).
// Las páginas que viven junto a la app (privacidad.html…) van siempre a la raíz.
const u = (r) => {
  if (/^(https?:|mailto:|#)/.test(r) || S.paginasDeLaApp.includes(r.split('#')[0])) return r;
  if (r.startsWith('/assets/')) return RAIZ.replace(/\/$/, '') + r;
  if (LANG === 'es') return BASE.replace(/\/$/, '') + r;
  const i = r.search(/[#?]/), ruta = i < 0 ? r : r.slice(0, i), resto = i < 0 ? '' : r.slice(i);
  return soloEs(ruta) ? RAIZ.replace(/\/$/, '') + ruta + resto : BASE.replace(/\/$/, '') + rutaEn(ruta) + resto;
};
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// La paloma de la marca (marca/paloma-*.svg) con el trazo del color del texto.
const paloma = (cls) => `<svg class="${cls || 'paloma'}" viewBox="70 180 374 206" aria-hidden="true"><path d="M84 238 Q112 202 172 198 Q224 196 256 246 Q288 196 340 194 Q402 194 430 214" fill="none" stroke="currentColor" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/><circle cx="256" cy="334" r="48" fill="#FFC93C"/></svg>`;

const FUNCIONES = [
  { id: 'movimientos', ic: 'list', t: 'Movimientos', d: 'Apunta en tres segundos' },
  { id: 'juntos', ic: 'users', t: 'Juntos', d: 'Gastos con tu pareja y amigos' },
  { id: 'dinero', ic: 'wallet', t: 'Dinero', d: 'Cuentas, metas e inversiones' },
  { id: 'agenda', ic: 'calendar', t: 'Agenda', d: 'Tareas y planes, también juntos' },
  { id: 'se-apunta-solo', ic: 'bell', t: 'Se apunta solo', d: 'Los avisos de tu banco, apuntados' },
  { id: 'informes', ic: 'chart', t: 'Informes', d: 'Tu mes y tu año, cerrados' },
];
// Enlace de cada función: su página si ya existe; si no, su tarjeta en Inicio.
const fnHref = (f) => (hay('/funciones/' + f.id + '/') ? '/funciones/' + f.id + '/' : '/#' + f.id);
const PARA_QUIEN = [
  { r: '/gastos-en-pareja/', ic: 'heart', t: 'En pareja', d: 'Lo de los dos, claro y sin discutir' },
  { r: '/piso-compartido/', ic: 'home', t: 'Piso compartido', d: 'Alquiler, luz y la compra' },
  { r: '/viajes/', ic: 'plane', t: 'Viajes con amigos', d: 'Quién pagó qué, al céntimo' },
  { r: '/dividir-gastos/', ic: 'users', t: 'Dividir gastos', d: 'Cenas, regalos y planes' },
  { r: '/apuntar-gastos-automaticamente/', ic: 'bell', t: 'Que se apunte solo', d: 'Sin escribir cada gasto' },
];

// Botón de tienda. «Muy pronto» mientras la tienda no esté abierta (sitio.js).
function tienda(k, extra) {
  const t = S.tiendas[k], nom = k === 'ios' ? 'App Store' : 'Google Play', pre = k === 'ios' ? 'iPhone' : 'Android';
  const abierta = t.estado === 'abierta' && t.url;
  const dentro = `${ic('phone')}<span><small>${abierta ? 'Descárgala en' : 'Muy pronto en'}</small><b>${nom}</b></span>`;
  return abierta
    ? `<a class="tienda${extra ? ' ' + extra : ''}" data-so="${k}" href="${esc(t.url)}" rel="noopener" aria-label="${pre}: ${nom}">${dentro}</a>`
    : `<span class="tienda pronto${extra ? ' ' + extra : ''}" data-so="${k}" aria-label="${pre}: muy pronto en ${nom}">${dentro}</span>`;
}
const navegador = (txt) => `<a class="btn btn-sec" href="${esc(S.appUrl)}">${txt || 'Abrir en el navegador'}${ic('chevR')}</a>`;

// Selector de idioma: enlace a la misma página en el otro idioma (o a la portada del otro idioma si no existe allí).
function selectorIdioma(ruta, largo) {
  const en = LANG === 'en';
  const dest = en ? estaEs(ruta) : (estaEn(ruta) || RAIZ + 'en/');
  return `<a class="idioma" href="${dest}" hreflang="${en ? 'es' : 'en'}" lang="${en ? 'es' : 'en'}" title="${en ? 'Ver en español' : 'View in English'}" aria-label="${en ? 'Español' : 'English'}">${largo ? (en ? 'Español' : 'English') : (en ? 'ES' : 'EN')}</a>`;
}
function cabecera(ruta) {
  const it = (h, i, t, d) => `<a href="${u(h)}" class="mega-it">${ic(i)}<span><b>${t}</b><small>${d}</small></span></a>`;
  const mega = FUNCIONES.map((f) => it(fnHref(f), f.ic, f.t, f.d)).join('') + (hay('/funciones/') ? `<a href="${u('/funciones/')}" class="mega-todas">Ver todas las funciones${ic('chevR')}</a>` : '');
  const quien = PARA_QUIEN.filter((q) => hay(q.r));
  const act = (r) => (ruta === r || (r !== '/' && ruta.startsWith(r)) ? ' aria-current="page"' : '');
  const navs = [['/seguridad/', 'Seguridad'], ['/blog/', 'Blog'], ['/ayuda/', 'Ayuda']].filter(([r]) => hay(r));
  const navsInicio = navs.length ? navs : [['/#seguridad', 'Seguridad'], ['/#preguntas', 'Preguntas']];
  return `<a class="saltar" href="#contenido">Saltar al contenido</a>
<header class="cab" id="cab">
  <div class="cab-in">
    <a class="marca" href="${u('/')}" aria-label="PalomApp, inicio">${paloma()}<span>PalomApp</span></a>
    <nav class="nav" aria-label="Principal">
      <div class="nav-mega">
        <button type="button" class="nav-a" aria-expanded="false" aria-controls="mega" data-mega>Funciones${ic('chevD')}</button>
        <div class="mega" id="mega" hidden><div class="mega-in">${mega}</div></div>
      </div>
      ${quien.length ? `<div class="nav-mega">
        <button type="button" class="nav-a" aria-expanded="false" aria-controls="mega2" data-mega>Para quién${ic('chevD')}</button>
        <div class="mega mega-1" id="mega2" hidden><div class="mega-in">${quien.map((q) => it(q.r, q.ic, q.t, q.d)).join('')}</div></div>
      </div>` : ''}
      ${navsInicio.map(([r, t]) => `<a class="nav-a" href="${u(r)}"${act(r)}>${t}</a>`).join('')}
    </nav>
    <div class="cab-der">
      ${selectorIdioma(ruta)}
      <a class="nav-a entrar" href="${esc(S.appUrl)}">Entrar</a>
      <a class="btn btn-pri btn-s" href="${u('/descargar/')}"${act('/descargar/')}>Descargar</a>
      <button type="button" class="menu-btn" aria-label="Abrir el menú" aria-expanded="false" aria-controls="hoja" data-menu>${ic('list')}</button>
    </div>
  </div>
</header>
<div class="hoja-fondo" data-cerrar hidden></div>
<div class="hoja" id="hoja" role="dialog" aria-modal="true" aria-label="Menú" hidden>
  <div class="hoja-asa" aria-hidden="true"></div>
  <p class="hoja-tit">Funciones</p>
  <div class="hoja-funcs">${FUNCIONES.map((f) => `<a href="${u(fnHref(f))}" data-cerrar-ir>${ic(f.ic)}<span>${f.t}</span></a>`).join('')}</div>
  ${quien.length ? `<p class="hoja-tit hoja-tit2">Para quién</p><div class="hoja-quien">${quien.map((q) => `<a href="${u(q.r)}" data-cerrar-ir>${ic(q.ic)}${q.t}</a>`).join('')}</div>` : ''}
  <nav class="hoja-nav" aria-label="Menú del móvil">
    ${navsInicio.map(([r, t]) => `<a href="${u(r)}" data-cerrar-ir>${t}</a>`).join('')}
    <a href="${u('/descargar/')}" data-cerrar-ir>Descargar</a>
    <a href="${esc(S.appUrl)}">Entrar en la app</a>
    ${selectorIdioma(ruta, true)}
  </nav>
  <div class="hoja-tiendas">${tienda('android')}${tienda('ios')}</div>
  <button type="button" class="hoja-x" data-cerrar aria-label="Cerrar el menú">${ic('close')}</button>
</div>`;
}

function pie(ruta) {
  const col = (t, links) => { links = links.filter(([h]) => hay(h)); return links.length ? `<div class="pie-col"><h2>${t}</h2><ul>${links.map(([h, x]) => `<li><a href="${h.startsWith('mailto:') || /^https?:/.test(h) ? esc(h) : u(h)}">${x}</a></li>`).join('')}</ul></div>` : ''; };
  const redes = Object.entries(S.redes).filter(([, v]) => v).map(([k, v]) => `<a href="${esc(v)}" rel="noopener me">${{ tiktok: 'TikTok', youtube: 'YouTube' }[k] || 'Instagram'}</a>`).join('');
  return `<footer class="pie">
  <div class="env pie-in">
    <div class="pie-marca">
      <a class="marca" href="${u('/')}" aria-label="PalomApp, inicio">${paloma()}<span>PalomApp</span></a>
      <p>${S.lema}.</p>
      <div class="pie-tiendas">${tienda('android')}${tienda('ios')}</div>
    </div>
    <div class="pie-cols">
      ${col('Producto', FUNCIONES.map((f) => [fnHref(f), f.t]).concat([['/descargar/', 'Descargar'], ['/novedades/', 'Novedades']]))}
      ${col('Para quién', PARA_QUIEN.map((q) => [q.r, q.t]).concat([['/alternativa-splitwise/', 'Alternativa a Splitwise'], ['/alternativa-tricount/', 'Alternativa a Tricount']]))}
      ${col('Recursos', [['/blog/', 'Blog'], ['/ayuda/', 'Ayuda'], ['/seguridad/', 'Seguridad'], ['/herramientas/', 'Calculadoras'], ['/herramientas/dividir-cuenta/', 'Dividir una cuenta'], ['/herramientas/gasolina/', 'Gasolina de un viaje'], ['/herramientas/loteria-compartida/', 'Lotería compartida'], ['/#preguntas', 'Preguntas']])}
      ${col('Nosotros', [['/sobre-nosotros/', 'Sobre nosotros'], ['/soporte/', 'Soporte'], ['mailto:' + S.correo, 'Escríbenos']])}
      ${col('Legal', [['/privacidad/', 'Privacidad'], ['/legal/terminos/', 'Términos'], ['/legal/cookies/', 'Cookies'], ['/legal/aviso-legal/', 'Aviso legal'], ['/accesibilidad/', 'Accesibilidad'], ['/borrar-cuenta/', 'Borrar mi cuenta']])}
    </div>
  </div>
  <div class="env pie-baja">
    <span>© 2026 PalomApp Studios · Madrid</span>
    ${redes ? `<span class="pie-redes">${redes}</span>` : ''}
    <span class="pie-idioma">${selectorIdioma(ruta, true)}</span>
    <div class="tema" role="group" aria-label="Tema de la web">
      <button type="button" data-tema="auto" aria-pressed="true">Auto</button><button type="button" data-tema="claro" aria-pressed="false">Claro</button><button type="button" data-tema="oscuro" aria-pressed="false">Oscuro</button>
    </div>
  </div>
</footer>`;
}

const ORG = () => ({ '@type': 'Organization', '@id': S.url + '/#org', name: S.nombre, url: S.url + '/', logo: S.url + '/assets/icono-512.png', email: S.correo, sameAs: Object.values(S.redes).filter(Boolean) });
// Desde el 10/12 la raíz es la web y la app está en /app. Los correos antiguos de confirmar cuenta o de contraseña olvidada (y los enlaces de invitación
// que no pasan por la redirección del servidor) siguen llegando a la raíz con la sesión o la invitación en la dirección: se mandan a la app sin perderlas.
const SALTO_APP = `<script>(function(){var h=location.hash||'',q=location.search||'';if(/(^#|&)(access_token|refresh_token|error_code|error_description|type=)/.test(h)||/[?&](code|unirse|soy|error_code)=/.test(q))location.replace('/app'+q+h)})()</script>
`;
const SITIO = () => ({ '@type': 'WebSite', '@id': S.url + '/#web', name: S.nombre, url: S.url + '/', inLanguage: LANG, publisher: { '@id': S.url + '/#org' } });
const APP = () => ({ '@type': 'SoftwareApplication', name: S.nombre, applicationCategory: 'FinanceApplication', operatingSystem: 'Android, iOS, Web', url: S.url + '/', description: 'Apunta tus gastos, repártelos con tu pareja y tus amigos y mira cuánto te queda este mes.', publisher: { '@id': S.url + '/#org' } });
const MIGAS = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([n, r], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: S.url + (LANG === 'en' ? '/en' + rutaEn(r) : r) })) });

// Migas visibles («Inicio › Legal › Términos»).
const migas = (items) => `<nav class="migas" aria-label="Estás en"><ol>${items.map(([n, r], i) => (i < items.length - 1 ? `<li><a href="${u(r)}">${n}</a></li>` : `<li aria-current="page">${n}</li>`)).join('')}</ol></nav>`;

// Página entera. p = { ruta, titulo, descripcion, cuerpo, schema:[], clase, noindex }
function pagina(p) {
  if (typeof p.cuerpo === 'function') p = Object.assign({}, p, { cuerpo: p.cuerpo() });
  const en = LANG === 'en';
  const canon = en ? S.url + '/en' + rutaEn(p.ruta) : S.url + p.ruta;
  const urlEs = en ? S.url + (EN2ES[p.ruta] || p.ruta) : canon;
  const k = en ? p.ruta : ES2EN[p.ruta];
  const urlEn = k ? S.url + '/en' + rutaEn(k) : null;
  const grafo = { '@context': 'https://schema.org', '@graph': [ORG(), SITIO()].concat(p.schema || []) };
  const titulo = p.ruta === '/' || (p.titulo + ' · PalomApp').length > 65 ? p.titulo : p.titulo + ' · PalomApp';
  return `<!doctype html>
<html lang="${LANG}" data-tema="auto">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(p.descripcion)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canon}">
${urlEn ? `<link rel="alternate" hreflang="es" href="${urlEs}">
<link rel="alternate" hreflang="en" href="${urlEn}">` : `<link rel="alternate" hreflang="${LANG}" href="${canon}">`}
<link rel="alternate" hreflang="x-default" href="${urlEn ? urlEs : canon}">`}
<meta name="theme-color" content="#F5F5F2" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0A0A0C" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="${p.tipoOg || 'website'}">
<link rel="alternate" type="application/rss+xml" title="Blog de PalomApp" href="${S.url}${en ? '/en' : ''}/blog/rss.xml">
<meta property="og:site_name" content="PalomApp">
<meta property="og:locale" content="${en ? 'en_US' : 'es_ES'}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(p.descripcion)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="${S.url}${p.imagenOg || '/assets/og.png'}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${u('/assets/icono.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${u('/assets/icono-180.png')}">
<link rel="preload" href="${u('/assets/fuentes/bricolage-grotesque.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${u('/assets/fuentes/work-sans-latin-400-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<script>(function(){try{var d=document.documentElement,t=localStorage.getItem('pw-tema'),c=localStorage.getItem('pw-paleta');if(t)d.setAttribute('data-tema',t);if(c)d.setAttribute('data-paleta',c)}catch(e){}document.documentElement.classList.add('js')})();</script>
<link rel="stylesheet" href="${u('/assets/estilo.css')}">
${p.ruta === '/' && LANG === 'es' ? SALTO_APP : ''}<script type="application/ld+json">${JSON.stringify(grafo).replace(/</g, '\\u003c')}</script>
</head>
<body class="${p.clase || ''}">
${cabecera(p.ruta)}
<main id="contenido">
${p.cuerpo}
</main>
${pie(p.ruta)}
<script src="${u('/assets/web.js')}" defer></script>
<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script>
<script defer src="/_vercel/insights/script.js"></script>
</body>
</html>
`;
}

// Página legal: columna de lectura con índice al lado en escritorio.
function legal(o) {
  const indice = o.secciones.map((s) => `<li><a href="#${s.id}">${s.t}</a></li>`).join('');
  const cuerpo = `<div class="env legal">
  ${migas([['Inicio', '/']].concat(o.migas || [[o.titulo, o.ruta]]))}
  <header class="legal-cab">
    <h1>${o.titulo}</h1>
    ${o.sinFecha ? '' : `<p class="legal-fecha">Última actualización: ${o.fecha}</p>`}
    <div class="legal-resumen"><b>En pocas palabras</b><p>${o.resumen}</p></div>
  </header>
  <div class="legal-cuerpo">
    <aside class="legal-indice" aria-label="En esta página"><p>En esta página</p><ol>${indice}</ol></aside>
    <article class="prosa">${o.secciones.map((s) => `<section id="${s.id}"><h2>${s.t}</h2>${s.h}</section>`).join('\n')}</article>
  </div>
</div>`;
  return { ruta: o.ruta, titulo: o.titulo, descripcion: o.descripcion, cuerpo, schema: [MIGAS([['Inicio', '/']].concat(o.migas || [[o.titulo, o.ruta]]))] };
}

module.exports = { registrarRutasEn, ponerIdioma, idioma, ponerEquivalencias, rutaEn, soloEs, ic, u, esc, paloma, tienda, navegador, pagina, legal, migas, ponerBase, ponerRutas, hay, fnHref, FUNCIONES, PARA_QUIEN, APP, MIGAS, S, ICONOS };
