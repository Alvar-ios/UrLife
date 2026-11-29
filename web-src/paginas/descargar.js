// Descargar: Android, iPhone y navegador, con QR (docs/56 §3.3).
const { ic, u, esc, tienda, navegador, migas, APP, MIGAS, S } = require('../plantilla.js');

const est = (k) => (S.tiendas[k].estado === 'abierta' && S.tiendas[k].url ? '<span class="est est-ok">Disponible</span>' : '<span class="est">Muy pronto</span>');
const TABLA = [
  ['Apuntar, Juntos, Dinero, Agenda e Informes', true, true, true],
  ['Funciona sin conexión', true, true, false],
  ['Avisos del banco que se apuntan solos', true, 'Desde iOS 27', false],
  ['Pagos con Apple Pay que se apuntan solos', false, true, false],
  ['Leer un ticket con una foto', true, true, true],
  ['Avisos de Juntos con la app cerrada', true, 'Pronto', false],
];
const celda = (v) => (v === true ? `<td><span class="si">${ic('check')}<span class="vh">Sí</span></span></td>` : v === false ? '<td><span class="no" aria-label="No">—</span></td>' : `<td>${v}</td>`);

const cuerpo = `<div class="env pag">
  ${migas([['Inicio', '/'], ['Descargar', '/descargar/']])}
  <header class="pag-cab">
    <h1 class="entra">Descarga PalomApp</h1>
    <p class="pag-sub entra" style="--d:1">En Android, en iPhone o en el navegador. Entras con la misma cuenta y ves lo mismo en todos.</p>
  </header>
  <div class="plats" data-plats>
    <article class="plat rev" data-so="android">
      <div class="plat-cab"><span class="plat-ic">${ic('phone')}</span>${est('android')}</div>
      <h2>Android</h2>
      <p>La más completa: los avisos de tu banco se apuntan solos y funciona sin conexión.</p>
      ${tienda('android', 'tienda-anch')}
    </article>
    <article class="plat rev" data-so="ios" style="--d:1">
      <div class="plat-cab"><span class="plat-ic">${ic('phone')}</span>${est('ios')}</div>
      <h2>iPhone</h2>
      <p>Con Atajos, tus pagos de Apple Pay (y desde iOS 27, los avisos del banco) se apuntan solos.</p>
      ${tienda('ios', 'tienda-anch')}
    </article>
    <article class="plat rev" style="--d:2">
      <div class="plat-cab"><span class="plat-ic">${ic('home')}</span><span class="est est-ok">Disponible</span></div>
      <h2>Navegador</h2>
      <p>En el ordenador o en cualquier móvil, sin instalar nada.</p>
      ${navegador('Abrir PalomApp')}
    </article>
  </div>
  <section class="comp rev" aria-labelledby="t-comp">
    <h2 id="t-comp">Qué hace cada una</h2>
    <div class="tabla-env"><table>
      <thead><tr><th scope="col"><span class="vh">Función</span></th><th scope="col">Android</th><th scope="col">iPhone</th><th scope="col">Navegador</th></tr></thead>
      <tbody>${TABLA.map(([t, a, i, w]) => `<tr><th scope="row">${t}</th>${celda(a)}${celda(i)}${celda(w)}</tr>`).join('')}</tbody>
    </table></div>
  </section>
  <section class="desc-caja desc-qr rev" aria-labelledby="t-qr">
    <div class="desc-txt"><h2 id="t-qr">¿Estás en el ordenador?</h2><p>Escanea el código con la cámara del móvil y te llevamos a esta misma página.</p></div>
    <figure class="qr"><img src="${u('/assets/qr-descargar.svg')}" width="168" height="168" alt="Código QR que abre palomapp.es/descargar"><figcaption>palomapp.es/descargar</figcaption></figure>
  </section>
  <p class="pag-nota rev">¿Dudas al instalarla? <a class="enlace" href="${u('/soporte.html')}">Ve a soporte${ic('chevR')}</a> o escríbenos a <a class="enlace" href="mailto:${esc(S.correo)}">${esc(S.correo)}</a>.</p>
</div>`;

module.exports = {
  ruta: '/descargar/',
  titulo: 'Descargar',
  descripcion: 'Descarga PalomApp para Android o iPhone, o úsala en el navegador. Qué hace cada versión y código QR para el móvil.',
  clase: 'p-descargar',
  cuerpo,
  schema: [APP(), MIGAS([['Inicio', '/'], ['Descargar', '/descargar/']])],
};
