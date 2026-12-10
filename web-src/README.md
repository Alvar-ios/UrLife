# La web de PalomApp (fuentes en `web-src/`, montada en la RAÍZ del repositorio y servida en palomapp.es desde el 10/12; docs/65)

La web que presenta la app (plan completo en `docs/56-web-corporativa.md`). HTML, CSS y JS a mano, sin frameworks ni dependencias. **No toca la app.**

## Montarla y verla

```
node web-src/construir.js                    # monta la web en la raíz del repositorio (SÚBELA también: Vercel sirve los archivos tal cual; la lista de lo montado es web-src/generado.json)
node web-src/construir.js --salida=/tmp/w --base=/   # en otra carpeta, para verla en la raíz de un servidor local
node web-src/herramientas/capturas.js        # capturas a 360, 390, 1280 y 1440 px, claro y oscuro, en /tmp/web-capt, y avisos de cosas que se salen
node web-src/herramientas/capturas.js --og   # rehace la tarjeta para compartir (web-src/img/og.png) desde web-src/img/og.html
```

Regla: se edita SIEMPRE en `web-src/` y se monta; nunca a mano en los archivos montados (los de `generado.json`). La prueba 230 falla si no están al día.

La prueba automática es `tests/test230_web.js` (va en `npm test`).

## Dónde se cambia cada cosa

| Qué | Dónde |
|---|---|
| Tiendas («Muy pronto» o enlace), redes, correo, datos del titular del aviso legal, dirección de la app | `web-src/sitio.js` (todo es público) |
| Cabecera, pie, plantilla de página y de las legales | `web-src/plantilla.js` |
| Páginas | `web-src/paginas/*.js` (Inicio, funciones, Seguridad/Ayuda/Sobre nosotros/Novedades en `info.js`, blog, landings, herramientas, Descargar, legales, 404) |
| Artículos del blog | `web-src/blog/<tema>.md`: arriba, entre `---`, `titulo`, `descripcion`, `categoria` (una de las de `paginas/blog.js`), `fecha` (AAAA-MM-DD) y `respuesta` (la «respuesta corta»); debajo, el texto en Markdown sencillo (`##`, listas, tablas, **negrita**, [enlaces](/ruta/)). El montaje hace la página, su categoría, el RSS, el sitemap y `llms.txt` |
| Novedades | Salen solas de `NOVEDADES` en `app.js` |
| Colores, letras y diseño | `web-src/estilo.css` (sale de `look.css`) |
| Menú, tema y color, animaciones y la demo de Juntos | `web-src/web.js` |
| Iconos | Se leen de `ICONS` en `app.js`: los mismos de la app |
| QR de Descargar | `web-src/img/qr-descargar.svg` (apunta a palomapp.es/descargar/, que salta a /web/descargar/ con `descargar/index.html` de la raíz) |

## Dónde vive (decisión del dueño, 29/11/2026)

- La **app se queda en la raíz** (`www.palomapp.es/`), como siempre. Nada de la app cambia.
- La **web vive en `www.palomapp.es/web/`**. Vercel no tiene paso de montaje: sirve los archivos tal cual, así que `web/` (la salida) se sube al repositorio y `web-src/` (las fuentes) no se publica (`.vercelignore`).
- Quien tenga la sesión abierta y entre en `/web/` se queda en la web: no hay salto a la app.
- `privacidad.html`, `borrar-cuenta.html` y `soporte.html` siguen en la raíz (Google Play y la app los enlazan, y llevan también el inglés). La web tiene su versión con el diseño nuevo en `/privacidad/`, `/borrar-cuenta/` y `/soporte/` (`paginas/de-la-app.js`), que **lee el texto en español de esos archivos al montar**: se edita solo allí.
- En la raíz hay además `robots.txt` (apunta al sitemap de la web), `llms.txt` (copia del de la web, lo pone el montaje) y `descargar/index.html` (el QR lleva a palomapp.es/descargar/ y salta a /web/descargar/).
- Visitas: Vercel Web Analytics (sin cookies). Hay que activarlo en Vercel → proyecto → Analytics; hasta entonces su script da un 404 que no molesta.
- Se descartó el montaje «web en la raíz y app en /app/».

## Pendiente (tandas 2-5 de `docs/56`)

Hecho en la tanda 2 (29/11): funciones, Seguridad, Ayuda, Sobre nosotros, Novedades, blog con 5 artículos y RSS, 7 landings (incluidas las comparativas con Splitwise y Tricount, con fecha) y «Dividir una cuenta». Hecho el 29/11 (tanda 3): «Gasolina de un viaje» (`/herramientas/gasolina/`; lee el precio del día de `precios_carburante` sin sesión SOLO si se aplica la migración propuesta `2026-11-29_precios_carburante_publico.sql`; sin ella sale un precio orientativo y se puede escribir el propio) y las páginas de privacidad, borrar cuenta y soporte. Queda: inglés (`/en/`) y Prensa.
