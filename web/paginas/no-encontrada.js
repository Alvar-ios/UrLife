// 404: «Esta página se ha ido volando».
const { ic, u, esc, paloma, S } = require('../plantilla.js');

module.exports = {
  ruta: '/404.html',
  titulo: 'Página no encontrada',
  descripcion: 'Esta página no existe o ha cambiado de sitio. Vuelve al inicio de PalomApp.',
  noindex: true,
  clase: 'p-404',
  cuerpo: `<div class="env nf">
  <div class="nf-vuelo" aria-hidden="true">${paloma('nf-paloma')}</div>
  <p class="eti">Error 404</p>
  <h1>Esta página se ha ido volando</h1>
  <p class="pag-sub">Puede que el enlace esté mal escrito o que la página haya cambiado de sitio.</p>
  <div class="nf-acc">
    <a class="btn btn-pri" href="${u('/')}">Ir al inicio</a>
    <a class="btn btn-sec" href="${u('/#preguntas')}">Preguntas</a>
    <a class="btn btn-sec" href="${esc(S.appUrl)}">Abrir la app${ic('chevR')}</a>
  </div>
</div>`,
};
