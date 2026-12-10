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

ok(C.daPara(82000).map((x) => x[0]).join() === 'coche,telaviv,gta' && C.daPara(82000)[1][1] === 91, '«te da para»: 82.000 € → coches, 91 viajes a Tel Aviv, GTA VI');
ok(C.daPara(20).map((x) => x[0]).join() === 'decimo,cafe' && C.daPara(100).map((x) => x[0]).join() === 'gta,decimo,cafe', '«te da para» con el reintegro y la pedrea');
ok(C.daPara(0.5).length === 0, '«te da para» no sale con nada');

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
ok(/Con tus 82\.000 € te da para <b>3<\/b> coches nuevos, <b>91<\/b> viajes a Tel Aviv o <b>1025<\/b> GTA VI\./.test(d.querySelector('[data-dapara-txt]').innerHTML), 'la calculadora dice lo que te da (' + d.querySelector('[data-dapara-txt]').textContent + ')');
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
ok(/te da para/.test(wa) && !/<b>/.test(wa), 'WhatsApp lleva «te da para» sin etiquetas');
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
