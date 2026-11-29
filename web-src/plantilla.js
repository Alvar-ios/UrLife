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
const ponerBase = (b) => { BASE = b; };
// Enlace interno respetando la base (para poder montar la web en una subcarpeta de prueba).
// Las páginas que viven junto a la app (privacidad.html…) van siempre a la raíz.
const u = (r) => (/^(https?:|mailto:|#)/.test(r) || S.paginasDeLaApp.includes(r.split('#')[0]) ? r : BASE.replace(/\/$/, '') + r);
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

function cabecera(ruta) {
  const mega = FUNCIONES.map((f) => `<a href="${u('/#' + f.id)}" class="mega-it">${ic(f.ic)}<span><b>${f.t}</b><small>${f.d}</small></span></a>`).join('');
  const act = (r) => (ruta === r ? ' aria-current="page"' : '');
  return `<a class="saltar" href="#contenido">Saltar al contenido</a>
<header class="cab" id="cab">
  <div class="cab-in">
    <a class="marca" href="${u('/')}" aria-label="PalomApp, inicio">${paloma()}<span>PalomApp</span></a>
    <nav class="nav" aria-label="Principal">
      <div class="nav-mega">
        <button type="button" class="nav-a" aria-expanded="false" aria-controls="mega" data-mega>Funciones${ic('chevD')}</button>
        <div class="mega" id="mega" hidden><div class="mega-in">${mega}</div></div>
      </div>
      <a class="nav-a" href="${u('/#juntos')}">Juntos</a>
      <a class="nav-a" href="${u('/#seguridad')}">Seguridad</a>
      <a class="nav-a" href="${u('/#preguntas')}">Preguntas</a>
    </nav>
    <div class="cab-der">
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
  <div class="hoja-funcs">${FUNCIONES.map((f) => `<a href="${u('/#' + f.id)}" data-cerrar-ir>${ic(f.ic)}<span>${f.t}</span></a>`).join('')}</div>
  <nav class="hoja-nav" aria-label="Menú del móvil">
    <a href="${u('/#seguridad')}" data-cerrar-ir>Seguridad</a>
    <a href="${u('/#preguntas')}" data-cerrar-ir>Preguntas</a>
    <a href="${u('/descargar/')}" data-cerrar-ir>Descargar</a>
    <a href="${esc(S.appUrl)}">Entrar en la app</a>
  </nav>
  <div class="hoja-tiendas">${tienda('android')}${tienda('ios')}</div>
  <button type="button" class="hoja-x" data-cerrar aria-label="Cerrar el menú">${ic('close')}</button>
</div>`;
}

function pie() {
  const col = (t, links) => `<div class="pie-col"><h2>${t}</h2><ul>${links.map(([h, x]) => `<li><a href="${h.startsWith('mailto:') || /^https?:/.test(h) ? esc(h) : u(h)}">${x}</a></li>`).join('')}</ul></div>`;
  const redes = Object.entries(S.redes).filter(([, v]) => v).map(([k, v]) => `<a href="${esc(v)}" rel="noopener me">${k === 'tiktok' ? 'TikTok' : 'Instagram'}</a>`).join('');
  return `<footer class="pie">
  <div class="env pie-in">
    <div class="pie-marca">
      <a class="marca" href="${u('/')}" aria-label="PalomApp, inicio">${paloma()}<span>PalomApp</span></a>
      <p>${S.lema}.</p>
      <div class="pie-tiendas">${tienda('android')}${tienda('ios')}</div>
    </div>
    <div class="pie-cols">
      ${col('Producto', FUNCIONES.map((f) => ['/#' + f.id, f.t]).concat([['/descargar/', 'Descargar']]))}
      ${col('Ayuda', [['/#preguntas', 'Preguntas'], ['/#seguridad', 'Seguridad'], ['/soporte.html', 'Soporte'], ['mailto:' + S.correo, 'Escríbenos']])}
      ${col('Legal', [['/privacidad.html', 'Privacidad'], ['/legal/terminos/', 'Términos'], ['/legal/cookies/', 'Cookies'], ['/legal/aviso-legal/', 'Aviso legal'], ['/accesibilidad/', 'Accesibilidad'], ['/borrar-cuenta.html', 'Borrar mi cuenta']])}
    </div>
  </div>
  <div class="env pie-baja">
    <span>© 2026 PalomApp</span>
    ${redes ? `<span class="pie-redes">${redes}</span>` : ''}
    <div class="tema" role="group" aria-label="Tema de la web">
      <button type="button" data-tema="auto" aria-pressed="true">Auto</button><button type="button" data-tema="claro" aria-pressed="false">Claro</button><button type="button" data-tema="oscuro" aria-pressed="false">Oscuro</button>
    </div>
  </div>
</footer>`;
}

const ORG = () => ({ '@type': 'Organization', '@id': S.url + '/#org', name: S.nombre, url: S.url + '/', logo: S.url + '/assets/icono-512.png', email: S.correo });
const SITIO = () => ({ '@type': 'WebSite', '@id': S.url + '/#web', name: S.nombre, url: S.url + '/', inLanguage: 'es', publisher: { '@id': S.url + '/#org' } });
const APP = () => ({ '@type': 'SoftwareApplication', name: S.nombre, applicationCategory: 'FinanceApplication', operatingSystem: 'Android, iOS, Web', url: S.url + '/', description: 'Apunta tus gastos, repártelos con tu pareja y tus amigos y mira cuánto te queda este mes.', publisher: { '@id': S.url + '/#org' } });
const MIGAS = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([n, r], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: S.url + r })) });

