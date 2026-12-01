# 44 · Bandeja «¿Qué es?» y cobros de intereses y dividendos

Departamento: Producto y Diseño · Fecha: 01/12/2026 · Rama: `fase44/diseno-notificaciones` (sin tocar código de la app)

## 1. Conclusión

1. Hoy un aviso del banco que el lector no clasifica del todo (importe y banco, pero sin tipo claro) se **apunta solo** como «Pago · Nombre de la app» o «Ingreso · …» en «Otros ingresos». Eso es lo que hay que cambiar: pasarlo a una bandeja «¿Qué es?» donde decides tú.
2. La bandeja vive dentro de **Tú → Avisos** (la app ya usa esa palabra; no renombramos nada). Tiene tres botones: **Ingreso**, **Gasto** e **Ignorar**. Nada se apunta sin tu toque.
3. Los pendientes se guardan **solo en el móvil**, nunca en tu configuración de Supabase, y caducan a los **7 días**, igual que la cola que ya existe hoy.
4. Para intereses y dividendos recomendamos la **opción (a)**: entran como ingreso con la categoría «Intereses y dividendos» y **no cambian la rentabilidad** de Inversiones, que sigue midiendo el precio de lo que compraste. Los cobros salen aparte, en una línea con «i».
5. La opción (a) no necesita ningún dato por valor (ticker). La opción (b) sí, y el aviso casi nunca lo trae, así que quedaría casi siempre sin asignar.

## 2. Situación actual (lo que hay en el código)

| Caso | Qué pasa hoy | Dónde está |
|---|---|---|
| El lector no saca importe o no sabe si entra o sale dinero | No se guarda nada. Solo queda un registro en «Comprobar» («Llegó, pero no se entendió el texto») | Android: `LectorAvisos.leer` devuelve vacío, `AvisosBancoService.procesar` |
| Saca importe y sentido, pero el tipo es «otro» | Se guarda solo como Gasto «Pago · App» o Ingreso «Ingreso · App» en «Otros ingresos», con «Deshacer» | `avisoAMov` en `app.js` |
| Tarjeta sin comercio | Gasto «Pago · App», se apunta solo | Igual que la fila anterior |
| Cola de pendientes | 7 días (Android `SIETE_DIAS`; iPhone, 7 días) | `AvisosBancoService`, `docs/49` |
| Texto del aviso | No se guarda. Solo en la versión de prueba se guardan los 8 últimos | `AvisosBancoService.apuntarVisto` |

Dato importante: docs/39 propuso una bandeja «Pendientes de apuntar» con caducidad de **14 días**. Esta propuesta la sustituye por **7 días** si lo aceptas (ver pregunta 3).

## 3. Propuesta 1: la bandeja «¿Qué es?»

### 3.1 Qué problema resuelve

Un aviso que no se entiende del todo se convierte hoy en un gasto con un nombre inventado («Pago · BBVA») que ensucia tus listados y tus cifras. Con la bandeja, lo decides tú en un toque.

### 3.2 Qué entra en la bandeja

Solo avisos de un banco marcado, con **importe y sentido** (entra o sale) claros, pero **tipo «otro»** y sin comercio. Los pagos con tarjeta sin comercio siguen apuntándose solos, como decidiste (docs/39), porque son casi siempre compras. Los avisos que no traen importe o que el lector ignora (pendientes, cargos futuros, promociones) no entran: no son gastos.

### 3.3 Dónde se ve

- **Tú → Avisos** (hoja que ya existe). Arriba, antes de «Avisos del banco»: una sección **«Por revisar»** con la lista. Solo sale si hay algo.
- **Inicio**: un contador discreto dentro de la tarjeta de avisos que ya existe («Apuntados de tus avisos»), solo si hay pendientes. No añade tarjeta nueva, para que Inicio no haga scroll en 375 px.
- Sin notificación del móvil por defecto (ver pregunta 3).

### 3.4 Cómo se ve cada fila (móvil de 375 px)

```
┌──────────────────────────────────────────┐
│ −12,50 €                                 │
│ BBVA · hoy, 9:14 · no sé qué es          │
│ [ Ingreso ]  [ Gasto ]  [ Ignorar ]      │
└──────────────────────────────────────────┘
```

