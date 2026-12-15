// Blog (docs/56 §4): cada artículo es un archivo web-src/blog/<tema>.md con unas líneas de datos arriba
// (titulo, descripcion, categoria, fecha AAAA-MM-DD, respuesta). El montaje hace la página, el índice,
// las categorías, el RSS (blog/rss.xml), el sitemap y llms.txt. Sin dependencias: Markdown sencillo.
const fs = require('fs'), path = require('path');
const { ic, u, esc, migas, MIGAS, S, idioma } = require('../plantilla.js');
const { bandaDescarga } = require('./funciones.js');

// En inglés los artículos son otros archivos (web-src/blog-en/), escritos en inglés y no traducidos al vuelo.
const EN = idioma() === 'en';
const T = (es, en) => (EN ? en : es);
const CARPETA = path.join(__dirname, '..', EN ? 'blog-en' : 'blog');
// Categorías: la clave es siempre el nombre en español; en inglés cada artículo la escribe en inglés y aquí se vuelve a la clave.
const CAT_DESC = {
  'Pareja y casa': ['Cómo repartir los gastos en pareja o en un piso compartido sin discusiones: a partes iguales o según lo que gana cada uno, con ejemplos y cuentas hechas.', 'How to split costs as a couple or in a shared flat without arguments: equally or in proportion to income, with worked examples.'],
  'Amigos y viajes': ['Guías para dividir los gastos de un viaje, una cena o un décimo de lotería con amigos y que todo quede claro al céntimo, sin hojas de cálculo.', 'Guides to splitting the costs of a trip, a dinner or a shared lottery ticket with friends, down to the cent and without spreadsheets.'],
  'Ahorro y presupuesto': ['Cómo hacer un presupuesto sencillo y ahorrar cada mes, con la regla 50/30/20 explicada con números reales y consejos que se pueden aplicar hoy.', 'How to build a simple budget and save every month: the 50/30/20 rule explained with real numbers and tips you can use today.'],
  'Que se apunte solo': ['Cómo apuntar tus gastos sin esfuerzo: con los avisos de tu banco, con una foto del ticket o con tres toques, y sin dar las claves de tu banco a nadie.', 'How to track your spending without effort: from your bank notifications, a photo of the receipt or three taps, without handing your bank login to anyone.'],
  'Guías de PalomApp': ['Guías paso a paso para sacar partido a PalomApp: apuntar, repartir y ver todo tu dinero.', 'Step-by-step guides to get the most out of PalomApp: track, split and see all your money.'],
  'Actualidad': ['Noticias que tocan a tu dinero, contadas con calma y con enlaces a las fuentes oficiales: el euro, los billetes, los pagos y lo que cambia.', 'News that touches your money, explained calmly and linked to the official sources: the euro, banknotes, payments and what changes.'],
};
const CAT_EN = { 'Pareja y casa': 'Couples & home', 'Amigos y viajes': 'Friends & trips', 'Ahorro y presupuesto': 'Savings & budgeting', 'Que se apunte solo': 'Automatic tracking', 'Guías de PalomApp': 'PalomApp guides', 'Actualidad': 'News' };
const CAT_SLUG_EN = { 'Pareja y casa': 'couples-and-home', 'Amigos y viajes': 'friends-and-trips', 'Ahorro y presupuesto': 'savings-and-budgeting', 'Que se apunte solo': 'automatic-tracking', 'Guías de PalomApp': 'palomapp-guides', 'Actualidad': 'news' };
const CATEGORIAS = ['Pareja y casa', 'Amigos y viajes', 'Ahorro y presupuesto', 'Que se apunte solo', 'Guías de PalomApp', 'Actualidad'];
const ICONO_CAT = { 'Pareja y casa': 'heart', 'Amigos y viajes': 'plane', 'Ahorro y presupuesto': 'piggy', 'Que se apunte solo': 'bell', 'Guías de PalomApp': 'book', 'Actualidad': 'bulb' };
const slug = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MESES_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const fechaLarga = (f) => { const [y, m, d] = f.split('-').map(Number); return EN ? `${d} ${MESES_EN[m - 1]} ${y}` : `${d} de ${MESES[m - 1]} de ${y}`; };
const slugCat = (c) => (EN ? CAT_SLUG_EN[c] : slug(c));
// Lo que está escrito en inglés a mano (artículos, categorías) no pasa por el diccionario: va entre marcas que idiomas/traducir.js respeta.
const catTxt = (c) => (EN ? CAT_EN[c] : c);
const propio = (h) => (EN ? '<!--en-->' + h + '<!--/en-->' : h);

