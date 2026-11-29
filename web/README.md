# La web de PalomApp (`web/`)

La web que presenta la app (plan completo en `docs/56-web-corporativa.md`). HTML, CSS y JS a mano, sin frameworks ni dependencias. **No toca la app.**

## Montarla y verla

```
node web/construir.js                 # crea web/dist/ (no se sube al repositorio)
node web/construir.js --salida=/tmp/w # en otra carpeta
node web/construir.js --base=/prueba/ # para verla dentro de una subcarpeta
node web/herramientas/capturas.js     # capturas a 360, 390, 1280 y 1440 px, claro y oscuro, en /tmp/web-capt, y avisos de cosas que se salen
node web/herramientas/capturas.js --og # rehace la tarjeta para compartir (web/img/og.png) desde web/img/og.html
```

La prueba automática es `tests/test230_web.js` (va en `npm test`).

## Dónde se cambia cada cosa

| Qué | Dónde |
|---|---|
| Tiendas («Muy pronto» o enlace), redes, correo, datos del titular del aviso legal, dirección de la app | `web/sitio.js` (todo es público) |
| Cabecera, pie, plantilla de página y de las legales | `web/plantilla.js` |
| Páginas | `web/paginas/*.js` (Inicio, Descargar, legales, 404) |
| Colores, letras y diseño | `web/estilo.css` (sale de `look.css`) |
| Menú, tema y color, animaciones y la demo de Juntos | `web/web.js` |
| Iconos | Se leen de `ICONS` en `app.js`: los mismos de la app |
| QR de Descargar | `web/img/qr-descargar.svg` (apunta a palomapp.es/descargar/) |

## Publicarla: web en la raíz y app en `/app/` (PREPARADO, SIN ACTIVAR)

Hoy Vercel publica la app en la raíz, como siempre, y esta carpeta no sale en la web (`.vercelignore`). El paso a «web en `palomapp.es/` y app en `palomapp.es/app/`» espera a que el dueño responda las preguntas 1-3 de `docs/56`. Cuando diga que sí:

1. Quitar la línea `web` de `.vercelignore`.
2. Pasar el contenido de `web/vercel.futuro.json` a un `vercel.json` en la raíz (sin la línea `_nota`). Vercel montará con `node web/montar.js` y publicará la carpeta `publicar/`.
3. `web/montar.js` hace: la web en la raíz, la app tal cual en `/app/` (con «noindex»), las páginas de hoy (`privacidad.html`, `borrar-cuenta.html`, `soporte.html`…) con su misma dirección, y un salto a `/app/` para quien vuelve de un correo de Supabase, ya tiene la sesión abierta o abre el icono de la pantalla de inicio (`?web` en la dirección deja ver la web).
4. En Supabase → Auth → URL Configuration, añadir `https://www.palomapp.es/app/`.
5. Probarlo antes en una vista previa de Vercel (invitación `?unirse=`, enlace `?soy=`, borrar cuenta, correo de alta y de contraseña, sesión abierta) y solo publicar con su «publica».
6. Más adelante, `APP_URL` de `app.js` a `/app/` (tanda 6). Las redirecciones se quedan para siempre.

## Pendiente (tandas 2-5 de `docs/56`)

Páginas de cada función, Seguridad, Ayuda, Sobre nosotros, blog (Markdown → página, RSS), Novedades automáticas, landings, herramientas sin cuenta, inglés (`/en/`), Prensa y las páginas de hoy (`privacidad.html`…) con el diseño nuevo.
