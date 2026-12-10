// Calculadoras de la web (docs/64): la lotería compartida hace bien las cuentas (Hacienda 20 % de lo que pasa de 40.000 € por décimo,
// sin perder céntimos), el navegador da lo mismo que calc-cuentas.js, el enlace con los números se lee al abrirlo, y los vídeos de redes
// salen en la portada, en los artículos y con sus datos para Google, sin reproductores de fuera.
const fs = require('fs'), path = require('path'), os = require('os');
const { JSDOM } = require('jsdom');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const RAIZ = path.join(__dirname, '..');
const C = require(path.join(RAIZ, 'web-src', 'calc-cuentas.js'));

// --- Cuentas ---
let r = C.loteria({ premio: 400000, decimos: 1, partes: [1, 1, 1, 1] });
ok(r.hacienda === 72000 && r.neto === 328000 && r.cada.every((x) => x === 82000), 'Gordo entre 4: Hacienda 72.000 €, 82.000 € cada uno');
r = C.loteria({ premio: 125000, decimos: 1, partes: [1] });
ok(r.hacienda === 17000 && r.neto === 108000, 'segundo premio: Hacienda 17.000 €, quedan 108.000 €');
r = C.loteria({ premio: 50000, decimos: 1, partes: [1] });
ok(r.hacienda === 2000 && r.neto === 48000, 'tercer premio: Hacienda 2.000 €');
r = C.loteria({ premio: 40000, decimos: 1, partes: [1] });
ok(r.hacienda === 0, '40.000 € justos no pagan');
r = C.loteria({ premio: 200000, decimos: 1, partes: [1] });
ok(r.hacienda === 32000 && r.neto === 168000, 'El Niño, primer premio: Hacienda 32.000 €');
r = C.loteria({ premio: 400000, decimos: 1, partes: [10, 5, 5] });
ok(r.cada.join() === '164000,82000,82000', 'cada uno distinto: 50 % / 25 % / 25 %');
r = C.loteria({ premio: 100, decimos: 1, partes: [1, 1, 1] });
ok(Math.round(r.cada.reduce((a, b) => a + b, 0) * 100) === 10000 && r.cada.join() === '33.34,33.33,33.33', 'pedrea entre 3: no se pierde ningún céntimo');
r = C.loteria({ premio: 400000, decimos: 3, partes: [1, 1] });
ok(r.hacienda === 216000 && r.neto === 984000, 'tres décimos: Hacienda por cada décimo');

const cand = (e) => C.candidatas(e);
ok(C.COMPRAS.length >= 30, 'hay al menos 30 cosas que comprar (' + C.COMPRAS.length + ')');
ok(C.COMPRAS.every((x, i, a) => i === 0 || a[i - 1][3] <= x[3]) && new Set(C.COMPRAS.map((x) => x[0])).size === C.COMPRAS.length, 'las cosas van ordenadas por precio y sin repetir');
ok(['gta', 'ida', 'telaviv', 'getafe', 'cayenne', 'yate', 'velero'].every((k) => C.COMPRAS.some((x) => x[0] === k)), 'están el GTA VI, los viajes a Tel Aviv, el Getafe–Leganés, el Cayenne y los barcos');
ok(cand(82000).includes('tesla') && !cand(82000).includes('cayenne') && !cand(82000).includes('cafe'), '82.000 €: algo que te dé, ni más caro ni de calderilla');
ok(cand(100).join() === 'menu,decimo,getafe,gta', 'con 100 €: de un menú a un GTA VI');
ok(cand(1).length === 0 && cand(1.6).join() === 'cafe', 'con 1 € no hay nada; con 1,60 €, un café');
ok(C.SORTEOS.navidad.fecha === '2026-12-22' && C.SORTEOS.nino.fecha === '2027-01-06', 'fechas de los sorteos');

