# 58 · Conectar redes y tiendas al panel (29/11/2026)

**Para qué sirve:** que las cifras de Instagram, YouTube, TikTok, Google Play, App Store y la web lleguen **solas** al panel (`panel.html`, ver `docs/57-panel-bi.md`), en vez de apuntarlas a mano cada lunes.

**Estado: solo guía. No se ha conectado nada ni se ha escrito código.** Investigado el 29/11/2026 en las páginas oficiales. Lo que no he podido comprobar va marcado con **[SIN VERIFICAR]**: antes de fiarte, míralo en pantalla al hacerlo. Las pantallas de Meta, Google y Apple cambian de sitio los botones a menudo; si un nombre no coincide, busca el parecido.

## Reglas que valen para todo (leer una vez)

1. **Ninguna clave, token ni contraseña va al chat, al código ni al repositorio** (el repositorio es público). Cada vez que esta guía diga «guárdalo como secreto `X`», es en Supabase → tu proyecto → **Edge Functions** → **Secrets** → **Add new secret** (nombre `X`, valor lo que has copiado) → **Save**.
2. Si alguna vez pegas una clave por error en un sitio público (chat, GitHub, captura), **bórrala y crea otra** en la misma plataforma. Es gratis y tarda un minuto.
3. Haz las conexiones **de una en una**. Cuando una funcione, para; no hace falta conectar todo el mismo día.
4. Usa siempre la cuenta de **empresa/creador nueva** (`@palomapp_es`) y un correo de la marca, no tu cuenta personal, cuando la plataforma lo permita.
5. Todo se guarda en `kpis_manual`. **Ojo con un detalle del nombre:** en `docs/57` la columna se llama «dato», pero en la tabla real (migración `2026-11-10_kpis`) se llama **`clave`**: `fecha, fuente, clave, valor`, con `unique (fecha, fuente, clave)`. Repetir la misma fecha + fuente + clave corrige, no duplica. Fuente y clave: solo `a-z`, `0-9` y `_`, hasta 30 y 60 letras.
6. La fecha de cada fila es **el lunes** de la semana a la que corresponde la cifra (como ya hace el panel).

## Resumen y orden recomendado

| Orden | Qué | Facilidad | Valor | Coste | ¿Revisión de la plataforma? | Tiempo (1.ª vez) |
|---|---|---|---|---|---|---|
| 1 | **YouTube** (A: solo clave pública; B: añadir analíticas) | Fácil (A) / media (B) | Medio | 0 € | No | A: 15 min · B: +30 min |
| 2 | **Instagram** | Media | Alto (es tu red principal) | 0 € | No para tu propia cuenta (**ver riesgos**) | 45-60 min |
| 3 | **Web** (Vercel Web Analytics) | Fácil de probar | Alto (visitas → descargas) | 0 € si Vercel lo deja en Hobby | No | 15 min |
| 4 | **Google Play** | Media-difícil | Alto (instalaciones) | 0 € | No | 45 min |
| 5 | **App Store Connect** | Media | Alto (descargas) | 0 € | No | 30-45 min |
| 6 | **TikTok** | Difícil | Bajo para una cuenta pequeña | 0 € | **Sí**, y es probable que la rechacen | Mejor **a mano** |

Por qué este orden: YouTube A y la web son lo más rápido; Instagram es lo que más te interesa de las redes; las tiendas dan las cifras más valiosas pero piden más pasos y esperar un par de días a que salgan los primeros datos; TikTok no compensa.

---

## 1. YouTube

**Hay dos niveles.** Haz el A y, si te gusta, el B.

- **A. Datos públicos** (suscriptores, visualizaciones totales, número de vídeos). Solo hace falta una **clave de API**. Sin permisos de nadie, sin caducidad.
- **B. Analíticas del canal** (visualizaciones y minutos vistos por semana, suscriptores ganados y perdidos, «me gusta», comentarios). Necesita entrar con tu cuenta (OAuth) y un «token de actualización».

**Coste:** gratis. La API de datos da por defecto **10.000 unidades al día** **[SIN VERIFICAR, lo recuerdo de la documentación; la página de cuotas no se pudo abrir]**; pedir los datos de un canal cuesta 1 unidad, así que sobra por mucho.

### A. Clave pública (≈15 min)

