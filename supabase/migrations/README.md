# Migraciones aplicadas

Se aplican desde el conector de Supabase. Las de grupos (bloque 8.1) son:
grupos_tablas, grupos_reglas, grupos_columnas_protegidas, grupos_funciones_alta,
grupos_bajas_suaves, grupos_permisos_funciones, grupos_permisos_tablas,
grupos_proteger_columnas_fix.

Pruebas de aislamiento (31 casos, ejecutadas el 10/10/2026 con dos cuentas de prueba,
todo deshecho al terminar): ajenos no ven ni modifican grupos, miembros ni invitaciones;
nadie se añade sin enlace válido; enlaces de un solo uso y con caducidad; un miembro
no puede hacerse administrador; sin sesión no se puede hacer nada.

Gastos compartidos (bloque 8.2): compartidos_tabla, compartidos_validacion,
compartidos_validacion_fix, compartidos_funciones.
- Tabla `compartidos` (nunca se borra de verdad: `borrado` = fecha) y columna
  `movimientos.compartido_id` (enlaza el cargo de tu banco con el gasto compartido).
- Un disparador comprueba que quien pagó y el reparto son del grupo y que el reparto
  suma el total; las liquidaciones van de una persona a otra distinta.
- `crear_directo` (compartir con alguien de tus grupos sin grupo) e `invitar_persona`
  (enlace para alguien nuevo). No se puede salir, quitar ni cerrar con cuentas pendientes.

Pruebas de aislamiento (34 casos, 10/10/2026, cuentas de prueba, todo deshecho al terminar):
quien no es del grupo no ve ni crea ni cambia gastos compartidos; reparto que no cuadra,
negativo o con gente de fuera rechazado; nadie puede hacerse pasar por otro creador;
no se puede mover un gasto a otro grupo ni borrarlo de verdad; tras salir del grupo se
siguen viendo (sin poder cambiarlos) los gastos en los que participaste; sin sesión, nada.

Metas y deudas compartidas (bloque 8.3): objetivos_compartidos_tabla,
compartidos_tipos_ahorro_deuda, compartidos_validacion_objetivos.
- Tabla `objetivos_compartidos` (hucha o deuda de un grupo; borrado suave) y columna
  `compartidos.objetivo_id`. Las aportaciones y pagos son movimientos compartidos de tipo
  Ahorro o Deuda que tienen que ir con una meta/deuda del mismo grupo y del mismo tipo.

Pruebas de aislamiento (18 casos, 10/10/2026, cuentas de prueba, todo deshecho al terminar):
quien no es del grupo no ve, crea ni cambia metas o deudas compartidas; no se puede mover
una meta a otro grupo ni cambiar su tipo; una aportación sin meta, con una meta de otro grupo
o del tipo equivocado se rechaza; una meta eliminada no admite aportaciones nuevas, pero las
anteriores siguen; aportar a una hucha no crea deudas entre miembros y una cuota repartida sí.

Tickets (bloque 8B): tickets_uso_y_articulos y la función `tickets-ia`.
- La foto se reduce en el móvil, la función la manda a Claude (Haiku; «Leer con más
  precisión» usa Sonnet) y devuelve los artículos. La foto no se guarda en ningún sitio.
- `tickets_uso`: una fila por lectura (para el límite de 60 al mes por persona); solo la
  escribe la función y cada persona solo ve las suyas.
- `movimientos.articulos` y `compartidos.articulos`: lista de artículos del ticket
  (nombre, cantidad, importe y, si se reparte, quién lo tomó).
- Necesita el secreto ANTHROPIC_API_KEY en Supabase → Edge Functions → Secrets. Sin él,
  la app avisa de que la lectura de tickets aún no está activada.

Prueba mapa de paradores (12/10/2026): paradores_notas.
- Tablas `paradores_semaforo` (una luz por parador y grupo: red/orange/green/gold) y
  `paradores_comentarios` (texto de 1 a 1.000 caracteres, no se editan).
- Solo los miembros activos del grupo (`es_miembro`) leen y escriben; cada uno firma con su
  propia cuenta y solo borra sus comentarios; sin sesión, nada. Página: /prueba-mapa-paradores/.