// Migas visibles («Inicio › Legal › Términos»).
const migas = (items) => `<nav class="migas" aria-label="Estás en"><ol>${items.map(([n, r], i) => (i < items.length - 1 ? `<li><a href="${u(r)}">${n}</a></li>` : `<li aria-current="page">${n}</li>`)).join('')}</ol></nav>`;

// Página entera. p = { ruta, titulo, descripcion, cuerpo, schema:[], clase, noindex }
function pagina(p) {
  const canon = S.url + p.ruta;
  const grafo = { '@context': 'https://schema.org', '@graph': [ORG(), SITIO()].concat(p.schema || []) };
  const titulo = p.ruta === '/' ? p.titulo : p.titulo + ' · PalomApp';
  return `<!doctype html>
<html lang="es" data-tema="auto">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(p.descripcion)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canon}">
<link rel="alternate" hreflang="es" href="${canon}">
<link rel="alternate" hreflang="x-default" href="${canon}">`}
<meta name="theme-color" content="#F5F5F2" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0A0A0C" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="website">
<meta property="og:site_name" content="PalomApp">
<meta property="og:locale" content="es_ES">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(p.descripcion)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="${S.url}/assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${u('/assets/icono.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${u('/assets/icono-180.png')}">
<link rel="preload" href="${u('/assets/fuentes/bricolage-grotesque.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${u('/assets/fuentes/work-sans-latin-400-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<script>(function(){try{var d=document.documentElement,t=localStorage.getItem('pw-tema'),c=localStorage.getItem('pw-paleta');if(t)d.setAttribute('data-tema',t);if(c)d.setAttribute('data-paleta',c)}catch(e){}document.documentElement.classList.add('js')})();</script>
<link rel="stylesheet" href="${u('/assets/estilo.css')}">
<script type="application/ld+json">${JSON.stringify(grafo).replace(/</g, '\\u003c')}</script>
</head>
<body class="${p.clase || ''}">
${cabecera(p.ruta)}
<main id="contenido">
${p.cuerpo}
</main>
${pie()}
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
    <p class="legal-fecha">Última actualización: ${o.fecha}</p>
    <div class="legal-resumen"><b>En pocas palabras</b><p>${o.resumen}</p></div>
  </header>
  <div class="legal-cuerpo">
    <aside class="legal-indice" aria-label="En esta página"><p>En esta página</p><ol>${indice}</ol></aside>
    <article class="prosa">${o.secciones.map((s) => `<section id="${s.id}"><h2>${s.t}</h2>${s.h}</section>`).join('\n')}</article>
  </div>
</div>`;
  return { ruta: o.ruta, titulo: o.titulo, descripcion: o.descripcion, cuerpo, schema: [MIGAS([['Inicio', '/']].concat(o.migas || [[o.titulo, o.ruta]]))] };
}

module.exports = { ic, u, esc, paloma, tienda, navegador, pagina, legal, migas, ponerBase, FUNCIONES, APP, MIGAS, S, ICONOS };
