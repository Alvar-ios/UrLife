# 65 · Web en la raíz y métricas de buscadores (10/12/2026)

## A. Mover la web a la raíz (decisión del dueño: «vamos con la b»)

**Hoy:** `palomapp.es/` es la app (con login) y la web vive en `/web/`. Google trata la raíz como portada de la marca y solo ve una app casi sin texto.
**Objetivo:** `palomapp.es/` = la web; la app en `palomapp.es/app/`.

### Qué se rompe si no se cuida (inventario)
| Qué | Dónde | Qué hacer |
|---|---|---|
| Enlaces de invitación `/?unirse=TOKEN` y `/?soy=ID` (ya enviados por WhatsApp) | `app.js` (`APP_URL`, ~4093, 4178, 15357) | Redirección en `vercel.json`: `/` con `unirse` o `soy` → `/app/` con la misma query. Los enlaces nuevos salen ya con `/app/`. |
| Correos de confirmar cuenta y de contraseña olvidada (vuelven a `/` con `#access_token…`) | `auth-signup.js` (`urlVuelta()`), Supabase → Authentication → URL Configuration | La portada nueva lleva un mini-script que, si ve esos parámetros en el `#`, manda a `/app/` conservándolos. Añadir `/app/` a las URL permitidas de Supabase (lo hace el dueño). `auth-signup.js` solo se toca con permiso expreso. |
| Enlaces antiguos a `/web/...` (vídeos, blog, redes, Google) | todo lo publicado | Redirección permanente (308) `/web/:ruta*` → `/:ruta*`. |
| Android App Links (`www.palomapp.es` y `palomapp.es`, sin ruta) | `AndroidManifest.xml` | Ahora abre la app con cualquier enlace del dominio; conviene limitarlo a `/app/` y a `?unirse`/`?soy` para que la web se abra en el navegador. Hay que recompilar Android. |
| Apps de Android/iPhone (llevan la web empaquetada) | `movil/scripts/copiar-web.js` | El archivo de la app pasa de `index.html` a `app.html` en la raíz; `copiar-web.js` lo copia como `index.html` dentro de la app. |
| `data-layer.js` (`WEB`), `widgets-ios.js` | aceptan el dominio | Revisar que no dependan de la ruta. |
| Pruebas | las que cargan `index.html` | Se actualizan; prueba nueva de redirecciones. |
| `robots.txt`, sitemap, `llms.txt`, canonicals, hreflang, IndexNow, JSON-LD | `web-src/sitio.js` (`url`), `construir.js` | `url` = `https://www.palomapp.es`, base `/`. |
| Search Console y Bing | mismo dominio | No se rehace nada; reenviar el sitemap nuevo. |

### Cómo se haría (en rama, sin publicar hasta el «publica»)
1. `index.html` (app) → `app.html`; `vercel.json`: `/app` → `/app.html` y las redirecciones de la tabla.
2. La web se monta con base `/` y se sirve en la raíz.
3. Probar en una vista previa de Vercel: invitación `?unirse`, `?soy`, correo de contraseña, `/web/blog/…` → `/blog/…`, `/loteria`, la app instalada.
4. Dueño: añade `/app/` en Supabase y reenvía el sitemap en GSC y Bing.

## B. Search Console y Bing en el panel (`panel.html`)
Mismo método que `docs/58`: una función de Supabase (`seo-datos`, cron semanal) que guarda en `kpis_manual` con fuentes `gsc` y `bing` (claves `clics`, `impresiones`, `ctr`, `posicion`, `paginas_indexadas`) y una sección «Buscadores» en el panel.

**Search Console** (cuenta de servicio, no caduca):
1. Proyecto de Google Cloud `palomapp-redes` → Biblioteca → **Google Search Console API** → Habilitar.
2. IAM → Cuentas de servicio → Crear (`palomapp-seo`) → Claves → Añadir clave → JSON.
3. Search Console → Configuración → Usuarios y permisos → Añadir usuario → el correo de la cuenta de servicio → **Restringido**.
4. Supabase → Edge Functions → Secrets: `GSC_CLAVE` = el contenido del JSON. **Nunca en el chat ni en el repositorio.**

**Bing Webmaster:** Configuración → **Acceso a la API** → Generar clave → Supabase Secrets: `BING_WMT_KEY`.

Con los dos secretos puestos se escribe la función y la sección del panel. [SIN VERIFICAR] los métodos exactos de la API de Bing. Search Console da los datos con 2-3 días de retraso.

## C. Enlaces desde fuera
Perfiles propios, directorios de apps, calculadoras como imán de enlaces, prensa pequeña y comunidades, sin comprar enlaces.
