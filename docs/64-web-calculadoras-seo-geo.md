# 64 · Web: calculadoras, SEO/GEO y blog (plan, 10/12/2026)

Plan para que la web de PalomApp atraiga visitas de Google y de las IAs (ChatGPT, Gemini, Perplexity, AI Overviews), con **calculadoras gratis** como gancho principal, y para ordenar el blog. Es una propuesta: **no se ha programado nada todavía**.

*Aviso honesto: no tenemos herramienta de palabras clave, así que no sabemos cuánta gente busca cada cosa. Las prioridades salen de lo que se ve en Google hoy (quién aparece, si hay calculadoras de bancos o de medios) y de lo bien que encaja con la app. Cuando haya Search Console con datos, se ajusta.*

---

## 1. Dónde estamos

| Qué | Hoy |
|---|---|
| Herramientas | 2: «Dividir una cuenta» y «Gasolina de un viaje». No hay página que las reúna (la miga «Herramientas» lleva a «Dividir una cuenta»). |
| Blog | 5 artículos en 4 categorías (+ «Guías de PalomApp» vacía). Las páginas de categoría solo dicen «Artículos de… en el blog». |
| Landings | Pareja, piso compartido, viajes, dividir gastos, apuntar automáticamente, alternativa a Splitwise y a Tricount. |
| Técnico | Bien: canónica, hreflang ES/EN, sitemap (69 direcciones), schema (FAQ, migas, WebApplication, Article), `llms.txt`, robots que deja pasar a todos, web estática y rápida. |
| **El punto débil** | `www.palomapp.es/` (la dirección que más fuerza tiene) es **la app**: sin descripción, sin canónica y sin texto que Google entienda. La web está escondida en `/web/`. |

---

## 2. Calculadoras

### La idea

Cada calculadora es **una página propia** (para Google) y **una pieza que se puede meter** dentro de artículos, landings y páginas de funciones (para que se use «a lo largo de la web»). Todas:

- Se usan sin cuenta y no guardan nada (como las dos de ahora).
- Dan el resultado al momento, con **la cuenta explicada debajo** («Cómo se calcula»), un ejemplo con números y preguntas frecuentes. Eso es lo que citan las IAs.
- Tienen **«Mandarlo por WhatsApp»** y un **enlace con los números puestos** (`?a=1600&b=2400`) para compartir el resultado. La canónica sigue siendo la página limpia.
- Acaban con **el paso a la app** que hace eso solo cada mes (Juntos, Metas, Informes…).
- Llevan fecha de «Datos de…» y la fuente oficial cuando usan cifras (Hacienda, INE, Ministerio).
- En temas de dinero: información general, nunca consejo de inversión.

### Cuáles y en qué orden

