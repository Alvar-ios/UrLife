// Herramientas sin cuenta (docs/56 §1). «Dividir una cuenta» funciona solo en tu navegador: no guarda ni envía nada.
// «Gasolina de un viaje» (29/11/2026): km y consumo a mano; el precio del día de tu provincia se lee de la tabla pública
// precios_carburante SI la base de datos permite leerla sin sesión (migración propuesta, ver supabase/migrations/2026-11-29_precios_carburante_publico.sql);
// si no, sale un precio orientativo y se puede escribir el propio. La dirección y la clave pública de Supabase se leen en el navegador de
// /config.js (el mismo que usa la app): aquí no se escribe ninguna clave.
const fs = require('fs'), path = require('path');
const { ic, u, esc, migas, MIGAS, idioma } = require('../plantilla.js');
const { faqHtml, faqLd, bandaDescarga } = require('./funciones.js');

const FAQ = [
  ['¿Cómo se divide una cuenta entre varias personas?', 'Se suma la propina al total, si la hay, y se divide entre el número de personas. Si no sale exacto, algunas personas pagan un céntimo más para que la suma cuadre con el total.'],
  ['¿Se guarda lo que escribo?', 'No. La cuenta se hace en tu navegador: no se guarda ni se envía a ningún sitio.'],
  ['¿Y si cada uno ha pedido cosas distintas?', 'Para repartir por artículos o llevar la cuenta entre varios gastos, usa Juntos en la app: haces una foto al ticket y cada uno marca lo suyo.'],
];
const HUB = () => (idioma() === 'en' ? [] : [['Calculadoras', '/herramientas/']]);
const mig = [['Inicio', '/'], ['Herramientas', '/herramientas/dividir-cuenta/'], ['Dividir una cuenta', '/herramientas/dividir-cuenta/']];

// Provincias y combustibles: los mismos de la calculadora de la app (app.js), para que salgan los mismos números.
const PROVINCIAS = (() => {
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'app.js'), 'utf8');
  const i = src.indexOf('const PROVINCIAS = ['), f = src.indexOf('];', i);
  return new Function('return ' + src.slice(i + 'const PROVINCIAS = '.length, f + 1))().sort((a, b) => a[1].localeCompare(b[1], 'es'));
})();
// [clave de la tabla, nombre, precio orientativo €/l, consumo típico l/100 km]
const COMBUSTIBLES = [['goA', 'Gasóleo (diésel)', 1.90, 5.5], ['g95', 'Gasolina 95', 1.70, 6.5], ['g98', 'Gasolina 98', 1.85, 6.5], ['glp', 'Autogás (GLP)', 1.00, 8.5]];
const FAQ_G = [
  ['¿Cómo se calcula lo que cuesta la gasolina de un viaje?', 'Se multiplican los kilómetros por el consumo del coche y se divide entre 100: eso son los litros. Los litros por el precio del litro dan el coste. Por ejemplo, 620 km con un coche que gasta 6 litros cada 100 km son 37,2 litros; a 1,70 € el litro salen unos 63,24 €.'],
  ['¿De dónde sale el consumo de mi coche?', 'De la ficha del coche o, mejor, de tu ordenador de a bordo. Si no lo sabes, la calculadora pone uno típico para cada combustible. Cámbialo por el tuyo y el resultado se ajusta al momento.'],
  ['¿De dónde sale el precio del litro?', 'Es una media orientativa. Cuando está disponible el precio del día de tu provincia (lo publica el Ministerio cada día), se usa ese y lo ves indicado justo debajo del precio. Siempre puedes escribir el que has visto en tu gasolinera.'],
  ['¿Incluye peajes, parking o el desgaste del coche?', 'No. Solo cuenta el combustible. Los peajes y el parking, súmalos a mano al total antes de repartir.'],
  ['¿Y si vamos varios en el coche?', 'Pon cuántos vais y verás lo que toca a cada uno. Para llevar la cuenta de todo el viaje entre amigos, con quién pagó qué, usa Juntos en la app.'],
  ['¿Se guarda lo que escribo?', 'No. Los kilómetros, el consumo y el resto se quedan en tu navegador. Solo se consulta el precio del día de tu provincia, y esa consulta no lleva nada tuyo.'],
];

