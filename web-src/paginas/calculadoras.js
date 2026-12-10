// Calculadoras de la web (docs/64): la página que las reúne (/herramientas/) y las nuevas.
// Todas hacen la cuenta en el navegador: no se guarda ni se envía nada. Las cuentas del navegador están en web.js y
// las mismas cuentas, para las pruebas y para las tablas de cada página, en calc-cuentas.js.
const { ic, u, esc, migas, MIGAS, S, paloma } = require('../plantilla.js');
const { faqHtml, faqLd, bandaDescarga } = require('./funciones.js');
const C = require('../calc-cuentas.js');
const V = require('../videos.js');

// Catálogo: lo usa la página de calculadoras y las piezas «Otras calculadoras».
const CATALOGO = [
  { tema: 'Amigos y viajes', items: [
    { r: '/herramientas/dividir-cuenta/', ic: 'receipt', t: 'Dividir una cuenta', d: 'Cuánto paga cada uno de la cena, con propina y sin descuadres de céntimos.' },
    { r: '/herramientas/gasolina/', ic: 'car', t: 'Gasolina de un viaje', d: 'Lo que cuesta el combustible del trayecto, con el precio de tu provincia, y cuánto toca a cada uno.' },
    { r: '/herramientas/loteria-compartida/', ic: 'sparkle', t: 'Lotería compartida', d: 'Cuánto le toca a cada uno de un décimo compartido y cuánto se queda Hacienda.' },
  ] },
];
const TODAS = CATALOGO.reduce((a, g) => a.concat(g.items), []);
const otras = (r) => `<section class="sec-s" aria-labelledby="t-otras">
    <header class="sec-cab rev"><p class="eti">Más calculadoras</p><h2 id="t-otras">Otras cuentas que te ahorras</h2></header>
    <div class="calc-cat rev">${TODAS.filter((x) => x.r !== r).map((x) => `<a class="calc-ficha" href="${u(x.r)}">${ic(x.ic)}<span><b>${x.t}</b><small>${x.d}</small></span>${ic('chevR')}</a>`).join('')}</div>
  </section>`;

// ---------------- /herramientas/ ----------------
const hub = {
  ruta: '/herramientas/', titulo: 'Calculadoras gratis para tu dinero y el que compartes', clase: 'p-fn',
  descripcion: 'Calculadoras gratis y sin registrarte: dividir una cuenta, la gasolina de un viaje, la lotería compartida y más. Hacen la cuenta en tu navegador y no guardan nada.',
  schema: [MIGAS([['Inicio', '/'], ['Calculadoras', '/herramientas/']]),
    { '@type': 'ItemList', name: 'Calculadoras de PalomApp', itemListElement: TODAS.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.t, url: S.url + x.r })) }],
  cuerpo: () => `<div class="env pag">
  ${migas([['Inicio', '/'], ['Calculadoras', '/herramientas/']])}
  <header class="pag-cab"><p class="eti entra">${ic('sparkle')}Gratis y sin registrarte</p><h1 class="entra" style="--d:1">Calculadoras</h1><p class="pag-sub entra" style="--d:2">Las cuentas de siempre, hechas al momento: repartir la cena, la gasolina del viaje o un décimo de lotería. Se hacen en tu navegador y no se guarda nada.</p></header>
  ${CATALOGO.map((g) => `<section class="sec-s" aria-label="${esc(g.tema)}">
    <header class="sec-cab rev"><h2>${g.tema}</h2></header>
    <div class="calc-cat rev">${g.items.map((x) => `<a class="calc-ficha" href="${u(x.r)}">${ic(x.ic)}<span><b>${x.t}</b><small>${x.d}</small></span>${ic('chevR')}</a>`).join('')}</div>
  </section>`).join('')}
  <section class="fn-b calc-app rev">
    <div class="fn-b-txt"><h2>¿Y si la cuenta se llevara sola?</h2><p>En la app, cada gasto que compartes se reparte al apuntarlo y siempre sabes quién debe a quién. Sin hojas de cálculo.</p><a class="enlace" href="${u('/funciones/juntos/')}">Ver Juntos${ic('chevR')}</a></div>
  </section>
  ${bandaDescarga()}
</div>`,
};