1. Entra en https://console.cloud.google.com con la cuenta de Google **de la marca** (la que gestiona el canal).
2. Arriba, selector de proyecto → **Proyecto nuevo** → nombre `palomapp-redes` → **Crear**. Asegúrate de que queda seleccionado.
3. Menú ☰ → **APIs y servicios** → **Biblioteca** → busca **YouTube Data API v3** → **Habilitar**.
4. **APIs y servicios** → **Credenciales** → **Crear credenciales** → **Clave de API**. Se muestra una clave larga: **cópiala**.
5. En esa misma clave, **Editar** → «Restricciones de API» → **Restringir clave** → marca solo **YouTube Data API v3** → **Guardar**. (Así, si se filtra, solo vale para leer datos públicos de YouTube.)
6. Guárdala en Supabase como secreto **`YT_API_KEY`**.
7. Busca el **ID de tu canal**: YouTube → tu foto → **YouTube Studio** → **Personalización** → **Información básica** → «URL del canal»; el ID empieza por `UC…`. Guárdalo como secreto **`YT_CHANNEL_ID`** (no es secreto de verdad, pero así vive todo en un sitio).

Qué podrá leer la función: `suscriptores`, `visualizaciones totales` y `vídeos`. Nota: YouTube **redondea** los suscriptores a 3 cifras significativas (por ejemplo 1.230, no 1.234) **[SIN VERIFICAR: lo recuerdo de la documentación]**; con un canal pequeño (menos de 1.000) saldrá exacto.

### B. Analíticas con tu cuenta (≈30 min)

Se hace una sola vez. **Cuidado con un fallo típico:** si dejas la pantalla de permisos en «Pruebas», **el token caduca a los 7 días** y la conexión se rompe cada semana. Confirmado en la ayuda de Google: en estado «Testing» las autorizaciones y los tokens de actualización caducan a los 7 días; en «In production» no.

1. En el mismo proyecto: **APIs y servicios** → **Biblioteca** → **YouTube Analytics API** → **Habilitar**.
2. **Pantalla de consentimiento de OAuth** (a veces llamada «Google Auth Platform» → «Público»): tipo **Externo**; nombre de la app `PalomApp redes`; correo de la marca; guardar.
3. En esa pantalla, **Público** → **Publicar app** (pasa de «Pruebas» a «En producción»). Te saldrá un aviso de «app no verificada»: **no hace falta verificarla**, es solo para ti. El límite de 100 usuarios no te afecta (el único usuario eres tú). **[SIN VERIFICAR el texto exacto del aviso; la regla de 100 usuarios y la caducidad a 7 días sí están en la ayuda de Google.]**
4. **Credenciales** → **Crear credenciales** → **ID de cliente de OAuth** → tipo **Aplicación web** → en «URI de redireccionamiento autorizados» añade exactamente `https://developers.google.com/oauthplayground` → **Crear**. Copia el **ID de cliente** y el **Secreto de cliente**.
5. Guárdalos en Supabase como **`YT_CLIENT_ID`** y **`YT_CLIENT_SECRET`**.
6. Abre https://developers.google.com/oauthplayground → rueda ⚙ arriba a la derecha → marca **Use your own OAuth credentials** → pega el ID y el secreto (**solo aquí, en esta página de Google; no en el chat**).
7. En el paso 1 de la izquierda, en «Input your own scopes» escribe `https://www.googleapis.com/auth/yt-analytics.readonly` → **Authorize APIs** → elige la cuenta de la marca → **Continuar** pese al aviso → **Permitir**.
8. Paso 2 → **Exchange authorization code for tokens**. Copia el **Refresh token** (empieza por `1//`).
9. Guárdalo en Supabase como **`YT_REFRESH_TOKEN`**.
10. Cierra el Playground sin guardar nada más. En https://myaccount.google.com/permissions podrás **revocar** el acceso cuando quieras.

**Riesgos:** (a) si cambias la contraseña de Google o quitas el permiso, el token deja de valer y hay que repetir los pasos 6-9; (b) Google también borra tokens que **no se usan en 6 meses** **[SIN VERIFICAR]**: como la función lo usa cada semana, no pasa; (c) un fallo conocido: algunos proyectos «en producción» ven revocaciones raras a los pocos días (hay quejas en el foro de Google). Si te pasa, la función avisará (ver diseño) y la cifra de la parte A seguirá llegando.

---

## 2. Instagram