const IMG = /^!\[([^\]]*)\]\((\/assets\/[^)\s]+)(?:\s+"([^"]*)")?\)\s*$/;
// Tamaño real de una imagen del blog (JPG o PNG), para dar a la página su ancho y su alto sin saltos al cargar.
function tamanoImg(src) {
  const f = path.join(__dirname, '..', 'img', 'blog', src.replace(/^\/assets\/blog\//, ''));
  if (!fs.existsSync(f)) throw new Error('Falta la imagen del artículo: ' + f);
  const b = fs.readFileSync(f);
  if (b[0] === 0x89) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  for (let i = 2; i < b.length - 9;) { if (b[i] !== 0xFF) { i++; continue; } const m = b[i + 1]; if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) }; i += 2 + b.readUInt16BE(i + 2); }
  throw new Error('No sé el tamaño de ' + src);
}
// --- Markdown sencillo: ##/###, párrafos, listas (- y 1.), tablas, **negrita**, *cursiva*, [enlace](url) ---
function enLinea(t) {
  return esc(t)
    .replace(/(\d) (%|€)/g, '$1\u00A0$2')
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
    if (IMG.test(l)) { // imagen en su línea (con pie opcional entre comillas); las que van seguidas forman una galería
      const figs = []; let apais = true;
      while (i < L.length && IMG.test(L[i])) {
        const [, alt, src, pie] = L[i++].match(IMG), t = tamanoImg(src);
        if (!(t.w > t.h)) apais = false;
        figs.push(`<figure><img src="${u(src)}" width="${t.w}" height="${t.h}" alt="${esc(alt)}" loading="lazy">${pie ? `<figcaption>${enLinea(pie)}</figcaption>` : ''}</figure>`);
      }
      out.push(`<div class="art-galeria${figs.length === 1 ? ' una' : ''}${apais ? ' apaisada' : ''}">${figs.join('')}</div>`); continue;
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
    const p = []; while (i < L.length && L[i].trim() && !/^(#{2,3}\s|\||!\[|- |\d+\. )/.test(L[i])) p.push(L[i++]);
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
    if (d.imagen && !fs.existsSync(path.join(__dirname, '..', 'img', 'blog', d.imagen))) throw new Error('Al artículo ' + f + ' le falta la imagen ' + d.imagen);
    for (const k of ['titulo', 'descripcion', 'categoria', 'fecha', 'respuesta'].concat(EN ? ['es'] : [])) if (!d[k]) throw new Error('Al artículo ' + f + ' le falta «' + k + '»');
    if (EN) { const clave = Object.keys(CAT_EN).find((c) => CAT_EN[c] === d.categoria); if (!clave) throw new Error('Categoría desconocida en ' + f + ': ' + d.categoria); d.categoria = clave; }
    if (!CATEGORIAS.includes(d.categoria)) throw new Error('Categoría desconocida en ' + f + ': ' + d.categoria);
    const tema = f.replace(/\.md$/, '');
    const palabras = m[2].split(/\s+/).length;
    return Object.assign(d, { tema, ruta: '/blog/' + tema + '/', cuerpoMd: m[2], minutos: Math.max(2, Math.round(palabras / 200)), cat: slugCat(d.categoria) });
  }).sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
}
const ARTS = leerArticulos();

const tarjeta = (a, n) => `<a class="blog-t rev" href="${u(a.ruta)}" style="--d:${n % 3}">
  <p class="blog-cat">${esc(catTxt(a.categoria))}</p><h3>${esc(a.titulo)}</h3><p class="blog-desc">${esc(a.descripcion)}</p>
  <p class="blog-pie">${propio(`<time datetime="${a.fecha}">${fechaLarga(a.fecha)}</time> · ${a.minutos} min`)}</p></a>`;
const filtros = (act) => `<nav class="ay-temas blog-filtros" aria-label="Categorías"><a href="${u('/blog/')}"${!act ? ' aria-current="page"' : ''}>Todo</a>${CATEGORIAS.filter((c) => ARTS.some((a) => a.categoria === c)).map((c) => `<a href="${u('/blog/' + slugCat(c) + '/')}"${act === c ? ' aria-current="page"' : ''}>${catTxt(c)}</a>`).join('')}</nav>`;

const indice = {
  ruta: '/blog/', titulo: 'Blog de PalomApp: ideas para tu dinero', clase: 'p-fn',
  descripcion: 'Guías claras para repartir gastos en pareja, en piso y con amigos, hacer un presupuesto y apuntar tus gastos sin esfuerzo.',
  schema: [MIGAS([['Inicio', '/'], ['Blog', '/blog/']]), { '@type': 'Blog', name: 'Blog de PalomApp', url: S.url + '/blog/', inLanguage: T('es-ES', 'en') }],
  rss: true,
  cuerpo: () => `<div class="env pag">
  ${migas([['Inicio', '/'], ['Blog', '/blog/']])}
  <header class="pag-cab"><p class="eti entra">${ic('book')}Blog</p><h1 class="entra" style="--d:1">Ideas para tu dinero</h1><p class="pag-sub entra" style="--d:2">Guías cortas y claras para llevar tus cuentas y las que compartes. Sin jerga y sin venderte nada.</p></header>
  ${filtros()}
  ${ARTS[0] ? `<a class="blog-dest rev" href="${u(ARTS[0].ruta)}"><p class="blog-cat">${esc(catTxt(ARTS[0].categoria))} · ${T('Lo último', 'Latest')}</p><h2>${esc(ARTS[0].titulo)}</h2><p>${esc(ARTS[0].respuesta)}</p><span class="enlace">Leer${ic('chevR')}</span><span class="blog-dest-ic" aria-hidden="true">${ic(ICONO_CAT[ARTS[0].categoria] || 'book')}</span></a>` : ''}
  <div class="blog-tarjetas blog-lista">${ARTS.slice(1).map(tarjeta).join('')}</div>
  <p class="blog-rss"><a class="enlace" href="${u('/blog/rss.xml')}">Suscríbete por RSS${ic('chevR')}</a></p>
</div>`,
};

const categorias = CATEGORIAS.filter((c) => ARTS.some((a) => a.categoria === c)).map((c) => {
  const ruta = '/blog/' + slugCat(c) + '/', mig = [['Inicio', '/'], ['Blog', '/blog/'], [catTxt(c), ruta]];
  return {
    ruta, titulo: T(c + ' · Blog', CAT_EN[c] + ' · Blog'), clase: 'p-fn', descripcion: T(CAT_DESC[c][0], CAT_DESC[c][1]),
    schema: [MIGAS(mig)],
    cuerpo: () => `<div class="env pag">
  ${migas(mig)}
  <header class="pag-cab"><p class="eti entra">${ic('book')}Blog</p><h1 class="entra" style="--d:1">${catTxt(c)}</h1><p class="pag-sub entra" style="--d:2">${T(CAT_DESC[c][0], CAT_DESC[c][1])}</p></header>
  ${filtros(c)}
  <div class="blog-tarjetas blog-lista">${ARTS.filter((a) => a.categoria === c).map(tarjeta).join('')}</div>
</div>`,
  };
});

// Vídeo de redes que acompaña a cada artículo: el que diga «video:» arriba del artículo o el de su categoría.
const TEMA_CAT = { 'Pareja y casa': 'pareja', 'Amigos y viajes': 'amigos', 'Ahorro y presupuesto': 'presupuesto', 'Que se apunte solo': 'apuntar', 'Guías de PalomApp': 'apuntar' };
const V = require('../videos.js');
const temaVideo = (a) => (a.video === 'no' ? null : a.video || TEMA_CAT[a.categoria]);
// El vídeo va antes del segundo apartado (a mitad de lectura); si no hay, al final.
const conVideo = (html, a) => {
  const b = temaVideo(a) ? V.bloque(temaVideo(a)) : '';
  if (!b) return html;
  const i = html.indexOf('<h2', html.indexOf('<h2') + 1);
  return i < 0 ? html + b : html.slice(0, i) + b + html.slice(i);
};
// Calculadora del artículo («calculadora: /herramientas/…/» arriba): una ficha justo después de la respuesta corta.
const fichaCalc = (a) => {
  if (!a.calculadora || EN) return '';
  const c = require('./calculadoras.js').CATALOGO.reduce((x, g) => x.concat(g.items), []).find((x) => x.r === a.calculadora);
  return c ? `<a class="calc-ficha art-calc" href="${u(c.r)}">${ic(c.ic)}<span><b>Calculadora: ${c.t}</b><small>${c.d}</small></span>${ic('chevR')}</a>` : '';
};

const articulos = ARTS.map((a) => {
  const mig = [['Inicio', '/'], ['Blog', '/blog/'], [catTxt(a.categoria), '/blog/' + a.cat + '/'], [a.titulo, a.ruta]];
  const relacionados = ARTS.filter((x) => x !== a).sort((x, y) => (y.categoria === a.categoria) - (x.categoria === a.categoria)).slice(0, 3);
  return {
    ruta: a.ruta, titulo: a.titulo, descripcion: a.descripcion, clase: 'p-fn', tipoOg: 'article', imagenOg: a.imagen ? '/assets/blog/' + a.imagen : undefined,
    schema: [MIGAS(mig), { '@type': 'Article', headline: a.titulo, description: a.descripcion, datePublished: a.fecha, dateModified: a.actualizado || a.fecha, inLanguage: T('es-ES', 'en'), mainEntityOfPage: S.url + a.ruta, author: { '@type': 'Organization', name: 'PalomApp Studios' }, publisher: { '@type': 'Organization', name: 'PalomApp Studios', logo: { '@type': 'ImageObject', url: S.url + '/assets/icono-512.png' } }, image: S.url + (a.imagen ? '/assets/blog/' + a.imagen : '/assets/og.png') }].concat(temaVideo(a) ? V.schemaDe(temaVideo(a)) : []),
    cuerpo: () => {
      const md = markdown(a.cuerpoMd);
      return `<div class="env pag art">
  ${migas(mig)}
  <header class="art-cab">
    <p class="eti entra"><a href="${u('/blog/' + a.cat + '/')}">${esc(catTxt(a.categoria))}</a></p>
    <h1 class="entra" style="--d:1">${esc(a.titulo)}</h1>
    <p class="art-meta entra" style="--d:2">${propio(`PalomApp Studios · <time datetime="${a.fecha}">${fechaLarga(a.fecha)}</time> · ${a.minutos} ${T('min de lectura', 'min read')}`)}</p>
  </header>
  <div class="art-in">
    <article class="prosa art-cuerpo">
      ${a.imagen ? `${EN ? '<!--en-->' : ''}<figure class="art-fig"><img src="${u('/assets/blog/' + a.imagen)}" width="1200" height="630" alt="${esc(a.imagenAlt || a.titulo)}" fetchpriority="high"></figure>${EN ? '<!--/en-->' : ''}` : ''}
      <aside class="art-resp" aria-label="Respuesta corta"><p class="art-resp-t">${ic('bulb')}En corto</p><p>${esc(a.respuesta)}</p></aside>
      ${fichaCalc(a)}
      ${EN ? propio(md.html) : conVideo(md.html, a)}
    </article>
    ${md.indice.length > 2 ? `<nav class="art-indice" aria-label="En este artículo"><p>En este artículo</p><ol>${propio(md.indice.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join(''))}</ol></nav>` : ''}
  </div>
  ${a.sinbanda ? '' : bandaDescarga('Llévalo a la práctica', 'Prueba PalomApp en Android, en iPhone o en el navegador.')}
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
  <title>${T('Blog de PalomApp', 'PalomApp Blog')}</title>
  <link>${S.url}${EN ? '/en' : ''}/blog/</link>
  <atom:link href="${S.url}${EN ? '/en' : ''}/blog/rss.xml" rel="self" type="application/rss+xml"/>
  <description>${T('Ideas para tu dinero: gastos en pareja, en piso y con amigos, presupuesto y ahorro.', 'Ideas for your money: couples, flatmates and friends splitting costs, budgeting and saving.')}</description>
  <language>${T('es-es', 'en')}</language>
${ARTS.map((a) => `  <item>
    <title>${x(a.titulo)}</title>
    <link>${S.url + (EN ? '/en' : '') + a.ruta}</link>
    <guid>${S.url + (EN ? '/en' : '') + a.ruta}</guid>
    <pubDate>${new Date(a.fecha + 'T08:00:00Z').toUTCString()}</pubDate>
    <category>${x(EN ? CAT_EN[a.categoria] : a.categoria)}</category>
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
module.exports.catTxt = catTxt;
module.exports.minLectura = (n) => `${n} ${T('min de lectura', 'min read')}`;
module.exports.propio = propio;
// Textos ya escritos en inglés: el traductor los deja como están (títulos, descripciones, respuestas, fechas y categorías, en bruto y con &amp;).
module.exports.PROPIOS = EN ? [].concat(ARTS.flatMap((a) => [a.titulo, a.descripcion, a.respuesta, fechaLarga(a.fecha)]), CATEGORIAS.flatMap((c) => [CAT_DESC[c][1], CAT_EN[c], CAT_EN[c] + ' · Blog', CAT_EN[c] + ' · Blog · PalomApp', CAT_EN[c] + ' · Latest', CAT_EN[c] + ' articles on the PalomApp blog.'])).flatMap((t) => [t, esc(t)]) : [];
// Qué página en español corresponde a cada una en inglés (para el selector de idioma y hreflang).
if (EN) require('../plantilla.js').registrarRutasEn(Object.assign(Object.fromEntries(ARTS.map((a) => ['/blog/' + a.es + '/', a.ruta])), Object.fromEntries(CATEGORIAS.map((c) => ['/blog/' + slug(c) + '/', '/blog/' + CAT_SLUG_EN[c] + '/']))));
module.exports.EQUIV = EN ? Object.assign({ '/blog/': '/blog/' }, Object.fromEntries(ARTS.map((a) => [a.ruta, '/blog/' + a.es + '/'])), Object.fromEntries(CATEGORIAS.map((c) => ['/blog/' + CAT_SLUG_EN[c] + '/', '/blog/' + slug(c) + '/']))) : {};