| # | Calculadora | Qué responde | Búsqueda que ataca | Se mete en | Lleva a | Cuándo |
|---|---|---|---|---|---|---|
| 1 | **Lotería compartida** | Cuánto le toca a cada uno de un décimo o participación compartida y cuánto se queda Hacienda (20 % de lo que pase de 40.000 € por décimo) | repartir décimo lotería, cuánto se queda Hacienda lotería | Artículo nuevo de lotería, Amigos | Juntos (bote común) | **Ya: sorteo el 22/12**; reutilizable para El Niño (6/1) |
| 2 | **Gastos en pareja** | Cuánto pone cada uno: 50/50, proporcional al sueldo o fondo común, comparados | dividir gastos pareja sueldos diferentes | Landing pareja, artículo pareja | Juntos con porcentajes | Fase 1 |
| 3 | **Piso compartido** | Alquiler por habitación (tamaño, baño propio) + facturas prorrateadas por los días que estuvo cada uno | repartir alquiler habitaciones, prorratear facturas piso | Landing piso, artículo piso | Juntos | Fase 1 |
| 4 | **¿Quién paga a quién?** | Con lo que pagó cada uno, el mínimo de pagos para quedar a cero | quién debe a quién, saldar deudas entre amigos | Viajes, Dividir gastos, alternativa Splitwise/Tricount | «Saldar todo» de Juntos | Fase 1 |
| 5 | **Reto de ahorro / meta** | Cuánto ahorrar al mes o a la semana para llegar a X en una fecha; modo «reto de las 52 semanas» | reto 52 semanas, cuánto ahorrar al mes | Artículo de enero, función Dinero | Metas (tarros) | **Antes de enero** |
| 6 | **50/30/20 con tu sueldo** | Tu sueldo neto en necesidades, caprichos y ahorro, con tus gastos de verdad al lado | regla 50 30 20 calculadora | Artículo 50/30/20 (ya existe) | Presupuesto e Informes | Fase 1 |
| 7 | **¿Cuánto me queda este mes?** | Ingresos − fijos − lo gastado, contando el mes desde el día que cobras | cuánto me queda a fin de mes, presupuesto mensual | Inicio de la web, función Movimientos | «Te queda este mes» | Fase 1 |
| 8 | **Fondo de emergencia** | Cuántos meses de gastos tienes cubiertos y cuánto te falta | fondo de emergencia cuánto | Artículo nuevo | Metas | Fase 2 |
| 9 | **Suscripciones** | Lo que pagas al año entre Netflix, gimnasio, móvil… (casillas con precios típicos editables) | cuánto gasto en suscripciones | Artículo «gastos hormiga» | Cobros y pagos fijos | Fase 2 · muy compartible |
| 10 | **Un capricho en horas de trabajo** | Cuántas horas de tu sueldo cuesta algo | — (es para redes) | Redes, artículos de ahorro | Informes | Fase 2 · pensada para TikTok/IG |
| 11 | **Interés compuesto** | Cuánto valdría lo que apartas cada mes a un % que eliges, sin prometer nada | calculadora interés compuesto | Función Dinero → Inversiones | Inversiones | Fase 2 (muy competida: la ponemos por completar el conjunto) |
| 12 | **Acabar una deuda** | Con una cuota, cuándo terminas y cuánto pagas de intereses | cuándo termino de pagar préstamo | Función Dinero → Deudas | Deudas («a este ritmo, acabas en…») | Fase 2 |
| 13 | **Regalo de boda** | Cuánto dar según cercanía, si vas en pareja y lo que cuesta ir | cuánto dinero dar en una boda | Artículo de bodas | Metas / Juntos (regalo en grupo) | Fase 3, **antes de abril** |
| 14 | **Subida del alquiler** | Nueva renta con el IPC o el índice del INE (IRAV) según la fecha del contrato | subida alquiler 2027, IRAV | Landing piso | Cobros y pagos fijos | Fase 3: hay que actualizar el índice cada mes y el Ministerio ya tiene la suya oficial; enlazamos a ella |
| — | Dividir una cuenta · Gasolina | Ya existen | | Se añaden como piezas en viajes y amigos | | Solo meterlas en más sitios |

Por qué este orden: primero lo que **solo nosotros explicamos bien** (dinero entre personas: pareja, piso, amigos, lotería compartida). Ahí competimos con blogs, no con bancos. Lo genérico (interés compuesto, alquiler) lo dominan bancos y medios: va después.

### Cómo se monta (técnico, corto)

- Una sola pieza común en `web-src` (`calc.js`): campos, resultado, «Cómo se calcula», WhatsApp, enlace con números. Cada calculadora es un archivo pequeño con sus cuentas.
- **Versión mini** de cada una (2-3 campos y el resultado) que se mete en cualquier página con una línea, y que enlaza a la completa.
- Página **`/herramientas/`** que las reúne por temas (Pareja y casa · Amigos y viajes · Ahorro · Tu sueldo), con schema `ItemList`.
- Las cuentas, con pruebas (como `test230_web.js`), incluidos céntimos y casos raros.
- Más adelante: **«Pon esta calculadora en tu web»** (código para incrustarla con un enlace a PalomApp). Es una forma limpia de conseguir enlaces de otros blogs.

---

## 3. SEO/GEO en toda la web

### Lo que más importa (decisión del dueño)

**A. La raíz del dominio.** Hoy `palomapp.es/` es la app, y Google la ve casi vacía. Es la palanca más grande de toda la lista. Dos caminos:

| Opción | Qué es | Esfuerzo | Efecto |
|---|---|---|---|
| A1. Web en la raíz y app en `/app/` | Lo que recomendaba `docs/56` §6, con redirecciones para que no se rompa ningún enlace (`?unirse=`, `?soy=`, correos, App Links) | Alto: hay que probarlo bien | El mayor |
| A2. Dejarlo como está, pero arreglar la raíz | Título y descripción buenos en la página de la app, canónica, un texto visible mínimo para quien llega sin sesión con enlace a la web, y `sameAs` | Bajo | Pequeño pero rápido |