**Requisitos antes de empezar:**
- La cuenta `@palomapp_es` tiene que ser **Profesional** (de empresa o de creador). En Instagram → Configuración → **Tipo de cuenta y herramientas** → **Cambiar a cuenta profesional**.
- Una cuenta de **desarrollador de Meta** (https://developers.facebook.com → **Empezar**; pide verificar teléfono). Se hace con tu Facebook personal; no se muestra en la cuenta de la marca.
- **No hace falta página de Facebook** con la vía que usamos («Instagram API con Instagram Login»), a diferencia de la antigua. (Ojo: la propuesta 4 de `docs/57` hablaba de «página de Facebook»; con esta vía no es necesaria.)

**Coste:** gratis. **¿Revisión de Meta?** Según la documentación oficial, si la app es **solo para una cuenta que tú gestionas**, el acceso «estándar» **no requiere Revisión de la App**; la revisión y el «acceso avanzado» son para empresas que dan servicio a terceros. **Lo he leído en la tabla de Meta, pero la parte del «modo desarrollo» y los roles de probador no pude verificarla [SIN VERIFICAR].** Si al pedir permisos Meta te los deniega mientras la app está en «Desarrollo», añádete como **Instagram tester** en Roles de la app (paso 7).

### Pasos (≈45-60 min)

1. Entra en https://developers.facebook.com/apps → **Crear app**.
2. Nombre `PalomApp redes`, tu correo. Cuando pregunte qué quieres hacer, elige **Gestionar mensajes y contenido en Instagram** (caso de uso de Instagram). Tipo de app: **Business** (empresa). **[SIN VERIFICAR el texto exacto: Meta ha renombrado estas pantallas varias veces.]**
3. En el panel de la app, menú izquierdo: **Instagram** → **Configuración de API con inicio de sesión de Instagram** (Instagram API setup with Instagram business login).
4. En «Generar tokens de acceso» pulsa **Añadir cuenta** → entra con `@palomapp_es` → acepta los permisos. (Los permisos que necesitamos son `instagram_business_basic` y `instagram_business_manage_insights`.)
5. Junto a la cuenta pulsa **Generar token** → vuelve a iniciar sesión → **copia el token**. Según Meta, los tokens generados aquí son **de larga duración: 60 días**.
6. **No lo pegues en el chat.** Guárdalo en Supabase como secreto **`IG_TOKEN_INICIAL`**. También copia el **ID de la app de Instagram** y la **clave secreta de la app de Instagram** (misma pantalla, «Configuración de la app de Instagram») y guárdalos como **`IG_APP_ID`** y **`IG_APP_SECRET`**.
7. Si en algún paso Meta dice que no tienes permiso: panel de la app → **Roles de la app** → **Roles** → añade tu cuenta de Instagram como **Instagram tester** y acéptalo desde Instagram → Configuración → «Apps y sitios web» → «Invitaciones de probador». **[SIN VERIFICAR]**
8. Prueba (solo tú, para ver que funciona; sustituye el token en tu ordenador, **sin pegarlo en el chat**): abre en el navegador `https://graph.instagram.com/v27.0/me?fields=user_id,username,followers_count,media_count&access_token=TU_TOKEN`. Si sale tu usuario, está bien. (La versión `v27.0` es la que sale en la guía de Meta de hoy; si falla, quita la versión.)

### Qué cifras hay y con qué límites

- `followers_count` y `media_count` salen directos del perfil **[SIN VERIFICAR que se devuelvan con cuentas pequeñas; es lo habitual]**.
- Insights de cuenta (`reach` alcance, `views`, `total_interactions`, `profile_links_taps`, `accounts_engaged`) con `metric_type=total_value`, pidiendo con `since` y `until` el rango de la semana. Confirmado en la documentación de Meta. Nota: **`views` está marcado «en desarrollo»**.
- **Con menos de 100 seguidores Meta no devuelve** la serie de seguidores por día (`follower_count`) ni datos demográficos. Por eso guardamos nosotros `followers_count` cada lunes y construimos la serie.
- Los datos pueden tardar **hasta 48 horas** en estar completos: la función debe leer la semana **anterior** ya cerrada (ver diseño).

### El token caduca cada 60 días (lo más delicado)

- Se renueva con `GET https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=TOKEN`. Condiciones (confirmadas en la guía de Meta): el token debe tener **más de 24 horas**, **no estar caducado** y tener el permiso `instagram_business_basic`. Si pasan **60 días sin renovarlo, muere para siempre** y hay que repetir los pasos 4-6.
- Por eso la función semanal **renueva el token cada lunes** (así nunca se acerca a los 60 días). El token nuevo no puede guardarse en los Secrets desde la propia función, así que se guarda en una tabla privada (ver diseño). Revisión de **Datos y Seguridad** antes de aplicarlo.

---

## 3. Web (palomapp.es)

**Qué hay hoy:** Vercel Web Analytics, que no usa cookies. Vercel publica una **API de Web Analytics** (documentación actualizada el 26/06/2026): permite pedir visitas y visitantes con `visits/count` y `visits/aggregate`, agrupar por día, ruta, país, sitio de origen, y filtrar por página, con un **token de acceso de Vercel**. Es el endpoint `https://api.vercel.com/v1/query/web-analytics/...`.

**Lo que NO he podido confirmar [SIN VERIFICAR]:** si esa API responde en el plan **Hobby**. La documentación de la API no dice que exija Pro, pero hay una consulta en el foro de Vercel con un proyecto Hobby que recibe 404 (la causa probable allí era el `teamId`, no el plan, pero **nadie lo confirmó**). **La prueba es gratis: hazla (pasos de abajo).**

**Otros datos confirmados en la página de precios de Vercel:**
- **Hobby:** 50.000 eventos al mes incluidos, **ventana de datos de 1 mes**, sin eventos personalizados. Si te pasas, se **pausa** la recogida (no te cobran).
- **Pro:** 0,03 $ por cada 1.000 eventos, ventana de 12 meses, eventos personalizados. Extra «Web Analytics Plus»: +10 $/mes por equipo.
- **«Drains»** (exportar los datos en bruto a otro sitio): **solo Pro y Enterprise**, y se cobra por gigas. **No hace falta** para nosotros.
- Con la ventana de 1 mes en Hobby, una consulta **semanal** basta (guardamos las cifras en `kpis_manual` y así tenemos el histórico aunque Vercel olvide).

### Pasos para probar la API (≈15 min)

1. Entra en https://vercel.com → tu foto → **Settings** → **Tokens** → **Create Token** → nombre `panel-lectura`, ámbito: tu cuenta personal (o el equipo que tenga el proyecto), caducidad **1 año** → **Create** → **copia el token** (solo se ve una vez).
2. Guárdalo en Supabase como secreto **`VERCEL_TOKEN`**.
3. Abre el proyecto de la web en Vercel → **Settings** → **General** → copia el **Project ID** (`prj_…`). Guárdalo como **`VERCEL_PROJECT_ID`**. Si el proyecto está en un **equipo** (no en tu cuenta personal), copia también el **Team ID** (`team_…`, en Settings del equipo) y guárdalo como **`VERCEL_TEAM_ID`**. Si está en tu cuenta personal, **no lo pongas** (con un `teamId` equivocado sale el 404 del foro).
4. Cuando se implemente la función, la primera prueba será una consulta sencilla de visitas de los últimos 7 días. Si responde datos: **resuelto, gratis**. Si da 404 con todo bien puesto: no hay API en Hobby y pasas al plan B.
5. Un token de Vercel con ámbito de cuenta puede leer **todo** lo de esa cuenta: por eso nunca debe salir de los Secrets. Se puede revocar en la misma pantalla.

### Plan B si la API no vale en Hobby (todo comprobado salvo precios marcados)

| Opción | Coste | Notas |
|---|---|---|
| **Seguir a mano** con «Importar CSV» del panel (copiar cada lunes las cifras del panel de Vercel) | 0 € | 5 minutos a la semana. Es lo que ya funciona. |
| **GoatCounter** (https://www.goatcounter.com) | Gratis para uso no comercial según su web **[SIN VERIFICAR; PalomApp es un proyecto con ánimo comercial futuro: lee sus condiciones antes]** | Sin cookies. API con token (Bearer): `stats/total`, `stats/hits`; límite 4 peticiones/segundo (confirmado). |
| **Umami Cloud** | Tiene plan gratuito limitado **[SIN VERIFICAR precios y límites; la página no se pudo abrir]** | Sin cookies. API con clave. |
| **Plausible** | **Desde 9 $/mes** (10.000 visitas); **la API de estadísticas es del plan de 19 $/mes** (según un artículo de 2026, **[SIN VERIFICAR en su web]**) | Sin cookies. El más cuidado, pero de pago. |
| **Vercel Pro** | 20 $/mes por persona (precio de Vercel, **[SIN VERIFICAR hoy]**) | Solo si ya lo pagas por otro motivo. |

Si cambias a una de estas, hay que **añadir su etiqueta de seguimiento a la web** (cambio de código en `index.html`, `privacidad.html`, etc.), actualizar la política de privacidad y el aviso de cookies si lo hubiera. Eso lo hace Desarrollo, y Datos y Seguridad lo revisa antes.

---

## 4. Google Play Console

**Qué se puede leer:** Play deja los informes de **estadísticas** (instalaciones, desinstalaciones, notas, cierres) y de **valoraciones/reseñas** en un **bucket privado de Google Cloud Storage** de tu cuenta de desarrollador. Confirmado en la ayuda de Google Play. Hay también una «API Developer Reporting» (Play Developer Reporting API) para cierres y rendimiento **[SIN VERIFICAR; no la he mirado a fondo; para empezar basta el bucket]**.

**Coste:** gratis (leer unos CSV pequeños no cuesta, y el bucket lo mantiene Google). **¿Revisión?** No.

**Aviso de retraso:** Google dice que los datos se publican «**entre 3 y 7 días**» después, en CSV **mensuales** que se van rellenando. La cifra de la semana pasada puede cambiar al releerla: por eso la función **reescribe** (no suma) las semanas de las últimas 3 semanas.

### Pasos (≈45 min)

1. En Google Play Console → **Descargar informes** → **Estadísticas** (o «Download reports → Statistics»). Junto al título de la sección hay **Copiar URI de Cloud Storage**: te da algo como `gs://pubsite_prod_rev_0123…/stats/installs/`. **Apunta solo el nombre del bucket** (`pubsite_prod_rev_…`) y guárdalo como secreto **`PLAY_BUCKET`**.
2. Hay que crear una **cuenta de servicio** (un «usuario robot») en Google Cloud. En https://console.cloud.google.com, mismo proyecto `palomapp-redes` (o uno nuevo) → **IAM y administración** → **Cuentas de servicio** → **Crear cuenta de servicio** → nombre `lector-play` → **Crear y continuar** → **sin roles** → **Listo**.
3. Entra en esa cuenta → pestaña **Claves** → **Agregar clave** → **Crear clave nueva** → **JSON** → se descarga un archivo. **No lo abras en el chat ni lo subas a GitHub.** Ábrelo con el Bloc de notas, **copia todo el contenido** y guárdalo en Supabase como secreto **`PLAY_SA_JSON`**. Después **borra el archivo descargado**.
4. Copia el **correo de la cuenta de servicio** (acaba en `…iam.gserviceaccount.com`).
5. En Play Console → **Usuarios y permisos** (Users and permissions) → **Invitar usuarios nuevos** → pega ese correo → permisos de **cuenta**: «**Ver información de la aplicación y descargar informes en bruto**» (View app information) con alcance **Global** (la ayuda de Google exige «Global» para los informes en bruto). **No des permiso financiero.** → **Invitar**.
6. Los permisos pueden tardar horas en activarse. Cuando se implemente, la función listará `stats/installs/` en el bucket y buscará los archivos `installs_es.palomapp.finanzas_AAAAMM_….csv` (el nombre del paquete de la app es `es.palomapp.finanzas`).

**Detalles de los archivos [SIN VERIFICAR el nombre exacto]:** la ayuda de Google lista las separaciones por versión, operador, país, dispositivo, idioma y Android; el resumen general lo conozco como `…_overview.csv` pero **la ayuda de hoy no lo lista**: habrá que mirarlo mirando el bucket una vez. Además, estos CSV suelen venir en **UTF-16** y con fechas por día. La función tiene que tratarlo.

**Riesgos:** la clave JSON es un secreto fuerte (da lectura a los informes). Si se filtra: Google Cloud → la cuenta de servicio → Claves → **borrar** la clave; y en Play Console, quitar al usuario.

---

## 5. App Store Connect (iPhone)

**Qué se puede leer:** la **API de informes de analíticas** (Analytics Reports API): informes en bruto, diarios/semanales/mensuales, de descubrimiento y visitas a la ficha, **descargas**, instalaciones y desinstalaciones, sesiones, cierres. Confirmado en la ayuda de Apple. También existen los informes de **ventas y tendencias** (`/v1/salesReports`) con las descargas por día **[SIN VERIFICAR: lo conozco, pero no he abierto su página; necesita además el «número de proveedor» (Vendor number)]**.

**Coste:** gratis (con la cuenta de Apple Developer que ya pagas). **¿Revisión?** No.

**Cosas que conviene saber (confirmadas por Apple):**
- Los informes llegan como `.txt.gz` (texto con tabuladores, comprimido).
- Para pedir un tipo de informe **por primera vez** hace falta una clave con rol **Admin**. Después, otra clave con rol **Sales and Reports** (o Finance) puede **descargarlos**. Mejor: crea una **clave de solo lectura** para la función, y la de Admin úsala solo ese primer día.
- El primer informe tarda **24-48 horas** en llegar. Un día se considera completo **2 días después**.
- Por **privacidad**, Apple **omite filas con menos de 5 usuarios** y añade ruido pequeño. Con pocas descargas, **muchos días saldrán vacíos o a cero**; es normal.
- Los datos de uso (sesiones, cierres) solo cuentan a quien aceptó compartir diagnósticos.

### Pasos (≈30-45 min)

1. Entra en https://appstoreconnect.apple.com → **Usuarios y accesos** → pestaña **Integraciones** → **API de App Store Connect** (si es la primera vez, **Solicitar acceso** y acepta; solo lo puede hacer el titular de la cuenta).
2. Apunta el **Issuer ID** (un código tipo `69a6de7e-…` arriba de la página). Guárdalo como secreto **`ASC_ISSUER_ID`**.
3. **Generar clave de API** (+) → nombre `panel-lectura` → acceso **Admin** (solo para la petición inicial; ver paso 8) → **Generar**.
4. Apunta el **ID de la clave** (10 letras/números) y guárdalo como **`ASC_KEY_ID`**.
5. **Descargar clave de API**: baja un archivo `AuthKey_XXXX.p8`. **Solo se puede descargar UNA vez.** Ábrelo con el Bloc de notas, copia **todo su contenido** (incluidas las líneas `-----BEGIN PRIVATE KEY-----`) y guárdalo como secreto **`ASC_PRIVATE_KEY`**. Luego **borra el archivo** de tu ordenador o guárdalo en un gestor de contraseñas (nunca en el repositorio).
6. Apunta el **ID de Apple de tu app** (App Store Connect → tu app → Información de la app → «ID de Apple», un número) → **`ASC_APP_ID`**. Y el **número de proveedor** (Ventas y tendencias, arriba) → **`ASC_VENDOR`**.
7. Cuando se implemente, la función hará **una vez** la petición «ONGOING» (informes recurrentes) de las categorías que nos interesan y a partir de ahí solo descargará los informes.
8. Después de ese primer día: **revoca la clave Admin** (App Store Connect → Claves → **Revocar**), crea otra con rol **Sales and Reports** y cambia los secretos `ASC_KEY_ID` y `ASC_PRIVATE_KEY` por los nuevos.

**Riesgos:** la clave `.p8` da acceso a datos de tu app: tratarla como una contraseña. Si hay duda, se **revoca** y se crea otra. La firma (JWT) se hace en la función; el token vale **máximo 20 minutos** (Apple), por eso se firma en cada ejecución.

---

## 6. TikTok

**Veredicto: no merece la pena automatizarlo ahora. Apúntalo a mano.**

Lo que dicen las páginas oficiales de TikTok (consultadas hoy):
- Para usar sus API **hay que enviar la app a revisión** y «no tendrás acceso a las API hasta que se apruebe». La revisión exige: **sitio web oficial** (no una página de inicio o de login), **política de privacidad y condiciones** visibles, un **vídeo de demostración** (hasta 5 de 50 MB, que muestre todo el flujo de la integración) y una explicación de cada permiso.
- Reglas de TikTok: **«las apps no pueden ser de uso privado o personal»**, las apps «en desarrollo o pruebas» no se aprueban, y una app móvil debe estar publicada en las tiendas. Una función interna que solo lee tus propias cifras **encaja mal** y es fácil que se rechace.
- Los **seguidores, «me gusta» y vídeos** de la cuenta están en el permiso `user.info.stats` (de la Display API). El token de acceso dura **24 horas** y el de actualización **365 días** (ejemplo de TikTok).
- Existe un **modo «sandbox»** (pruebas): hasta 5 sandboxes por app y hasta **10 cuentas de prueba que sean tuyas**, sin enviar a revisión. **No he podido confirmar [SIN VERIFICAR] si en sandbox se pueden leer las cifras de tu propia cuenta con `user.info.stats`**: la página no lo dice. Podría ser una vía de pruebas gratis, pero es un riesgo de perder tiempo.
- **No hay API pública** de TikTok con visualizaciones por periodo, alcance o interacciones para una cuenta pequeña con la Display API: da totales (seguidores, «me gusta», nº de vídeos) y la lista de vídeos con visualizaciones/«me gusta» de cada vídeo **[SIN VERIFICAR el detalle]**.

### Alternativa recomendada: apuntar a mano (5 min/semana, gratis)

1. TikTok → tu perfil → **Menú ☰** → **Herramientas para creadores** → **Analíticas** (necesita cuenta Empresa o Creador; si no la ves, pásate en Ajustes → Cuenta).
2. Mira **Resumen** → últimos **7 días**: visualizaciones de vídeo, visitas al perfil, «me gusta», comentarios, compartidos y **seguidores**.
3. En el panel → **Apuntar** → fuente `tiktok`: `seguidores`, `visualizaciones`, `interacciones`, `publicaciones` (nombres que el panel ya entiende).
4. Alternativa: en TikTok → Analíticas → **Descargar datos** (CSV) si te lo ofrece **[SIN VERIFICAR]** → «Importar CSV» del panel (formato `fecha,fuente,clave,valor`; hay que reorganizarlo a mano).

---

## Diseño de la función semanal `redes-semana` (para implementar después)

**Nada de esto está hecho.** Es la propuesta para cuando el dueño diga «adelante».

### Dónde vive y cuándo corre

- Función de Supabase en `supabase/functions/redes-semana/`, **protegida** igual que `avisar` (sin Verify JWT, pero exigiendo un secreto de Vault `redes_secreto` en una cabecera; si no coincide, 401).
- La llama **pg_cron + pg_net** los **lunes a las 08:00 UTC** (los datos de Meta y de las tiendas tienen retraso; así `kpis-semana` de las 06:00 ya ha pasado). Nombre del trabajo: `redes-semana`. Es **otra** pieza que `kpis-semana`, que es solo SQL y no hace llamadas a fuera.
- También se puede lanzar a mano desde el panel o con un `curl` del dueño para pruebas, con el mismo secreto.

### Qué lee cada fuente (cada una en su bloque, independientes)

Semana objetivo = la **semana anterior ya cerrada** (de lunes a domingo), y la fila se guarda con la fecha del **lunes** de esa semana. Las «fotos» del momento (seguidores) se guardan con el lunes de **hoy**.

| Fuente (`fuente`) | Qué lee | Claves guardadas en `kpis_manual` |
|---|---|---|
| `youtube` | Data API `channels.list?part=statistics` con `YT_API_KEY` (foto actual); Analytics `reports.query` con el refresh token, métricas `views, estimatedMinutesWatched, subscribersGained, subscribersLost, likes, comments, shares` por la semana | `seguidores`, `visualizaciones`, `minutos_vistos`, `interacciones` (likes+comentarios+compartidos), `publicaciones` (vídeos) |
| `instagram` | `/me?fields=followers_count,media_count` (foto) y `/{id}/insights` con `metric=reach,views,total_interactions,profile_links_taps,accounts_engaged&metric_type=total_value` por la semana | `seguidores`, `publicaciones`, `alcance`, `visualizaciones`, `interacciones`, `clics_perfil` |
| `web` | Vercel Web Analytics: `visits/aggregate` (`by=route`, `by=referrerHostname`, semana) | `visitas`, `visitantes`, `pag_<ruta>`, `origen_<sitio>` (y `clics_descargar` solo si hay evento propio, que en Hobby **no existe**) |
| `play` | CSV de instalaciones del bucket (días de la semana sumados) | `instalaciones`, `desinstalaciones`, `visitas` si el informe lo trae, y `nota` desde el informe de valoraciones |
| `app_store` | Analytics Reports API (descargas, instalaciones/desinstalaciones, visitas a la ficha) | `instalaciones`, `desinstalaciones`, `visitas` |
| `tiktok` | **Nada** (a mano) | — |

Se respetan los nombres de `docs/57`. Las cifras de plataformas con menos de 5 personas ya salen «<5» del lado de Apple; no se tocan. **Nunca se inventa ni se rellena un hueco con 0**: si la fuente no devuelve el dato, **no se escribe la fila** y el panel lo enseña como «sin datos».

### Cómo se guarda

- `upsert` en `kpis_manual` con `on conflict (fecha, fuente, clave) do update` (repetir **corrige**). Se escribe con la **clave de servicio** desde la función; la tabla ya tiene permisos cerrados para el resto.
- Play y las tiendas se **reescriben las últimas 3 semanas** cada lunes (los datos llegan tarde y se corrigen).
- `creado_por` queda vacío en lo automático (no hay usuario), así se distingue de lo apuntado a mano en el panel (borde de rayas).
- **Conviene** (propuesta, no hecha): una columna o convención para que el panel muestre «automático» frente a «a mano». Sin tabla nueva: basta `creado_por is null`.

### Secretos y tokens (todos en Supabase → Edge Functions → Secrets)

`YT_API_KEY`, `YT_CHANNEL_ID`, `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`, `IG_APP_ID`, `IG_APP_SECRET`, `IG_TOKEN_INICIAL`, `VERCEL_TOKEN`, `VERCEL_PROJECT_ID` (+ `VERCEL_TEAM_ID` si hace falta), `PLAY_BUCKET`, `PLAY_SA_JSON`, `ASC_ISSUER_ID`, `ASC_KEY_ID`, `ASC_PRIVATE_KEY`, `ASC_APP_ID`, `ASC_VENDOR`. Ningún nombre ni valor sale en el repositorio, los registros ni las respuestas de la función.

**El único token que cambia solo es el de Instagram.** Propuesta: tabla privada `kpis_tokens (fuente text primary key, token text, caduca date, actualizado timestamptz)`, con RLS activado y **sin ninguna política** (solo la clave de servicio de la función la ve), aplicada con migración **aditiva** y **con confirmación del dueño y revisión de Datos y Seguridad** antes. Cada lunes: lee el token de la tabla (si no hay, usa `IG_TOKEN_INICIAL`), llama a `refresh_access_token`, guarda el nuevo y su fecha de caducidad (hoy + 60 días). **Alternativa** si se prefiere no guardar tokens en la base de datos: renovar a mano cada ~50 días desde la pantalla de Meta y cambiar el secreto (más riesgo de olvido; no recomendado).

### Errores y tokens caducados

1. **Cada bloque va en su propio `try/catch`**: si Instagram falla, YouTube y las tiendas se guardan igual.
2. **Reintentos:** hasta 2 reintentos con espera en errores 5xx o de límite (429). Los 401/403 **no** se reintentan.
3. **Qué cuenta como «caducado/roto»:** Instagram 190/401, Google `invalid_grant`, Apple 401, Vercel 401/403, Play 403.
4. **Registro del resultado:** una fila por fuente y ejecución en una tabla pequeña `kpis_conexiones (fuente, ultimo_ok, ultimo_error, mensaje_corto, actualizado)` (propuesta, aditiva, privada, igual que `kpis_tokens`). El mensaje **nunca** incluye tokens ni la URL con la clave.
5. **Aviso al dueño:** el panel enseña una franja por fuente («Instagram: la conexión caducó el 19/12 — pulsa para ver los pasos de renovar»), con enlace al apartado de esta guía. Opcional: correo con Supabase si lleva 2 lunes seguidos en error. Hasta entonces el panel sigue con los últimos datos buenos y avisa «último dato: fecha».
6. **Instagram con aviso previo:** si faltan menos de 10 días para los 60 y la renovación falló, aviso **antes** de que muera.
7. **No hay datos = no hay fila.** Un 0 solo se guarda si la API dice 0 de verdad.
8. **Límites de cuota:** YouTube ~3 llamadas/semana de 10.000 diarias; Instagram unas 3; Vercel 2; Apple y Play unas pocas. Ninguna se acerca a un límite.
9. **Pruebas** (Calidad, cuando se haga): con servidores falsos para cada API; casos: respuesta vacía, 401, 429, JSON raro, token Instagram a 5 días de caducar, repetir la misma semana dos veces sin duplicar, y que **ningún secreto aparece** en los mensajes de error.
10. **Pantalla vacía honesta:** hasta que cada fuente esté conectada, el panel sigue funcionando con lo apuntado a mano (`docs/57`).

### Orden para implementar

1. YouTube A + web (si Vercel responde en Hobby) → primera versión de `redes-semana`.
2. Tabla `kpis_tokens` + Instagram.
3. YouTube B.
4. Play, luego App Store.
5. `kpis_conexiones` y la franja de avisos del panel.

## Qué no he podido comprobar (resumen)

- Que la API de Web Analytics de Vercel funcione en el plan **Hobby**.
- Modo «desarrollo» y roles de probador de Meta para tu propia cuenta (la tabla de Meta dice que no hace falta Revisión de la App para tu cuenta, pero no vi la explicación del modo desarrollo).
- Que Instagram devuelva `followers_count` e insights con **menos de 100 seguidores** (los seguidores diarios no; el resto, no probado).
- Si YouTube Analytics en una app «en producción pero sin verificar» mantiene el token estable (hay quejas en foros); cuota exacta (10.000/día) y el redondeo de suscriptores.
- Nombres exactos de menús de Google Cloud, Meta y Apple (cambian a menudo).
- Nombre exacto de los archivos de Play (`overview`), formato (UTF-16) y retraso real.
- Precios de Umami, GoatCounter, Plausible (API) y Vercel Pro hoy.
- Si TikTok Sandbox deja leer `user.info.stats` de tu cuenta.
- Páginas que no se pudieron abrir en esta investigación: documentación de YouTube (`developers.google.com/youtube/...`), página de precios de Umami, la ayuda de Roles/Development mode de Meta y la guía de creación de app de Instagram.
- **Nada de esto se ha probado con tus cuentas reales.**
