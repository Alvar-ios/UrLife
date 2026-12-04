# 62 · Ideas y ajustes del dueño (4/12/2026)

Origen: apuntes a mano del dueño (5 fotos) y su explicación por escrito. Aquí se anotan, se investigan y se ordenan. Nada de esto está programado todavía.

---

## A. Ajustes (cosas que ya existen y se cambian)

### A1 · Movimientos: selector de mes y año
**Qué pide:** el mes centrado con una flecha a cada lado; el año debajo. Al tocar el año, el mes sube y el año pasa a estar entre las flechas (las flechas cambian de año). Lo no elegido (mes o año) se ve apagado. Un botón pequeño con icono de calendario abre lo que hoy es el menú de elegir mes.

**Dónde está hoy:** `movCabHtml()` (cabecera de Movimientos, compartida por Resumen | Lista | Calendario).

**Cómo:** cabecera nueva con dos «carriles» (mes / año) y una animación corta de subir/bajar. El cambio de mes sigue usando `movDeslizar` (solo se desliza el cuerpo). Va con versión anterior en «Antes».

**Tamaño:** pequeño. Sin cambios en Supabase.

### A2 · Movimientos → Resumen: cifras con variación y que se puedan tocar
**Qué pide:**
- La etiqueta de variación que ya tiene Gastos frente al mes anterior («↑ 12 %») también en Ingresos y en Apartado.
- Cada cifra (Ingresos, Gastos, Apartado, Te queda) abre una ventana encima con su cuenta sencilla:
  - Ingresos: cada categoría de ingreso → suma = total.
  - Gastos: cada categoría de gasto → suma = total.
  - Apartado: cada meta / inversión → suma = total.
  - Te queda: Ingresos − Gastos − Apartado = total.
- En el dibujo, «disponible del año» está tachado: solo el del mes.

**Dónde está hoy:** `kpiMesHtml()` y `compGastoChip()`. Hoy cada cifra salta a la Lista filtrada (`irMovs`).

**Cómo:** `compGastoChip` se generaliza a cualquier tipo (en Ingresos, subir es bueno: verde; en Gastos, rojo). Las ventanas usan la pieza nueva de B4.

**Tamaño:** pequeño-medio. Sin cambios en Supabase.

### A3 · Movimientos → «En qué gastas»
**Qué pide:**
- Quitar arriba el total repetido y la frase «llevas X de presupuesto».
- Las categorías sin gasto se esconden en un desplegable («Ver N sin gasto»).
- **Anillo nuevo:** al tocar un trozo, el anillo gira hasta que ese trozo queda abajo, y debajo solo se ve esa categoría con su barra. Si tocas otro, se pone al lado del primero y se ven solo esas dos.
- Barras (dibujo): sin presupuesto, barra con su importe; con presupuesto, barra con una marca del límite y «8 % del presupuesto».

**Dónde está hoy:** `gcResumenHtml`, `gcAnilloDraw`, `gcAbrir` (variante «Anillo» de `VERSIONES.movResumen`).

**Cómo:** giro con una transformación del SVG (rotar el anillo, no redibujarlo), selección de varias categorías en `S._gcSel` (lista en lugar de una sola). Con «Antes» para comparar.

**Duda a resolver al diseñarlo:** ¿cuántas categorías a la vez como máximo? Propongo 3.

**Tamaño:** medio (la animación es lo delicado). Sin cambios en Supabase.

### A4 · Gasto compartido: repartir por importes y que la resta salga sola
**Qué pide:** al escribir lo que le toca a una persona, el resto se reparte solo entre las que no has tocado.
- 2 personas, 20 €: P1 = 12 € → P2 = 8 €.
- 3 personas, 50 €: P1 = 20 € → P2 = 15 €, P3 = 15 €. Si luego P2 = 10 € → P3 = 20 €.

**Dónde está hoy:** `calcReparto()` modo `importe` (hoy exige que cuadre a mano y da error si no).

**Cómo:** se recuerda qué personas has escrito tú (`cp.tocados`). Lo que falta hasta el total se reparte a partes iguales entre las demás (con los céntimos sueltos en la última). Si tocas a todas, se avisa si no cuadra, como ahora. Si lo escrito pasa del total, aviso en rojo.

**Tamaño:** pequeño. Sin cambios en Supabase. Con su prueba.

