# 59 · Claves y contraseñas: qué usar y cómo ordenarlo

Fecha: 29/11/2026. Documento de consejo, no toca la web.
Lo que no he podido comprobar va marcado con **[sin verificar]**.

## 1. Recomendación en una frase

Usa **Bitwarden** (plan Premium, unos 20 USD al año) como gestor de contraseñas, con una **frase larga** como contraseña maestra, y activa **llaves de acceso (passkeys) o código de app** en las cuentas importantes. Las claves de PalomApp que usa la web viven en **Supabase, Vercel y GitHub**, y **una copia de seguridad** en Bitwarden.

Alternativa: **1Password** (47,88 USD al año), más pulido y fácil, pero algo más caro.

## 2. Comparativa corta

Precios en USD, tal como los publican las fuentes (el IVA y el euro pueden cambiar la cifra final).

| Gestor | Precio individual hoy | Puntos fuertes | Puntos débiles |
|---|---|---|---|
| **Bitwarden** | Gratis; Premium 19,80 USD/año; Familia 47,88 USD/año ([fuente](https://alternativeto.net/news/2026/1/bitwarden-enhances-premium-and-families-plans-with-more-security-features-and-raises-prices)) | Barato, auditorías externas cada año, avisos de claves repetidas o débiles, hasta 10 llaves de seguridad para su propio 2FA, acceso de emergencia (en pago) | Diseño menos bonito |
| **1Password** | 47,88 USD/año (desde marzo 2026) ([fuente](https://www.macrumors.com/2026/02/24/1password-march-price-increase/)) | Muy fácil de usar, buen autocompletado | Más caro; sin plan gratis **[sin verificar]** |
| **Proton Pass** | Gratis; Plus 23,88 USD el primer año y luego 35,88 ([fuente](https://proton.me/pass/pricing)) | Gratis ilimitado en dispositivos; Plus añade 2FA integrado y acceso de emergencia | Más joven; el plan gratis no trae 2FA integrado |
| **iCloud Llaves / Google** | Gratis | Cómodos para passkeys | Atan todo a un fabricante; pobres para notas y claves API **[sin verificar a fondo]** |
| **KeePassXC** | Gratis | Archivo local, sin nube | Hay que montar tú la sincronización: no es para ti ahora |
| Dashlane, Keeper | **[sin verificar]** | | No los he comparado con fuentes; no hacen falta |

Seguridad de Bitwarden: la página oficial lista informes de auditoría externa de 2018 a 2025 (aplicaciones, extensión, web, red), hechos por expertos externos "como Cure53 e Insight Risk Consulting" ([fuente](https://bitwarden.com/blog/third-party-security-audit/)). No nombra quién hizo cada uno.

## 3. Por qué Bitwarden

1. **Precio**: unos 20 USD al año con todo lo útil (avisos de claves débiles, repetidas o filtradas; llaves FIDO2 en su propia cuenta).
2. **Encaja con claves API**: cada elemento admite notas seguras y campos personalizados **[sin verificar en la app, lo conozco de uso; compruébalo al crear el primero]**.
3. **Móvil y portátil**: app para iPhone y Android y extensión para el navegador (Windows) **[sin verificar en fuente de hoy]**.
4. **Auditado cada año** (ver arriba).
5. **Si algún día lo dejas**, puedes exportar todo.

Por qué no otra: 1Password es igual de bueno y más cómodo, pero cuesta más del doble. Si pesa más la comodidad que el precio, elígelo sin miedo.

### Lo que enseña el caso LastPass
Tras la fuga de 2022, los atacantes se llevaron copias de las cajas fuertes **cifradas**. Quien tenía una contraseña maestra floja o repetida fue descifrado después: se robaron más de 28 millones de dólares en cripto a finales de 2024 y principios de 2025, y 7 millones más en septiembre de 2025 ([fuente](https://www.bleepingcomputer.com/news/security/cryptocurrency-theft-attacks-traced-to-2022-lastpass-breach/)). Lección: **todo depende de que la contraseña maestra sea larga y única.**

## 4. Passkeys y segundo paso (2FA)

- **Passkey (llave de acceso)**: entras con huella o cara, sin contraseña, y no se puede "pescar" con una web falsa. Mejor que contraseña + código.
- **App autenticadora** (códigos de 6 cifras): vale casi en todas partes. Supabase solo admite este tipo para entrar a su panel ([fuente](https://supabase.com/docs/guides/platform/multi-factor-authentication)).
- **Llave física FIDO2 (YubiKey)**: la más fuerte, pero cuesta dinero y se pierde. Para ti, **opcional**: compra dos solo si quieres el máximo (una de repuesto).

Qué dice lo que he comprobado:

| Plataforma | Passkeys / 2FA |
|---|---|
| GitHub | Passkeys disponibles para todos desde 2023 ([fuente](https://github.blog/news-insights/product-news/passkeys-are-generally-available/)) |
| Supabase (panel) | 2FA con app autenticadora; da 10 códigos de recuperación de un solo uso; pide registrar un segundo móvil ([fuente](https://supabase.com/docs/guides/platform/multi-factor-authentication)). Passkeys de Supabase son para los usuarios de TU app, no para tu panel ([fuente](https://supabase.com/docs/guides/auth/passkeys.md)) |
| Facebook / Meta | Passkeys solo en móvil de momento; en ordenador sigue contraseña ([fuente](https://www.macrumors.com/2025/06/18/meta-facebook-passkey-support/)). Dato de junio 2025: puede haber cambiado **[sin verificar hoy]** |
| Apple | Passkeys en la cuenta de Apple; para la cuenta de desarrollador **[sin verificar]** |
| Google | **[sin verificar]** (sé que admite passkeys y llaves, pero no lo he comprobado hoy) |
| Vercel, Cloudflare, IONOS, Firebase, Google Play | **[sin verificar]**. Mira en Seguridad de cada cuenta; si no hay passkey, usa app autenticadora |

Regla práctica: **primero el código de app o passkey en el correo y en Apple/Google/GitHub/Supabase; el resto, cuando puedas.**

### Códigos de recuperación
Cada cuenta que activa 2FA te da códigos de un solo uso. **Guárdalos en Bitwarden (nota segura) y también impresos** en un sitio físico seguro. Si pierdes el móvil y no los tienes, puedes perder la cuenta.

## 5. Dónde va cada secreto del proyecto

Principio: **cada secreto vive en el sitio que lo necesita para funcionar y, además, una copia en Bitwarden.** Nunca en el chat, nunca en el repo (es **público**).

| Secreto | Dónde va |
|---|---|
| Contraseñas de tus cuentas (Supabase, Vercel, GitHub...), códigos de recuperación | Bitwarden |
| Claves de las funciones del servidor (`ORS_KEY`, claves de IA, `avisar_secreto`...) | **Secretos de Supabase / Vault** (y copia en Bitwarden) |
| Claves que necesita la web en Vercel | Variable de entorno de Vercel marcada como **Secret** (antes «Sensitive»): no se puede leer después de guardar ([fuente](https://vercel.com/docs/environment-variables/sensitive-environment-variables)) |
| Claves para compilar y publicar la app (Firebase, firma de iOS, TestFlight) | **Secretos de GitHub** (y copia en Bitwarden) |
| Claves públicas (la de Turnstile del sitio, la «publishable» de Supabase) | Pueden ir en el código; son públicas a propósito |

Ojo: la clave `service_role` de Supabase **nunca** va en la web ni en el repo.

### Reglas
1. **Una clave, un uso.** Nunca la misma en dos servicios.
2. **Generada por el gestor**, de 20 caracteres o más, aleatoria. No se escribe de memoria.
3. **No pegar claves en chats** (tampoco con Claude). Si hace falta que algo use una clave, la pones tú en el secreto del servicio.
4. **Girar (cambiar)** las claves importantes cada cierto tiempo y siempre que haya una sospecha. Frecuencia concreta: **[recomendación mía, sin fuente]**: una vez al año las de pago o con acceso a datos.
5. En GitHub activa **protección de push** y avisos de secretos, que bloquean subir una clave por error (opción de GitHub; compruébala en Ajustes → Seguridad **[sin verificar en tu repo]**).

### Si se filtra una clave
Según la guía de GitHub, **borrarla del código no basta**: hay que **revocarla en el servicio** ([fuente](https://docs.github.com/en/enterprise-cloud@latest/code-security/tutorials/remediate-leaked-secrets/remediating-a-leaked-secret)).
1. Entra en el servicio dueño de la clave y **revócala o bórrala**; crea una nueva.
2. Pon la nueva en Supabase / Vercel / GitHub y en Bitwarden.
3. Mira en el servicio si alguien la usó (registros de actividad).
4. Después, limpia el historial del repo si hace falta (con cuidado, puede romper cosas).
5. Si es la clave de un servicio que cuesta dinero (IA, mapas), mira la factura.

Aviso útil: en abril de 2026 Vercel tuvo un acceso no autorizado a sistemas internos; las variables marcadas como sensibles seguían cifradas y las normales probablemente quedaron expuestas ([fuente](https://dev.to/jon_at_backboardio/vercel-hack-why-you-need-to-rotate-your-non-sensitive-environment-variables-today-25mh), artículo de un blog, no oficial). Conclusión: **en Vercel, todo lo que sea clave, como Secret**, y si algo estaba como "Config", cámbialo y rota.

## 6. Plan de migración paso a paso

Tiempo estimado: **una tarde para lo crítico** y unos minutos al día después.

1. **Crea tu cuenta de Bitwarden Premium** con un correo que controles. Instala la app en el iPhone/Android y la extensión en el navegador del portátil.
2. **Elige la contraseña maestra**: una **frase larga** (5 o 6 palabras sin relación, más de 25 caracteres), que **no uses en ningún otro sitio**. Apréndela. Escríbela en papel y guárdala en casa, no en el móvil.
3. **Activa 2FA en Bitwarden** (app autenticadora o llave) y **guarda su código de recuperación en papel**. Añade a alguien de confianza como acceso de emergencia (es una función de pago).
4. **Importa o apunta tus cuentas** poco a poco. No intentes todas hoy.
5. **Cambia, por este orden**, cada contraseña por una generada (20+ caracteres) y activa 2FA:
   1. Correo principal (si lo roban, restablecen todo lo demás).
   2. Banco y tarjetas.
   3. Apple y Google.
   4. GitHub.
   5. Supabase.
   6. Vercel.
   7. Tiendas de apps (Apple Developer, Google Play), Firebase, Google Cloud.
   8. Dominio (IONOS) y Cloudflare.
   9. Meta y el resto.
6. **Pasa la auditoría del gestor** (Bitwarden: informes de contraseñas repetidas, débiles o expuestas). Ve arreglando de arriba abajo, 5 al día.
7. **Mueve las claves API** a notas seguras o campos de Bitwarden; mira cuáles están repetidas o pegadas en sitios no seguros y **rota** las que lo estén.
8. **Copias de seguridad**: exporta la caja cifrada de vez en cuando y guárdala fuera del móvil. Guarda en papel la contraseña maestra y los códigos de recuperación.
9. **Cuando acabes**, borra las contraseñas guardadas en Chrome/Safari para tener un solo sitio.

## 7. Riesgos y errores comunes

- **Un único punto de fallo.** Si pierdes la maestra y no tienes recuperación, pierdes todo. Por eso: papel, acceso de emergencia y 2FA con códigos guardados.
- **Maestra débil o repetida.** Es el fallo que explotó el caso LastPass.
- **Phishing.** Entra siempre desde el gestor: si no autocompleta, **desconfía** de la web. Las passkeys no se pueden pescar.
- **Correo flojo.** Todo se recupera por el correo: ponle la mejor protección.
- **Códigos SMS.** Peores que app o llave; úsalos solo si no hay otra.
- **Perder el móvil con el 2FA.** Registra un segundo dispositivo y guarda los códigos.
- **Pegar claves en un chat o un repo público.** Aunque se borre, **se da por filtrada**: revocar.

## 8. Qué NO he verificado

- Precio en euros y con IVA de cada gestor (las fuentes dan USD).
- Passkeys/2FA exactos de Google, Apple Developer, Vercel, Cloudflare, IONOS, Firebase y Google Play.
- Dashlane y Keeper; auditorías de Proton Pass y 1Password.
- Campos personalizados y notas en la app móvil de Bitwarden (lo creo, no lo he abierto).
- Frecuencia de rotación (consejo mío).
