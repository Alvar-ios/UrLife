// La web que presenta PalomApp (fuentes en web-src/, salida en web/ = la raíz de palomapp.es, docs/56): se monta sola y cada página tiene título,
// descripción, un solo h1, datos para Google bien escritos y enlaces internos que llevan a algo.
const fs = require('fs'), path = require('path'), os = require('os');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };

const RAIZ = path.join(__dirname, '..');
const construir = require(path.join(RAIZ, 'web-src', 'construir.js'));
const S = require(path.join(RAIZ, 'web-src', 'sitio.js'));

for (const base of ['/']) {
  const salida = fs.mkdtempSync(path.join(os.tmpdir(), 'web-test-'));
  const r = construir({ salida, base });
  ok(r.paginas.length >= 7, base + ': se montan al menos 7 páginas (' + r.paginas.length + ')');
  for (const f of ['sitemap.xml', 'llms.txt', 'assets/estilo.css', 'assets/web.js', 'assets/og.png', 'assets/qr-descargar.svg', 'assets/fuentes/bricolage-grotesque.woff2'])
    ok(fs.existsSync(path.join(salida, f)), base + ': existe ' + f);

  const existe = (href) => {
    let p = href.split('#')[0].split('?')[0];
    if (!p) return true;
    if (S.paginasDeLaApp.includes(p)) return fs.existsSync(path.join(RAIZ, p.slice(1))); // las de hoy, junto a la app (raíz)
    if (p.startsWith('/_vercel/')) return true; // medición de Vercel (sin cookies)
    if (!p.startsWith(base)) return false;
    p = '/' + p.slice(base.length);
    if (S.paginasDeLaApp.includes(p)) return fs.existsSync(path.join(RAIZ, p.slice(1))); // las de hoy, junto a la app
    if (p.endsWith('/')) p += 'index.html';
    return fs.existsSync(path.join(salida, p));
  };

  for (const pg of r.paginas) {
    const html = fs.readFileSync(path.join(salida, pg.archivo), 'utf8'), q = pg.ruta;
    const titulo = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
    const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
    ok(titulo.length > 5 && titulo.length <= 65, q + ': título de largo razonable («' + titulo + '»)');
    ok(desc.length >= 50 && desc.length <= 170, q + ': descripción de 50-170 letras (' + desc.length + ')');
    ok((html.match(/<h1[\s>]/g) || []).length === 1, q + ': un solo h1');
    ok(!/undefined|\[object |NaN/.test(html), q + ': sin «undefined» ni restos de código');
    ok(pg.noindex || html.includes('<link rel="canonical" href="' + S.url + pg.ruta + '">'), q + ': dirección canónica');
    ok(/<html lang="es"/.test(html) && /name="viewport"/.test(html), q + ': idioma y viewport');
    let ld = null; try { ld = JSON.parse((html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) || [])[1]); } catch (e) { /* */ }
    ok(ld && Array.isArray(ld['@graph']) && ld['@graph'].some((x) => x['@type'] === 'Organization'), q + ': datos para Google (JSON-LD) válidos');
    const malos = [];
    html.replace(/(?:href|src)="([^"]+)"/g, (m, h) => {
      if (/^(https?:|mailto:|#|data:)/.test(h)) return m;
      if (!existe(h)) malos.push(h);
      return m;
    });
    ok(!malos.length, q + ': enlaces internos válidos' + (malos.length ? ' · rotos: ' + malos.join(', ') : ''));
    ok(!/(?![\u00a9\u00ae\u2122])\p{Extended_Pictographic}/u.test(html.replace(/<script[\s\S]*?<\/script>/g, '')), q + ': sin emojis');
  }

  const inicio = fs.readFileSync(path.join(salida, 'index.html'), 'utf8');
  ok(/"@type":"FAQPage"/.test(inicio) && /"@type":"SoftwareApplication"/.test(inicio), base + ': Inicio lleva preguntas y la ficha de la app para Google');
  ok(!/gratis|sin límites/i.test(inicio), base + ': Inicio no promete «gratis» ni «sin límites»');
  const sm = fs.readFileSync(path.join(salida, 'sitemap.xml'), 'utf8');
  ok(sm.includes(S.url + '/descargar/') && !sm.includes('404'), base + ': el sitemap lleva Descargar y no la 404');
  const aviso = fs.readFileSync(path.join(salida, 'legal/aviso-legal/index.html'), 'utf8');
  ok(aviso.includes(S.correo), base + ': el aviso legal lleva el correo de contacto');
  ok(aviso.includes('PalomApp Studios') && aviso.includes('Madrid') && !/\[|NIF/.test(aviso.replace(/<script[\s\S]*?<\/script>/g, '')), base + ': el aviso legal lleva el titular, sin huecos ni NIF');
  fs.rmSync(salida, { recursive: true, force: true });
}

