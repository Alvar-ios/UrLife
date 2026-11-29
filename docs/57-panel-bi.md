# 57 · Panel de datos estilo BI (29/11/2026)

Rama `fase38/panel-bi`. Rehace `panel.html` (el panel del dueño, fuera de la app de Android) para que se lea como un BI de verdad: una página de **Vistazo** y una por plataforma, con periodo, comparación con el periodo anterior y gráficos propios (SVG, sin librerías).

- Entrar: `https://www.palomapp.es/panel.html` con la cuenta del dueño (tiene que estar en `kpis_admins`).
- Ver el diseño sin entrar: `panel.html?demo` → **todo inventado**, con una franja amarilla que lo dice.
- Pruebas: `tests/test231_panel_bi.js` (y la parte D de `test136`). Capturas: `node tests/capturas/panel_bi.js` (Chromium, no va en `npm test`).

## Cómo se ve

- **Arriba**: periodo `7d · 30d · 90d · 12m`, «Comparar» (con los mismos días justo antes), recalcular, claro/oscuro (oscuro de serie) y «Apuntar».
- **Ordenador**: barra lateral con las 7 páginas. **Móvil**: pestañas que se deslizan bajo la cabecera.
- Cada cifra: nombre, valor, cambio frente al periodo anterior (▲/▼ con color *y* signo; en porcentajes, «pp»), una línea pequeña de las últimas 12 semanas y de dónde sale (las apuntadas a mano llevan el borde de rayas).
- Gráficos: líneas con cruz y ficha al pasar el ratón o el dedo, barras horizontales, embudo, mapa de calor de cohortes y barra partida para repartos. Colores de la paleta validada del skill `dataviz` (uno por cosa, siempre el mismo: activas azul, altas naranja, Instagram rosa…). Ningún gráfico con dos escalas.

## Qué hay en cada página

| Página | Qué se ve | De dónde sale |
|---|---|---|
| **Vistazo** | Estado general (Producto, Crecimiento, Sistema, Calidad con Bien / Vigilar / Atención), 8 cifras clave (activas, altas, vuelven a 7 días, grupos activos, visitas web, seguidores, instalaciones, coste), evolución semanal, embudo visita → descarga → instalación → alta → apunta en 24 h → grupo, retención y tabla de canales (toca uno para ir a su página) | App: `kpis_resumen`. Web, redes y tiendas: `kpis_manual` |
| **App** | Cuentas, altas, activas (mes/semana/día), uso diario, crecimiento, apuntan en 24 h, grupo en 7 días, retención por cohortes (12 semanas), qué usan / qué tienen configurado, Juntos (grupos, tamaño, invitaciones, altas por invitación vs. directas) y tickets | `kpis_resumen` |
| **Web** | Visitas, visitantes, clics en «Descargar», conversión, visitas por semana, de dónde llegan, páginas más vistas, páginas vistas, rebote | `kpis_manual` (fuente `web`) |
| **Blog** | Visitas, tiempo de lectura, clics hacia la app, suscriptores, origen y artículos más leídos | `kpis_manual` (fuente `blog`) |
| **Redes** | Totales y una tarjeta por red (seguidores, alcance/vistas, interacciones, tasa de interacción, publicaciones) y seguidores por semana | `kpis_manual` (`instagram`, `tiktok`, `youtube`, `linkedin`) |
| **Tiendas** | Instalaciones, visitas a las fichas, conversión, desinstalaciones; Google Play y App Store por separado con nota, reseñas y cierres | `kpis_manual` (`play`, `app_store`) |
| **Sistema** | Coste del mes y por activa, cuentas que entraron, borradas, base de datos (con la raya de los 350 MB), en qué se va el dinero, tablas más grandes, tareas automáticas | `kpis_resumen` |

Sin datos, cada parte enseña un estado vacío con «Apuntar a mano» / «Importar CSV». Nunca se inventan cifras fuera del modo demo. Se respeta «<5» (de 1 a 4 personas).

## Cifras de fuera: qué apuntar (tabla `kpis_manual`, ya existe)

Una fila por **fecha** (el lunes de la semana), **fuente**, **dato** y **valor**. Repetir fecha + fuente + dato corrige, no duplica.

