// Herramientas sin cuenta (docs/56 §1). «Dividir una cuenta» funciona solo en tu navegador: no guarda ni envía nada.
// «Gasolina de un viaje» queda para después: los precios del día (precios_carburante) solo se leen con sesión.
const { ic, u, migas, MIGAS } = require('../plantilla.js');
const { faqHtml, faqLd, bandaDescarga } = require('./funciones.js');

const FAQ = [
  ['¿Cómo se divide una cuenta entre varias personas?', 'Se suma la propina al total, si la hay, y se divide entre el número de personas. Si no sale exacto, algunas personas pagan un céntimo más para que la suma cuadre con el total.'],
  ['¿Se guarda lo que escribo?', 'No. La cuenta se hace en tu navegador: no se guarda ni se envía a ningún sitio.'],
  ['¿Y si cada uno ha pedido cosas distintas?', 'Para repartir por artículos o llevar la cuenta entre varios gastos, usa Juntos en la app: haces una foto al ticket y cada uno marca lo suyo.'],
];
const mig = [['Inicio', '/'], ['Herramientas', '/herramientas/dividir-cuenta/'], ['Dividir una cuenta', '/herramientas/dividir-cuenta/']];

const dividir = {
  ruta: '/herramientas/dividir-cuenta/', titulo: 'Dividir una cuenta entre amigos: calculadora gratis', clase: 'p-fn',
  descripcion: 'Calcula al momento cuánto paga cada uno de una cuenta de restaurante, con propina y sin descuadres de céntimos. Gratis y sin registrarte.',
  schema: [MIGAS(mig.slice(0, 1).concat([mig[2]])), faqLd(FAQ), { '@type': 'WebApplication', name: 'Dividir una cuenta', applicationCategory: 'FinanceApplication', operatingSystem: 'Cualquiera con navegador', offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' } }],
  cuerpo: () => `<div class="env pag">
  ${migas([mig[0], mig[2]])}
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

module.exports = [dividir];