Semáforo por persona (12/10/2026): paradores_luces_por_persona.
- Tabla `paradores_luces` (una luz por parador, grupo y persona). Cada miembro solo pone,
  cambia o apaga la suya; todos los del grupo las leen.
- Las 30 luces que había en `paradores_semaforo` se copiaron a cada miembro activo del grupo.
  `paradores_semaforo` se conserva como copia; la página ya no la usa.

Categorías estándar (12/10/2026): subcategoria_movimientos_compartidos.
- Columna `subcategoria` (texto, opcional) en `movimientos` y `compartidos`: el detalle dentro de
  una categoría («Salud y cuidado personal · Uñas») o, en un gasto fijo, el recibo («Vivienda · Alquiler»).
- Las 16 categorías estándar viven en la app (CATS_STD en app.js), no en la base de datos: son
  iguales para todos y no se pueden borrar. En `config.app.categoriasGasto` solo se guardan los
  presupuestos de las estándar y las categorías personalizadas de cada persona.
- Los recibos (`config.app.facturas`) llevan su `categoria` estándar. Un movimiento de tipo Factura
  («gasto fijo») guarda la categoría estándar y el nombre del recibo en `subcategoria`.
- Migración de datos del 12/10 con copias en backup_movimientos_20261012, backup_compartidos_20261012
  y backup_config_20261012 (las cuentas de prueba no se tocaron).

Metas híbridas (13/10/2026): metas_hibridas_aportes_hitos_usos, aportes_quitar_si_meta_borrada, aportes_ver_los_propios.
- `objetivos_compartidos` gana `hitos` (jsonb, lista de {id, nombre, importe, logrado}), `usos`
  (jsonb, lista de {id, fecha, importe, para: objetivo|otro, nota, por}) y `conseguida` (fecha).
- Tabla `objetivo_aportes`: el reflejo de un movimiento personal (Apartar o Inversión) que su dueño
  vincula a una meta compartida. Una fila por persona y movimiento (`unique(user_id, mov_id)`); el
  movimiento sigue siendo suyo y cuenta solo en sus números. Se «quita» con borrado lógico.
- Reglas: cada uno ve sus aportes y los de las metas de sus grupos; solo crea, cambia o quita los
  suyos (el disparador `validar_aporte` fija el autor y no deja cambiar autor ni movimiento); nadie
  borra filas; sin sesión, nada.
- Las metas personales siguen en `config.app.ahorro` y ahora también guardan `hitos`, `usos`,
  `conseguida` y `rentabilidad`. Ya no hay «tipo» de meta: todas suman lo apartado y lo invertido
  (`movimientos.meta_id` = id de la meta, o `g:<uuid>` si es compartida).
- No hubo que tocar datos: las metas existentes valen igual y las columnas nuevas empiezan vacías.

Amigos (13/10/2026): amigos_y_enlace_para_varios.
- «Amigos» = quien comparte contigo algún grupo o relación directa abierta (`son_amigos(a, b)`).
- `anadir_a_grupo(p_grupo, p_user)`: cualquier miembro de un grupo (no de una relación directa)
  puede añadir a un amigo suyo sin enlace; entra con el nombre que usa en el grupo más reciente que
  compartís. Si no sois amigos: `no_es_amigo`. Máximo 30 miembros.
- `crear_invitacion_varios(p_grupo)`: enlace para hasta 10 personas durante 7 días (columnas nuevas
  `usos_max` y `usos` en `grupo_invitaciones`; los enlaces de antes siguen siendo de 1 uso).
- `unirse` suma un uso y da el enlace por gastado al llegar a su máximo.
- Probado con las cuentas de prueba en una transacción que se deshace: añadir amigo, no duplicar,
  rechazar a quien no es amigo o a un ajeno, no tocar relaciones directas, enlace de varios (2 usos y
  sigue abierto; se cierra al 10.º) y enlace normal de un solo uso.

## Inversiones en varias metas (13/10)
- `movimientos.meta_ids` (jsonb, opcional): lista completa de metas de una inversión. `meta_id` sigue siendo la primera (compatibilidad). Como mucho una meta compartida por inversión (la tabla `objetivo_aportes` es única por usuario+movimiento).

