#!/usr/bin/env node
// Monta la web de PalomApp (fuentes en web-src/) en web/, que se sube al repositorio y Vercel sirve en palomapp.es/web/.
// Uso: node web-src/construir.js [--salida=carpeta] [--base=/ruta/]
//   Por defecto: salida web/ y base /web/. Después de montar, sube también web/ (la prueba 230 lo comprueba).
// No toca la app.
const fs = require('fs'), path = require('path');
const arg = (k, def) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : def; };

function construir(opc) {
  opc = opc || {};
  const WEB = __dirname, RAIZ = path.join(WEB, '..');
  const SALIDA = path.resolve(opc.salida || arg('salida', path.join(RAIZ, 'web')));
  const BASE = (opc.base || arg('base', '/web/')).replace(/\/?$/, '/');
  // Se recargan las piezas cada vez (así una prueba puede montar con otra base).
  Object.keys(require.cache).filter((k) => k.startsWith(WEB + path.sep) && !k.endsWith('construir.js')).forEach((k) => delete require.cache[k]);
  const P = require('./plantilla.js');
  P.ponerBase(BASE);
  const S = P.S;

  const paginas = [].concat(require('./paginas/inicio.js'), require('./paginas/funciones.js'), require('./paginas/info.js'), require('./paginas/blog.js'), require('./paginas/landings.js'), require('./paginas/herramientas.js'), require('./paginas/descargar.js'), require('./paginas/legal.js'), require('./paginas/no-encontrada.js'));

  fs.rmSync(SALIDA, { recursive: true, force: true });
  const escribir = (rel, txt) => { const f = path.join(SALIDA, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, txt); };
  const copiar = (de, a) => { const f = path.join(SALIDA, a); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.copyFileSync(de, f); };
  const archivoDe = (ruta) => (ruta.endsWith('/') ? ruta.slice(1) + 'index.html' : ruta.slice(1));

  P.ponerRutas(paginas.map((p) => p.ruta));
  for (const p of paginas) escribir(archivoDe(p.ruta), P.pagina(p));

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
  copiar(path.join(WEB, 'img', 'og.png'), 'assets/og.png');
  copiar(path.join(WEB, 'img', 'qr-descargar.svg'), 'assets/qr-descargar.svg');

  escribir('blog/rss.xml', require('./paginas/blog.js').rss());

  // Para buscadores e IAs.
  const indexables = paginas.filter((p) => !p.noindex);
  escribir('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexables.map((p) => `  <url><loc>${S.url + p.ruta}</loc><lastmod>${S.actualizado}</lastmod></url>`).join('\n')}
${S.paginasDeLaApp.map((r) => `  <url><loc>${S.dominio + r}</loc></url>`).join('\n')}
</urlset>
`);
  const inicio = paginas.find((p) => p.ruta === '/');
  escribir('llms.txt', `# PalomApp

> PalomApp es una app española para apuntar tus gastos e ingresos, repartir gastos con tu pareja, tu piso o tus amigos (Juntos), ver todo tu dinero (cuentas, metas, inversiones y deudas), organizar tareas y ver cada mes cerrado como un balance. Funciona en Android, en iPhone y en el navegador. No se conecta con tu banco: apuntas tú o, si lo activas, se apuntan solos los avisos de tu banco, que se leen en tu móvil.

## Lo esencial
- Web: ${S.url}/
- App en el navegador: ${S.appUrl}
- Para quién: personas y parejas en España que quieren llevar sus cuentas y las que comparten.
- Plataformas: Android, iPhone (iOS) y navegador. Las apps funcionan sin conexión.
- Precio: hoy no cuesta nada; la lectura de tickets con foto tiene un límite de lecturas al mes.
- Privacidad: sin publicidad ni seguimiento; no vende datos; se puede borrar la cuenta desde la app.
- Contacto: ${S.correo}

## Páginas
${indexables.map((p) => `- [${p.titulo.replace(/ · PalomApp$/, '')}](${S.url + p.ruta}): ${p.descripcion}`).join('\n')}
- [Privacidad](${S.dominio}/privacidad.html): qué datos guarda PalomApp, para qué y cómo borrarlos.
- [Borrar mi cuenta](${S.dominio}/borrar-cuenta.html): cómo borrar tu cuenta y tus datos.

## Preguntas frecuentes
${inicio.PREGUNTAS.map(([q, a]) => `- ${q} ${a}`).join('\n')}
`);
  // llms.txt también en la raíz del dominio (donde lo buscan las IAs), solo al montar la de verdad.
  if (SALIDA === path.join(RAIZ, 'web')) fs.copyFileSync(path.join(SALIDA, 'llms.txt'), path.join(RAIZ, 'llms.txt'));
  return { salida: SALIDA, paginas: paginas.map((p) => ({ ruta: p.ruta, archivo: archivoDe(p.ruta), noindex: !!p.noindex })) };
}

module.exports = construir;
if (require.main === module) {
  const r = construir();
  console.log('Web montada en ' + path.relative(process.cwd(), r.salida) + ' (' + r.paginas.length + ' páginas)');
}