### A5 · Estadísticas por grupo
**Qué pide:** una sección por grupo con: gastado en total y por mes; quién paga más (en % y en €); categorías más usadas; ranking de planes/viajes; el plan/viaje más caro.

**Cómo:** pestaña o botón «Estadísticas» dentro del grupo (en «Más»). Todo se calcula con los gastos compartidos que la app ya tiene: no hace falta guardar nada nuevo.

**Ojo:** «quién paga más» es sensible entre amigos. Propongo enseñarlo en tono neutro («Quién ha adelantado más») y sin coronas.

**Tamaño:** medio. Sin cambios en Supabase.

### A6 · «Tu año» (estilo Spotify Wrapped)
**Qué pide:** un resumen del año divertido y para compartir, sin datos comprometidos.

**Cómo:** 6–8 pantallas que se pasan tocando (como historias): mes en el que más gastaste, categoría favorita, comercio más repetido, días sin gastar, racha de apuntes, plan con más gente, cuánto apartaste en %, etc. **Nunca** importes de ingresos, saldos ni nombres de otras personas en la imagen para compartir: solo porcentajes, posiciones y cosas como «tu categoría nº 1». Se comparte como imagen (con el menú de compartir del móvil, que ya existe).

**Cuándo:** si se quiere para este año, tiene que estar listo antes de fin de diciembre. **Es lo más urgente por fecha.**

**Tamaño:** medio-grande (diseño). Sin cambios en Supabase.

---

## B. Ideas nuevas

### B1 · Importar de Splitwise / Tricount / Excel
**Lo que he averiguado:**
- **Splitwise:** cada grupo o amigo se puede exportar a mano («Export as spreadsheet» → un .csv con fecha, descripción, categoría, importe, moneda y una columna por persona con lo que le toca). Es fiable para importar. Hay que hacerlo grupo a grupo.
- **Tricount:** la exportación a CSV/PDF **se quitó de la app** en 2025 (desde que es de bunq); hoy solo se consigue escribiendo a su soporte. Hay programas no oficiales para sacarlo, pero no podemos depender de ellos.

**Propuesta, de menos a más:**
1. **«Empezar con saldos»** (sirve para cualquier app): en un grupo, pones cuánto debe o le deben a cada persona y se crea un apunte de «saldo inicial». Es lo que más gente necesita y funciona con Tricount aunque no se pueda exportar.
2. **Importar el .csv de Splitwise:** se lee, se emparejan las personas del archivo con las del grupo (o se crean sin cuenta) y se enseña una vista previa antes de guardar. Se aprovecha el importador que ya existe (`imp*`, con «Deshacer»).
3. **Excel/CSV con plantilla propia:** para Tricount (si te lo manda soporte) u hojas hechas a mano.

**Tamaño:** 1 pequeño, 2 medio, 3 medio. Sin migración (los gastos compartidos ya existen).

### B2 · Botón de avisos (timbre) en Inicio
**Qué pide:** un timbre arriba a la derecha (junto a la luna y la Agenda). Al tocarlo, una lista de tarjetas flotantes: icono, texto y un botón «Ver» (ojo). Deslizando una tarjeta se puede borrar. Entran: tareas, movimientos nuevos que no apuntaste tú (los de los avisos del banco), gastos compartidos, informes disponibles, etc.

**Lo que ya existe y se reúne:** `encargosNuevos()` (tareas que te encargan), `histAvisos()` (cambios en grupos), `juntosNuevo()` (gastos compartidos nuevos), `infAvisoHtml()` (informe disponible), la bandeja de avisos del banco y las invitaciones. Hoy están repartidos por Inicio y Juntos.

**Cómo:** una lista común `avisosTodos()` que los junta, con un punto en el timbre si hay alguno sin ver. Borrar = marcar como visto en `cfg().avisosVistos` (no se borra ningún dato). «Ver» lleva al sitio (o abre la ventana de B4). Las tarjetas que hoy salen sueltas en Inicio pueden ir quitándose después.

**Tamaño:** medio. Sin migración.