## Varias cuentas, fase 1 (16/10): movimientos_cuentas
- `movimientos.cuenta_id` (texto, opcional): cuenta de la que sale o a la que entra el movimiento (el `id` de `config.cuentas`). Vacía = la cuenta principal.
- `movimientos.cuenta_destino_id` (texto, opcional): cuenta de destino en un traspaso.
- Solo añade columnas vacías; no cambia ningún dato. Ver `docs/PLAN_CUENTAS.md`.

## Traspasos (17/10): movimientos_tipo_traspaso
- La regla `movimientos_tipo_check` admite ahora también `tipo = 'Traspaso'` (antes solo Ingreso, Factura, Gasto, Ahorro, Inversión y Deuda). Sin esto, la base de datos rechazaba cada traspaso.
- Solo amplía la lista de tipos permitidos; no cambia ningún dato.
- Probado con una inserción dentro de una transacción que se deshace: se acepta y no queda nada guardado.

## Personas sin cuenta, administradores y quién edita (17/10): personas_sin_cuenta_1 … _7 — APLICADA
- SQL completo en `2026-10-17_personas_sin_cuenta.sql`; copia de lo que reemplaza en `copias/2026-10-17_antes_de_personas_sin_cuenta.sql`.
- Aditivo: tablas `grupo_invitados` (personas sin cuenta: solo nombre; `reclamado_por` cuando alguien ocupa su sitio; `historial` = si sus gastos de antes cuentan en los números personales de quien lo ocupa) e `invitado_enlaces` (enlace personal, un uso, 7 días); columna `grupos.edicion` ('todos' por defecto, o 'autor'); funciones `crear_sin_cuenta`, `renombrar_sin_cuenta`, `quitar_sin_cuenta`, `enlace_sin_cuenta`, `ver_enlace_sin_cuenta`, `reclamar_sin_cuenta`, `cambiar_rol`, `es_participante`, `puede_editar_compartido`.
- Reemplaza (no aditivo): `validar_compartido` (acepta a las personas sin cuenta del grupo), `saldo_en_grupo` (suma lo de la persona cuyo sitio se ocupó), `cerrar_grupo` (no se cierra con deudas de alguien sin cuenta) y la regla `compartidos_editar` (según `grupos.edicion`).
- No reescribe ningún gasto: el id de la persona sin cuenta queda como «alias» de quien ocupa su sitio.
- Probada en la base de datos real con tres usuarios inventados dentro de una transacción que se deshace: 24 de 24 comprobaciones bien (crear, repartir, saldos, no quitar ni cerrar con deudas, ajenos sin acceso, enlace de un uso, ocupar el sitio, no reutilizar el id antiguo, edición «todos»/«autor», administradores y no quedarse sin ninguno). No quedó nada guardado.

## Forma de las metas compartidas (23/10): objetivos_forma — APLICADA
- SQL en `2026-10-23_objetivos_forma.sql`. Columna opcional `objetivos_compartidos.forma` (texto, solo letras y números, 1-20): la forma de una meta compartida o el icono de una deuda compartida, igual para todo el grupo. Vacía = la que sale del nombre.
- Aditiva: no cambia ningún dato (3 metas, 0 con forma tras aplicarla). `validar_objetivo` no se toca y no descarta la columna (revisado su código completo). Permisos de tabla entera para `authenticated`.
- La app solo debe mandar `forma` cuando se elige a mano.

## Temas en los grupos (23/10): grupo_carpetas_temas — APLICADA
- SQL en `2026-10-23_grupo_carpetas_temas.sql` (migración 1 de `docs/17`, con el retoque de `docs/18`: al crear un tema, el autor tiene que ser quien tiene la sesión).
- Aditiva: tabla `grupo_carpetas` (RLS; ver/crear/editar solo miembros activos; sin DELETE; `anon` sin permisos), columna vacía `compartidos.carpeta_id`, disparadores `validar_carpeta` y `validar_carpeta_compartido` (este solo se ejecuta si el gasto lleva tema) y función `poner_carpeta`. En Realtime.
- Comprobado después: RLS activo, 3 reglas, permisos correctos, disparadores y funciones como se esperaba, 0 gastos con tema y 0 temas (34 gastos sin tocar). Los avisos de Supabase no muestran nada nuevo salvo `poner_carpeta` ejecutable con sesión, que es lo buscado.
- En un grupo cerrado nadie ve ni cambia temas (`es_miembro` exige grupo abierto).