const dividir = {
  ruta: '/herramientas/dividir-cuenta/', titulo: 'Dividir una cuenta entre amigos: calculadora gratis', clase: 'p-fn',
  descripcion: 'Calcula al momento cuánto paga cada uno de una cuenta de restaurante, con propina y sin descuadres de céntimos. Gratis y sin registrarte.',
  schema: [MIGAS(mig.slice(0, 1).concat(HUB(), [mig[2]])), faqLd(FAQ), { '@type': 'WebApplication', name: 'Dividir una cuenta', applicationCategory: 'FinanceApplication', operatingSystem: 'Cualquiera con navegador', offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' } }],
  cuerpo: () => `<div class="env pag">
  ${migas([mig[0]].concat(HUB(), [mig[2]]))}
  <header class="pag-cab"><p class="eti entra">${ic('receipt')}Herramienta gratis</p><h1 class="entra" style="--d:1">Dividir una cuenta</h1><p class="pag-sub entra" style="--d:2">Escribe el total y cuántos sois. Al céntimo, con propina si queréis, y sin registrarte.</p></header>
  <section class="calc entra" style="--d:3" data-dividir aria-label="Calculadora">
    <div class="calc-campos">
      <label class="calc-total"><span>Total de la cuenta</span><span class="calc-imp"><input type="text" inputmode="decimal" autocomplete="off" value="86,40" data-total aria-describedby="calc-res"><b>€</b></span></label>
      <div class="calc-fila"><span id="t-pers">Personas</span>
        <div class="calc-paso" role="group" aria-labelledby="t-pers"><button type="button" data-menos aria-label="Una persona menos">−</button><output data-pers aria-live="polite">4</output><button type="button" data-mas aria-label="Una persona más">+</button></div></div>
      <div class="calc-fila"><span id="t-prop">Propina</span>
        <div class="calc-seg" role="group" aria-labelledby="t-prop">${[0, 5, 10, 15].map((p) => `<button type="button" data-prop="${p}" aria-pressed="${p === 0}">${p ? p + ' %' : 'Sin'}</button>`).join('')}</div></div>
    </div>
    <div class="calc-res" id="calc-res" aria-live="polite">
      <small>Cada uno paga</small>
      <b data-cada>21,60 €</b>
      <p data-detalle>Total 86,40 €</p>
      <a class="btn btn-claro" data-wa href="#" rel="noopener">${ic('send')}Mandarlo por WhatsApp</a>
    </div>
  </section>
  <section class="fn-b calc-app rev">
    <div class="fn-b-txt"><h2>¿Cada uno pidió una cosa?</h2><p>En la app, haz una foto al ticket y cada uno marca lo suyo. Y si pagáis a menudo juntos, Juntos lleva la cuenta de quién debe a quién.</p><a class="enlace" href="${u('/funciones/juntos/')}">Ver Juntos${ic('chevR')}</a></div>
  </section>
  ${faqHtml(FAQ)}
  ${bandaDescarga()}
</div>`,
};

const gasolina = {
  ruta: '/herramientas/gasolina/', titulo: 'Gasolina de un viaje: calculadora de lo que cuesta', clase: 'p-fn',
  descripcion: 'Calcula cuánto cuesta la gasolina o el diésel de un viaje en coche, con tu consumo y el precio del litro, y cuánto toca a cada uno. Gratis y sin registrarte.',
  schema: [MIGAS([['Inicio', '/']].concat(HUB(), [['Gasolina de un viaje', '/herramientas/gasolina/']])), faqLd(FAQ_G), { '@type': 'WebApplication', name: 'Gasolina de un viaje', applicationCategory: 'FinanceApplication', operatingSystem: 'Cualquiera con navegador', offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' } }],
  cuerpo: () => `<div class="env pag">
  ${migas([['Inicio', '/']].concat(HUB(), [['Gasolina de un viaje', '/herramientas/gasolina/']]))}
  <header class="pag-cab"><p class="eti entra">${ic('car')}Herramienta gratis</p><h1 class="entra" style="--d:1">Gasolina de un viaje</h1><p class="pag-sub entra" style="--d:2">Pon los kilómetros y el consumo de tu coche. Te decimos cuánto cuesta el combustible y cuánto toca a cada uno.</p></header>
  <section class="calc entra" style="--d:3" data-gasolina data-combustibles="${esc(JSON.stringify(COMBUSTIBLES))}" aria-label="Calculadora">
    <div class="calc-campos">
      <label class="calc-total"><span>Kilómetros del trayecto</span><span class="calc-imp"><input type="text" inputmode="decimal" autocomplete="off" value="312" data-km aria-describedby="gas-res"><b>km</b></span></label>
      <div class="calc-fila"><span id="g-vuelta">Trayecto</span>
        <div class="calc-seg" role="group" aria-labelledby="g-vuelta"><button type="button" data-vuelta="0" aria-pressed="true">Solo ida</button><button type="button" data-vuelta="1" aria-pressed="false">Ida y vuelta</button></div></div>
      <label class="calc-fila"><span>Combustible</span><select class="calc-sel" data-comb>${COMBUSTIBLES.map(([k, n]) => `<option value="${k}"${k === 'g95' ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="calc-fila"><span>Consumo del coche</span><span class="calc-num"><input type="text" inputmode="decimal" autocomplete="off" value="6,5" data-cons aria-label="Litros cada 100 kilómetros"><b>l/100 km</b></span></label>
      <label class="calc-fila"><span>Tu provincia</span><select class="calc-sel" data-prov><option value="ES">Toda España</option>${PROVINCIAS.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></label>
      <div class="calc-fila calc-precio"><label for="g-precio">Precio del litro</label><span class="calc-num"><input id="g-precio" type="text" inputmode="decimal" autocomplete="off" value="1,70" data-precio><b>€/l</b></span><small data-precio-nota>Precio orientativo</small></div>
      <div class="calc-fila"><span id="g-pers">Personas en el coche</span>
        <div class="calc-paso" role="group" aria-labelledby="g-pers"><button type="button" data-menos aria-label="Una persona menos">−</button><output data-pers aria-live="polite">1</output><button type="button" data-mas aria-label="Una persona más">+</button></div></div>
    </div>
    <div class="calc-res" id="gas-res" aria-live="polite">
      <small>El combustible cuesta unos</small>
      <b data-coste>34,48 €</b>
      <p data-detalle>312 km · 20,3 litros · 1,700 €/l</p>
      <p data-cada hidden></p>
      <a class="btn btn-claro" data-wa href="#" rel="noopener">${ic('send')}Mandarlo por WhatsApp</a>
    </div>
  </section>
  <section class="fn-b calc-app rev">
    <div class="fn-b-txt"><h2>Calcula de un sitio a otro, con el precio de tu provincia</h2><p>En la app, el botón + tiene «Trayecto»: pones de dónde a dónde vais, calcula los kilómetros por carretera y apunta el gasto o lo reparte con quien viaja. Para llevar toda la cuenta del viaje, usa Juntos.</p><a class="enlace" href="${u('/funciones/juntos/')}">Ver Juntos${ic('chevR')}</a></div>
  </section>
  <section class="sec-s" aria-labelledby="t-como">
    <header class="sec-cab rev"><p class="eti">Cómo se calcula</p><h2 id="t-como">Litros por precio, nada más</h2></header>
    <div class="prosa rev"><p><b>Litros</b> = kilómetros × consumo ÷ 100. <b>Coste</b> = litros × precio del litro. Si vais varios, el coste se divide entre las personas del coche y, si no sale exacto, a alguien le toca un céntimo más.</p><p>Es una estimación del combustible. No cuenta peajes, parking ni el desgaste del coche. Un consumo real distinto del que pongas, o un precio distinto en la gasolinera, cambian el resultado.</p></div>
  </section>
  ${faqHtml(FAQ_G)}
  ${bandaDescarga()}
</div>`,
};

module.exports = [dividir, gasolina].concat(require('./calculadoras.js'));