- El signo sale como lo leyó el lector («−» si entra no, «+» si entra dinero). Es solo una pista: **los dos botones siempre están activos**.
- El botón que corresponde al signo leído va con el estilo suave de «elegido», no más grande. Así no hay un botón «por defecto» que se pulse sin mirar.
- Los tres botones tienen 44 px o más de alto, en una sola línea.

### 3.5 Qué hace cada botón

| Botón | Qué pasa | Apunta algo |
|---|---|---|
| **Gasto** o **Ingreso** | Se abre la pantalla normal de apuntar (`openMovForm`, con el parámetro `pre` ya rellenado: importe, banco y cuenta; la categoría vacía o la que sugiera el lector). Tú confirmas con su botón de siempre | Solo al guardar en esa pantalla |
| **Ignorar** | La fila se quita. Sale un aviso corto: «Quitado. Deshacer» durante unos segundos | No apunta nada. No aprende nada |

Si cancelas la pantalla de apuntar, la fila **vuelve a la bandeja**.

### 3.6 Antes de guardar: duplicados

Si ya tienes un gasto parecido (mismo importe, fecha con ±2 días, misma cuenta o sin cuenta), la fila muestra una línea extra: «Parece que ya lo tienes: BBVA, ayer». Eso no la quita sola: tú decides con el botón de guardar o con Ignorar. Es la misma lógica que el de importar (`impCandidatos`).

### 3.7 Estados vacíos y textos exactos

| Momento | Texto |
|---|---|
| Título de la sección en Tú → Avisos | **Por revisar** |
| Subtítulo de la sección | Avisos de tu banco que no sé si son gasto o ingreso. Tú decides. |
| Fila | **−12,50 €** · «BBVA · hoy, 9:14 · no sé qué es» |
| Botones | **Ingreso** · **Gasto** · **Ignorar** |
| Tras «Ignorar» | Quitado. **Deshacer** |
| Sin pendientes (la sección no sale) | Ninguna fila ni título |
| Hoja vacía (si se entra desde el contador y ya no hay nada) | **Nada por revisar.** Cuando tu banco avise de algo que no sé clasificar, saldrá aquí. Nunca se apunta solo. |
| Contador en Inicio | **Por revisar: 2** · «Toca para decir qué son.» |

Regla de textos: no empezar por «Así…», «Puedes…» ni «Recuerda…».

### 3.8 Explicación («i»)

La regla de caducidad y la privacidad van a una «i», no fijas en la pantalla:

- «i» de la sección: «Son avisos de tu banco que no pude clasificar del todo. No veo el texto del aviso: solo el importe, el banco y la hora. Se guardan solo en este móvil y desaparecen a los 7 días.»

Esto sigue la regla del dueño: lo que explica o tranquiliza va a la «i»; solo se queda fijo lo que avisa de algo irreversible o de un estado ahora.

### 3.9 Dónde se guarda y cómo se borra

- **Solo en el móvil**: en la cola de Android (preferencias privadas de la app) y en el archivo fuera de iCloud del iPhone. **No** se guardan en `cfg()` ni en Supabase.
- **No se envían al servidor** aunque la app esté cerrada. Lo que va al servidor hoy son los avisos que se apuntan solos; estos esperan a que abras PalomApp.
- **Caducidad**: 7 días desde que llegó. Pasado ese plazo desaparecen sin aviso. El contador se actualiza al abrir la app.
- **Se vacían** con los mismos sitios que ya vacían la cola: apagar «Avisos del banco», cerrar sesión y «Borrar mi cuenta».
- Al guardar o ignorar, la fila sale de la cola del móvil; así un reintento no la duplica.

### 3.10 Alternativas descartadas

| Alternativa | Por qué no |
|---|---|
| Seguir apuntando solo lo «otro» con «Deshacer» | Crea gastos con nombres inventados que no sabes de qué son |
| Un botón «Apuntar» dentro de la notificación del móvil | Hace falta sesión y reglas dentro del móvil con la app cerrada. Ya lo dejó docs/39 para después |
| Pantalla nueva llamada «Notificaciones» | Renombrar o crear pantallas sin necesidad. La app ya tiene «Avisos» |
| Guardar los pendientes en la configuración (`cfg()`) | Lo pediste así: los pendientes no van a tu configuración en Supabase |
| Caducidad de 14 días (docs/39) | Lo pediste a 7 días, igual que la cola actual |

### 3.11 Riesgos

