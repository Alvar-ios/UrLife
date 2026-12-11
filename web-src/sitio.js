// Datos de la web en un solo sitio. Cambia aquí y vuelve a montar (node web/construir.js).
// Todo lo que pongas aquí es PÚBLICO (el repositorio lo es): nunca claves ni datos privados.
module.exports = {
  nombre: 'PalomApp',
  lema: 'Tu dinero y el que compartes',
  dominio: 'https://www.palomapp.es', // donde vive la app (raíz)
  url: 'https://www.palomapp.es', // dirección buena de la web (sin barra al final): desde el 10/12 la web vive en la raíz (docs/65)
  idioma: 'es',

  // Dónde está la app: en /app (la web ocupa la raíz desde el 10/12, docs/65).
  appUrl: 'https://www.palomapp.es/app',

  // Tiendas. estado: 'pronto' (sale «Muy pronto», sin enlace) o 'abierta' (sale el enlace).
  tiendas: {
    android: { estado: 'pronto', url: 'https://play.google.com/store/apps/details?id=es.palomapp.finanzas' },
    ios: { estado: 'abierta', url: 'https://apps.apple.com/app/id6838778511' },
  },

  // Redes: vacías = no salen. El usuario es Palomapp_es en las dos (decisión del dueño, 29/11).
  redes: { instagram: 'https://www.instagram.com/Palomapp_es/', tiktok: 'https://www.tiktok.com/@Palomapp_es', youtube: 'https://www.youtube.com/channel/UCIrujuhOOWqDdCo9GI3Nizw' },

  // Contacto público (el mismo de «Escríbenos» en la app).
  correo: 'cortex.studio.mkt@gmail.com',

  // Titular para el aviso legal (decisión del dueño, 29/11: sin NIF, no es empresa).
  titular: { nombre: 'PalomApp Studios', domicilio: 'Madrid (España)' },

  // Páginas que viven en la raíz del repositorio (junto a la app) y la web enlaza tal cual. Hoy ninguna: privacidad, borrar cuenta y
  // soporte tienen su página en la web (leen el texto de privacidad.html…, que siguen en la raíz para Google Play y la app).
  paginasDeLaApp: ['/bienvenido.html'],

  actualizado: '2026-11-29',
};
