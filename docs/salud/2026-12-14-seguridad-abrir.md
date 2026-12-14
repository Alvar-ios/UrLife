# Seguridad antes de abrir PalomApp a desconocidos · 14/12/2026

Departamento: Datos y Seguridad. Revisión de **solo lectura**: no se ha cambiado nada en Supabase, ni permisos, ni funciones, ni secretos, ni código de la app. Todo el SQL de abajo es una **propuesta** que espera el «sí» del dueño.

## 1. Conclusión

1. **Hay un fallo CRÍTICO que hay que arreglar antes de abrir la app a desconocidos.** El nombre de una persona en un grupo puede llevar código escondido que se ejecuta en el móvil de los demás miembros cuando tocan su cara en Juntos. Con eso, alguien podría leer, cambiar o borrar todos los datos de otra persona o quedarse con su sesión. Se arregla cambiando una sola línea (`caraHtml` en `app.js`). Lleva publicado desde el 30/11 y **hay que sacar versiones nuevas de Android y de iPhone**, porque las apps llevan la web dentro.
2. **El CAPTCHA no está encendido en el servidor** (lo he comprobado). Hoy un programa puede crear cuentas en masa, mandar correos de alta a cualquier dirección y gastar el cupo diario de tickets. Antes de encenderlo hay que probar que el CAPTCHA funciona dentro de las apps. Si no funciona, nadie podría entrar desde el iPhone.
3. **La página de privacidad no dice toda la verdad.** Faltan los avisos de iPhone, que pasan por Apple con texto. También faltan el chat del grupo, el enlace del calendario y otros dos servicios de mapas, y la copia de seguridad no es como dice. Apple pide que sea exacta.
4. Las reglas de acceso que he podido revisar están bien hechas: comprueban siempre quién llama y si es del grupo, y las funciones del panel solo responden a los administradores. Sin iniciar sesión no se lee nada de nadie: lo he probado en 32 tablas.
5. Lo demás es Menor. Son 3 funciones que no hace falta tener abiertas, algún saldo que se puede consultar sin ser del grupo (hace falta conocer los códigos internos), límites de uso que faltan y que las copias de seguridad cifradas se pueden descargar desde el repositorio público.

## 2. Tablas

### Lo que he comprobado en vivo (14/12/2026, solo lectura, con la clave pública)

| Comprobación | Resultado | Bien o mal |
|---|---|---|
| Leer 32 tablas sin iniciar sesión | Ninguna devuelve datos de usuarios. Algunas tablas (movimientos, tareas, config, golf…) dejan preguntar, pero responden vacío. Solo se leen los precios de gasolina, a propósito | Bien |
| Confirmación de correo al darse de alta | Activada. Las cuentas anónimas están apagadas | Bien |
| CAPTCHA al entrar | **No se pide**: una entrada sin CAPTCHA llega a comprobar la contraseña | Mal |
| `activos-api` con un pase falso | Rechazado (Supabase comprueba la firma antes de llegar al código) | Bien, por ahora |
| Lista de tablas y funciones sin sesión | Cerrada | Bien |
| Archivos (storage) | No hay espacios de archivos visibles y la app no los usa | Bien |
| Cabeceras de seguridad de la web | Solo HTTPS obligatorio. No hay CSP (las reglas que le dicen al navegador qué código puede ejecutar) ni protección contra que la app se meta dentro de otra web | Mejorable |

### Riesgos encontrados, de más grave a menos