## Planes y tareas compartidas (23/10): agenda_planes — APLICADA
- SQL en `2026-10-23_agenda_planes.sql` (migración 2 de `docs/17`; retoque: al crear en un grupo, el autor tiene que ser quien tiene la sesión).
- Aditiva: tabla `agenda` (planes con fecha, hora y lugar; tareas del grupo con encargado y «hecha»). RLS: lo «Solo yo» solo lo ve quien lo crea; lo de un grupo, sus miembros activos. Sin DELETE; `anon` sin permisos. Disparador `validar_agenda` y función `agenda_hecha` (marcar una tarea del grupo, cualquier miembro). En Realtime.
- No toca la tabla `tareas` (44 tareas personales sin cambios). Comprobado después: RLS, 3 reglas, permisos y funciones como se esperaba; 0 filas.

## Compartir mi agenda (30/10): agenda_compartir — APLICADA
- SQL en `2026-10-30_agenda_compartir.sql` (revisión de Datos y Seguridad en `docs/24b`; aprobada por el dueño el 30/10, también que los planes de grupo salgan como «Ocupada» a quien no es del grupo). Único cambio frente a `docs/24b`: `tareas.fecha_limite` es `date`, así que se usa directamente.
- Aditiva: columnas `tareas.privada` y `agenda.privada` (sí/no, por defecto no; en la agenda solo en planes «Solo yo»), tablas `agenda_permisos` (solo las ve y toca quien comparte) y `agenda_ocultas`, disparador `validar_agenda_permiso` y funciones `agenda_nivel_para` (interna), `agenda_de` y `agendas_conmigo` (solo con sesión). Sin Realtime.
- Antes de aplicarla se probó entera dentro de una transacción que se deshizo, con 4 cuentas inventadas: sin permiso no se ve nada; «ocupado» no manda títulos ni tareas; «títulos» sin lugar ni nota; lo privado, sin fecha y hecho nunca llega; planes de grupos ajenos solo como «ocupado»; nunca ids reales; al salir del grupo o dejar de compartir se deja de ver al momento; sin sesión, nada; rango máximo 92 días.
- Comprobado después: 45 tareas y 5 planes sin cambios, 0 privados, RLS activo en las dos tablas nuevas. Los avisos de Supabase solo muestran `agenda_de` y `agendas_conmigo` ejecutables con sesión, que es lo buscado.
- Pendiente en la app (antes de enseñar «Privada»): copiar `privada` al repetir una tarea (`crearSiguienteTarea`) y mandarlo solo en planes «Solo yo».

## Historial del grupo (30/10): historial_compartidos — APLICADA (A, B, C y D)
- SQL en `2026-10-30_historial_compartidos.sql` (propuesta en `docs/27` §5; decisiones del dueño del 30/10: recupera quien pueda cambiar gastos, 6 meses, Inicio solo borrados y cambios; «sí» a A, B, C y D).
- A (aditiva): tabla `compartidos_historial` (RLS: solo SELECT para miembros activos y solo lo de 6 meses; nadie con sesión escribe; `anon` nada; sin Realtime), disparador `historial_compartido` (after insert/update; solo los campos que cambian), funciones `historial_grupo`, `historial_nuevos` (con sesión) y `limpiar_historial_compartidos` (solo el sistema).
- C: lo borrado de los últimos 6 meses entró como filas «borrado» (8 filas). No toca ningún gasto (33 vivos, 41 en total, igual que antes).
- D: pg_cron `limpiar-historial-compartidos`, lunes 03:15 UTC; borra solo filas del historial de más de 6 meses.
- Antes de aplicarla se probó A+B entera en la base real dentro de una transacción que se deshizo (5 cuentas inventadas): 50 de 50 bien.
- B (no aditiva: reemplaza `validar_compartido`, copia en `copias/validar_compartido_2026-10-30.sql`) APLICADA el 30/10 por la tarde, con la app de «Recuperar» (migración `historial_compartidos_b`). Antes se comprobó que la función real seguía igual que la copia (mismo md5); después, comprobación en una transacción deshecha: crear, cambiar, borrar (fecha del servidor), recuperar (vuelve igual, mismo autor), doble recuperar = `no_borrado`, historial creado → editado → borrado → recuperado. Para deshacer B: ejecutar la copia y `drop function public.recuperar_compartido(uuid)`.
- Avisos de Supabase después: solo `historial_grupo` e `historial_nuevos` ejecutables con sesión, que es lo buscado.