Propuesta: **A2 ya** y decidir A1 con calma.

**B. Search Console y Bing.** Dar de alta la web en Google Search Console y en **Bing Webmaster Tools** (Bing está detrás de Copilot y es una de las fuentes de la búsqueda de ChatGPT), enviar el sitemap y activar IndexNow. Sin esto no sabremos qué funciona. Lo hace el dueño (son sus cuentas); se le da la guía paso a paso.

### Lo técnico que hago yo

| Pieza | Qué |
|---|---|
| Enlaces internos por temas | Cada tema (pareja, piso, amigos, ahorro) con su página pilar, su calculadora y sus artículos enlazados entre sí. Hoy los artículos casi no se enlazan unos con otros. |
| Páginas de categoría | Texto de verdad arriba (qué vas a encontrar), la calculadora del tema y los artículos. Hoy son una lista vacía de contenido. |
| Autoría y confianza | Página «Cómo escribimos» (quién escribe, que se revisan las cifras con fuente y fecha, que no es consejo financiero). Google es más exigente con las webs de dinero. `author` y `dateModified` en cada artículo. |
| Imagen para compartir por página | Hoy todas usan la misma. Una por página (título + dibujo), hecha sola al montar. Ayuda a que se pinche al compartir. |
| Schema | `ItemList` en herramientas y categorías, `WebApplication` en cada calculadora, `Organization` con `sameAs` (Instagram, TikTok, YouTube, Play), `SoftwareApplication` con la ficha de Play cuando esté abierta. |
| Robots | Ya deja pasar a todos. Se deja escrito a propósito que se permite a los buscadores de las IAs (OAI-SearchBot, PerplexityBot, ClaudeBot, Google-Extended…). |
| Velocidad | Se mantiene: sin librerías de fuera. Cada calculadora pesa poco. |

### Para que las IAs nos citen (GEO)

1. **Respuesta corta arriba** en cada página (ya está en el blog; se lleva a calculadoras y landings).
2. **Fórmula + ejemplo con números + tabla** en cada calculadora. Las IAs citan lo concreto.
3. **Cifras con fecha y fuente** (Hacienda, INE, Ministerio, Bodas.net…), y revisión cuando cambian.
4. **«PalomApp en pocas palabras»** (pendiente de `docs/56`): qué es, para quién, qué no hace. Es la página que más fácil se cita cuando alguien pregunta «¿qué app uso para…?».
5. **`llms.txt`** con las calculadoras y su fórmula en una línea.
6. **Contenido propio que nadie más tiene**: «Cuánto gasta un hogar en España» con datos del INE ordenados y explicados, actualizado cada año. (Datos de usuarios de PalomApp: no, salvo que Datos y Seguridad lo apruebe y sea anónimo de verdad.)
7. **Medirlo**: visitas que llegan desde chatgpt.com, perplexity.ai o gemini en Vercel Analytics, y una prueba al mes preguntando a varias IAs «mejor app para repartir gastos en pareja en España».

---

## 4. Blog

### Categorías nuevas

Seis categorías con una **guía pilar** cada una (el artículo largo al que enlazan los demás) y su calculadora:

| Categoría | Pilar | Calculadora | Viene de |
|---|---|---|---|
| **Pareja** | Guía de las finanzas en pareja | Gastos en pareja | «Pareja y casa» |
| **Piso compartido** | Gastos del piso compartido (ya existe) | Piso compartido · Subida del alquiler | «Pareja y casa» |
| **Amigos y viajes** | Dividir gastos con amigos sin discutir | ¿Quién paga a quién? · Dividir cuenta · Gasolina · Lotería | se queda |
| **Ahorro y metas** | Cómo ahorrar cada mes sin agobiarte | Reto de ahorro · Fondo de emergencia · Interés compuesto | «Ahorro y presupuesto» |
| **Presupuesto y gastos** | Cómo hacer un presupuesto mensual | 50/30/20 · ¿Cuánto me queda? · Suscripciones · Deuda | «Ahorro y presupuesto» |
| **Apps y trucos** | Las apps para controlar gastos en España, comparadas | — | «Que se apunte solo» + «Guías de PalomApp» |

Más una **etiqueta transversal «Calendario»** (no categoría) para los artículos de temporada, que se enlazan desde Inicio cuando toca.

Cambian 3 direcciones de categoría: se ponen redirecciones en `vercel.json` para no perder nada. Los artículos no cambian de dirección.