| # | Nivel | Qué pasa | Qué podría hacer alguien malintencionado | Arreglo |
|---|---|---|---|---|
| C1 | **Crítico** | En `caraHtml` (`app.js`, línea 7875) el nombre se escribe fuera de las comillas: `title=""' + escapeHtml(nombre)`. Un nombre como `x onpointerdown=…//` se convierte en una orden de la página (probado en un navegador simulado). Afecta a los nombres de los miembros y de las «personas sin cuenta», que puede crear cualquier miembro | Entra en tu grupo con un enlace (o te invita a uno), se pone ese nombre y, cuando tocas su cara, su código corre en tu app con tu sesión: lee todos tus movimientos, los cambia o los borra, se lleva tu sesión y usa las funciones del móvil | Cambiar a `'" title="' + escapeHtml(nombre \|\| '') + '">'` y añadir una prueba. Publicar y sacar versión nueva de Android y de iPhone. Luego, consulta D del anexo para ver si alguien ya lo ha intentado |
| I1 | Importante | El CAPTCHA (Turnstile) está en la app, pero apagado en Supabase | Crear miles de cuentas: cada una tiene 10 lecturas de tickets y entre todas agotan el tope de 300 al día, así que la gente real recibe «ocupado». También podría mandar correos de alta a direcciones ajenas, que dañan la reputación del correo, y probar contraseñas sin freno | Encender en Supabase → Authentication → Attack Protection, **después de probarlo en las apps de Android e iPhone** (las apps abren la web desde `localhost`, y Cloudflare tiene que aceptarlo) |
| I2 | Importante | Contraseña mínima de 6 y sin protección contra contraseñas filtradas | Entrar en cuentas con contraseñas muy conocidas | Encender la protección contra contraseñas filtradas (necesita el plan Pro de Supabase) y subir el mínimo a 8. El texto «Mínimo 6 caracteres» está en `auth-signup.js`, que solo se toca con permiso del dueño |
| I3 | Importante | Privacidad desactualizada (detalle en §3) | No es un ataque: Apple o Google pueden rechazar o retirar la app, y un usuario puede reclamar ante la AEPD | Corregir `privacidad.html` y revisar la ficha de privacidad del App Store |
| I4 | Importante | `trayecto` (km y búsqueda de sitios) no tiene límite por persona. Si OpenRouteService falla, el autocompletado pasa a Nominatim, cuyas normas **prohíben el autocompletado** y permiten 1 petición por segundo | Agotar en minutos el cupo diario de OpenRouteService. Después, el servidor de Supabase puede acabar bloqueado por OpenStreetMap, y entonces nadie puede calcular trayectos | Límite por persona y día (SQL 4 + código) y no usar Nominatim para el autocompletado, solo para «Calcular km» |
| I5 | Importante | Sin CSP ni `frame-ancestors` | Si en el futuro se cuela otro fallo como C1, nada lo frena | Añadir cabeceras en `vercel.json`. Primero en modo «solo avisar», para no romper nada. La app ya funciona sin código escrito dentro de los botones |
| M1 | Menor | `limpiar_mensajes_grupo` se puede llamar con sesión | Adelantar unos días el borrado de mensajes de más de 12 meses | SQL 1 |
| M2 | Menor | `grupo_de_objetivo` y `validar_aporte` se pueden llamar sin sesión | Sabiendo el código de una meta, averiguar su grupo. `validar_aporte` no se puede usar fuera de su sitio | SQL 1 |
| M3 | Menor | `saldo_en_grupo` (y probablemente `son_amigos`) responden sin comprobar que eres del grupo | Quien conoce los códigos internos, por ejemplo alguien que salió del grupo, puede ver el saldo de otra persona | SQL 3 (con comprobación previa) |
| M4 | Menor | `activos-api` mira el «rol» del pase sin comprobar la firma. Hoy está a salvo porque Supabase la comprueba antes (probado). Además, cualquiera puede añadir activos al catálogo común y pedir datos a CoinGecko sin límite | Si alguien la vuelve a publicar sin «Verify JWT», cualquiera podría usarla y llenar el catálogo que ven todos | Usar `sb.auth.getUser(token)` como en las demás funciones y poner un límite por persona |
| M5 | Menor | `banco-prueba`: los códigos de sesión y de cuenta del banco no van atados a la persona | Hoy solo pueden usarla el dueño y los invitados. Si se abre, quien conozca el código de la cuenta de otra persona podría leer sus movimientos del banco | Antes de abrirla a más gente: guardar en el servidor de quién es cada sesión |
| M6 | Menor | La copia diaria cifrada (con correos y contraseñas cifradas) se sube como «artefacto» de GitHub en un repositorio **público** durante 30 días. El registro público enseña cuántas filas hay en cada tabla, también cuántas cuentas | Descargarla y probar contraseñas por su cuenta. Solo es un peligro si la contraseña de la copia es corta | Si el repositorio privado de copias ya funciona, quitar el artefacto. Si no, comprobar que la contraseña es larga y al azar. Quitar los recuentos del registro |
| M7 | Menor | Al borrar una cuenta se quedan sus filas de `avisos_enviados` (registro de avisos, sin contenido). Además, el apunte dice que el borrado de `marcas_ia_uso` estaba «pendiente de desplegar» | Nada, pero quedan restos de una cuenta borrada | Añadir `avisos_enviados` a `borrar-cuenta` y comprobar qué versión está publicada |
| M8 | Menor | Los visitantes sin sesión tienen permiso sobre 9 tablas (las reglas devuelven vacío) | Nada hoy. Sería un peligro si un día una regla se escribiera mal | SQL 2 (quitar el permiso, por precaución) |
| M9 | Menor | `pg_net` instalado en la zona pública | Nada práctico | Dejarlo así: moverlo puede romper los avisos y los precios |

