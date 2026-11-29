# La web de PalomApp (fuentes en `web-src/`, publicada en `web/` = palomapp.es/web/)

La web que presenta la app (plan completo en `docs/56-web-corporativa.md`). HTML, CSS y JS a mano, sin frameworks ni dependencias. **No toca la app.**

## Montarla y verla

```
node web-src/construir.js                    # monta la web en web/ (SÚBELA también: Vercel la sirve tal cual en /web/)
node web-src/construir.js --salida=/tmp/w --base=/   # en otra carpeta, para verla en la raíz de un servidor local
node web-src/herramientas/capturas.js        # capturas a 360, 390, 1280 y 1440 px, claro y oscuro, en /tmp/web-capt, y avisos de cosas que se salen
node web-src/herramientas/capturas.js --og   # rehace la tarjeta para compartir (web-src/img/og.png) desde web-src/img/og.html
```

Regla: se edita SIEMPRE en `web-src/` y se monta; nunca a mano en `web/`. La prueba 230 falla si `web/` no está al día.

La prueba automática es `tests/test230_web.js` (va en `npm test`).

## Dónde se cambia cada cosa

| Qué | Dónde |
|---|---|
| Tiendas («Muy pronto» o enlace), redes, correo, datos del titular del aviso legal, dirección de la app | `web-src/sitio.js` (todo es público) |
| Cabecera, pie, plantilla de página y de las legales | `web-src/plantilla.js` |
| Páginas | `web-src/paginas/*.js` (Inicio, Descargar, legales, 404) |
| Colores, letras y diseño | `web-src/estilo.css` (sale de `look.css`) |
| Menú, tema y color, animaciones y la demo de Juntos | `web-src/web.js` |
| Iconos | Se leen de `ICONS` en `app.js`: los mismos de la app |
| QR de Descargar | `web-src/img/qr-descargar.svg` (apunta a palomapp.es/descargar/, que salta a /web/descargar/ con `descargar/index.html` de la raíz) |

## Dónde vive (decisión del dueño, 29/11/2026)

- La **app se queda en la raíz** (`www.palomapp.es/`), como siempre. Nada de la app cambia.
- La **web vive en `www.palomapp.es/web/`**. Vercel no tiene paso de montaje: sirve los archivos tal cual, así que `web/` (la salida) se sube al repositorio y `web-src/` (las fuentes) no se publica (`.vercelignore`).
- Quien tenga la sesión abierta y entre en `/web/` se queda en la web: no hay salto a la app.
- `privacidad.html`, `borrar-cuenta.html` y `soporte.html` siguen en la raíz y la web los enlaza ahí.
- En la raíz hay además `robots.txt` (apunta al sitemap de la web), `llms.txt` (copia del de la web, lo pone el montaje) y `descargar/index.html` (el QR lleva a palomapp.es/descargar/ y salta a /web/descargar/).
- Visitas: Vercel Web Analytics (sin cookies). Hay que activarlo en Vercel → proyecto → Analytics; hasta entonces su script da un 404 que no molesta.
- Se descartó el montaje «web en la raíz y app en /app/».

## Pendiente (tandas 2-5 de `docs/56`)

Páginas de cada función, Seguridad, Ayuda, Sobre nosotros, blog (Markdown → página, RSS), Novedades automáticas, landings, herramientas sin cuenta, inglés (`/en/`), Prensa y las páginas de hoy (`privacidad.html`…) con el diseño nuevo.
