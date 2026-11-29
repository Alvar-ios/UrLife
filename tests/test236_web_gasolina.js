// «Gasolina de un viaje», privacidad, borrar cuenta y soporte en la web (29/11/2026): la herramienta calcula bien, usa el precio del día si la
// base de datos lo da (y el orientativo si no), no escribe ninguna clave en el código, y las páginas legales con el diseño nuevo leen el texto de las de la raíz.
const fs = require('fs'), path = require('path'), os = require('os');
const { JSDOM } = require('jsdom');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const RAIZ = path.join(__dirname, '..');
const construir = require(path.join(RAIZ, 'web-src', 'construir.js'));
const S = require(path.join(RAIZ, 'web-src', 'sitio.js'));

const salida = fs.mkdtempSync(path.join(os.tmpdir(), 'web-gas-'));
construir({ salida, base: '/web/' });
const leer = (r) => fs.readFileSync(path.join(salida, r, 'index.html'), 'utf8');
const WEBJS = fs.readFileSync(path.join(salida, 'assets', 'web.js'), 'utf8');

// ---- Redes ----
ok(S.redes.instagram === 'https://www.instagram.com/Palomapp_es/' && S.redes.tiktok === 'https://www.tiktok.com/@Palomapp_es', 'redes: Palomapp_es en Instagram y TikTok');
ok(leer('').includes('instagram.com/Palomapp_es/') && !/palomapp_es\//.test(leer('')), 'el pie de la web lleva el usuario nuevo');

// ---- Páginas legales con el diseño nuevo: el texto es el de las de la raíz ----
const raiz = (f) => fs.readFileSync(path.join(RAIZ, f), 'utf8');
for (const [ruta, f, frase] of [['privacidad', 'privacidad.html', 'Avisos del banco (opcional)'], ['borrar-cuenta', 'borrar-cuenta.html', 'Qué se borra y qué se conserva'], ['soporte', 'soporte.html', 'Se me han ido los avisos del banco']]) {
  const h = leer(ruta);
  ok(fs.existsSync(path.join(RAIZ, f)) && raiz(f).includes(frase), f + ' sigue en la raíz con su texto (Google Play y la app lo enlazan)');
  ok(h.includes(frase) && (h.match(/<h1[\s>]/g) || []).length === 1 && h.includes('class="cab"'), '/' + ruta + '/ está en la web con su cabecera y el mismo texto');
}
ok(/<table>/.test(leer('privacidad')) && leer('privacidad').includes('Última actualización: 29 de noviembre de 2026'), 'privacidad: conserva la tabla de datos y la fecha');
ok(!/Última actualización/.test(leer('borrar-cuenta')), 'borrar cuenta: no inventa una fecha de actualización');
ok(leer('borrar-cuenta').includes('href="/web/privacidad/"') && !/href="privacidad\.html"/.test(leer('borrar-cuenta')), 'los enlaces de dentro apuntan a las páginas de la web');
ok(/FAQPage/.test(leer('soporte')) && leer('soporte').includes('mailto:' + S.correo), 'soporte: preguntas para Google y el correo de contacto');
const pie = leer('');
ok(pie.includes('href="/web/privacidad/"') && pie.includes('href="/web/borrar-cuenta/"') && pie.includes('href="/web/soporte/"') && pie.includes('href="/web/herramientas/gasolina/"'), 'el pie enlaza las páginas nuevas');
const sm = fs.readFileSync(path.join(salida, 'sitemap.xml'), 'utf8');
ok(['/privacidad/', '/borrar-cuenta/', '/soporte/', '/herramientas/gasolina/'].every((r) => sm.includes(S.url + r + '</loc>')), 'el mapa del sitio las incluye');

// ---- La herramienta ----
const html = leer('herramientas/gasolina');
ok(/data-gasolina/.test(html) && /WebApplication/.test(html) && /FAQPage/.test(html), 'gasolina: calculadora, datos de aplicación y preguntas para Google');
ok(!/eyJ|sb_publishable|apikey|anonKey/i.test(html) && !/eyJ|sb_publishable/.test(WEBJS), 'ninguna clave escrita en la página ni en el guion');

function montar(opc) {
  opc = opc || {};
  const dom = new JSDOM(html, { url: 'https://www.palomapp.es/web/herramientas/gasolina/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window; w.matchMedia = w.matchMedia || (() => ({ matches: false, addEventListener() {}, addListener() {} }));
  w.__pedidos = [];
  if (opc.config !== false) w.SUPABASE_CONFIG = { url: 'https://ejemplo.supabase.test', anonKey: 'clave-de-prueba' };
  w.fetch = (url, init) => { w.__pedidos.push({ url: String(url), init }); return Promise.resolve({ ok: opc.estado !== 500, json: () => Promise.resolve(opc.filas || []) }); };
  w.eval(WEBJS);
  return w;
}
const q = (w, s) => w.document.querySelector(s);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const pon = (w, s, v) => { const e = q(w, s); e.value = v; e.dispatchEvent(new w.Event('input', { bubbles: true })); };
const cambia = (w, s, v) => { const e = q(w, s); e.value = v; e.dispatchEvent(new w.Event('change', { bubbles: true })); };

(async () => {
  // Sin precio del día (la base de datos no deja leer): precio orientativo y cuenta correcta.
  let w = montar({ filas: [] }); await espera(30);
  ok(q(w, '[data-coste]').textContent.replace(/\s/g, ' ') === '34,48 €', 'por defecto: 312 km a 6,5 l/100 km y 1,70 €/l → 34,48 € (' + q(w, '[data-coste]').textContent + ')');
  ok(/Precio orientativo/.test(q(w, '[data-precio-nota]').textContent), 'sin precio del día: dice «Precio orientativo»');
  ok(w.__pedidos.length === 1 && /precios_carburante/.test(w.__pedidos[0].url) && /provincia=in\.\(ES\)/.test(w.__pedidos[0].url), 'pide solo la tabla pública de precios (España)');
  ok(w.__pedidos[0].init.headers.apikey === 'clave-de-prueba' && w.__pedidos[0].init.headers.Authorization === 'Bearer clave-de-prueba', 'la consulta lleva solo la clave pública, nada de sesión ni de lo que escribes');
  q(w, '[data-vuelta="1"]').click();
  ok(/68,95/.test(q(w, '[data-coste]').textContent) && /624 km/.test(q(w, '[data-detalle]').textContent), 'ida y vuelta duplica los km (68,95 €, 624 km)');
  pon(w, '[data-km]', '620'); pon(w, '[data-cons]', '6'); pon(w, '[data-precio]', '1,70'); q(w, '[data-vuelta="0"]').click();
  ok(/63,24/.test(q(w, '[data-coste]').textContent) && /37,2 litros/.test(q(w, '[data-detalle]').textContent), 'el ejemplo de la página: 620 km, 6 l/100 y 1,70 € → 63,24 € y 37,2 litros');
  ok(/Tu precio/.test(q(w, '[data-precio-nota]').textContent), 'si escribes tu precio, lo dice');
  q(w, '[data-mas]').click(); q(w, '[data-mas]').click();
  ok(/21,08 € cada uno/.test(q(w, '[data-cada]').textContent) && !q(w, '[data-cada]').hidden && /63%2C24/.test(q(w, '[data-wa]').href), 'entre 3 toca a 21,08 € y el WhatsApp lleva el total');
  pon(w, '[data-km]', ''); ok(q(w, '[data-wa]').hidden && /—/.test(q(w, '[data-coste]').textContent), 'sin kilómetros no hay resultado ni WhatsApp');

  // Con precio del día: se usa el de la provincia, y si falta, el de España.
  w = montar({ filas: [{ fecha: '2026-11-29', provincia: 'ES', producto: 'g95', precio: 1.699 }, { fecha: '2026-11-29', provincia: 'ES', producto: 'goA', precio: 1.899 }] }); await espera(30);
  ok(q(w, '[data-precio]').value === '1,699' && /Media en España, 29 nov/.test(q(w, '[data-precio-nota]').textContent), 'con precio del día: usa 1,699 y dice de dónde es');
  cambia(w, '[data-comb]', 'goA'); ok(q(w, '[data-precio]').value === '1,899' && q(w, '[data-cons]').value === '5,5', 'al cambiar a diésel: su precio del día y su consumo típico');
  cambia(w, '[data-comb]', 'g98'); ok(/orientativo/i.test(q(w, '[data-precio-nota]').textContent) && q(w, '[data-precio]').value === '1,85', 'gasolina 98 sin dato: vuelve al orientativo');
  cambia(w, '[data-prov]', '28'); await espera(30);
  ok(w.__pedidos.some((p) => /provincia=in\.\(28,ES\)/.test(p.url)), 'al elegir Madrid pide Madrid y España');

  // Si la base de datos no responde o no hay configuración, la herramienta sigue funcionando.
  w = montar({ estado: 500 }); await espera(30);
  ok(/34,48/.test(q(w, '[data-coste]').textContent), 'si la consulta falla, calcula igual con el orientativo');
  w = montar({ config: false }); await espera(30);
  ok(/34,48/.test(q(w, '[data-coste]').textContent) && w.__pedidos.length === 0, 'sin configuración no pide nada y calcula igual');

  fs.rmSync(salida, { recursive: true, force: true });
  console.log(fails ? fails + ' fallos' : 'Todo bien');
  process.exit(fails ? 1 : 0);
})();
