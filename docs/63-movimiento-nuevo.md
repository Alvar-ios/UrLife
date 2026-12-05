# 63 · Pantalla de movimiento nueva (crear y editar)

Producto y Diseño · 05/12/2026 · Propuesta, sin programar. Maqueta de PRUEBA (fuera de la app) en `/tmp/maqueta-mov/index.html`.


## 1. Conclusión

1. Una sola hoja para crear y editar, con **4 tipos en una fila** (Gasto · Ingreso · Rendimiento · Ahorro e inversión) justo debajo de la cifra. Elegir tipo cambia solo la fila de categorías y uno o dos campos; lo demás no se mueve de sitio.
2. **Sin migraciones.** Se guarda con los tipos de siempre: Rendimiento = `Ingreso` con categoría Intereses / Dividendos / Cashback / Saveback; Ahorro e inversión = `Ahorro`, `Inversión` o `Deuda`; «Se repite cada mes» = `Factura`. Lo viejo cae solo en su sitio al editar (tabla 3).
3. **Saveback deja de ser una casilla escondida en Invertir**: es una opción de Rendimiento que pide «¿En qué te lo invierten?» en la misma hoja (sin segunda hoja) y guarda dos apuntes iguales (ingreso + inversión): «Te queda» no cambia.
4. Cabe en 390 × 844 con el teclado abierto en los 4 casos de la maqueta. A 360 px no se corta nada (medido), pero Saveback a 360 × 844 sobra 4 px (se desplaza un pelo) y en móviles bajos (≤ 740 px) habrá que desplazar.
5. Se reutiliza casi todo: teclado (`tec*`), «¿De qué?» (`deQue*`), cuenta (`tecCuenta`), metas (`metaSelHtml`), activos (`invFieldsBaseHtml`), retención (`retFieldHtml`), saveback (`savebackCrear`). Lo nuevo es la fila de tipos, las fichas de Rendimiento / Ahorro e inversión y el reparto de qué va en «Más detalles».

## 2. Estructura (de arriba abajo)

| # | Pieza | Crear | Editar |
|---|---|---|---|
| 1 | Título + cerrar (×) | «Nuevo gasto», «Nuevo ingreso», «Nuevo rendimiento», «Apartar dinero», «Nueva inversión», «Pago de deuda» | «Editar gasto / ingreso / rendimiento / apartado / inversión / pago de deuda / pago fijo» |
| 2 | Cifra grande (teclado de la app) | Teclado abierto | Teclado cerrado, cifra puesta, pie «Toca la cifra para cambiarla» |
| 3 | Fila de 4 tipos (icono + nombre, 56 px de alto) | Gasto elegido (o el del atajo) | El del movimiento |
| 4 | Fichas del tipo (icono + nombre, 4 por fila) | ver tabla 2 | La del movimiento, siempre a la vista |
| 5 | Campo propio del tipo | ver tabla 2 | igual |
| 6 | «¿De qué?» | Gasto, Ingreso; en el resto, dentro de «Más detalles» | igual |
| 7 | Línea: fecha · cuenta · Compartir / Entre mis cuentas · «Más detalles» | | |
| 8 | «Más detalles» plegado | ver tabla 2 | Abierto si ya tiene algo dentro |
| 9 | Abajo | Tecla «Guardar» del teclado; con el teclado cerrado, barra «Cancelar · Guardar» | «Apuntar uno igual» · «Eliminar» y barra «Cancelar · Guardar» |

- Desaparecen: la fila «Del banco o broker» (pasa a ser Rendimiento), la casilla «Es un saveback» de Invertir, el aviso «Estás cambiando un movimiento que ya existe» (el título ya lo dice) y el «Tipo» dentro de «Más detalles».
- Colores del tipo elegido: Gasto `--expense`, Ingreso y Rendimiento `--income` (los dos suben «Te queda»), Ahorro e inversión `--savings`. La ficha elegida usa el acento de la paleta, como hoy.
- Fichas: nombre corto si el de serie no cabe a 360 px (medido): Súper, Bares, Salud, Suscripción; Extras, Freelance, Bizum, Devolución, Ventas, Alquileres, Ayudas, Otros. Lo que se guarda es siempre el nombre de serie.