### B3 · Calendarios de fuera (Google, Microsoft, Notion)
**Lo que he averiguado:**
- **Solo de PalomApp hacia fuera** es sencillo: un enlace secreto de calendario (`.ics`) que Google Calendar, Outlook y el calendario del iPhone pueden «suscribir». Se actualiza solo cada pocas horas (lo decide Google/Outlook, no nosotros). La app ya sabe hacer archivos .ics para un plan.
- **En los dos sentidos** (apuntar en Google y que salga en PalomApp) necesita entrar con tu cuenta de Google o Microsoft (permiso OAuth), guardar ese permiso en Supabase con cuidado y sincronizar. Google revisa las apps que piden acceso al calendario antes de abrirlo al público (puede tardar semanas). Microsoft y Notion tienen su propio registro. Es bastante trabajo y añade datos delicados que guardar.

**Propuesta:** fase 1, el enlace de suscripción (de PalomApp hacia fuera). Fase 2, solo si de verdad se usa la fase 1: Google en los dos sentidos.

**Tamaño:** fase 1 pequeño-medio (una función de Supabase y una tabla con el enlace secreto: **migración**). Fase 2 grande.

### B4 · Ventanas encima en lugar de cambiar de pantalla
**Qué pide:** muchos toques te llevan a otra pestaña y te pierdes (ej.: tocar «Ingresos» en Inicio te manda a Movimientos). Que se abra una ventana flotante encima, con una X y desplazamiento dentro, que dé la sensación de «pantalla temporal».

**Lo que hay:** 42 sitios usan `irMovs` (saltar a Movimientos filtrado) y la app ya tiene hojas que suben desde abajo (`openSheet`), que ocupan casi toda la pantalla.

**Propuesta:** una pieza nueva, la **ventana** (`abrirVentana(html)`): tarjeta centrada con margen alrededor, esquinas redondeadas, X arriba a la derecha, fondo oscurecido y desplazamiento dentro. Atrás de Android y tocar fuera la cierran. Se usa:
1. Primero en las cifras de A2 y en los saltos desde Inicio (Ingresos, Gastos, Te queda, una categoría…): la ventana enseña la lista filtrada y un enlace «Ver en Movimientos» para quien sí quiera ir.
2. Después, uno a uno, en los demás saltos que despisten.

Las hojas de abajo se quedan para **formularios** (apuntar, editar), que es donde funcionan bien.

**Tamaño:** pieza pequeña; aplicarla a todo, medio (se hace por tandas).

### B5 · Ingresos especiales: dividendos, cashback, saveback, intereses (TAE)
**Lo que he averiguado (cómo funciona cada uno):**
- **Dividendos:** dinero que te paga una empresa o fondo por tener sus acciones. Llega a la cuenta ya con la retención de Hacienda descontada (en España suele ser el 19 %).
- **Intereses de una cuenta remunerada (TAE):** la TAE es el % al año; el banco paga cada mes más o menos saldo × TAE ÷ 12, también con retención.
- **Cashback:** te devuelven un % de lo que compras, en dinero, a la cuenta o a la tarjeta.
- **Saveback (Trade Republic):** el 1 % de lo que pagas con la tarjeta, hasta 15 € al mes, pero **no llega como dinero**: se invierte solo en un plan de inversión el día 2 del mes siguiente.

**Hoy:** existe la categoría «Intereses y dividendos» y el lector de avisos ya reconoce intereses y dividendos.

**Propuesta:**
- Categorías de ingreso separadas: Dividendos, Intereses, Cashback, Saveback (con su icono).
- **Saveback** se apunta como ingreso **y** a la vez como aportación a una inversión (la elegida), para que no sume dos veces en «Te queda».
- **Intereses:** en la cuenta remunerada se puede poner la TAE y la app enseña «Este mes te deberían pagar unos X €» (como previsión, aparte, nunca como dato real).
- **Dividendos:** opción de apuntar bruto y retención (para el informe de fin de año).
- En informes y «Tu año»: «Tu dinero te ha dado X € este año».

**Ojo:** no daré consejo fiscal; la retención solo se apunta si viene en el aviso o la pones tú.

**Tamaño:** medio. Probablemente sin migración (las categorías van en `cfg()`).

### B6 · Chat en los grupos
**Qué pide:** escribir mensajes, notas o comentarios en grupos y viajes. Ver si es pesado para la base de datos.