### Las 12 tablas «cerradas sin reglas»

En el código y en las migraciones he confirmado que estas 10 solo se usan desde funciones o desde el servidor, nunca directamente desde la app: `invitado_enlaces`, `avisos_enviados`, `perfiles_publicos`, `mensajes_grupo`, `calendario_enlaces`, `comercios_categoria`, `marcas_ia_uso`, `instagram_publicaciones_dia`, `kpis_admins` y `kpis_excluidas`. Las otras 2 son casi seguro `consumo` y `actualizacion`, que solo usa `activos-api` con la clave de servicio. Sin sesión responden vacío. Está bien que estén cerradas.

### Funciones revisadas (código en el repositorio)

| Grupo | Funciones | Resultado |
|---|---|---|
| Grupos y personas sin cuenta | `crear_sin_cuenta`, `renombrar_sin_cuenta`, `quitar_sin_cuenta`, `enlace_sin_cuenta`, `ver_enlace_sin_cuenta`, `reclamar_sin_cuenta`, `cambiar_rol`, `cerrar_grupo`, `poner_carpeta`, `recuperar_compartido`, `historial_grupo` | Bien: comprueban la sesión, que eres miembro activo y, donde toca, que eres administrador o el autor |
| Agenda | `agenda_de`, `agendas_conmigo`, `agenda_hecha` | Bien (recortan en el servidor y nunca envían lo privado) |
| Chat, calendario, perfil y avisos | `mensajes_grupo`, `enviar_mensaje` (máx. 10/min), `borrar_mensaje`, `calendario_*`, `perfil_publico_*`, `avisos_registrar`, `avisos_token` | Bien, salvo `limpiar_mensajes_grupo` (M1) |
| Panel | `kpis_resumen`, `kpis_plataformas`, `instagram_historial`, `kpis_es_admin` | Bien: solo `kpis_admins` o el servidor |
| **Sin código en el repositorio** | `crear_grupo`, `unirse`, `ver_invitacion`, `crear_invitacion(_varios)`, `anular_invitacion`, `anadir_a_grupo`, `quitar_miembro`, `salir_grupo`, `crear_directo`, `invitar_persona`, `son_amigos`, `es_miembro`, `es_admin`, `grupo_de_objetivo` | **No las he podido leer** (ver §6). Se probaron con cuentas de prueba el 10/10, pero hay que revisar su código y si limitan cuántos grupos o enlaces crea una persona (consulta A del anexo) |

### Funciones de Supabase (servidor)

| Función | ¿Mira quién llama? | Límite de gasto o de uso | Nota |
|---|---|---|---|
| `tickets-ia` | Sí (comprueba la sesión con Supabase) | 10 al mes para las cuentas nuevas y 60 para las antiguas; 3 precisas; 300 al día entre todos | Bien. Con cuentas falsas (I1) se puede agotar el tope diario |
| `marcas-ia` | Sí | 60 nombres al día por persona y 500 consultas entre todos | Bien |
| `trayecto` | Sí | **Ninguno por persona** | I4 |
| `activos-api` | Solo con «Verify JWT» | EODHD 20 al día; CoinGecko sin límite | M4 |
| `avisar` | Clave secreta de Vault | 20 avisos al día por persona | Bien |
| `avisos-guardar` | Clave propia de cada móvil | 50 al día por móvil | Bien |
| `calendario` | Código secreto de 64 caracteres | No hace falta | Bien |
| `borrar-cuenta` | Sí, y usa siempre el id de la sesión | Pide escribir «BORRAR» | Bien (M7) |
| `banco-prueba` | Sí: dueño e invitados | No | M5 |
| `kpis-leer`, `instagram-leer`, `instagram-publicaciones` | Clave secreta o administrador | No hace falta | Bien |