## 07/11/2026
- `precios_carburante` (aplicada): tabla pública de precios medianos por provincia y día (Ministerio + PVPC de Red Eléctrica). Solo lectura con sesión; la escribe la función `trayecto`, que guarda 60 días.
- `poner_carpeta_permisos` (aplicada): `poner_carpeta` exige `puede_editar_compartido` en cada gasto (en grupos «solo el autor», solo el autor o un administrador).
- `precios_carburante_cron` (aplicada 08/11): pg_cron pide a las 05:20 UTC (`carburantes_pedir`, pg_net) y guarda a las 05:35 (`carburantes_guardar`) los precios del Ministerio; solo vale una descarga de las últimas 2 h.

## 10/11/2026
- `borrar_cuenta` (aplicada): `borrar_cuenta_datos(uuid)` solo service_role, y freno `frenar_borrado_miembro` (grupo_miembros nunca se borra). Función `borrar-cuenta` desplegada (borrado suave en Auth). NUNCA usar «Delete user» normal en el panel.
- `kpis` (aplicada): `kpis_admins`, `kpis_excluidas`, `kpis_historial`, `kpis_manual`, `kpis_resumen(desde, hasta)` (solo números, «<5»), tarea `kpis-semana` los lunes 06:00 UTC. Deshacer: ver cabecera del SQL.
- `tickets-ia`: 60 lecturas al mes para cuentas anteriores al 11/11/2026; 10 para las nuevas.

## 11/11/2026
- `movimientos_origen` (aplicada con el «sí» del dueño): columna opcional `movimientos.origen` (texto corto, p. ej. `aviso`) para los gastos apuntados desde los avisos del banco. Deshacer: `alter table public.movimientos drop column origen;`

- **2026-11-13_borrar_backups_octubre** (APLICADA 13/11): quita las 4 tablas `backup_*` de octubre (están en la copia cifrada).

## 13/11/2026
- **2026-11-13_avisos_juntos** (APLICADA 13/11). Avisos de Juntos con la app cerrada (Firebase).
  Aditiva: tabla `avisos_enviados` (sin acceso con sesión), funciones `avisos_token` (con sesión: el móvil guarda su token de Firebase),
  `avisar_secreto_ok` y `avisar_apuntar` (solo service_role), `avisar_llamar` (interna, pg_net) y disparadores AFTER
  `avisar_compartido` (gasto o pago nuevo en `compartidos`) y `avisar_miembro` (alguien entra o vuelve a un grupo).
  Crea en Vault el secreto `avisar_secreto` (aleatorio; nunca en el repositorio). Un fallo del aviso nunca impide guardar.
  Antes, desplegar la función `avisar` SIN «Verify JWT» (usa `FCM_SERVICE_ACCOUNT`). Deshacer: ver la cabecera del SQL.
  Probada en un Postgres local con tablas de mentira: llama solo con sesión, solo gastos y pagos (no «Ahorro» ni ediciones),
  al entrar o volver a un grupo (no al crearlo ni al cambiar el nombre), freno 20/día, no repite, permisos cerrados, `id_de_otro`.

- `2026-11-23_grupos_foto.sql` — **APLICADA el 23/11/2026.** Foto del grupo (docs/46 tanda 5): columna opcional `grupos.foto`
  (data URL JPEG/WebP de ≤60 000 caracteres, regla `grupos_foto_formato`) y permiso de esa columna a `authenticated`, en una
  transacción. La ven los miembros y la cambian los administradores con las reglas de siempre. Revisada por Datos y Seguridad
  (columna mejor que un espacio de imágenes). Comprobado tras aplicarla: `select *` sigue funcionando y `anon` no la lee.

- `2026-11-26_updated_at_movs_tareas.sql` — **APLICADA el 26/11/2026.** Columna `updated_at` (con disparador) en `movimientos` y `tareas`,
  solo aditiva, para detectar cambios hechos desde otro móvil al subir lo apuntado sin conexión (docs/52).