## Tabla 2 · Qué sale en cada tipo

| Tipo / opción | Fichas (4.ª fila) | Campo propio | Línea 7 | En «Más detalles» | Se guarda como |
|---|---|---|---|---|---|
| Gasto | 7 más usadas + «Todas» | — | Fecha · cuenta · Compartir | Detalle (subcategoría), método de pago, «Se repite cada mes», otra moneda, artículos del ticket | `Gasto` (o `Factura` con «Se repite») |
| Ingreso | 7 de `ING_STD` sin las de rendimiento + «Todas» | — | Fecha · cuenta («A la cuenta») | Método de pago, retención (si aplica) | `Ingreso` |
| Rendimiento → Intereses | Intereses · Dividendos · Cashback · Saveback | Si la cuenta tiene TAE: chip «Según tu TAE, unos 8,20 €» que rellena la cifra (`taeMes`) | Fecha · cuenta | Retención, «¿De qué?» | `Ingreso` / Intereses |
| Rendimiento → Dividendos | igual | «¿De qué inversión?» opcional: chips de tus inversiones (se guarda el nombre en «¿De qué?») | Fecha · cuenta | Retención | `Ingreso` / Dividendos |
| Rendimiento → Cashback | igual | — | Fecha · cuenta | «¿De qué?» | `Ingreso` / Cashback |
| Rendimiento → Saveback | igual | «¿En qué te lo invierten?»: chips de tus inversiones (la última elegida primero, `cfg().savebackInversion`) + «Otra» (buscador) · línea «"Te queda" no cambia» con «i» | Fecha · cuenta | «¿De qué?» | `Ingreso` / Saveback **+** `Inversión` del mismo importe en ese activo |
| Ahorro e inversión → Apartar | Apartar · Invertir · Pagar deuda | «¿Para qué meta?» (`metaSelHtml`, metas compartidas con su icono, «Nueva meta») | Fecha · «Entre mis cuentas» (sin cuenta: la pone la meta ligada) | «¿De qué?» | `Ahorro` |
| → Invertir | igual | «¿En qué?»: chips de tus activos + «Buscar otro»; debajo el dato de participaciones y precio | Fecha · cuenta · «Entre mis cuentas» | Participaciones, precio, tipo de activo (si es a mano), metas, «¿De qué?», método | `Inversión` |
| → Pagar deuda | igual | «¿Qué deuda?»: chips con el dibujo (emoji) que eligió el usuario | Fecha · cuenta · Compartir | «¿De qué?», método | `Deuda` |

- «Entre mis cuentas» (icono `swap`) solo con 2 o más cuentas y solo en Ahorro e inversión; abre el traspaso de siempre (`openTraspasoForm`) con la cifra ya escrita.
- Tecla de menos: Gasto «Devolución», Ingreso «En negativo», Apartar «Sacar dinero», Invertir «Venta», Deuda «Devolución». **Rendimiento sin tecla de menos** (`sinNeg`): un saveback en negativo rompería la pareja y `esRendimiento` ya ignora los negativos.
- La tecla verde dice lo que falta: «Elige categoría» (Gasto/Ingreso/Rendimiento sin ficha), «Elige en qué» (Saveback o Invertir sin activo), «Elige la deuda».

## Tabla 3 · Editar un movimiento viejo

