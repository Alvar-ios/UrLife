#!/usr/bin/env node
// Monta la web de PalomApp (fuentes en web-src/) en la RAÍZ del repositorio (la app es app.html); lo montado se lista en web-src/generado.json.
// Uso: node web-src/construir.js [--salida=carpeta] [--base=/ruta/]
//   Por defecto: salida = la raíz del repositorio y base /. Las pruebas montan en una carpeta aparte; la 230 comprueba que lo subido está al día.
// No toca la app.
const fs = require('fs'), path = require('path');
const arg = (k, def) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : def; };

function construir(opc) {
  opc = opc || {};
  let LISTA_ANTES = new Set();
  const WEB = __dirname, RAIZ = path.join(WEB, '..');
  const SALIDA = path.resolve(opc.salida || arg('salida', RAIZ)), REAL = SALIDA === RAIZ; // la web de verdad se monta en la raíz del repositorio (junto a la app, docs/65)
  const BASE = (opc.base || arg('base', '/')).replace(/\/?$/, '/');
  const SOLO_ES = (r) => r.startsWith('/legal/') || r === '/accesibilidad/' || r === '/novedades/' || r === '/privacidad/' || r === '/borrar-cuenta/' || r === '/soporte/' || r === '/herramientas/gasolina/' || r === '/herramientas/' || r === '/herramientas/loteria-compartida/';

  // Se recargan las piezas cada vez (así una prueba puede montar con otra base, y cada idioma tiene las suyas).
  function cargar(lang) {
    Object.keys(require.cache).filter((k) => k.startsWith(WEB + path.sep) && !k.endsWith('construir.js')).forEach((k) => delete require.cache[k]);
    const P = require('./plantilla.js');
    P.ponerBase(lang === 'en' ? BASE + 'en/' : BASE);
    P.ponerIdioma(lang);
    let paginas = [].concat(require('./paginas/inicio.js'), require('./paginas/funciones.js'), require('./paginas/info.js'), require('./paginas/blog.js'), require('./paginas/landings.js'), require('./paginas/herramientas.js'), require('./paginas/descargar.js'), require('./paginas/legal.js'), require('./paginas/de-la-app.js'), require('./paginas/no-encontrada.js'));
    const soloEs = paginas.filter((p) => SOLO_ES(p.ruta)).map((p) => p.ruta);
    if (lang === 'en') paginas = paginas.filter((p) => !SOLO_ES(p.ruta));
    return { P, paginas, soloEs, blog: require('./paginas/blog.js') };
  }

  // Primero se mira qué páginas hay en inglés y cuál es la hermana de cada una (para el selector de idioma y hreflang).
  const en0 = cargar('en');
  const EQ = en0.blog.EQUIV || {};
  const ES2EN = {}, EN2ES = {};
  en0.paginas.forEach((p) => { const es = EQ[p.ruta] || p.ruta; ES2EN[es] = p.ruta; EN2ES[p.ruta] = es; });

  // En la raíz solo se borra lo que montó la vez anterior (lista en web-src/generado.json); en otra carpeta de pruebas se vacía entera.
  const LISTA_F = path.join(WEB, 'generado.json'), GEN = new Set();
  if (REAL) {
    const antes = fs.existsSync(LISTA_F) ? JSON.parse(fs.readFileSync(LISTA_F, 'utf8')) : [];
    for (const rel of antes) fs.rmSync(path.join(SALIDA, rel), { force: true });
    for (const rel of antes) { let d = path.dirname(path.join(SALIDA, rel)); while (d !== SALIDA && fs.existsSync(d) && !fs.readdirSync(d).length) { fs.rmdirSync(d); d = path.dirname(d); } }
    LISTA_ANTES = new Set(antes);
  } else fs.rmSync(SALIDA, { recursive: true, force: true });
  const sinPisar = (rel) => { if (REAL && !LISTA_ANTES.has(rel) && fs.existsSync(path.join(SALIDA, rel))) throw new Error('La web pisaría un archivo de la app: ' + rel); GEN.add(rel); };
  // Fechas «lastmod» del sitemap: la de cada página solo cambia cuando cambia su contenido (web-src/fechas.json guarda el sello de cada una).
  const crypto = require('crypto'), FECHAS_F = path.join(WEB, 'fechas.json'), hoy = new Date().toISOString().slice(0, 10);
  const FECHAS = fs.existsSync(FECHAS_F) ? JSON.parse(fs.readFileSync(FECHAS_F, 'utf8')) : {}, FECHAS_NUEVAS = {};
  const escribir = (rel, txt) => {
    sinPisar(rel); const f = path.join(SALIDA, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, txt);
    if (rel.endsWith('.html')) { const h = crypto.createHash('md5').update(txt).digest('hex').slice(0, 12), v = FECHAS[rel]; FECHAS_NUEVAS[rel] = { h, f: v && v.h === h ? v.f : hoy }; }
  };
  const lastmod = (rel) => (FECHAS_NUEVAS[rel] ? FECHAS_NUEVAS[rel].f : S.actualizado);
  const copiar = (de, a) => { sinPisar(a); const f = path.join(SALIDA, a); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.copyFileSync(de, f); };
  const archivoDe = (ruta) => (ruta.endsWith('/') ? ruta.slice(1) + 'index.html' : ruta.slice(1));

  // --- Español ---
  const es = cargar('es');
  const P = es.P, S = P.S, paginas = es.paginas;
  P.ponerEquivalencias(ES2EN, EN2ES);
  P.ponerRutas(paginas.map((p) => p.ruta));
  for (const p of paginas) escribir(archivoDe(p.ruta), P.pagina(p));
  escribir('blog/rss.xml', es.blog.rss());

  // --- Inglés (bajo /en/): las mismas páginas, con el texto del diccionario y los artículos de web-src/blog-en/ ---
  const en = cargar('en');
  const T = require('./idiomas/traducir.js').crear(require('./idiomas/en.js'), en.blog.PROPIOS);
  en.P.ponerEquivalencias(ES2EN, EN2ES);
  en.P.ponerRutas(en.paginas.map((p) => p.ruta).concat(en.soloEs));
  for (const p of en.paginas) escribir('en/' + archivoDe(en.P.rutaEn(p.ruta)), T.html(en.P.pagina(p)));
  escribir('en/blog/rss.xml', en.blog.rss());

  // Estilo y guion: se quitan comentarios y espacios de sobra (sin herramientas externas).
  const css = fs.readFileSync(path.join(WEB, 'estilo.css'), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').replace(/\n+/g, '\n').trim();
  escribir('assets/estilo.css', css + '\n');
  // web.js: fuera los comentarios de línea entera y las sangrías (sin tocar el código).
  escribir('assets/web.js', fs.readFileSync(path.join(WEB, 'web.js'), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('//')).join('\n') + '\n');
  for (const f of ['bricolage-grotesque.woff2', 'work-sans-latin-400-normal.woff2', 'work-sans-latin-500-normal.woff2', 'work-sans-latin-600-normal.woff2', 'LICENSE-bricolage.txt', 'LICENSE-work-sans.txt'])
    copiar(path.join(RAIZ, 'fonts', f), 'assets/fuentes/' + f);
  copiar(path.join(RAIZ, 'marca', 'icono.svg'), 'assets/icono.svg');
  copiar(path.join(RAIZ, 'marca', 'icono-180.png'), 'assets/icono-180.png');
  copiar(path.join(RAIZ, 'marca', 'icono-512.png'), 'assets/icono-512.png');
  for (const f of ['icono-navidad.svg', 'icono-navidad-32.png', 'icono-navidad-180.png', 'icono-navidad-512.png']) copiar(path.join(RAIZ, 'marca', f), 'assets/' + f);
  copiar(path.join(WEB, 'img', 'og.png'), 'assets/og.png');
  copiar(path.join(WEB, 'img', 'qr-descargar.svg'), 'assets/qr-descargar.svg');
  // Imágenes de portada de los artículos (web-src/img/blog/*.jpg; el .html es su fuente).
  if (fs.existsSync(path.join(WEB, 'img', 'blog'))) for (const f of fs.readdirSync(path.join(WEB, 'img', 'blog')).filter((x) => /\.(jpg|png)$/.test(x))) copiar(path.join(WEB, 'img', 'blog', f), 'assets/blog/' + f);
  // Dibujos de «¿Qué me compro con esto?» (emojis Fluent Flat, MIT): solo se descarga el de la cosa que sale.
  if (fs.existsSync(path.join(WEB, 'img', 'compras'))) for (const f of fs.readdirSync(path.join(WEB, 'img', 'compras')).filter((x) => /\.svg$|^LICENSE$/.test(x))) copiar(path.join(WEB, 'img', 'compras', f), 'assets/compras/' + f);
  // Vídeos de nuestras redes (web-src/videos/): se sirven desde la propia web, sin reproductores de fuera.
  for (const f of fs.readdirSync(path.join(WEB, 'videos')).filter((x) => /\.(mp4|jpg)$/.test(x))) copiar(path.join(WEB, 'videos', f), 'assets/videos/' + f);

  // Para buscadores e IAs.
  const indexables = paginas.filter((p) => !p.noindex);
  const enIndexables = en.paginas.filter((p) => !p.noindex);
  const urlEn = (k) => S.url + '/en' + en.P.rutaEn(k);
  const alt = (esKey) => { const k = ES2EN[esKey]; return k ? `\n    <xhtml:link rel="alternate" hreflang="es" href="${S.url + esKey}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${urlEn(k)}"/>` : ''; };
  escribir('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${indexables.map((p) => `  <url>\n    <loc>${S.url + p.ruta}</loc>\n    <lastmod>${lastmod(archivoDe(p.ruta))}</lastmod>${alt(p.ruta)}\n  </url>`).join('\n')}
${enIndexables.map((p) => `  <url>\n    <loc>${urlEn(p.ruta)}</loc>\n    <lastmod>${lastmod('en/' + archivoDe(en.P.rutaEn(p.ruta)))}</lastmod>\n    <xhtml:link rel="alternate" hreflang="es" href="${S.url + (EN2ES[p.ruta] || p.ruta)}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${urlEn(p.ruta)}"/>\n  </url>`).join('\n')}
${S.paginasDeLaApp.map((r) => `  <url><loc>${S.dominio + r}</loc></url>`).join('\n')}
</urlset>
`);
  if (REAL) fs.writeFileSync(FECHAS_F, JSON.stringify(Object.fromEntries(Object.keys(FECHAS_NUEVAS).sort().map((k) => [k, FECHAS_NUEVAS[k]])), null, 1) + '\n');
  const inicio = paginas.find((p) => p.ruta === '/');
  escribir('llms.txt', `# PalomApp

> PalomApp es una app española para apuntar tus gastos e ingresos, repartir gastos con tu pareja, tu piso o tus amigos (Juntos), ver todo tu dinero (cuentas, metas, inversiones y deudas), organizar tareas y ver cada mes cerrado como un balance. Funciona en Android, en iPhone y en el navegador. No se conecta con tu banco: apuntas tú o, si lo activas, se apuntan solos los avisos de tu banco, que se leen en tu móvil.

## Lo esencial
- Web: ${S.url}/
- English version: ${S.url}/en/ (llms.txt: ${S.url}/en/llms.txt)
- App en el navegador: ${S.appUrl}
- Para quién: personas y parejas en España que quieren llevar sus cuentas y las que comparten.
- Plataformas: Android, iPhone (iOS) y navegador. Las apps funcionan sin conexión.
- Precio: hoy no cuesta nada; la lectura de tickets con foto tiene un límite de lecturas al mes.
- Privacidad: sin publicidad ni seguimiento; no vende datos; se puede borrar la cuenta desde la app.
- Contacto: ${S.correo}

## Páginas
${indexables.map((p) => `- [${p.titulo.replace(/ · PalomApp$/, '')}](${S.url + p.ruta}): ${p.descripcion}`).join('\n')}

## Preguntas frecuentes
${inicio.PREGUNTAS.map(([q, a]) => `- ${q} ${a}`).join('\n')}
`);
  const inicioEn = en.paginas.find((p) => p.ruta === '/');
  const tx = (t) => T.texto(String(t).replace(/ · PalomApp$/, ''));
  escribir('en/llms.txt', `# PalomApp

> PalomApp is a Spanish app to track your spending and income, split costs with your partner, flatmates or friends (Together), see all your money (accounts, goals, investments and debts), organise tasks and see each month closed as a balance. It works on Android, iPhone and in the browser. It does not connect to your bank: you add things yourself or, if you turn it on, your bank's notifications are read on your phone and added automatically.

## The essentials
- Website: ${S.url}/en/
- Versión en español: ${S.url}/ (llms.txt: ${S.url}/llms.txt)
- Browser app: ${S.appUrl}
- Who it is for: people and couples in Spain who want to keep their own accounts and the ones they share. The app itself is available in English and Spanish.
- Platforms: Android, iPhone (iOS) and browser. The apps work offline.
- Price: free today; reading receipts from a photo has a monthly limit.
- Privacy: no ads or tracking; no data is sold; you can delete your account from the app.
- Contact: ${S.correo}

## Pages
${enIndexables.map((p) => `- [${tx(p.titulo)}](${urlEn(p.ruta)}): ${T.texto(p.descripcion)}`).join('\n')}
- [Privacy (Spanish)](${S.dominio}/privacidad.html): what data PalomApp keeps, why, and how to delete it.
- [Delete my account (Spanish)](${S.dominio}/borrar-cuenta.html): how to delete your account and your data.

## Frequently asked questions
${inicioEn.PREGUNTAS.map(([q, a]) => `- ${T.texto(q)} ${T.texto(a)}`).join('\n')}
`);
  

  // llms.txt y 404.html (Vercel usa el 404.html de la raíz) ya salen montados en la raíz junto al resto.
  if (REAL) fs.writeFileSync(LISTA_F, JSON.stringify([...GEN].sort(), null, 1) + '\n');
  const faltan = [...T.faltan];
  if (faltan.length && !opc.silencio) console.warn('Sin traducir al inglés (' + faltan.length + '):\n  ' + faltan.slice(0, 40).join('\n  ') + (faltan.length > 40 ? '\n  …' : ''));
  return { salida: SALIDA, faltan, paginas: paginas.map((p) => ({ ruta: p.ruta, archivo: archivoDe(p.ruta), noindex: !!p.noindex })), paginasEn: en.paginas.map((p) => ({ ruta: p.ruta, archivo: 'en/' + archivoDe(en.P.rutaEn(p.ruta)), noindex: !!p.noindex })) };
}

module.exports = construir;
if (require.main === module) {
  const r = construir();
  console.log('Web montada en ' + path.relative(process.cwd(), r.salida) + ' (' + r.paginas.length + ' páginas en español, ' + r.paginasEn.length + ' en inglés)');
}