- `2026-11-29_kpis_plataformas.sql` — **APLICADA el 29/11/2026.** Función nueva `kpis_plataformas(desde, hasta)` (solo lee; solo administradores
  de `kpis_admins` y service_role): cuenta personas por aparato (Android, iPhone, web) a partir de `config.app.plataformas`, con «<5» para 1–4.
  Revisada por Datos y Seguridad (fechas comparadas como texto para que un dato raro no la rompa; «un aparato/varios» se ocultan juntos si
  alguno es de 1–4). Sin datos hasta que la app (rama `fase39/kpis-plataforma`) anote la plataforma. Deshacer: `drop function if exists public.kpis_plataformas(date, date);`
- `precios_carburante_publico` (PROPUESTA 29/11, SIN APLICAR): política de lectura para `anon` en `precios_carburante`, para que la herramienta «Gasolina de un viaje» de la web lea el precio del día sin sesión. Solo añade una política; la tabla no tiene datos de usuarios. Pendiente de Datos y Seguridad y del «sí» del dueño.

- `2026-12-04_marcas_ia.sql` — **APLICADA el 04/12/2026** (docs/62 B7). Dos tablas nuevas y cerradas (RLS sin políticas, sin acceso con sesión; solo la función `marcas-ia` con service_role): `comercios_categoria` (nombre de comercio limpio → categoría estándar, memoria común) y `marcas_ia_uso` (límite diario). Función `marcas-ia` DESPLEGADA el 04/12 (con Verify JWT; usa `ANTHROPIC_API_KEY`; Claude Haiku; solo recibe nombres de comercio limpios, sin Bizum/transferencias/números; 60 nombres por persona y día, 500 consultas al día entre todos; borra consultas de más de 30 días). Revisada por Datos y Seguridad. `borrar-cuenta` (en el repositorio) también borra `marcas_ia_uso`: PENDIENTE de desplegar. Deshacer: `drop table public.marcas_ia_uso; drop table public.comercios_categoria;` y borrar la función.
- `2026-12-04_mensajes_grupo.sql` — **APLICADA el 04/12/2026** (docs/62 B6). Tabla `mensajes_grupo` cerrada (RLS sin políticas) y funciones `mensajes_grupo`, `enviar_mensaje`, `borrar_mensaje` (comprueban miembro activo; borrar: el autor o un administrador; 10 por minuto), `limpiar_mensajes_grupo` (pg_cron, lunes 03:30 UTC, borra lo de más de 12 meses) y el disparador `avisar_mensaje` (evento `mensaje` de la función `avisar`, sin el texto). `borrar-cuenta` borra sus mensajes. Deshacer: ver la cabecera del archivo.
- `2026-12-04_calendario_enlace.sql` — **APLICADA el 04/12/2026** (docs/62 B3). Tabla `calendario_enlaces` cerrada y funciones `calendario_enlace`, `calendario_renovar`, `calendario_quitar`; la función `calendario` (sin Verify JWT) sirve el .ics con el código secreto del enlace. `borrar-cuenta` borra el enlace. Deshacer: ver la cabecera del archivo.
- `2026-12-14_carpetas_foto.sql` · APLICADA el 14/12/2026: columna opcional `foto` en `grupo_carpetas` (miniatura de un plan o viaje, como la del grupo).
- 2026-12-14_seguridad_cerrar_funciones_y_anon: APLICADA (cierra 5 funciones, quita permisos de visitante sin sesión en 9 tablas, crea `trayecto_uso` cerrada).
- 2026-12-15 · `2026-12-15_seo_datos_diario`: función `seo_datos_diario()` + cron `seo-datos-diario` (08:10 UTC) que llama a la función `seo-datos` (Google Search Console y Bing → `kpis_manual`, fuentes `gsc` y `bing`). APLICADA.
- 2026-12-15 · `2026-12-15_compartidos_invitacion`: columna opcional `compartidos.invitacion` (jsonb: `{para:[uid], oculto}`) para «Invito yo». Solo añade. APLICADA el 15/12; función `avisar` v29 desplegada (aviso «te ha invitado» sin importe).
