// Blog (docs/56 §4): cada artículo es un archivo web-src/blog/<tema>.md con unas líneas de datos arriba
// (titulo, descripcion, categoria, fecha AAAA-MM-DD, respuesta). El montaje hace la página, el índice,
// las categorías, el RSS (blog/rss.xml), el sitemap y llms.txt. Sin dependencias: Markdown sencillo.
const fs = require('fs'), path = require('path');
const { ic, u, esc, migas, MIGAS, S } = require('../plantilla.js');
const { bandaDescarga } = require('./funciones.js');

const CARPETA = path.join(__dirname, '..', 'blog');
const CATEGORIAS = ['Pareja y casa', 'Amigos y viajes', 'Ahorro y presupuesto', 'Que se apunte solo', 'Guías de PalomApp'];
const ICONO_CAT = { 'Pareja y casa': 'heart', 'Amigos y viajes': 'plane', 'Ahorro y presupuesto': 'piggy', 'Que se apunte solo': 'bell', 'Guías de PalomApp': 'book' };
const slug = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const fechaLarga = (f) => { const [y, m, d] = f.split('-').map(Number); return `${d} de ${MESES[m - 1]} de ${y}`; };

// --- Markdown sencillo: ##/###, párrafos, listas (- y 1.), tablas, **negrita**, *cursiva*, [enlace](url) ---
function enLinea(t) {
  return esc(t)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, x, h) => `<a href="${/^(https?:|mailto:)/.test(h) ? h : u(h)}">${x}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
}
function markdown(md) {
  const L = md.replace(/\r/g, '').split('\n'), out = [], ids = [];
  let i = 0;
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^(#{2,3})\s+(.*)$/))) {
      const n = m[1].length, id = slug(m[2]);
      if (n === 2) ids.push([id, m[2]]);
      out.push(`<h${n} id="${id}">${enLinea(m[2])}</h${n}>`); i++; continue;
    }
    if (/^\|/.test(l)) {
      const filas = []; while (i < L.length && /^\|/.test(L[i])) filas.push(L[i++]);
      const celdas = (f) => f.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const [cab, , ...cuerpo] = filas;
      out.push(`<div class="tabla-env"><table><thead><tr>${celdas(cab).map((c) => `<th>${enLinea(c)}</th>`).join('')}</tr></thead><tbody>${cuerpo.map((f) => `<tr>${celdas(f).map((c) => `<td>${enLinea(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (/^(- |\d+\. )/.test(l)) {
      const ord = /^\d/.test(l), items = [];
      while (i < L.length && /^(- |\d+\. )/.test(L[i])) items.push(L[i++].replace(/^(- |\d+\. )/, ''));
      out.push(`<${ord ? 'ol' : 'ul'}>${items.map((x) => `<li>${enLinea(x)}</li>`).join('')}</${ord ? 'ol' : 'ul'}>`);
      continue;
    }
    const p = []; while (i < L.length && L[i].trim() && !/^(#{2,3}\s|\||- |\d+\. )/.test(L[i])) p.push(L[i++]);
    out.push(`<p>${enLinea(p.join(' '))}</p>`);
  }
  return { html: out.join('\n'), indice: ids };
}

function leerArticulos() {
  if (!fs.existsSync(CARPETA)) return [];
  return fs.readdirSync(CARPETA).filter((f) => f.endsWith('.md')).map((f) => {
    const txt = fs.readFileSync(path.join(CARPETA, f), 'utf8');
    const m = txt.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!m) throw new Error('Al artículo ' + f + ' le faltan los datos de arriba (entre ---)');
    const d = {}; m[1].split('\n').forEach((l) => { const k = l.indexOf(':'); if (k > 0) d[l.slice(0, k).trim()] = l.slice(k + 1).trim(); });
    for (const k of ['titulo', 'descripcion', 'categoria', 'fecha', 'respuesta']) if (!d[k]) throw new Error('Al artículo ' + f + ' le falta «' + k + '»');
    if (!CATEGORIAS.includes(d.categoria)) throw new Error('Categoría desconocida en ' + f + ': ' + d.categoria);
    const tema = f.replace(/\.md$/, '');
    const palabras = m[2].split(/\s+/).length;
    return Object.assign(d, { tema, ruta: '/blog/' + tema + '/', cuerpoMd: m[2], minutos: Math.max(2, Math.round(palabras / 200)), cat: slug(d.categoria) });
  }).sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
}
const ARTS = leerArticulos();

const tarjeta = (a, n) => `<a class="blog-t rev" href="${u(a.ruta)}" style="--d:${n % 3}">
  <p class="blog-cat">${esc(a.categoria)}</p><h3>${esc(a.titulo)}</h3><p class="blog-desc">${esc(a.descripcion)}</p>
  <p class="blog-pie"><time datetime="${a.fecha}">${fechaLarga(a.fecha)}</time> · ${a.minutos} min</p></a>`;
const filtros = (act) => `<nav class="ay-temas blog-filtros" aria-label="Categorías"><a href="${u('/blog/')}"${!act ? ' aria-current="page"' : ''}>Todo</a>${CATEGORIAS.filter((c) => ARTS.some((a) => a.categoria === c)).map((c) => `<a href="${u('/blog/' + slug(c) + '/')}"${act === c ? ' aria-current="page"' : ''}>${c}</a>`).join('')}</nav>`;

const indice = {
  ruta: '/blog/', titulo: 'Blog de PalomApp: ideas para tu dinero', clase: 'p-fn',
  descripcion: 'Guías claras para repartir gastos en pareja, en piso y con amigos, hacer un presupuesto y apuntar tus gastos sin esfuerzo.',
  schema: [MIGAS([['Inicio', '/'], ['Blog', '/blog/']]), { '@type': 'Blog', name: 'Blog de PalomApp', url: S.url + '/blog/', inLanguage: 'es-ES' }],
  rss: true,
  cuerpo: () => `<div class="env pag">
  ${migas([['Inicio', '/'], ['Blog', '/blog/']])}
  <header class="pag-cab"><p class="eti entra">${ic('book')}Blog</p><h1 class="entra" style="--d:1">Ideas para tu dinero</h1><p class="pag-sub entra" style="--d:2">Guías cortas y claras para llevar tus cuentas y las que compartes. Sin jerga y sin venderte nada.</p></header>
  ${filtros()}
  ${ARTS[0] ? `<a class="blog-dest rev" href="${u(ARTS[0].ruta)}"><p class="blog-cat">${esc(ARTS[0].categoria)} · Lo último</p><h2>${esc(ARTS[0].titulo)}</h2><p>${esc(ARTS[0].respuesta)}</p><span class="enlace">Leer${ic('chevR')}</span><span class="blog-dest-ic" aria-hidden="true">${ic(ICONO_CAT[ARTS[0].categoria] || 'book')}</span></a>` : ''}
  <div class="blog-tarjetas blog-lista">${ARTS.slice(1).map(tarjeta).join('')}</div>
  <p class="blog-rss"><a class="enlace" href="${u('/blog/rss.xml')}">Suscríbete por RSS${ic('chevR')}</a></p>
</div>`,
};

const categorias = CATEGORIAS.filter((c) => ARTS.some((a) => a.categoria === c)).map((c) => {
  const ruta = '/blog/' + slug(c) + '/', mig = [['Inicio', '/'], ['Blog', '/blog/'], [c, ruta]];
  return {
    ruta, titulo: c + ' · Blog', clase: 'p-fn', descripcion: `Artículos de ${c.toLowerCase()} en el blog de PalomApp.`,
    schema: [MIGAS(mig)],
    cuerpo: () => `<div class="env pag">
  ${migas(mig)}
  <header class="pag-cab"><p class="eti entra">${ic('book')}Blog</p><h1 class="entra" style="--d:1">${c}</h1></header>
  ${filtros(c)}
  <div class="blog-tarjetas blog-lista">${ARTS.filter((a) => a.categoria === c).map(tarjeta).join('')}</div>
</div>`,
  };
});

const articulos = ARTS.map((a) => {
  const mig = [['Inicio', '/'], ['Blog', '/blog/'], [a.categoria, '/blog/' + a.cat + '/'], [a.titulo, a.ruta]];
  const relacionados = ARTS.filter((x) => x !== a).sort((x, y) => (y.categoria === a.categoria) - (x.categoria === a.categoria)).slice(0, 3);
  return {
    ruta: a.ruta, titulo: a.titulo, descripcion: a.descripcion, clase: 'p-fn', tipoOg: 'article',
    schema: [MIGAS(mig), { '@type': 'Article', headline: a.titulo, description: a.descripcion, datePublished: a.fecha, dateModified: a.fecha, inLanguage: 'es-ES', mainEntityOfPage: S.url + a.ruta, author: { '@type': 'Organization', name: 'PalomApp Studios' }, publisher: { '@type': 'Organization', name: 'PalomApp Studios', logo: { '@type': 'ImageObject', url: S.url + '/assets/icono-512.png' } }, image: S.url + '/assets/og.png' }],
    cuerpo: () => {
      const md = markdown(a.cuerpoMd);
      return `<div class="env pag art">
  ${migas(mig)}
  <header class="art-cab">
    <p class="eti entra"><a href="${u('/blog/' + a.cat + '/')}">${esc(a.categoria)}</a></p>
    <h1 class="entra" style="--d:1">${esc(a.titulo)}</h1>
    <p class="art-meta entra" style="--d:2">PalomApp Studios · <time datetime="${a.fecha}">${fechaLarga(a.fecha)}</time> · ${a.minutos} min de lectura</p>
  </header>
  <div class="art-in">
    <article class="prosa art-cuerpo">
      <aside class="art-resp" aria-label="Respuesta corta"><p class="art-resp-t">${ic('bulb')}En corto</p><p>${esc(a.respuesta)}</p></aside>
      ${md.html}
    </article>
    ${md.indice.length > 2 ? `<nav class="art-indice" aria-label="En este artículo"><p>En este artículo</p><ol>${md.indice.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('')}</ol></nav>` : ''}
  </div>
  ${bandaDescarga('Llévalo a la práctica', 'Prueba PalomApp en Android, en iPhone o en el navegador.')}
  ${relacionados.length ? `<section class="sec-s" aria-labelledby="t-rel"><h2 id="t-rel" class="rev art-rel-t">Sigue leyendo</h2><div class="blog-tarjetas blog-lista">${relacionados.map(tarjeta).join('')}</div></section>` : ''}
</div>`;
    },
  };
});

function rss() {
  const x = (t) => esc(t);
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Blog de PalomApp</title>
  <link>${S.url}/blog/</link>
  <atom:link href="${S.url}/blog/rss.xml" rel="self" type="application/rss+xml"/>
  <description>Ideas para tu dinero: gastos en pareja, en piso y con amigos, presupuesto y ahorro.</description>
  <language>es-es</language>
${ARTS.map((a) => `  <item>
    <title>${x(a.titulo)}</title>
    <link>${S.url + a.ruta}</link>
    <guid>${S.url + a.ruta}</guid>
    <pubDate>${new Date(a.fecha + 'T08:00:00Z').toUTCString()}</pubDate>
    <category>${x(a.categoria)}</category>
    <description>${x(a.respuesta)}</description>
  </item>`).join('\n')}
</channel>
</rss>
`;
}

module.exports = [indice].concat(categorias, articulos);
module.exports.ARTS = ARTS;
module.exports.rss = rss;
module.exports.markdown = markdown;