// --- La página en el navegador ---
const construir = require(path.join(RAIZ, 'web-src', 'construir.js'));
const salida = fs.mkdtempSync(path.join(os.tmpdir(), 'web-calc-'));
construir({ salida, base: '/web/', silencio: true });
const html = fs.readFileSync(path.join(salida, 'herramientas/loteria-compartida/index.html'), 'utf8');
const js = fs.readFileSync(path.join(salida, 'assets/web.js'), 'utf8');
function abrir(busqueda) {
  const dom = new JSDOM(html.replace(/<script[^>]*src=[^>]*><\/script>/g, ''), { url: 'https://www.palomapp.es/web/herramientas/loteria-compartida/' + (busqueda || ''), runScripts: 'outside-only', pretendToBeVisual: true });
  dom.window.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {} });
  dom.window.eval(js);
  return dom.window;
}
const num = (t) => parseFloat(t.replace(/[^\d,]/g, '').replace(',', '.'));
let w = abrir(), d = w.document;
const res = () => d.querySelector('[data-res]').textContent;
ok(num(res()) === 82000, 'de entrada: Gordo, 1 décimo, 4 personas → 82.000 € (' + res() + ')');
ok(d.querySelector('[data-compra]').hidden && !d.querySelector('[data-compra-btn]').hidden, 'el botón «¿Qué me compro con esto?» sale y la tarjeta espera a que lo pulses');
d.querySelector('[data-compra-btn]').click();
ok(!d.querySelector('[data-compra]').hidden && /Con tus 82\.000 € te compras/.test(d.querySelector('[data-compra-intro]').textContent) && d.querySelector('[data-compra-nombre]').textContent.length > 3, 'al pulsarlo sale UNA cosa (' + d.querySelector('[data-compra-nombre]').textContent + ')');
ok(d.querySelector('[data-compra-tile] img.ct-main') && /palomapp\.es/.test(d.querySelector('.comp-gratis').textContent) && /PalomApp es gratis/.test(d.querySelector('.comp-gratis').textContent) && d.querySelector('.comp-gratis svg') && d.querySelector('.comp-gratis a[href]'), 'con dibujo, el logo, «PalomApp es gratis» y el enlace');
ok(fs.existsSync(path.join(salida, 'assets/compras', d.querySelector('img.ct-main').getAttribute('src').split('/').pop())) && fs.existsSync(path.join(salida, 'assets/compras/LICENSE')), 'el dibujo y la licencia existen en la web montada');
ok(C.COMPRAS.every((x) => fs.existsSync(path.join(RAIZ, 'web-src/img/compras', x[4] + '.svg')) && (!x[7] || fs.existsSync(path.join(RAIZ, 'web-src/img/compras', x[7] + '.svg')))), 'todas las cosas tienen su dibujo');
ok(/<details class="calc-info">/.test(html) && /Hacienda retiene|Lo que retiene Hacienda/.test(html) && !/<details class="calc-info" open/.test(html), 'el texto largo está plegado pero dentro del HTML');
const nom1 = d.querySelector('[data-compra-nombre]').textContent;
let distintas = false; for (let i = 0; i < 6; i++) { d.querySelector('[data-compra-otra]').click(); if (d.querySelector('[data-compra-nombre]').textContent !== nom1) distintas = true; }
ok(distintas, '«Otra cosa» cambia de cosa');
ok(/\d{2}-\d{2}|dic|enero/i.test(d.querySelector('[data-sorteo-fecha]').textContent) && d.querySelectorAll('[data-sorteo-fecha] [data-falta]')[0].textContent.length > 3, 'las fechas de los sorteos salen con los días que faltan');
d.querySelector('[data-menos]').click();
ok(Math.abs(num(res()) - C.loteria({ premio: 400000, decimos: 1, partes: [1, 1, 1] }).cada[2]) < 0.001, 'entre 3 da lo mismo que calc-cuentas.js (' + res() + ')');
ok(/1 céntimo más/.test(d.querySelector('[data-detalle]').textContent), 'avisa de quién cobra un céntimo más');
d.querySelector('[data-dec-mas]').click();
ok(/2 décimos/.test(d.querySelector('[data-detalle]').textContent) && /144\.000/.test(d.querySelector('[data-detalle]').textContent), 'con 2 décimos, Hacienda se dobla');
const sel = d.querySelector('[data-premio]');
sel.value = 'cuarto'; sel.dispatchEvent(new w.Event('change'));
ok(/Sin impuestos/.test(d.querySelector('[data-detalle]').textContent), 'el cuarto premio no paga');
d.querySelector('[data-sorteo="nino"]').click();
ok([...sel.options].some((o) => o.value === 'primero') && !([...sel.options].some((o) => o.value === 'gordo')), 'El Niño cambia la lista de premios');
d.querySelector('[data-modo="distinto"]').click();
ok(!d.querySelector('[data-distinto]').hidden && d.querySelectorAll('[data-filas] li').length === 3, 'cada uno distinto: 3 personas para empezar');
ok(d.querySelectorAll('[data-reparto] li').length === 3, 'el resultado lista a cada persona');
const eur0 = d.querySelector('[data-eur="0"]'); eur0.value = '5'; eur0.dispatchEvent(new w.Event('input', { bubbles: true }));
ok(/33,3 %/.test(d.querySelector('[data-reparto]').textContent), 'al cambiar lo que puso uno, cambian los porcentajes');
d.querySelector('[data-anadir]').click();
ok(d.querySelectorAll('[data-filas] li').length === 4, 'añadir persona');
d.querySelector('[data-quitar="3"]').click();
ok(d.querySelectorAll('[data-filas] li').length === 3, 'quitar persona');
ok(/[?&]m=d/.test(w.location.search) && /[?&]s=nino/.test(w.location.search), 'el enlace lleva los números (' + w.location.search + ')');
const wa = decodeURIComponent(d.querySelector('[data-wa]').href);
ok(/te compras|se compra/.test(wa) && !/<b>/.test(wa) && /PalomApp es gratis/.test(wa), 'WhatsApp lleva lo que te compras, «PalomApp es gratis» y sin etiquetas');
ok(/^https:\/\/wa\.me\/\?text=/.test(d.querySelector('[data-wa]').href) && /loteria-compartida\/\?s=nino/.test(wa), 'WhatsApp lleva el texto y el enlace con los números');
// Abrir un enlace compartido.
w = abrir('?s=navidad&p=gordo&d=1&m=d&g=' + encodeURIComponent('Eva:15,Leo:5')); d = w.document;
ok(d.querySelectorAll('[data-filas] li').length === 2 && /Eva/.test(d.querySelector('[data-reparto]').textContent) && /246\.000/.test(d.querySelector('[data-reparto]').textContent), 'un enlace compartido abre con sus números (Eva 75 % → 246.000 €)');
w = abrir('?g=' + encodeURIComponent('<img src=x onerror=alert(1)>:10')); d = w.document;
ok(!d.querySelector('[data-filas] img') && !/<img/.test(d.querySelector('[data-filas]').innerHTML), 'los nombres del enlace no meten HTML');