En todas, CORS «*». Es aceptable porque la sesión va en una cabecera y no en cookies. Los mensajes de error no filtran datos de usuarios.

### Repositorio público

| Qué se buscó (árbol actual + historial disponible) | Encontrado |
|---|---|
| Claves de servicio, de Anthropic, Google, GitHub, Apple o Meta y claves privadas | Ninguna. El único pase que hay es el público de visitante (rol `anon`) |
| `.env`, `google-services.json`, `.p8`, llaveros | Ninguno en el historial disponible |
| Correos | Solo de ejemplo y el de contacto público que eligió el dueño |
| IBAN, teléfonos, apellidos reales | Ninguno |
| Identificadores públicos a propósito | Clave del sitio de Turnstile, id de la app de Enable Banking, clave de IndexNow |

## 3. Recomendaciones

- **Arreglar C1 hoy y sacar versiones nuevas de las apps.** Es el único fallo que deja a un desconocido entrar en los datos de otra persona.
- **Encender el CAPTCHA solo después de probarlo en las dos apps.** Si falla, deja fuera a todo el mundo.
- **Privacidad, cambios concretos:**
  - (a) iPhone: los avisos de Juntos pasan por Apple (APNs) con el mismo texto que en Android. Hoy pone «Apple no recibe nada» y «Firebase… en la app de Android».
  - (b) Chat y comentarios del grupo: los ven los miembros y se guardan 12 meses.
  - (c) Enlace de calendario: quien tenga el enlace ve títulos, lugares y notas.
  - (d) Trayecto: además de OpenRouteService, también OpenStreetMap (Nominatim) y OSRM.
  - (e) Copia: diaria, se guardan 30 y 30 días como artefacto. Hoy pone «semanal, 90 días».
  - (f) Datos que salen de la UE (Anthropic, Google, Apple y Cloudflare, en EE. UU.) y dónde está Supabase.
  - (g) Qué queda al borrar la cuenta: los gastos compartidos y las aportaciones a metas de grupo siguen con tu nombre para los demás.
  - (h) Cuánto se guarda cada cosa: historial 6 meses, avisos enviados 30 días.
- **Límites antes de abrir:** trayecto por persona; comprobar con la consulta E del anexo si hay tope de grupos e invitaciones por persona.
- **Cabeceras de seguridad** (CSP y `frame-ancestors 'none'`) en modo de prueba primero.
- **Lo Menor** (SQL 1, 2 y 3) se puede aplicar todo junto en 5 minutos.

## 4. Riesgos

- Mientras C1 siga en las apps instaladas, el arreglo en la web no basta: quien no actualice la app sigue expuesto. Conviene pedir la actualización en la siguiente novedad.
- Encender el CAPTCHA sin probarlo puede bloquear el acceso desde las apps.
- Subir el mínimo de contraseña sin cambiar el texto del alta confundiría a la gente.
- SQL 3: si alguna regla de tabla usa `saldo_en_grupo` o `son_amigos`, quitarles el permiso rompería esa regla. Por eso va con una comprobación antes.

## 5. Preguntas que debe decidir el dueño

1. **¿Arreglamos C1 ya y sacamos versión de Android e iPhone?** (Bloquea abrir la app a desconocidos.)
2. ¿Probamos el CAPTCHA en las apps y lo encendemos? (Bloquea abrir la app a desconocidos.)
3. ¿Actualizamos la privacidad con los puntos (a)–(h)? (Bloquea si Apple revisa la ficha.)
4. ¿Pasamos al plan Pro para la protección de contraseñas filtradas y subimos el mínimo a 8, tocando `auth-signup.js`? (No bloquea.)
5. ¿«Sí» a los SQL 1, 2, 3 y 4? (No bloquean.)
6. ¿Quitamos de GitHub Actions el artefacto con la copia cifrada? ¿El repositorio privado de copias ya está preparado? (No bloquea.)