| Guardado como | Se abre en | Notas |
|---|---|---|
| `Gasto` | Gasto | Igual que hoy |
| `Factura` | Gasto, «Se repite cada mes» activado y «Más detalles» abierto | Título «Editar pago fijo» |
| `Ingreso` con categoría que `ingStd` reconoce como Intereses, Dividendos, Cashback o Saveback | Rendimiento | La categoría escrita no se toca si no se cambia la ficha |
| `Ingreso` «Intereses y dividendos» (la vieja) | Rendimiento, con una 5.ª ficha con ese nombre elegida | Como hace hoy `tecCatsLista` con la que ya viene |
| `Ingreso` en negativo de rendimiento | Ingreso | Así no hace falta la tecla de menos en Rendimiento |
| Otro `Ingreso` | Ingreso | |
| `Ahorro` | Ahorro e inversión → Apartar | |
| `Inversión` | Ahorro e inversión → Invertir | Si su «¿De qué?» es «Saveback», ver casos raros |
| `Deuda` | Ahorro e inversión → Pagar deuda | Se busca la deuda por nombre o nombres antiguos (`movsDeuda`) |
| Traspaso | Su hoja de siempre (`openTraspasoForm`) | No entra en esta pantalla |
| Compartido | La hoja de compartido de siempre (`openCompForm`) | Sin cambios |

Cambiar de tipo al editar está permitido entre los 4; se conserva la cifra, la fecha, la cuenta y el «¿De qué?» y se vacía la categoría. No se permite si es parte de un saveback (ver abajo) ni si está compartido.

## Tabla 4 · Cómo cuenta en «Te queda» (ingresos − gastos − apartado − invertido − deudas)

| Qué apuntas | «Te queda» | Lo ve el usuario |
|---|---|---|
| Gasto / pago fijo | Baja | — |
| Devolución (gasto en negativo) | Sube | Pie «Devolución · te devuelven este dinero» (ya existe) |
| Ingreso | Sube | — |
| Intereses, dividendos, cashback | Sube | — |
| Saveback | No cambia (entra y sale a la vez) | Línea «"Te queda" no cambia» + «i» |
| Apartar / Invertir / Pagar deuda | Baja | — |
| Sacar dinero / Venta | Sube | Pie con la palabra de la tecla |
| Traspaso | No cambia | «i» de su hoja (ya existe) |
| Compartido | Solo tu parte | Como hoy |

## Textos exactos

- Tipos: «Gasto», «Ingreso», «Rendimiento», «Ahorro e inversión». Fichas de Ahorro e inversión: «Apartar», «Invertir», «Pagar deuda».
- Etiquetas: «¿De qué?», «¿En qué te lo invierten?», «¿De qué inversión?» (con «· opcional»), «¿En qué?», «¿Para qué meta?», «¿Qué deuda?». Enlaces: «Entre mis cuentas», «Más detalles» / «Menos detalles», «Todas», «Otra», «Buscar otro».
- Interruptor de Gasto: «Se repite cada mes».
- Abajo al editar: «Apuntar uno igual», «Eliminar». Si se puede, «Convertir en traspaso» pasa a «Más detalles».
- «i» (todas con `infoI`, nada fijo):
  - Rendimiento (junto al tipo, la primera vez que se elige): «Lo que te da tu dinero: intereses de una cuenta, dividendos, cashback de la tarjeta o el saveback que te invierten.»
  - Saveback: «Lo apunto dos veces, con el mismo importe: como ingreso «Saveback» y como aportación a esa inversión. Así no lo cuento como dinero para gastar.»
  - TAE: la de `taePrevHtml` («Sale de tu saldo de hoy × la TAE ÷ 12, antes de impuestos. Tu banco puede pagar otra cifra.»).
  - «Se repite cada mes»: «Lo marco como pago fijo (alquiler, luz, Spotify…).» (ver decisión 2).
  - Apartar, Invertir y retención: las que ya hay en `metaSelHtml` y `retFieldHtml`.
- Avisos: «Pon un importe», «Elige una categoría», «Elige en qué te lo invierten».

## Casos raros