### Calendario de temporada (lo que se busca y cuándo)

| Publicar antes de | Tema |
|---|---|
| **17/12** | Lotería de Navidad compartida: cómo repartir y cuánto se queda Hacienda |
| 28/12 | Reto de ahorro de las 52 semanas (con calculadora) · Cómo hacer tu presupuesto de 2027 |
| 5/1 | La cuesta de enero: plan de 4 semanas · Lotería del Niño compartida (misma calculadora) |
| finales de enero | Rebajas sin pasarte del presupuesto |
| marzo | Renta: qué apuntar durante el año para que no te pille (sin asesorar) |
| abril | Cuánto dinero regalar en una boda (con calculadora) · Despedidas de soltero: cómo se reparte |
| junio | Vacaciones con amigos: el bote común y la moneda extranjera |
| finales de agosto | Vuelta al cole y piso nuevo en septiembre: cuánto cuesta |
| noviembre | Black Friday · Amigo invisible y cena de empresa |

### 30 artículos (además de los 5 que hay)

*Palabra clave = propuesta sin medir.*

| # | Título | Palabra clave | Categoría | Calculadora |
|---|---|---|---|---|
| 1 | Lotería de Navidad compartida: cuánto toca a cada uno y cuánto se queda Hacienda | repartir décimo lotería | Amigos y viajes · Calendario | Lotería |
| 2 | El reto de las 52 semanas: cuánto ahorras y cómo no abandonarlo | reto 52 semanas | Ahorro y metas · Calendario | Reto de ahorro |
| 3 | La cuesta de enero en 4 semanas | cuesta de enero | Presupuesto y gastos · Calendario | ¿Cuánto me queda? |
| 4 | 50/50 o según el sueldo: cuánto pone cada uno en pareja (con ejemplos) | dividir gastos pareja sueldos diferentes | Pareja | Gastos en pareja |
| 5 | ¿Cuenta conjunta o cada uno la suya? | cuenta conjunta pareja | Pareja | — |
| 6 | Irse a vivir juntos: todos los gastos del primer mes | gastos irse a vivir juntos | Pareja | Gastos en pareja |
| 7 | Cómo hablar de dinero en pareja sin discutir | hablar de dinero en pareja | Pareja | — |
| 8 | Guía de las finanzas en pareja (pilar) | finanzas en pareja | Pareja | Gastos en pareja |
| 9 | Cómo repartir el alquiler si las habitaciones no son iguales | repartir alquiler habitaciones | Piso compartido | Piso compartido |
| 10 | Facturas del piso cuando alguien entra o se va a mitad de mes | prorratear facturas piso compartido | Piso compartido | Piso compartido |
| 11 | La fianza en un piso compartido: quién la pone y cómo se devuelve | fianza piso compartido | Piso compartido | — |
| 12 | Cuánto te pueden subir el alquiler en 2027 (IPC o índice del INE) | subida alquiler 2027 | Piso compartido | Subida del alquiler |
| 13 | Saldar cuentas entre amigos con el menor número de Bizum | quién debe a quién | Amigos y viajes | ¿Quién paga a quién? |
| 14 | El bote común en un viaje: cómo funciona y cómo se cierra | bote común viaje | Amigos y viajes | ¿Quién paga a quién? |
| 15 | Viajar fuera con amigos: gastos en otra moneda sin líos | gastos viaje moneda extranjera | Amigos y viajes | — |
| 16 | Despedida de soltero: cómo se reparte lo del novio o la novia | repartir gastos despedida soltero | Amigos y viajes · Calendario | Dividir cuenta |
| 17 | Regalo en grupo: cómo hacer el bote sin perseguir a nadie | bote regalo grupo | Amigos y viajes | Dividir cuenta |
| 18 | Cuánto dinero regalar en una boda en 2027 | cuánto dinero dar en una boda | Amigos y viajes · Calendario | Regalo de boda |
| 19 | Dividir gastos con amigos sin discutir (pilar) | dividir gastos amigos | Amigos y viajes | ¿Quién paga a quién? |
| 20 | Fondo de emergencia: cuánto necesitas de verdad | fondo de emergencia | Ahorro y metas | Fondo de emergencia |
| 21 | Cómo ahorrar 1.000 € en 6 meses con un sueldo normal | ahorrar 1000 euros | Ahorro y metas | Reto de ahorro |
| 22 | Ahorrar para la entrada de un piso, paso a paso | ahorrar entrada piso | Ahorro y metas | Reto de ahorro |
| 23 | Cómo ahorrar cada mes sin agobiarte (pilar) | cómo ahorrar dinero | Ahorro y metas | Reto de ahorro |
| 24 | Cuánto gasta un hogar en España (datos del INE, explicados) | gasto medio hogar España | Presupuesto y gastos | ¿Cuánto me queda? |
| 25 | Gastos hormiga: lo que se te va sin darte cuenta | gastos hormiga | Presupuesto y gastos | Suscripciones |
| 26 | Cuánto pagas al año en suscripciones | gastos suscripciones | Presupuesto y gastos | Suscripciones |
| 27 | Empieza tu mes el día que cobras | mes desde el día de cobro | Presupuesto y gastos | ¿Cuánto me queda? |
| 28 | Cómo hacer un presupuesto mensual en 15 minutos (pilar) | presupuesto mensual | Presupuesto y gastos | 50/30/20 |
| 29 | Las apps para controlar gastos en España, comparadas (pilar, honesto, con PalomApp dentro y sus límites) | app controlar gastos | Apps y trucos | — |
| 30 | Atajos de iPhone para apuntar los pagos de Apple Pay | atajos iphone gastos | Apps y trucos | — |