**Cálculo (aproximado):**
- Un mensaje de texto ocupa unos 0,3–0,5 KB en Supabase contando el índice.
- Con 10 grupos activos y 50 mensajes al día entre todos: unos 70 MB al año. El plan gratuito de Supabase tiene 500 MB de base de datos; el de pago, 8 GB. Es asumible.
- Lo pesado de verdad serían **fotos y audios**: no en la primera fase.
- Los mensajes «en directo» usarían Supabase Realtime, que ya se usa para Juntos. Los avisos con la app cerrada ya existen (`avisar`).

**Propuesta:** fase 1, comentarios en cada gasto compartido («Era la cena del sábado») y notas del grupo (lista de cosas fijadas). Fase 2, chat del grupo completo con texto. Borrado automático de mensajes viejos opcional (por ejemplo 12 meses), como el historial.

**Tamaño:** medio-grande. **Necesita migración** (tabla de mensajes con permisos por grupo). Pasa por Datos y Seguridad.

### B7 · Categorías solas por marca (McDonald's → Restaurantes…)
**Hoy:** cada persona puede crear sus reglas (`cfg().reglasCat`), y hay unas pocas palabras de serie.

**Lista o IA:**
- **Lista de marcas:** gratis, al instante, funciona sin conexión y no manda nada fuera. Cubre las 300–500 marcas más comunes en España (supermercados, comida rápida, gasolineras, ropa, transporte, suscripciones). No acierta con comercios pequeños.
- **IA (Claude Haiku 5.5):** hoy cuesta unos 0,10 $ por millón de palabras-trozo de entrada y 0,50 $ por millón de salida. Clasificar un comercio son unos 400 de entrada y 20 de salida: **unos 0,00005 $ por comercio**. 10.000 comercios ≈ 0,50 $. Tarda 1–2 segundos y necesita conexión.

**Propuesta: las dos, por orden.**
1. Tus reglas (como hoy).
2. La lista de marcas (en la app).
3. Si no casa nada, IA, **pero solo con el nombre del comercio** (nunca importes ni quién eres), y la respuesta se guarda en una tabla común «comercio → categoría» para no volver a preguntar por el mismo comercio a nadie. Siempre como sugerencia que puedes cambiar.

Marcas difíciles (Decathlon: deporte o compras; Amazon; Apple: tecnología o suscripción; El Corte Inglés) van como «sugerencia» y se aprende de lo que elige cada uno.

**Tamaño:** lista pequeño-medio; IA medio. La IA **necesita migración** (tabla común) y una función de Supabase con límite de uso.

---

## C. Orden propuesto

| Tanda | Qué | Por qué en este orden | Supabase |
|---|---|---|---|
| 1 | A4 reparto automático · A1 selector de mes · A3 (quitar textos y ocultar categorías vacías) | Rápido y se nota mucho | No |
| 2 | B4 ventana + A2 cifras con variación y ventana | A2 necesita la ventana | No |
| 3 | **A6 «Tu año»** | Tiene que estar antes del 31/12 | No |
| 4 | A3 anillo que gira · A5 estadísticas por grupo | Diseño con más cuidado | No |
| 5 | B2 timbre de avisos | Reúne cosas que ya existen | No |
| 6 | B7 lista de marcas → luego IA | La lista primero, gratis | IA: sí |
| 7 | B5 ingresos especiales | | Probable no |
| 8 | B1 importar (saldos → Splitwise → Excel) | | No |
| 9 | B6 comentarios y chat | Necesita diseño de permisos | Sí |
| 10 | B3 calendario (enlace .ics) | Primero solo hacia fuera | Sí |

Cada tanda: propuesta de Producto y Diseño si es pantalla nueva, rama propia, pruebas, Calidad (ligera) y espera al «publica».

## D. Preguntas abiertas para el dueño
1. Ventanas (B4): ¿solo para lo que hoy cambia de pantalla, o también quieres que los formularios dejen de subir desde abajo? (Propuesta: solo lo primero.)
2. «Tu año» (A6): ¿lo queremos para este diciembre? Si sí, va en la tanda 3.
3. IA para categorías (B7): ¿te parece bien mandar el nombre del comercio (solo eso) a la IA?
4. Chat (B6): ¿empezamos por comentarios en los gastos o directamente por el chat del grupo?

Fuentes: ayuda de Splitwise (exportar a hoja de cálculo), anuncio de bunq/Tricount sobre funciones retiradas, ayuda de Trade Republic (Saveback, máximo 15 €/mes), precios de Claude Haiku 5.5 publicados el 7/10/2026.