// --- Vídeos de redes ---
const inicio = fs.readFileSync(path.join(salida, 'index.html'), 'utf8');
ok((inicio.match(/data-rv="/g) || []).length === 5 && /id="redes"/.test(inicio), 'la portada tiene la cuadrícula con los 5 vídeos');
ok(!/instagram\.com\/embed|tiktok\.com\/embed|youtube\.com\/embed|<iframe/.test(inicio), 'sin reproductores de fuera (sin cookies)');
ok(!/<video/.test(inicio) && (inicio.match(/loading="lazy"/g) || []).length >= 5, 'los vídeos no se descargan hasta que se pulsan y las portadas se cargan al acercarse');
for (const v of require(path.join(RAIZ, 'web-src', 'videos.js')).VIDEOS) ok(fs.existsSync(path.join(salida, 'assets/videos', v.id + '.mp4')) && fs.existsSync(path.join(salida, 'assets/videos', v.id + '.jpg')), 'existe el vídeo y su póster: ' + v.id);
const art = fs.readFileSync(path.join(salida, 'blog/loteria-navidad-compartida/index.html'), 'utf8');
ok(/data-rv="/.test(art) && /"@type":"VideoObject"/.test(art), 'el artículo de la lotería lleva su vídeo y sus datos para Google');
ok(/class="calc-ficha art-calc" href="\/web\/herramientas\/loteria-compartida\/"/.test(art), 'el artículo enlaza la calculadora arriba');
ok(/data-rv="/.test(html) && /"@type":"VideoObject"/.test(html), 'la calculadora de la lotería lleva vídeo');
// Al pulsar la portada sale el vídeo.
{ const dw = new JSDOM(inicio.replace(/<script[^>]*src=[^>]*><\/script>/g, ''), { url: 'https://www.palomapp.es/web/', runScripts: 'outside-only', pretendToBeVisual: true });
  dw.window.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {} });
  dw.window.IntersectionObserver = function () { return { observe() {}, unobserve() {}, disconnect() {} }; };
  dw.window.HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
  dw.window.HTMLMediaElement.prototype.pause = function () {};
  dw.window.eval(js);
  dw.window.document.querySelector('[data-rv]').click();
  const vv = dw.window.document.querySelector('#redes video');
  ok(vv && /\/web\/assets\/videos\/.+\.mp4$/.test(vv.getAttribute('src')) && vv.controls, 'al pulsar la portada se pone el vídeo en su sitio'); }
const pareja = fs.readFileSync(path.join(salida, 'blog/repartir-gastos-en-pareja/index.html'), 'utf8');
ok(/casi-lo-dejamos\.mp4/.test(pareja), 'un artículo de pareja lleva «Casi lo dejamos»');
const en = fs.readFileSync(path.join(salida, 'en/index.html'), 'utf8');
ok(!/data-rv=/.test(en), 'en inglés no salen (los vídeos están en español)');
const hub = fs.readFileSync(path.join(salida, 'herramientas/index.html'), 'utf8');
ok(/"@type":"ItemList"/.test(hub) && (hub.match(/class="calc-ficha"/g) || []).length === 3, 'la página de calculadoras las reúne con su lista para Google');
ok(/"sameAs":\["https:\/\/www\.instagram\.com/.test(inicio), 'la organización lleva sus redes (sameAs)');

fs.rmSync(salida, { recursive: true, force: true });
process.exit(fails ? 1 : 0);