## 6. Lo que no he podido averiguar o confirmar

- **No he tenido acceso a las herramientas de Supabase** (ni al editor SQL, ni a los avisos, ni a las funciones desplegadas). Por eso:
  - no he podido leer con `pg_get_functiondef` el código de las funciones de grupos que no están en el repositorio (ver tabla);
  - no he podido ver las reglas actuales de `movimientos`, `tareas`, `config`, `grupos`, `compartidos`, `objetivos_compartidos`, `objetivo_aportes`, `activos`, `precios` y `divisas`;
  - no sé si alguien con sesión puede escribir en las tablas comunes (`activos`, `precios`, `divisas`);
  - no sé si el código desplegado de cada función es igual al del repositorio, sobre todo `borrar-cuenta`.

  Lo que se puede leer sin sesión sí lo he probado. Las consultas A–E del anexo lo resuelven en un minuto desde el chat con el conector de Supabase.
- El mínimo de contraseña y los límites de intentos configurados en Supabase Auth no se ven desde fuera.
- La copia local del repositorio es parcial (248 cambios): el historial más antiguo lo revisaron los informes semanales anteriores.
- No he revisado los 17 000 renglones de `app.js` uno a uno buscando más fallos como C1. He mirado los sitios donde se pintan nombres, descripciones, títulos, fotos y textos de otras personas, y salvo C1 se escapan bien.
- No he probado nada en un móvil real ni en las apps.

## 7. Fuentes

- Código del repositorio (`app.js`, `data-layer.js`, `supabase/functions/*`, `supabase/migrations/*`, `.github/workflows/backup-semanal.yml`, `privacidad.html`, `vercel.json`), rama `main` a 14/12/2026.
- Comprobaciones en vivo contra el proyecto de Supabase con la clave pública (`/auth/v1/settings`, lecturas sin sesión, entrada con una cuenta inexistente `@example.invalid`, `activos-api` con un pase falso) y cabeceras de https://urlife-zeta.vercel.app/app, 14/12/2026.
- Supabase, «Password security» (plan Pro para contraseñas filtradas; desaconseja menos de 8): https://supabase.com/docs/guides/auth/password-security, consultado el 14/12/2026.
- OSM Foundation, «Nominatim Usage Policy» (1 petición/s; autocompletado prohibido): https://operations.osmfoundation.org/policies/nominatim/, consultado el 14/12/2026.

Para el PDF: un dibujo de «cómo llega el ataque C1». Persona extraña → enlace de grupo → cambia su nombre → tú tocas su cara → tu sesión sale de tu móvil. Y al lado, el arreglo: una línea.

---

## Anexo · SQL propuesto (nada aplicado)

### SQL 1 · Cerrar 3 funciones (Menor; aditivo: solo quita permisos, no toca datos)
```sql
begin;
revoke execute on function public.limpiar_mensajes_grupo() from public, anon, authenticated;  -- la sigue usando pg_cron
revoke execute on function public.validar_aporte() from public, anon, authenticated;          -- es un disparador: sigue funcionando
revoke execute on function public.grupo_de_objetivo(uuid) from public, anon;
grant  execute on function public.grupo_de_objetivo(uuid) to authenticated;                   -- por si alguna regla la usa
commit;
-- Deshacer:
-- grant execute on function public.limpiar_mensajes_grupo() to authenticated;
-- grant execute on function public.validar_aporte() to anon, authenticated;
-- grant execute on function public.grupo_de_objetivo(uuid) to anon;
```

### SQL 2 · Quitar a los visitantes sin sesión el permiso sobre 9 tablas (Menor)
```sql
-- Antes (solo lee): guardar qué permisos hay, para poder deshacer exactamente
select table_name, string_agg(privilege_type, ', ' order by privilege_type)
from information_schema.role_table_grants
where table_schema = 'public' and grantee = 'anon'
  and table_name in ('movimientos','tareas','config','golf','activos','precios','divisas','consumo','actualizacion')
group by 1;
-- Cambio:
begin;
revoke all on public.movimientos, public.tareas, public.config, public.golf, public.activos,
  public.precios, public.divisas, public.consumo, public.actualizacion from anon;
commit;
-- Deshacer: volver a dar a anon exactamente lo que salió en la consulta de «Antes».
```

