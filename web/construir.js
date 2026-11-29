#!/usr/bin/env node
// Monta la web de PalomApp en web/dist/ (HTML estático, sin frameworks ni dependencias).
// Uso: node web/construir.js [--salida=carpeta] [--base=/ruta/]
//   --base sirve para verla en una subcarpeta de prueba (por defecto, la raíz «/»).
// No toca la app. Para juntar web + app al publicar, ver web/montar.js y web/README.md.
const fs = require('fs'), path = require('path');
const arg = (k, def) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : def; };

function construir(opc) {
  opc = opc || {};
  const WEB = __dirname, RAIZ = path.join(WEB, '..');
  const SALIDA = path.resolve(opc.salida || arg('salida', path.join(WEB, 'dist')));
  const BASE = (opc.base || arg('base', '/')).replace(/\/?$/, '/');
  // Se recargan las piezas cada vez (así una prueba puede montar con otra base).
  Object.keys(require.cache).filter((k) => k.startsWith(WEB + path.sep) && !k.endsWith('construir.js')).forEach((k) => delete require.cache[k]);
  const P = require('./plantilla.js');
  P.ponerBase(BASE);
  const S = P.S;
  if (opc.appUrl) S.appUrl = opc.appUrl; // al montar con la app en /app/ (web/montar.js)

  const paginas = [].concat(require('./paginas/inicio.js'), require('./paginas/descargar.js'), require('./paginas/legal.js'), require('./paginas/no-encontrada.js'));

  fs.rmSync(SALIDA, { recursive: true, force: true });
  const escribir = (rel, txt) => { const f = path.join(SALIDA, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, txt); };
  const copiar = (de, a) => { const f = path.join(SALIDA, a); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.copyFileSync(de, f); };
  const archivoDe = (ruta) => (ruta.endsWith('/') ? ruta.slice(1) + 'index.html' : ruta.slice(1));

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

  // Para buscadores e IAs.
  const indexables = paginas.filter((p) => !p.noindex);
  escribir('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexables.map((p) => `  <url><loc>${S.url + p.ruta}</loc><lastmod>${S.actualizado}</lastmod></url>`).join('\n')}
${S.paginasDeLaApp.map((r) => `  <url><loc>${S.url + r}</loc></url>`).join('\n')}
</urlset>
`);
  escribir('robots.txt', `User-agent: *
Allow: /
Disallow: /app/
Disallow: /panel.html
Disallow: /importar.html

Sitemap: ${S.url}/sitemap.xml
`);
  const inicio = paginas.find((p) => p.ruta === '/');
  escribir('llms.txt', `# PalomApp

> PalomApp es una app española para apuntar tus gastos e ingresos, repartir gastos con tu pareja, tu piso o tus amigos (Juntos), ver todo tu dinero (cuentas, metas, inversiones y deudas), organizar tareas y ver cada mes cerrado como un balance. Funciona en Android, en iPhone y en el navegador. No se conecta con tu banco: apuntas tú o, si lo activas, se apuntan solos los avisos de tu banco, que se leen en tu móvil.

## Lo esencial
- Web: ${S.url}/
- Para quién: personas y parejas en España que quieren llevar sus cuentas y las que comparten.
- Plataformas: Android, iPhone (iOS) y navegador. Las apps funcionan sin conexión.
- Precio: hoy no cuesta nada; la lectura de tickets con foto tiene un límite de lecturas al mes.
- Privacidad: sin publicidad ni seguimiento; no vende datos; se puede borrar la cuenta desde la app.
- Contacto: ${S.correo}

## Páginas
${indexables.map((p) => `- [${p.titulo.replace(/ · PalomApp$/, '')}](${S.url + p.ruta}): ${p.descripcion}`).join('\n')}
- [Privacidad](${S.url}/privacidad.html): qué datos guarda PalomApp, para qué y cómo borrarlos.
- [Borrar mi cuenta](${S.url}/borrar-cuenta.html): cómo borrar tu cuenta y tus datos.

## Preguntas frecuentes
${inicio.PREGUNTAS.map(([q, a]) => `- ${q} ${a}`).join('\n')}
`);
  return { salida: SALIDA, paginas: paginas.map((p) => ({ ruta: p.ruta, archivo: archivoDe(p.ruta), noindex: !!p.noindex })) };
}

module.exports = construir;
if (require.main === module) {
  const r = construir();
  console.log('Web montada en ' + path.relative(process.cwd(), r.salida) + ' (' + r.paginas.length + ' páginas)');
}
