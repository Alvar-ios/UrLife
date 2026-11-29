// Datos de la web en un solo sitio. Cambia aquí y vuelve a montar (node web/construir.js).
// Todo lo que pongas aquí es PÚBLICO (el repositorio lo es): nunca claves ni datos privados.
module.exports = {
  nombre: 'PalomApp',
  lema: 'Tu dinero y el que compartes',
  dominio: 'https://www.palomapp.es', // donde vive la app (raíz)
  url: 'https://www.palomapp.es/web', // dirección buena de la web (sin barra al final): la web vive en /web/
  idioma: 'es',

  // Dónde está la app: en la raíz, como siempre (decisión del dueño, 29/11).
  appUrl: 'https://www.palomapp.es/',

  // Tiendas. estado: 'pronto' (sale «Muy pronto», sin enlace) o 'abierta' (sale el enlace).
  tiendas: {
    android: { estado: 'pronto', url: 'https://play.google.com/store/apps/details?id=es.palomapp.finanzas' },
    ios: { estado: 'pronto', url: '' },
  },

  // Redes: vacías = no salen. Cambia aquí el usuario si no es @palomapp_es.
  redes: { instagram: 'https://www.instagram.com/palomapp_es/', tiktok: 'https://www.tiktok.com/@palomapp_es' },

  // Contacto público (el mismo de «Escríbenos» en la app).
  correo: 'cortex.studio.mkt@gmail.com',

  // Titular para el aviso legal (decisión del dueño, 29/11: sin NIF, no es empresa).
  titular: { nombre: 'PalomApp Studios', domicilio: 'Madrid (España)' },

  // Páginas que hoy viven en la raíz del repositorio (junto a la app) y la web enlaza tal cual.
  paginasDeLaApp: ['/privacidad.html', '/borrar-cuenta.html', '/soporte.html'],

  actualizado: '2026-11-29',
};