// ---------------- Lotería compartida ----------------
const eur = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' €';
const filaPremio = (sorteo, [k, n, imp]) => { const r = C.loteria({ premio: imp, decimos: 1, partes: [1] }); return `<tr><td>${n}</td><td>${eur(imp)}</td><td>${r.hacienda ? eur(r.hacienda) : 'Nada'}</td><td><b>${eur(r.neto)}</b></td></tr>`; };
const tablaPremios = (s) => `<div class="tabla-env"><table><thead><tr><th>Premio (por décimo)</th><th>Bruto</th><th>Hacienda</th><th>Te quedas</th></tr></thead><tbody>${C.PREMIOS[s].filter((p) => p[2]).map((p) => filaPremio(s, p)).join('')}</tbody></table></div>`;
const nfmt = (n) => n.toLocaleString('es-ES');
const ILU = require('../compras-ilus.js');
const SLOGAN = 'PalomApp es gratis. Que lo caro sea el premio, no llevar las cuentas.';
const tablaCompras = () => `<div class="tabla-env"><table><thead><tr><th>Lo que te compras</th><th>Precio aprox.</th></tr></thead><tbody>${ILU.COMPRAS.map((c) => `<tr><td>${esc(c[2].charAt(0).toUpperCase() + c[2].slice(1))}</td><td>${eur(c[3])}</td></tr>`).join('')}</tbody></table></div>`;
const FAQ_L = [
  ['¿Cuánto se queda Hacienda de un décimo premiado?', 'El 20 % de lo que pase de 40.000 € por décimo. Del Gordo de Navidad (400.000 € al décimo) se queda 72.000 € y cobras 328.000 €. Los premios de 40.000 € o menos se cobran enteros.'],
  ['Si compartimos un décimo, ¿los 40.000 € libres son para cada uno?', 'No. Los 40.000 € libres de impuestos son por décimo, y se reparten entre los que lo compartís según lo que jugó cada uno. Por eso da igual hacer la cuenta por persona o por décimo: el resultado es el mismo.'],
  ['¿Y si cada uno puso una cantidad distinta?', 'Cada uno se lleva la misma parte del premio que puso del total. Si de un décimo de 20 € pusiste 10 €, te toca la mitad del premio, y también la mitad de lo que retiene Hacienda. Elige «Cada uno distinto» y escribe lo que puso cada persona.'],
  ['¿Cómo se cobra un décimo compartido sin problemas?', 'Dejad constancia antes de saber el resultado (por ejemplo, una foto o fotocopia del décimo con los nombres, el DNI y el porcentaje de cada uno, con fecha y firmas) y que en el banco se identifique a todos al cobrar. Si cobra una sola persona y luego reparte, Hacienda puede tomarlo como una donación.'],
  ['¿Dónde y hasta cuándo se cobra?', 'Los premios de menos de 2.000 € por décimo se cobran en cualquier administración de Loterías. Los de 2.000 € o más, en los bancos autorizados. Hay tres meses de plazo desde el día siguiente al sorteo.'],
  ['¿Sirve para participaciones o papeletas?', 'Sí. Pon lo que juega la participación (no el donativo, si lo lleva) como lo que puso cada uno, o el número de décimos y personas si vais a partes iguales.'],
  ['¿Cuándo son los sorteos?', 'El Gordo de Navidad se juega el 22 de diciembre de 2026 y el sorteo de El Niño, el 6 de enero de 2027.'],
  ['¿Y lo de «¿Qué me compro con esto?»', 'Es una forma de imaginarte el premio con cosas concretas, con precios aproximados de diciembre de 2026 (puedes ver todos más abajo). Elige una cosa que te dé para comprarla, pero no es una recomendación de en qué gastarlo (aunque lo del gimnasio, mejor no).'],
  ['¿Se guarda lo que escribo?', 'No. La cuenta se hace en tu navegador. Si compartes el enlace, los números van dentro del propio enlace, no en ningún servidor.'],
];
const loteria = {
  ruta: '/herramientas/loteria-compartida/', titulo: 'Lotería compartida: calculadora del premio y Hacienda', clase: 'p-fn',
  descripcion: 'Reparte un premio de la Lotería de Navidad o de El Niño entre los que compartís un décimo, a partes iguales o según lo que puso cada uno, sin lo de Hacienda.',
  schema: [MIGAS([['Inicio', '/'], ['Calculadoras', '/herramientas/'], ['Lotería compartida', '/herramientas/loteria-compartida/']]), faqLd(FAQ_L),
    { '@type': 'WebApplication', name: 'Lotería compartida', applicationCategory: 'FinanceApplication', operatingSystem: 'Cualquiera con navegador', offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' } }].concat(V.schemaDe('loteria')),
  cuerpo: () => `<div class="env pag">
  ${migas([['Inicio', '/'], ['Calculadoras', '/herramientas/'], ['Lotería compartida', '/herramientas/loteria-compartida/']])}
  <header class="pag-cab"><p class="eti entra">${ic('sparkle')}Calculadora gratis</p><h1 class="entra" style="--d:1">Lotería compartida</h1><p class="pag-sub entra" style="--d:2">Elige el premio, cuántos décimos tenéis y lo que puso cada uno. Te decimos lo que toca a cada uno ya descontado lo de Hacienda: el 20 % de lo que pase de 40.000 €&nbsp;por décimo.</p>
    <ul class="calc-fechas entra" style="--d:3" aria-label="Fechas de los sorteos"><li data-sorteo-fecha="navidad" data-fecha="${C.SORTEOS.navidad.fecha}">${ic('calendar')}<span><b>Gordo de Navidad</b><small>${C.SORTEOS.navidad.txt}</small><em data-falta></em></span></li><li data-sorteo-fecha="nino" data-fecha="${C.SORTEOS.nino.fecha}">${ic('calendar')}<span><b>Sorteo de El Niño</b><small>${C.SORTEOS.nino.txt}</small><em data-falta></em></span></li></ul></header>
  <section class="calc entra" style="--d:3" data-loteria data-premios="${esc(JSON.stringify(C.PREMIOS))}" data-compras="${esc(JSON.stringify(C.COMPRAS))}" aria-label="Calculadora">
    <div class="calc-campos">
      <div class="calc-fila"><span id="l-sorteo">Sorteo</span>
        <div class="calc-seg" role="group" aria-labelledby="l-sorteo"><button type="button" data-sorteo="navidad" aria-pressed="true">Navidad<small> · ${C.SORTEOS.navidad.corto}</small></button><button type="button" data-sorteo="nino" aria-pressed="false">El Niño<small> · ${C.SORTEOS.nino.corto}</small></button></div></div>
      <label class="calc-fila"><span>Premio del décimo</span><select class="calc-sel" data-premio>${C.PREMIOS.navidad.map(([k, n, imp]) => `<option value="${k}"${k === 'gordo' ? ' selected' : ''}>${esc(n)}${imp ? ' · ' + eur(imp) : ''}</option>`).join('')}</select></label>
      <div class="calc-fila" data-otro hidden><label for="l-otro">Premio por décimo</label><span class="calc-num"><input id="l-otro" type="text" inputmode="decimal" autocomplete="off" value="1.000" data-otro-imp><b>€</b></span></div>
      <div class="calc-fila"><span id="l-dec">Décimos premiados</span>
        <div class="calc-paso" role="group" aria-labelledby="l-dec"><button type="button" data-dec-menos aria-label="Un décimo menos">−</button><output data-dec aria-live="polite">1</output><button type="button" data-dec-mas aria-label="Un décimo más">+</button></div></div>
      <div class="calc-fila calc-fila-col"><span id="l-modo">Lo pusisteis</span>
        <div class="calc-seg" role="group" aria-labelledby="l-modo"><button type="button" data-modo="iguales" aria-pressed="true">A partes iguales</button><button type="button" data-modo="distinto" aria-pressed="false">Cada uno distinto</button></div></div>
      <div class="calc-fila" data-iguales><span id="l-pers">Personas</span>
        <div class="calc-paso" role="group" aria-labelledby="l-pers"><button type="button" data-menos aria-label="Una persona menos">−</button><output data-pers aria-live="polite">4</output><button type="button" data-mas aria-label="Una persona más">+</button></div></div>
      <div class="calc-gente" data-distinto hidden>
        <ul class="calc-filas" data-filas></ul>
        <button type="button" class="calc-anadir" data-anadir>${ic('plus')}Añadir persona</button>
        <p class="calc-nota" data-suma></p>
      </div>
    </div>
    <div class="calc-res" id="lot-res" aria-live="polite">
      <small data-res-tit>A cada uno le tocan</small>
      <b class="calc-res-largo" data-res>82.000 €</b>
      <p data-detalle>Premio 400.000 € · Hacienda 72.000 € · Os quedan 328.000 €</p>
      <ul class="calc-reparto" data-reparto hidden></ul>
      <button type="button" class="calc-compra-btn" data-compra-btn>${ic('sparkle')}<span>¿Qué me compro con esto?</span></button>
      <div class="calc-compra" data-compra hidden aria-live="polite">
        <div class="comp-tile" data-compra-tile></div>
        <p class="comp-intro" data-compra-intro></p>
        <p class="comp-nombre" data-compra-nombre></p>
        <p class="comp-nota" data-compra-nota></p>
        <div class="comp-acc"><button type="button" class="btn btn-claro" data-compra-otra>Otra cosa</button></div>
        <p class="comp-gratis">${paloma('comp-logo')}<span><b>${esc(SLOGAN)}</b><a href="${u('/')}" data-compra-link>palomapp.es</a></span></p>
      </div>
      <a class="btn btn-claro" data-wa href="#" rel="noopener">${ic('send')}Mandarlo por WhatsApp</a>
    </div>
  </section>
  ${ILU.sprite()}
  ${V.bloque('loteria')}
  <section class="sec-s" aria-labelledby="t-como">
    <header class="sec-cab rev"><p class="eti">Cómo se calcula</p><h2 id="t-como">20 % de lo que pase de 40.000 € por décimo</h2></header>
    <div class="prosa rev">
      <p><b>Lo que retiene Hacienda</b> = 20 % × (premio del décimo − 40.000 €), si el premio pasa de 40.000 €. Si no pasa, no retiene nada. Se calcula <b>por décimo</b>, no por persona: los 40.000 € libres se reparten entre los que compartís el décimo, cada uno según lo que jugó.</p>
      <p><b>Lo que te toca</b> = (premio − lo que retiene Hacienda) × la parte que pusiste. Ejemplo: cuatro amigos con un décimo del Gordo a partes iguales. 400.000 € − 72.000 € = 328.000 €, y a cada uno le tocan 82.000 €.</p>
      <h3>Lotería de Navidad</h3>
      ${tablaPremios('navidad')}
      <h3>Sorteo de El Niño</h3>
      ${tablaPremios('nino')}
      <h3>«¿Qué me compro con esto?»</h3>
      <p>Es para hacerse una idea. Te enseña una sola cosa que te dé para comprar con lo que te toca, con precios redondos y aproximados de diciembre de 2026. El GTA VI está a su precio oficial (79,99 €); el viaje a Tel Aviv cuenta vuelo y cuatro noches de hotel desde Madrid; el resto son precios típicos redondeados.</p>
      <details class="calc-det"><summary>Ver las ${ILU.COMPRAS.length} cosas y sus precios</summary>${tablaCompras()}</details>
      <p class="calc-fuente">Datos revisados el 10 de diciembre de 2026. Fuentes: Banco de España (Portal del Cliente Bancario), «¿Te ha tocado? Cinco claves para disfrutar del premio sin sustos»; OCU, «Compartir lotería de Navidad». Es información general: si tu caso es raro, pregunta en tu banco.</p>
    </div>
  </section>
  <section class="fn-b calc-app rev">
    <div class="fn-b-txt"><h2>¿Hacéis bote para la lotería cada año?</h2><p>En Juntos apuntas quién ha puesto qué para los décimos y al final del año cada uno ve lo que debe o le deben. Y si toca, ya tenéis por escrito lo que jugó cada uno.</p><a class="enlace" href="${u('/funciones/juntos/')}">Ver Juntos${ic('chevR')}</a></div>
  </section>
  ${faqHtml(FAQ_L)}
  ${otras('/herramientas/loteria-compartida/')}
  ${bandaDescarga()}
</div>`,
};

module.exports = [hub, loteria];
module.exports.CATALOGO = CATALOGO;