### SQL 3 · Saldos y amistades solo desde dentro (Menor; con comprobación previa)
```sql
-- 1) ¿Alguna regla de tabla o función normal las usa? Si sale algo, NO hacer el paso 2 para esa función.
select tablename, policyname from pg_policies
 where coalesce(qual, '') || coalesce(with_check, '') ~ '(saldo_en_grupo|son_amigos)';
select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and not p.prosecdef and p.prosrc ~ '(saldo_en_grupo|son_amigos)';
-- 2) Si las dos salen vacías:
begin;
revoke execute on function public.saldo_en_grupo(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.son_amigos(uuid, uuid) from public, anon, authenticated;
commit;
-- Deshacer: grant execute on function public.saldo_en_grupo(uuid, uuid), public.son_amigos(uuid, uuid) to authenticated;
```

### SQL 4 · Límite de uso del trayecto (Importante; aditivo: tabla nueva y cerrada)
```sql
create table public.trayecto_uso (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  accion text not null check (accion in ('buscar', 'distancia')),
  created_at timestamptz not null default now()
);
create index trayecto_uso_user on public.trayecto_uso (user_id, created_at);
alter table public.trayecto_uso enable row level security;
revoke all on public.trayecto_uso from public, anon, authenticated;   -- solo la función «trayecto» (servidor)
-- Deshacer: drop table public.trayecto_uso;
```
Código (Desarrollo): en `trayecto`, antes de `buscar` y `distancia`, contar las de las últimas 24 h de esa persona (propuesta: 300 búsquedas y 40 cálculos), apuntar la nueva y borrar de vez en cuando lo de más de 2 días. Añadir `trayecto_uso` y `avisos_enviados` a `borrar-cuenta`. Y no usar Nominatim para el autocompletado.

### Código C1 (Desarrollo; `app.js`, función `caraHtml`)
```js
// Antes
'" title=""' + escapeHtml(nombre || '') + '">'
// Después
'" title="' + escapeHtml(nombre || '') + '">'
```
Prueba: con el nombre `x onpointerdown=alert(1)//` la cara no puede tener más atributos que `class`, `style` y `title`.

### Consultas de comprobación (solo leen; para el conector de Supabase)
```sql
-- A. Funciones especiales que puede llamar cualquiera con sesión: ¿miran quién llama y su grupo?
select p.oid::regprocedure as funcion,
       p.prosrc ilike '%auth.uid()%'                     as mira_quien_llama,
       p.prosrc ~* '(es_miembro|es_admin|grupo_miembros)' as mira_el_grupo,
       p.prosrc ilike '%kpis_es_admin%'                   as solo_admin,
       has_function_privilege('anon', p.oid, 'execute')   as abierta_sin_sesion
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.prosecdef and has_function_privilege('authenticated', p.oid, 'execute')
order by 2, 3, 1;
-- B. Todas las reglas de las tablas
select tablename, policyname, cmd, roles, qual, with_check from pg_policies where schemaname = 'public' order by 1, 2;
-- C. ¿Puede alguien con sesión escribir en las tablas comunes?
select table_name, string_agg(privilege_type, ', ') from information_schema.role_table_grants
where table_schema = 'public' and grantee = 'authenticated' and privilege_type in ('INSERT','UPDATE','DELETE')
  and table_name in ('activos','precios','divisas','consumo','actualizacion','precios_carburante','comercios_categoria')
group by 1;
-- D. ¿Alguien ha probado ya el fallo C1? (solo cuenta, no enseña nombres; puede dar algún falso positivo)
select 'miembros' as donde, count(*) from public.grupo_miembros where nombre ~ '[<>=]'
union all select 'sin cuenta', count(*) from public.grupo_invitados where nombre ~ '[<>=]'
union all select 'grupos', count(*) from public.grupos where nombre ~ '[<>=]';
-- E. ¿Cuántos grupos ha creado como mucho una sola persona?
select max(n) from (select creado_por, count(*) as n from public.grupos group by 1) x;
```