// La versión en inglés (/en/): todo traducido, páginas hermanas con hreflang, selector de idioma y sin español colado.
{
  const salida = fs.mkdtempSync(path.join(os.tmpdir(), 'web-en-'));
  const r = construir({ salida, base: '/', silencio: true });
  ok(r.faltan.length === 0, 'inglés: ningún texto sin traducir' + (r.faltan.length ? ' · faltan: ' + r.faltan.slice(0, 5).join(' | ') : ''));
  ok(r.paginasEn.length >= 25, 'inglés: se montan las páginas principales (' + r.paginasEn.length + ')');
  const SOLO_ES = /^\/(legal\/|accesibilidad\/|novedades\/)/;
  ok(!r.paginasEn.some((p) => SOLO_ES.test(p.ruta)), 'inglés: las legales y Novedades siguen solo en español (enlazadas con «(Spanish)»)');
  for (const pg of r.paginasEn) {
    const html = fs.readFileSync(path.join(salida, pg.archivo), 'utf8'), q = 'en ' + pg.archivo;
    ok(/<html lang="en"/.test(html), q + ': idioma en');
    ok(!/[áéíóúñ¿¡]/.test(html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<a class="idioma"[^>]*>[^<]*<\/a>/g, '').replace(/Lavapiés|Lucía|El Niño/g, '')), q + ': sin español colado');
    ok(!/<!--\/?en-->/.test(html), q + ': sin marcas internas');
    ok((html.match(/<h1[\s>]/g) || []).length === 1, q + ': un solo h1');
    ok(/class="idioma"[^>]*hreflang="es"/.test(html), q + ': selector de idioma hacia el español');
    if (!pg.noindex) {
      ok(/<link rel="canonical" href="https:\/\/www\.palomapp\.es\/en\//.test(html), q + ': canónica en /en/');
      ok(/hreflang="en" href="https:\/\/www\.palomapp\.es\/en\//.test(html) && /hreflang="es" href="https:\/\/www\.palomapp\.es\/(?!en\/)/.test(html) && /hreflang="x-default"/.test(html), q + ': hreflang es / en / x-default');
    }
    const roto = [...html.matchAll(/(?:href|src)="(\/[^"#?\/][^"#?]*)/g)].map((m) => m[1]).filter((h) => { if (h.startsWith('/_vercel/')) return false; const f = path.join(salida, h.slice(1)); return !(fs.existsSync(f) && fs.statSync(f).isFile()) && !fs.existsSync(path.join(f, 'index.html')) && !fs.existsSync(path.join(RAIZ, h.slice(1))); });
    ok(!roto.length, q + ': enlaces internos válidos' + (roto.length ? ' · rotos: ' + roto.slice(0, 4).join(', ') : ''));
  }
  const sm = fs.readFileSync(path.join(salida, 'sitemap.xml'), 'utf8');
  ok(sm.includes('/en/features/together/') && sm.includes('hreflang="en"'), 'inglés: el sitemap lleva las páginas en inglés con sus hermanas');
  ok(fs.existsSync(path.join(salida, 'en', 'blog', 'rss.xml')) && fs.existsSync(path.join(salida, 'en', 'llms.txt')), 'inglés: RSS y llms.txt');
  const es = fs.readFileSync(path.join(salida, 'funciones', 'juntos', 'index.html'), 'utf8');
  ok(/hreflang="en" href="https:\/\/www\.palomapp\.es\/en\/features\/together\/"/.test(es) && /class="idioma"[^>]*hreflang="en"/.test(es), 'español: Juntos apunta a su hermana en inglés');
  const art = fs.readFileSync(path.join(salida, 'blog', 'repartir-gastos-en-pareja', 'index.html'), 'utf8');
  ok(art.includes('/en/blog/how-to-split-expenses-as-a-couple/'), 'español: cada artículo apunta a su versión en inglés');
  const calc = fs.readFileSync(path.join(salida, 'en', 'tools', 'split-the-bill', 'index.html'), 'utf8');
  ok(/value="86\.40"/.test(calc) && !calc.includes('86,40'), 'inglés: la calculadora empieza con «86.40»');
  const js = fs.readFileSync(path.join(salida, 'assets', 'web.js'), 'utf8');
  ok(/document\.documentElement\.lang === 'en'/.test(js) && /All settled/.test(js), 'web.js: textos y números según el idioma de la página');
  fs.rmSync(salida, { recursive: true, force: true });
}

// La web que se sube (web/) está al día con sus fuentes (web-src/): si cambias algo, monta con «node web-src/construir.js».
{
  const fresca = fs.mkdtempSync(path.join(os.tmpdir(), 'web-fresca-'));
  construir({ salida: fresca, base: '/' });
  // Lo subido a la raíz tiene que ser exactamente lo que monta web-src (y la lista generado.json, que es lo único que se borra al montar).
  const lista = (d, r = '') => fs.readdirSync(path.join(d, r), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? lista(d, path.join(r, e.name)) : [path.join(r, e.name)])).sort();
  const a = lista(fresca), b = JSON.parse(fs.readFileSync(path.join(RAIZ, 'web-src', 'generado.json'), 'utf8'));
  const distintos = a.filter((f) => !b.includes(f) || !fs.existsSync(path.join(RAIZ, f)) || !fs.readFileSync(path.join(fresca, f)).equals(fs.readFileSync(path.join(RAIZ, f)))).concat(b.filter((f) => !a.includes(f)));
  ok(!distintos.length, 'la web de la raíz está al día con web-src/' + (distintos.length ? ' · distintos: ' + distintos.slice(0, 8).join(', ') : ''));
  const pi = fs.readFileSync(path.join(fresca, 'index.html'), 'utf8');
  ok(pi.includes('<link rel="canonical" href="https://www.palomapp.es/">') && pi.includes('href="/descargar/"') && pi.includes('href="/privacidad/"') && !pi.includes('/web/'), 'la web vive en la raíz y enlaza su página de privacidad');
  ok(/Sitemap: https:\/\/www\.palomapp\.es\/sitemap\.xml/.test(fs.readFileSync(path.join(RAIZ, 'robots.txt'), 'utf8')), 'robots.txt de la raíz apunta al sitemap de la web y no bloquea la app');
  ok(!/Disallow: \/\s*$/m.test(fs.readFileSync(path.join(RAIZ, 'robots.txt'), 'utf8')), 'robots.txt no bloquea todo');
  fs.rmSync(fresca, { recursive: true, force: true });
}

// La web no toca la app: la dirección de la app sigue siendo la de hoy hasta que el dueño decida el enrutado.
ok(/const APP_URL = 'https:\/\/www\.palomapp\.es\/app'/.test(fs.readFileSync(path.join(RAIZ, 'app.js'), 'utf8')), 'APP_URL de la app es /app');
ok(S.appUrl === 'https://www.palomapp.es/app', 'la web abre la app en /app');
// Redirecciones y rewrites (vercel.json): lo publicado antes sigue funcionando.
const VJ = JSON.parse(fs.readFileSync(path.join(RAIZ, 'vercel.json'), 'utf8')), red = (s) => VJ.redirects.filter((x) => x.source === s);
ok(red('/web/:path*').some((x) => x.destination === '/:path*' && x.permanent), '/web/… redirige (308) a la misma ruta en la raíz');
ok(red('/').some((x) => x.has && x.has[0].key === 'unirse' && /^\/app\?unirse=/.test(x.destination)) && red('/').some((x) => x.has && x.has[0].key === 'soy' && /^\/app\?soy=/.test(x.destination)), 'las invitaciones /?unirse= y /?soy= siguen abriendo la app');
ok(VJ.rewrites.some((x) => x.source === '/app' && x.destination === '/app.html') && !VJ.rewrites.some((x) => /:path\*/.test(x.source)), '/app es la app; las páginas de la web son archivos de la raíz (sin rewrite general)');
ok(fs.existsSync(path.join(RAIZ, 'index.html')) && fs.existsSync(path.join(RAIZ, 'descargar', 'index.html')) && /Descargar/.test(fs.readFileSync(path.join(RAIZ, 'descargar', 'index.html'), 'utf8')), '/ y /descargar/ son páginas de la web');
ok(fs.existsSync(path.join(RAIZ, 'app.html')) && !/id="app"|app\.js/.test(fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8')), 'el index.html de la raíz es la web, no la app (la app es app.html)');
const ah = fs.readFileSync(path.join(RAIZ, 'app.html'), 'utf8');
ok(/name="robots" content="noindex"/.test(ah) && !/rel="canonical"/.test(ah), 'la app no se indexa');
const home = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
ok(/location\.replace\('\/app'\+q\+h\)/.test(home) && /access_token/.test(home), 'la portada manda a /app los correos antiguos de confirmar cuenta o contraseña');
ok(/se ha ido volando/.test(fs.readFileSync(path.join(RAIZ, '404.html'), 'utf8')), 'hay 404.html propia en la raíz');
const man = fs.readFileSync(path.join(RAIZ, 'movil', 'android', 'app', 'src', 'main', 'AndroidManifest.xml'), 'utf8');
ok(/android:path="\/"/.test(man) && /android:pathPrefix="\/app"/.test(man), 'Android abre la app solo con /app y con la raíz exacta (invitaciones antiguas)');

// Portada viva: teclado que se toca, panel de color interactivo, gráficos que se animan y redes a la vista
const inicioHtml = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
ok(/data-tec/.test(inicioHtml) && /class="ap-k"/.test(inicioHtml) && /data-guardar/.test(inicioHtml), 'el teclado de «Apunta en tres segundos» tiene botones de verdad');
ok(/data-apuntar/.test(inicioHtml) && /data-gv="lis"/.test(inicioHtml) && /data-gv="cal"/.test(inicioHtml), 'el panel de «Elige tu color» se puede tocar');
ok(/class="redes-ic hero-redes"/.test(inicioHtml) && /instagram\.com/.test(inicioHtml), 'las redes salen arriba, junto a los botones de descarga');
const cssWeb = fs.readFileSync(path.join(RAIZ, 'assets', 'estilo.css'), 'utf8');
ok(/\.movil-hero \.ap-nueva > \.ap-fila \{ padding-top: 0/.test(cssWeb), 'la fila nueva de la portada no deja un trozo a la vista antes de caer el aviso');
ok(/\.hist-esc \{[^}]*pointer-events: none/.test(cssWeb), 'las pantallas del móvil que no se ven no tapan los botones');

console.log(fails ? fails + ' fallos' : 'Todo bien');
process.exit(fails ? 1 : 0);