**Cómo se escribe cada artículo** (plantilla para todos): respuesta corta arriba · índice · ejemplo con números de verdad · tabla · la calculadora metida en medio · preguntas frecuentes · fuentes con fecha · enlace a su pilar y a 2 artículos hermanos · paso a la app al final. Entre 900 y 1.500 palabras; los pilares, más.

**Ritmo**: 2 artículos a la semana. Cada artículo sirve también para un carrusel o un vídeo de redes (mismo tema, misma semana).

**Inglés**: solo las calculadoras y los pilares, cuando lo español esté rodado.

---

## 5. Orden de trabajo propuesto

| Tanda | Qué | Cuándo |
|---|---|---|
| **0** | Calculadora de lotería compartida + artículo 1 + página `/herramientas/` + arreglo de la raíz (A2). Guía para dar de alta Search Console y Bing. | **Esta semana** (el sorteo es el 22/12) |
| 1 | Pieza común de calculadoras y versión mini · Gastos en pareja, Piso, ¿Quién paga a quién?, Reto de ahorro, 50/30/20, ¿Cuánto me queda? · artículos 2-4 antes de enero · categorías nuevas y redirecciones · enlaces internos | Diciembre y enero |
| 2 | Fondo de emergencia, Suscripciones, Capricho en horas, Interés compuesto, Deuda · autoría, imagen por página, «PalomApp en pocas palabras» · artículos al ritmo de 2 por semana | Febrero y marzo |
| 3 | Boda (antes de abril), Subida del alquiler, «Pon esta calculadora en tu web», inglés · decidir A1 (web en la raíz) | Primavera |

Todo lo que toca la web va en una rama y **solo se publica cuando el dueño dice «publica»**.

## 6. Lo que tiene que decidir el dueño

1. ¿Empezamos ya con la tanda 0 (lotería) para llegar al 22/12?
2. Raíz del dominio: ¿A2 ahora y A1 más adelante, o A1 ya?
3. ¿Hay ya Search Console o Bing Webmaster Tools? Si no, ¿los das de alta tú con la guía?
4. ¿Te valen las 6 categorías nuevas (cambian 3 direcciones de categoría, con redirección)?

## Fuentes consultadas (10/12/2026)

- Lotería: 20 % sobre lo que pase de 40.000 € por décimo; el Gordo deja 328.000 € netos (Bankinter, INESEM, Taxdown, idealista).
- Alquiler: los contratos firmados desde el 26/05/2023 se actualizan con el IRAV del INE y los anteriores con el IPC si lo dice el contrato; el Ministerio de Vivienda tiene calculadora oficial (INE, Raisin, El Debate).
- Bodas: regalo medio en torno a 178 € según el informe «Real Wedding 2026» de Bodas.net; Bodas.net ya tiene calculadora.
- Pareja: ya hay calculadoras de reparto proporcional (hacecuentas.com, de Argentina) y artículos de bancos (Openbank, VidaCaixa, N26).
- GEO: las IAs citan lo concreto (datos, fórmulas, tablas) y lo reciente; Search Console tiene ajuste para AI Overviews (Search Engine Land, Similarweb, RightBlogger).