- **Devolución de un gasto**: tecla «Devolución» en Gasto (resta en su categoría). La ficha de ingreso «Devolución» queda para lo que no es de un gasto concreto (Hacienda, una fianza). Dos caminos para algo parecido: va a la «i» de la ficha de ingreso.
- **Compartir**: solo en Gasto y Pagar deuda (`TIPOS_COMPARTIBLES`); en Apartar, las metas compartidas salen en «¿Para qué meta?». Al tocar «Compartir» se abre el cuerpo como hoy (`tecMasDetalles(true)`).
- **Pago fijo**: «Se repite cada mes» solo cambia el tipo a `Factura`, como el `pickFijo` de hoy. **No crea el cobro o pago fijo** que avisa cada mes.
- **Saveback ya guardado**: las dos mitades no están unidas en la base de datos. Al editar una, busco su pareja (otro apunte con misma fecha, mismo importe, «Saveback»); si hay **una sola**, cambio las dos y lo digo en el aviso («Cambiado también en la inversión»); si no la encuentro, solo esa y una línea de estado: «Cambia también la inversión de este saveback». Eliminar pregunta «¿Quito también la inversión?».
- **Saveback sin inversiones todavía**: no hay chips; sale directamente el buscador «¿En qué te lo invierten?». No se deja guardar solo el ingreso (subiría «Te queda» con dinero que no tienes).
- **Deuda sin deudas creadas**: en vez de chips, «Crea la deuda en Dinero» (enlace a su hoja de siempre).
- **Traspaso al editar**: nunca abre esta pantalla; sigue su hoja.
- **Atajos que abren la hoja ya rellena** (Lo de siempre, ticket, widget `palomapp://gasto`, avisos del banco, «Invertir más», Aportar): siguen pasando `pre` con tipo y categoría; `pre.tipo` decide la pestaña (Ingreso de rendimiento → Rendimiento).

## Piezas de código

| Pieza | Qué pasa |
|---|---|
| `openMovForm` | Se reordena: cifra → fila de tipos → fichas → campo propio → «¿De qué?» → línea → «Más detalles». Se quita `edit-aviso` y el tipo de «Más detalles» |
| `TIPOS_FORM`, `tipoTxt`, `H.pickTipo` | Fila nueva de 4 (vista) que se traduce a los tipos de siempre; nuevo `FORM.vista` = 'g'/'i'/'r'/'a' y `FORM.sub` = 'apartar'/'invertir'/'deuda' |
| `tecRapidoHtml`, `tecCatsInner`, `tecCatsLista` | Se reutilizan; fichas con icono + nombre corto (nuevo `corto` en `CATS_STD` e `ING_STD`) y «Todas» |
| `tecRendHtml` / `tecRendInner` | Se quitan (pasan a ser las fichas de Rendimiento) |
| `tecCuenta`, `tecFecha`, `tecCompartir` | Igual, en la línea 7 |
| `invFieldsHtml` / `invFieldsBaseHtml` | Se reutilizan para Invertir; se quita la casilla `fSaveback` y `H.savebackCheck` |
| `savebackAportar`, `savebackHtml`, `H.savebackElegir` | Ya no hace falta la segunda hoja; se usa `savebackCrear(activo, ingreso)` desde `saveMov` |
| `metaSelHtml`, `retFieldHtml`, `fijoHtml` | Se reutilizan; `fijoHtml` pasa a interruptor «Se repite cada mes» en «Más detalles» |
| `deQueHtml`, `deQueSitio`, `DESC_EN_DET` | Igual; añadir los de rendimiento salvo Dividendos a `DESC_EN_DET` |
| `tecNegLbl`, `FORM.tec.sinNeg` | `sinNeg` en Rendimiento |
| `taeMes` | Chip «Según tu TAE…» en Intereses |
| `openTraspasoForm` | Recibe `pre.importe` desde «Entre mis cuentas» |
| `TIT_NUEVO` | Añadir «Nuevo rendimiento» y los títulos de editar |
| Pruebas | Nueva `test2xx_movimiento_nuevo.js`; la versión de hoy queda en «Antes» (`VERSIONES.apuntar`) y las pruebas viejas se fijan a ella en `harness.js` |