- Si el banco cambia el texto del aviso, más avisos caerán en «¿Qué es?». Se ve bien: es justo para eso. Hay que vigilar el contador de avisos no entendidos (docs/39).
- Un aviso que cae en la bandeja y no se revisa en 7 días se pierde. Es lo esperado, pero conviene decirlo en la «i».
- Un cambio en el lector de Android y en el de iPhone debe hacerse a la vez (son copias una de otra, `LA`; test203).
- Un aviso puede pasar por la bandeja y por la cola de Juntos: no se toca Juntos.

### 3.12 Lo que hace falta programar (para más adelante, no ahora)

- Android: una marca «por revisar» en la cola para los avisos de tipo «otro» (no se apunta en `avisosRecoger`) y no enviarlos a `AvisosServidor`.
- iPhone: lo mismo en la cola de Atajos.
- Web: sección y hoja «Por revisar», contador en Inicio, botones y paso a la pantalla de apuntar.
- Pruebas: una nueva por cada botón y por la caducidad.

## 4. Propuesta 2: cobros de intereses y dividendos

### 4.1 Qué problema resuelve

Un dividendo o unos intereses llegan como un aviso de «Has recibido 3,20 €». Hoy se apuntan como Ingreso en «Intereses y dividendos» (si el aviso dice «interés» o «dividendo»), pero nada en Inversiones explica si ese dinero cuenta como ganancia de la inversión.

### 4.2 Ejemplo con cifras inventadas

Compras 1.000 € de un fondo. Hoy vale 1.100 €. Un mes después cobras 20 € de dividendos en tu cuenta.

| Qué | Opción (a): ingreso aparte | Opción (b): sumar a la inversión |
|---|---|---|
| Valor de la inversión hoy | 1.100 € | 1.100 € |
| Lo que has metido | 1.000 € | 1.000 € |
| Ganancia por precio | 100 € | 100 € |
| Cobros | 20 € en «Cobros de este periodo» | 20 € sumados a la ganancia |
| Rentabilidad que sale arriba (aprox.) | **10 %** | **12 %** |
| Dinero en tu cuenta | +20 € (como cualquier ingreso) | +20 € |

Con (b), el dinero del dividendo cuenta **dos veces** si además lo sumas al valor de la inversión (si el efectivo del bróker aparece como cuenta con saldo). Con (a) no hay riesgo, porque el valor de la inversión no cambia.

### 4.3 Opción recomendada: (a)

- **Entra como ingreso** con la categoría «Intereses y dividendos», igual que la nómina entra como ingreso con su categoría. Es una categoría que ya viene de serie.
- **No cambia la rentabilidad** de Inversiones. Hoy esa cifra sale de los movimientos de tipo Inversión con su valor (`movsValorables`), y los ingresos no entran ahí. Con (a) no tocamos nada de ese cálculo.
- **Razones**: no hace falta saber a qué valor corresponde el cobro (el aviso casi nunca lo dice: los ingresos no guardan comercio); no hay doble cómputo; la rentabilidad sigue significando «cuánto ha subido lo que compraste».
- **Límite honesto**: con (a), la rentabilidad de arriba es algo menor que lo que ganas en total. Lo explica la «i».

### 4.4 Qué ve el usuario en Inversiones

- Debajo de la cifra de rentabilidad, **solo si hay al menos un cobro en el periodo** del gráfico, una línea: **«Cobros de este periodo: 20 €»**.
- «i» de esa línea: «Son intereses y dividendos que han entrado en tu cuenta en este periodo. No cambian la rentabilidad de arriba: esa mide lo que ha subido lo que compraste.»
- Si no hay cobros, la línea no sale (Inversiones ya es larga).
- El periodo es el que tenga elegido el gráfico de rentabilidad (`invPeriodos`).

### 4.5 ¿Hace falta un dato por valor (ticker)?

| Caso | Con (a) | Con (b) |
|---|---|---|
| El aviso dice el valor | Se guarda igual; sin necesidad | Se asigna solo si el nombre coincide con un activo |
| El aviso no dice el valor (lo normal) | Cuenta igual en «Cobros de este periodo» | El cobro queda en «Sin valor asignado» y **no suma a ninguna inversión** hasta que lo elijas |

Por eso (a) no depende de los avisos y (b) sí.

### 4.6 Alternativas descartadas

