// Datos de la web en un solo sitio. Cambia aquí y vuelve a montar (node web/construir.js).
// Todo lo que pongas aquí es PÚBLICO (el repositorio lo es): nunca claves ni datos privados.
module.exports = {
  nombre: 'PalomApp',
  lema: 'Tu dinero y el que compartes',
  url: 'https://www.palomapp.es', // dirección buena de la web (sin barra al final)
  idioma: 'es',

  // Dónde está la app. Hoy, en la raíz. Cuando se active el montaje (web/README.md) pasará a '/app/'.
  appUrl: 'https://www.palomapp.es/',

  // Tiendas. estado: 'pronto' (sale «Muy pronto», sin enlace) o 'abierta' (sale el enlace).
  tiendas: {
    android: { estado: 'pronto', url: 'https://play.google.com/store/apps/details?id=es.palomapp.finanzas' },
    ios: { estado: 'pronto', url: '' },
  },

  // Redes: vacías = no salen. (Pendiente de crear @palomapp_es, pregunta 8 de docs/56.)
  redes: { instagram: '', tiktok: '' },

  // Contacto público (el mismo de «Escríbenos» en la app).
  correo: 'cortex.studio.mkt@gmail.com',

  // Titular para el aviso legal: lo rellena el dueño. Mientras lleve [ ], la página lo enseña como pendiente.
  titular: { nombre: '[NOMBRE TITULAR]', nif: '[NIF]', domicilio: '[DOMICILIO]' },

  // Páginas que hoy viven en la raíz del repositorio (junto a la app) y la web enlaza tal cual.
  paginasDeLaApp: ['/privacidad.html', '/borrar-cuenta.html', '/soporte.html'],

  actualizado: '2026-11-29',
};
