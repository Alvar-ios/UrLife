# 60 · Avisos de Juntos en iPhone con la app cerrada

Fecha: 29/11/2026 · Rama: `fase40/avisos-iphone` (sin publicar)

## Qué cambia para ti

En Android, cuando alguien apunta un gasto compartido o te paga, te llega un aviso aunque la app esté cerrada. Esta rama hace lo mismo en iPhone. Los recordatorios del propio móvil ya funcionaban; esto es solo lo de **Juntos**.

## Cómo está hecho (sin jerga)

- La app pide permiso de avisos (ya lo hacía) y, si lo das, Apple le da un «número de móvil». La app lo guarda en tu fila de dispositivos de Supabase (la misma tabla que usa Android).
- Cuando alguien apunta algo en un grupo, la función `avisar` (la que ya existe) manda el aviso. Para Android sigue yendo por Firebase. Para iPhone va **directo a Apple**: no hace falta Firebase en iPhone.
- Si Apple dice que ese móvil ya no existe, se borra su número. Si falla otra cosa, no se borra.
- De noche (22:00–9:00) el aviso llega sin sonido, igual que en Android. Máximo 20 al día, igual que en Android.
- Al cerrar sesión se borra el número de ese iPhone.

## Lo que tienes que hacer tú (en este orden)

Los nombres de los menús de Apple están escritos de memoria: si algo se llama distinto, busca lo parecido. **No he podido comprobar los menús.**

1. **Activar los avisos en la app, ANTES de compilar.** Entra en developer.apple.com → «Certificates, Identifiers & Profiles» → «Identifiers» → `es.palomapp.finanzas` → marca **Push Notifications** → guarda. (Es importante hacerlo antes: el perfil de firma se crea con lo que esté marcado en ese momento.)
2. **Crear la clave de avisos.** En la misma zona → «Keys» → «+» → ponle un nombre (por ejemplo «PalomApp avisos») → marca **Apple Push Notifications service (APNs)** → continuar → registrar → **descargar el archivo `.p8`**. Solo se puede descargar **una vez**: guárdalo en tu gestor de claves.
3. **Apuntar dos datos** (no son secretos, pero los necesitas): el **Key ID** (10 letras y números, sale en la clave) y tu **Team ID** (arriba a la derecha en la cuenta de Apple, o en «Membership»).
4. **Guardar los datos como secretos de Supabase.** Supabase → tu proyecto → Edge Functions → «Secrets». Crea tres:
   - `APNS_KEY_P8` → abre el `.p8` con un editor de texto y pega **todo** su contenido.
   - `APNS_KEY_ID` → el Key ID.
   - `APNS_TEAM_ID` → el Team ID.
   Nunca los pegues en el chat, ni en GitHub, ni en el código (el repositorio es público).
5. **Volver a desplegar la función `avisar`** con el código nuevo de esta rama. **Con «Verify JWT» apagado**, como está ahora (si se enciende, los avisos dejan de funcionar). Esto lo hago yo cuando me digas «sí»; no lo he tocado.
6. **Compilar para TestFlight.** Cuando me digas «publica», paso la rama a `main`. Luego, en GitHub → Actions → «App de iPhone» → «Run workflow» sobre `main`. Si hay un fallo de firma con «aps-environment», revisa el paso 1.
7. **Instalar desde TestFlight y probar** (lista de abajo).

Si algún día quieres probar con una versión «de pruebas» de Apple (no TestFlight), añade el secreto `APNS_SANDBOX` con valor `1`. Con TestFlight no hace falta.

## Prueba en un iPhone real (lo que no he podido hacer yo)

- [ ] Al entrar, la app pide permiso de avisos. Di que sí.
- [ ] En Tú → Avisos, «Juntos» está encendido y no sale el texto de «aún no puede recibirlos».
- [ ] Con la app **cerrada del todo** (deslizada hacia arriba), otra persona apunta un gasto contigo: llega el aviso con el nombre del grupo y tu parte.
- [ ] Tocar el aviso abre PalomApp en ese grupo (o en esa persona).
- [ ] Entre 22:00 y 9:00 llega sin sonido.
- [ ] Apagar «Juntos» en Avisos: dejan de llegar.
- [ ] Cerrar sesión: dejan de llegar a ese iPhone.
- [ ] Si no ves la vista previa en la pantalla bloqueada: Ajustes del iPhone → Notificaciones → PalomApp → «Mostrar previsualizaciones».

## Si algo falla

- **No llega nada:** Supabase → Edge Functions → `avisar` → «Logs». Busca `apns`. «InvalidProviderToken» = Key ID, Team ID o `.p8` mal pegados. «BadDeviceToken» = prueba sandbox con `APNS_SANDBOX`. «TopicDisallowed» = falta activar Push Notifications en el paso 1.
- **La compilación falla al firmar:** mira el paso 1. Si no se activó a tiempo, el compilador quita el permiso de avisos solo (para no romper la subida) y los avisos no funcionarán hasta activarlo y volver a compilar.
- Sin los tres secretos, la función **no rompe nada**: los iPhone simplemente no reciben avisos y Android sigue igual.

## Cambios de Supabase propuestos (nada aplicado)

1. Volver a desplegar `avisar` (código en `supabase/functions/avisar/`) y crear los tres secretos. Pendiente de revisión por Datos y Seguridad.
2. Opcional y de adorno: ahora la función `avisos_token` apunta todo como «android». Funciona igual, pero en el panel se vería todo como Android. Si lo quieres separar, hay que añadir una opción «plataforma» a esa función (solo añade, no borra nada). Se puede dejar para más adelante.

## Qué no se ha probado

- Nada en un iPhone real ni en Xcode: solo las pruebas automáticas (lógica del servidor, firma de la clave, la app con un iPhone simulado) y que la app de iPhone **compila** en GitHub.
- El envío real a Apple desde Supabase (no hay claves aquí).
- Los nombres exactos de los menús de Apple.
