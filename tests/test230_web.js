// La web que presenta PalomApp (web/, docs/56): se monta sola y cada página tiene título,
// descripción, un solo h1, datos para Google bien escritos y enlaces internos que llevan a algo.
const fs = require('fs'), path = require('path'), os = require('os');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };

const RAIZ = path.join(__dirname, '..');
const construir = require(path.join(RAIZ, 'web', 'construir.js'));
const S = require(path.join(RAIZ, 'web', 'sitio.js'));

for (const base of ['/', '/prueba-web/']) {
  const salida = fs.mkdtempSync(path.join(os.tmpdir(), 'web-test-'));
  const r = construir({ salida, base });
  ok(r.paginas.length >= 7, base + ': se montan al menos 7 páginas (' + r.paginas.length + ')');
  for (const f of ['sitemap.xml', 'robots.txt', 'llms.txt', 'assets/estilo.css', 'assets/web.js', 'assets/og.png', 'assets/qr-descargar.svg', 'assets/fuentes/bricolage-grotesque.woff2'])
    ok(fs.existsSync(path.join(salida, f)), base + ': existe ' + f);

  const existe = (href) => {
    let p = href.split('#')[0].split('?')[0];
    if (!p) return true;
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
  ok(/Disallow: \/app\//.test(fs.readFileSync(path.join(salida, 'robots.txt'), 'utf8')), base + ': robots.txt no deja indexar /app/');
  const aviso = fs.readFileSync(path.join(salida, 'legal/aviso-legal/index.html'), 'utf8');
  ok(aviso.includes(S.correo), base + ': el aviso legal lleva el correo de contacto');
  if (/^\[/.test(S.titular.nif)) ok(/class="pend"/.test(aviso), base + ': los datos del titular sin rellenar se ven marcados');
  fs.rmSync(salida, { recursive: true, force: true });
}

// La web no toca la app: la dirección de la app sigue siendo la de hoy hasta que el dueño decida el enrutado.
ok(/const APP_URL = 'https:\/\/www\.palomapp\.es\/'/.test(fs.readFileSync(path.join(RAIZ, 'app.js'), 'utf8')), 'APP_URL de la app sin cambiar');
ok(S.appUrl === 'https://www.palomapp.es/', 'la web abre la app en su dirección de hoy');

console.log(fails ? fails + ' fallos' : 'Todo bien');
process.exit(fails ? 1 : 0);
