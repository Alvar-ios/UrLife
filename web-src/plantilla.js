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
const paloma = (cls) => `<svg class="${cls || 'paloma'}" viewBox="70 180 374 206" aria-hidden="true"><path d="M84 238 Q112 202 172 198 Q224 196 256 246 Q288 196 340 194 Q402 194 430 214" fill="none" stroke="currentColor" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/><circle class="nv-o" cx="256" cy="334" r="48" fill="#FFC93C"/><g class="nv-n"><path d="M256 256 L256 278" stroke="#FFC93C" stroke-width="5" stroke-linecap="round"/><rect x="240" y="276" width="32" height="16" rx="4" fill="#FFC93C"/><circle cx="256" cy="334" r="48" fill="#DB2336"/><ellipse cx="238" cy="314" rx="12" ry="8" fill="#fff" opacity=".45" transform="rotate(-30 238 314)"/></g></svg>`;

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
  ${redesIconos('hoja-redes')}
  <div class="hoja-tiendas">${tienda('ios')}${tienda('android')}</div>
  <button type="button" class="hoja-x" data-cerrar aria-label="Cerrar el menú">${ic('close')}</button>
</div>`;
}

// Iconos de las redes (Simple Icons, dominio público): los mismos enlaces del pie, pero a la vista.
const RED_D = {"instagram": "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077", "tiktok": "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z", "youtube": "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"};
const RED_N = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube' };
const redIcono = (k) => `<svg class="red-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${RED_D[k]}"/></svg>`;
const redesIconos = (cls) => {
  const l = Object.entries(S.redes).filter(([k, v]) => v && RED_D[k]);
  return l.length ? `<div class="redes-ic ${cls || ''}"><span>Síguenos</span>${l.map(([k, v]) => `<a href="${esc(v)}" rel="noopener me" aria-label="${RED_N[k]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${RED_D[k]}"/></svg></a>`).join('')}</div>` : '';
};

function pie(ruta) {
  const col = (t, links) => { links = links.filter(([h]) => hay(h)); return links.length ? `<div class="pie-col"><h2>${t}</h2><ul>${links.map(([h, x]) => `<li><a href="${h.startsWith('mailto:') || /^https?:/.test(h) ? esc(h) : u(h)}">${x}</a></li>`).join('')}</ul></div>` : ''; };
  const redes = Object.entries(S.redes).filter(([k, v]) => v && RED_D[k]).map(([k, v]) => `<a href="${esc(v)}" rel="noopener me" aria-label="${RED_N[k]}">${redIcono(k)}</a>`).join('');
  return `<footer class="pie">
  <div class="env pie-in">
    <div class="pie-marca">
      <a class="marca" href="${u('/')}" aria-label="PalomApp, inicio">${paloma()}<span>PalomApp</span></a>
      <p>${S.lema}.</p>
      <div class="pie-tiendas">${tienda('ios')}${tienda('android')}</div>
    </div>
    <div class="pie-cols">
      ${col('Producto', FUNCIONES.map((f) => [fnHref(f), f.t]).concat([['/descargar/', 'Descargar'], ['/novedades/', 'Novedades']]))}
      ${col('Para quién', PARA_QUIEN.map((q) => [q.r, q.t]).concat([['/alternativa-splitwise/', 'Alternativa a Splitwise'], ['/alternativa-tricount/', 'Alternativa a Tricount']]))}
      ${col('Recursos', [['/blog/', 'Blog'], ['/ayuda/', 'Ayuda'], ['/seguridad/', 'Seguridad'], ['/herramientas/', 'Calculadoras'], ['/herramientas/dividir-cuenta/', 'Dividir una cuenta'], ['/herramientas/gasolina/', 'Gasolina de un viaje'], ['/herramientas/loteria-compartida/', 'Lotería compartida'], ['/#preguntas', 'Preguntas']])}
      ${col('Nosotros', [['/bienvenido.html', 'Empezar a usar PalomApp'], ['/sobre-nosotros/', 'Sobre nosotros'], ['/soporte/', 'Soporte'], ['mailto:' + S.correo, 'Escríbenos']])}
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
<script>(function(){var t=Date.now();if(t<Date.UTC(2026,11,18,23)||t>Date.UTC(2027,0,7,23))return;document.documentElement.classList.add('navidad');var l=document.querySelectorAll('link[rel~=icon],link[rel=apple-touch-icon]');for(var i=0;i<l.length;i++)l[i].href=l[i].getAttribute('href').replace(/icono(-\\d+)?\\.(svg|png)/,'icono-navidad$1.$2')})();</script>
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

module.exports = { redIcono, redesIconos, registrarRutasEn, ponerIdioma, idioma, ponerEquivalencias, rutaEn, soloEs, ic, u, esc, paloma, tienda, navegador, pagina, legal, migas, ponerBase, ponerRutas, hay, fnHref, FUNCIONES, PARA_QUIEN, APP, MIGAS, S, ICONOS };