## Recomendaciones

- Mantener la versión de hoy en «Antes» hasta que el dueño la pruebe con el dedo: cambia el sitio de cosas que se usan a diario.
- Programar en dos tandas: (1) fila de tipos + Rendimiento + Ahorro e inversión; (2) emparejar las mitades del saveback al editar/borrar, que es lo delicado.

## Riesgos

- **Saveback antiguo**: emparejar por fecha e importe puede fallar si hay dos iguales el mismo día; por eso solo se hace con una coincidencia exacta.
- **Hábito**: quien apuntaba intereses como Ingreso ahora los busca en otra pestaña. Si toca una ficha de ingreso que no está, «Todas» incluye un enlace «Intereses, dividendos… están en Rendimiento».
- **Altura**: con el teclado abierto todo justo cabe a 844 px; en móviles bajos se desplaza y la tecla «Guardar» sigue pegada abajo.
- «Se repite cada mes» puede prometer más de lo que hace (decisión 2).

## Preguntas que debe decidir el dueño

1. **Nombres cortos en las fichas** (Súper, Bares, Salud, Suscripción, Devolución…) para que nada se corte a 360 px, o nombres completos en dos líneas (fichas más altas, menos sitio). *Bloquea la tanda 1.*
2. **«Se repite cada mes»**: ¿solo lo marca como pago fijo (lo de hoy) o además lo añade a «Cobros y pagos fijos» para que te pregunte cada mes? Lo segundo es más útil pero es trabajo aparte. *Bloquea el texto.*
3. **Saveback al editar**: ¿cambiar las dos mitades juntas cuando encuentro la pareja (recomendado) o editar siempre solo la que tocas?
4. **«Entre mis cuentas»**: ¿solo en Ahorro e inversión (propuesta) o también en Gasto e Ingreso?
5. **Dividendos «¿De qué inversión?»**: guardar el nombre en «¿De qué?» (sin migración, propuesta) o no pedirlo.

## Lo que no hemos podido averiguar o confirmar

- No se ha probado en un móvil real ni con la app: la maqueta es HTML estático con los iconos reales de `ICONS` y las letras de la app.
- No se ha revisado cómo cuentan hoy los informes y Dinero un `Ingreso` con `activoId`; por eso se descarta guardar el activo del dividendo ahí.
- No se ha comprobado cuántos savebacks antiguos tienen su pareja exacta (necesitaría mirar datos reales; no se hace).

## Alternativas descartadas

- Tipo «Traspaso» en la fila: es mover dinero, no gastar ni ganar; lo pidió fuera el dueño.
- Rendimiento como pestaña dentro de Ingreso (la fila «Del banco o broker» de hoy): no se ve y el saveback seguía pidiendo una segunda hoja.
- Saveback como casilla en Invertir (lo de hoy): nadie lo encuentra ahí.
- Guardar el activo del dividendo en `activoId`: podría sumarse a la valoración de inversiones.
- Línea de «efecto en Te queda» en todos los tipos: ruido; solo en Saveback, donde confunde.

## Fuentes

- Código de la rama `fase75/saveback-visible` (`app.js`: `openMovForm`, `tecRapidoHtml`, `tecCatsInner`, `invFieldsHtml`, `saveMov`, `savebackCrear`, `kpisCalc`, `ING_STD`, `taeMes`), consultado el 05/12/2026.
- Maqueta y capturas: `/tmp/maqueta-mov/` (390 y 360 px, oscuro). Generador: `/tmp/maqueta-src/gen.js`.

Para el PDF: poner las 4 capturas de 390 px en fila (Gasto, Saveback, Invertir, Editar ingreso) y la tabla 4 como un dibujo de «sube / baja / igual».