| Fuente | Datos | Cómo se cuentan |
|---|---|---|
| `web` | `visitas`, `visitantes`, `paginas_vistas`, `clics_descargar`, `rebote_pct`, `pag_<página>`, `origen_<sitio>` | se suman en el periodo (rebote: media) |
| `blog` | `visitas`, `tiempo_seg`, `clics_app`, `suscriptores`, `art_<artículo>`, `origen_<sitio>` | suma (tiempo: media; suscriptores: la última) |
| `instagram`, `tiktok`, `youtube`, `linkedin` | `seguidores`, `alcance` o `visualizaciones`, `interacciones`, `publicaciones`, `clics_perfil` | seguidores: la última cifra; lo demás, suma |
| `play`, `app_store` | `visitas`, `instalaciones`, `desinstalaciones`, `nota`, `resenas`, `cierres_pct` | nota, reseñas y cierres: la última; lo demás, suma |
| `coste` | `usd` | suma (ya lo usaba `kpis_resumen`) |

**CSV**: `fecha,fuente,dato,valor` (con o sin cabecera; también con `;` y decimales con coma). Ejemplo: `2026-11-23,web,pag_inicio,420`. Los nombres se limpian solos («Pág Inicio» → `pag_inicio`).

## Propuestas (NADA aplicado; pendiente de tu visto bueno)

1. **Android / iPhone / web en la App** (sin coste). **Revisado el 29/11 con los datos reales: hoy la plataforma no se guarda en ningún sitio.** `avisos_dispositivos.plataforma` solo la escribe Android y siempre como `android` (y solo quien activó los avisos); iPhone usa Atajos y la web no registra nada; `movimientos.origen` solo dice `aviso`. Así que no se puede contar con lo que hay. Solución mínima, sin columnas nuevas: la app anota en su propia configuración `plataformas = {android|ios|web: último día de uso}` (como mucho una vez al día, al abrir; nunca modelo, versión ni IP) y una función nueva `kpis_plataformas(desde, hasta)` (`supabase/migrations/2026-11-29_kpis_plataformas.sql`, APLICADA el 29/11 tras la revisión de Datos y Seguridad) cuenta personas por aparato con «<5» y solo para administradores. El panel ya la llama: mientras no exista, la tarjeta dice «Todavía no se mide»; en cuanto exista y haya datos, se enciende sola. **Hecho el 29/11 (rama `fase39/kpis-plataforma`, sin publicar): (a)** `anotarPlataforma()` en `app.js` (al cargar la configuración y al volver a la app; una vez al día por aparato; en jsdom solo con `window.__plataformaTest`) y una fila en `privacidad.html` (ES/EN); prueba `tests/test232_plataformas.js`. Pasos: (a) cambio pequeño en `app.js` (anotar el aparato), (b) esperar a que los usuarios actualicen, (c) revisión de Datos y Seguridad y tu «sí» para aplicar la función.
2. **Activas por día** (sin coste). Hoy la serie más fina es por semana; con 7 días la línea pequeña usa las últimas 12 semanas. Se podría añadir `activas_por_dia` al resumen.
3. **Web y blog automáticos**. Vercel Web Analytics se ve en su panel; la exportación automática («Drains») creo que es solo del plan Pro (unos 20 $/mes) — **a comprobar**. Gratis: copiar cada lunes las cifras o el CSV que exporta Vercel con «Importar CSV».
4. **Redes automáticas** (gratis, con trabajo): Instagram por la API de Meta (cuenta profesional + página de Facebook + token largo), YouTube con su API de datos, TikTok solo con su API de empresas tras una revisión. Una función de Supabase los lunes lo guardaría en `kpis_manual`. Las claves irían **solo** a los secretos de Supabase.
5. **Tiendas automáticas** (gratis): Google Play deja los informes de instalaciones en un Cloud Storage (cuenta de servicio) y App Store Connect tiene API de informes (clave JWT). Igual: función semanal → `kpis_manual`, claves en secretos.

Mientras no se conecte nada, lo que hay funciona con 5 minutos a la semana apuntando a mano.

## No probado

- En un móvil real y en Safari de iPhone (solo Chromium a 390 y 1440 px, claro y oscuro).
- Con tu cuenta y tus datos reales (las pruebas usan un Supabase falso y el modo demo).
- Que `kpis_resumen` tarde poco al pedirlo 3 veces seguidas (periodo, anterior y 12 semanas).