| Alternativa | Por qué no |
|---|---|
| (b) Sumar cada cobro a la rentabilidad de su inversión | Hace falta saber el valor. Riesgo de contar dos veces. Cambia una cifra que la gente ya entiende |
| Un tipo nuevo de movimiento «Cobro» | Obliga a tocar cuentas, resúmenes y Dinero. Ganamos poco frente a una categoría |
| No hacer nada | Hoy el cobro queda en «Otros ingresos» o sin explicación en Inversiones |

### 4.7 Riesgos

- Si Trade (o otro bróker) cobra en su propia cuenta de efectivo, el dinero puede aparecer dos veces (en el banco y en el bróker). Hay que ver cómo se cargan sus saldos antes de programar. No está comprobado.
- Un cobro que llega como «intereses» de una cuenta remunerada también cae en esta categoría: la línea debe decir «intereses y dividendos», no solo «dividendos».
- Un aviso mal leído (un importe equivocado) se corrige como cualquier ingreso.

### 4.8 Qué hay que programar (más adelante)

- Solo la línea de Inversiones y su «i» (suma de los ingresos de categoría «Intereses y dividendos» del periodo). No cambia `rentabilidadHtml` ni `movsValorables`.
- Opcional, después: en el detalle de un cobro, «¿De qué valor es?» para (b). Requiere decidir el paso siguiente.

## 5. Preguntas que debe decidir el dueño

1. **Bandeja**: ¿los avisos de tipo «otro» pasan a «¿Qué es?» y dejan de apuntarse solos? **Recomendación: sí.** Los pagos con tarjeta sin comercio siguen apuntándose solos. Esto cambia lo que decidiste en docs/39.
2. **Cobros**: ¿intereses y dividendos entran como ingreso con su categoría y **sin** tocar la rentabilidad, con la línea «Cobros de este periodo» en Inversiones? **Recomendación: sí, opción (a).**
3. **Caducidad y aviso**: ¿7 días (igual que la cola actual) y **sin** notificación propia de la bandeja, solo el contador en Inicio? **Recomendación: sí.** Si quieres avisar, la mejor opción es una sola notificación silenciosa y agrupada («3 avisos por revisar»), como en docs/39.

Nota de nombre: dijiste «Tú → Notificaciones», pero la app dice «Avisos». Propuesta: dejar «Avisos» y no renombrar nada.

## 6. Lo que no hemos podido confirmar

- **Cómo lo separa Trade**: lo dices tú (los intereses y dividendos aparte de la rentabilidad). No lo hemos comprobado en la app de Trade.
- **Qué dicen de verdad los avisos de dividendos** (si traen el nombre del valor, cómo se escriben). No tenemos ejemplos reales: las muestras solo existen en la versión de prueba y no deben usarse con datos de nadie.
- **Cómo se cargan los saldos de un bróker** cuando hay efectivo y valores: hay que mirarlo antes de programar la opción (b) o de dar por bueno (a) en un caso real.
- **Hueco en Inicio a 375 px**: no lo hemos medido. La propuesta solo añade un contador dentro de una tarjeta que ya existe.
- **Móvil real**: no hay pruebas en un móvil real, ni Android ni iPhone.
- **Frecuencia**: no sabemos cuántos avisos caerían en «¿Qué es?». Con las pruebas de `LectorAvisos` no basta para saberlo.

## 7. Fuentes (internas, fecha de consulta 01/12/2026)

- `app.js` (rama `origin/main`, commit e232e92): `avisoAMov`, `catIngresoAviso`, `avisosHtml`, `avisosCfg`, `rentabilidadHtml`, `movsValorables`, lista de categorías de ingreso.
- `movil/android/app/src/main/java/com/palomapp/app/AvisosBancoService.java` y `LectorAvisos.java`: cola, caducidad de 7 días, tipos de aviso, texto no guardado.
- `docs/39-avisos-del-banco.md` (decisiones de bandeja y «se apuntan solos») y `docs/49-ios-widgets-avisos.md`.
- No hay fuentes externas: este documento es de diseño sobre el código actual.

Para el PDF: un boceto de móvil con la fila «−12,50 € · Ingreso / Gasto / Ignorar» en tres pasos, y una tabla de dos columnas («Hoy» y «Con la bandeja»). Para la sección de cobros, el cuadro del ejemplo de 1.000 € (dos columnas, opción a y opción b).
