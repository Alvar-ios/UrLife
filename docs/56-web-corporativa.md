# 56 · Web de PalomApp (la web que presenta la app)

> **Decisión del dueño (29/11/2026):** la app se queda en la raíz y la web va en **palomapp.es/web/** (se descarta mover la app a `/app/`). Quien tenga sesión y entre en la web, se queda en la web. Titular del aviso legal: PalomApp Studios, Madrid, sin NIF. Edad mínima 14 años. Landings comparativas con Splitwise y Tricount: sí, con datos verdaderos. Visitas con Vercel Web Analytics (sin cookies). Inglés y página de Precios, más adelante (precio solo en preguntas). Detalle técnico en `web-src/README.md`.

*Producto y Diseño · 29 de noviembre de 2026. Es una propuesta: no se ha programado nada. Las capturas y cifras que salgan en la web serán siempre con datos inventados.*

## Conclusión

1. **Recomendamos poner la web en la raíz (`www.palomapp.es/`) y llevar la app a `www.palomapp.es/app/`, en el mismo dominio.** Se queda en el mismo dominio porque el navegador guarda la sesión por dominio. Con la app en `/app/`, nadie tiene que volver a entrar. En otro dominio (`app.palomapp.es`), todos tendrían que volver a entrar. Los enlaces antiguos (`/?unirse=`, `/?soy=`, `/?borrar-cuenta`, los correos de confirmación) se reenvían solos a `/app/`. Quien ya tiene la sesión abierta y entra en `palomapp.es` va directo a la app.
2. **Hay que montarla sin tocar la app.** El código va en una carpeta `web/` y un pequeño montador junta la web y la app al publicar en Vercel. La app de Android y la de iPhone llevan su propia copia y no cambian. Todo se prueba antes en una vista previa de Vercel.
3. **El diseño sale de la propia app.** Mismos colores (violeta de serie y las 5 paletas), mismas letras (Bricolage Grotesque y Work Sans), mismos iconos y nada de emojis. Es sobria donde se explica y juguetona donde se toca: un móvil que se apunta solo un gasto, un ticket que se reparte entre tres burbujas, y 5 puntos de color que cambian el color de toda la web.
4. **El blog va dentro, en `palomapp.es/blog`.** Así suma a la web principal y tiene el mismo aspecto. Cada artículo es un archivo de texto (Markdown) que se convierte solo en página. Para publicar no hay que programar: se escribe el texto o se le pide a Claude. Hay 20 temas listos y cada uno trae su «respuesta corta» para que buscadores e IAs lo citen.
5. **Lo primero que se construye (tanda 1):** el montaje y las redirecciones, la cabecera y el pie, Inicio, Descargar, las páginas legales con las mismas direcciones de hoy, la 404, `robots.txt`, `sitemap.xml` y `llms.txt`. Para empezar hacen falta 3 decisiones del dueño (preguntas 1-3).

---

## 1. Mapa del sitio

Español en la raíz y el inglés debajo de `/en/` (por ejemplo `/en/features/shared/`). Las direcciones terminan en `/` y van sin tildes.

| Dirección | Página | Qué es | Tanda |
|---|---|---|---|
| `/` | Inicio | Presentación completa en una página | 1 |
| `/funciones/` | Funciones | Las 6 funciones en tarjetas | 2 |
| `/funciones/movimientos/` | Movimientos | Apuntar en 3 segundos, Resumen, Lista y Calendario, categorías | 2 |
| `/funciones/juntos/` | Juntos | Grupos, personas sin app, «Saldar todo», «Pedir por WhatsApp», historial | 2 |
| `/funciones/dinero/` | Dinero | Lo que tienes, cuentas, metas, inversiones y deudas | 2 |
| `/funciones/agenda/` | Agenda | Tareas, calendario y agenda compartida | 2 |
| `/funciones/se-apunta-solo/` | Se apunta solo | Avisos del banco (Android), Atajos y Apple Pay (iPhone), tickets con foto, importar extractos | 2 |
| `/funciones/informes/` | Informes | Mes y año cerrados como balance | 2 |
| `/seguridad/` | Seguridad y privacidad | Qué guardamos y qué no, en sencillo | 2 |
| `/descargar/` | Descargar | Android, iPhone y navegador, con QR | 1 |
| `/precios/` | Precios | **Solo si el dueño quiere** (pregunta 4) | — |
| `/sobre-nosotros/` | Sobre nosotros | Por qué existe, principios, quién hay detrás | 2 |
| `/ayuda/` | Ayuda y contacto | Preguntas frecuentes por tema, buscador y «Escríbenos» | 2 |
| `/novedades/` | Novedades | Los parches, sacados solos de `NOVEDADES` de `app.js` | 3 |
| `/blog/`, `/blog/<tema>/`, `/blog/<categoria>/` | Blog | Ver §4 | 3 |
| `/dividir-gastos/` | Landing | Dividir gastos entre amigos | 4 |
| `/gastos-en-pareja/` | Landing | Las cuentas en pareja | 4 |
| `/piso-compartido/` | Landing | Gastos de un piso | 4 |
| `/viajes/` | Landing | Viajes con amigos (otra moneda cuando exista) | 4 |
| `/apuntar-gastos-automaticamente/` | Landing | Avisos del banco y Atajos | 4 |
| `/alternativa-splitwise/`, `/alternativa-tricount/` | Landing | Comparativa honesta (pregunta 6) | 4 |
| `/herramientas/dividir-cuenta/` | Herramienta | Calculadora para repartir un ticket, sin cuenta | 4 |
| `/herramientas/gasolina/` | Herramienta | Cuánto cuesta un trayecto, con los precios del día que la app ya guarda | 4 |
| `/privacidad.html` · `/borrar-cuenta.html` · `/soporte.html` | Legales de hoy | **Mismas direcciones** (salen en Google Play y el App Store), con el diseño nuevo | 1 |
| `/legal/terminos/` · `/legal/cookies/` · `/legal/aviso-legal/` | Legales nuevas | Condiciones de uso, cookies y quién es el responsable | 1 |
| `/accesibilidad/` | Accesibilidad | Qué cumple la web y cómo avisar de un fallo | 5 |
| `/prensa/` | Prensa y marca | Logos (`marca/`), capturas, colores, una frase y contacto | 5 |
| `/app/` | La app | La app de siempre (sin indexar en Google) | 1 |
| `/bienvenido.html`, `/importar.html`, `/panel.html` | Las de hoy | Se quedan igual; `panel` sin indexar | — |
| `404` | Página no encontrada | Ver §3.3 | 1 |
| `/sitemap.xml` · `/robots.txt` · `/llms.txt` · `/blog/rss.xml` | Para buscadores e IAs | Ver §4 | 1 y 3 |

---

## 2. Navegación

### Cabecera

| | Escritorio (≥ 960 px) | Móvil |
|---|---|---|
| Izquierda | Paloma + «PalomApp» | Paloma + «PalomApp» |
| Centro | Funciones ▾ · Para quién ▾ · Seguridad · Blog · Ayuda | — |
| Derecha | «Entrar» (texto, va a `/app/`) + **«Descargar»** (pastilla violeta) | **«Descargar»** pequeño + botón de menú |
| Fondo | Igual que la barra de la app: papel translúcido con desenfoque y una línea fina al bajar | Igual |

- **Mega menú de «Funciones»:** un panel con las 6 funciones. Cada una tiene su icono de la app (`list`, `users`, `wallet`, `calendar`, `bell`, `chart`) y una línea de texto. A la derecha va una mini captura que cambia al pasar el ratón por cada función. Se abre al pasar el ratón o al pulsar, se cierra con Esc y se puede usar con el teclado.
- **«Para quién»:** Pareja, Piso compartido, Amigos y viajes, y «Que se apunte solo». Lleva a las landings.
- **Menú del móvil:** una hoja que sube desde abajo, como las de la app, para manejarla con una mano. Las secciones se despliegan, al final van los dos botones grandes de las tiendas y la X está abajo, donde llega el pulgar.
- **Migas de pan** en las funciones, el blog, la ayuda y las legales («Inicio › Funciones › Juntos»), también en los datos para Google (§4). En Inicio y en las landings no van.

### Pie

| Producto | Para quién | Recursos | Empresa | Legal |
|---|---|---|---|---|
| Las 6 funciones, Descargar, Novedades, (Precios) | Pareja, Piso, Amigos y viajes, Se apunta solo, Alternativa a Splitwise/Tricount | Blog, Ayuda, Seguridad, Herramientas, Prensa | Sobre nosotros, Escríbenos | Privacidad, Términos, Cookies, Aviso legal, Accesibilidad, Borrar mi cuenta |

Debajo va una línea con las insignias de Google Play y App Store, las redes (Instagram y TikTok, con sus logos oficiales: son marcas, no iconos de la app), el cambio de idioma «Español · English», el cambio de tema (claro, oscuro o automático) y «© 2026 PalomApp».

---

## 3. Diseño

### 3.1 Sistema visual (sale de `look.css`)

| Pieza | Claro | Oscuro | Nota |
|---|---|---|---|
| Papel / tarjeta | `#F5F5F2` / `#FFFFFF` | `#0A0A0C` / `#17171B` | Los mismos que la app |
| Texto | `#14162B` | `#F3F3F7` | Contraste ≥ 4,5 |
| Acento de marca | Violeta `#6D3FE0` | `#A98BFF` | Las otras 4 paletas solo en la demo «A tu gusto» |
| Colores con significado | Ingreso `#17784F`, gasto `#B3312A`, ahorro `#7C4DD0`, fijo `#2B64C7` | Sus versiones oscuras | Mismo significado que en la app. Nada de terracota |
| Letras | Bricolage Grotesque en titulares y cifras, Work Sans en el texto | — | Ya están en `fonts/`; se sirven desde la propia web |
| Formas | Radios de 14, 20 y 28 px, botones en pastilla y sombras suaves (en oscuro, sin sombra y con borde) | — | Iguales que la app |
| Iconos | Los de `ICONS` de `app.js`, juntos en un solo archivo | — | Sin emojis |

- **Tema:** sigue al del móvil o el ordenador y hay un botón en el pie para cambiarlo (pregunta 7).
- **Qué tomamos de cada web de referencia:**

| Web | Qué tomamos |
|---|---|
| Apple | Móvil fijo cuya pantalla cambia al bajar; frases muy cortas |
| Linear / Vercel | Oscuro elegante, líneas finas, rejilla «bento» de tarjetas |
| Stripe | Explicar con demos que se pueden tocar |
| Revolut / Monzo | Notificaciones que caen y se convierten en movimientos; color con significado |
| Arc / Raycast | Toques juguetones: cambiar el color de la web con un clic, atajos |
| Notion | Ayuda y blog limpios, de lectura cómoda |
| Trade Republic | Cifras grandes y sobrias, pocas palabras |

### 3.2 Inicio, sección a sección

| # | Sección | Qué se ve | Movimiento |
|---|---|---|---|
| 1 | **Arriba del todo** | A la izquierda, «Tu dinero y el que compartes» (el subtítulo elegido el 25/11) y una línea: «Apunta tus gastos, repártelos con tu pareja y tus amigos y mira cuánto te queda este mes». Debajo, las insignias de las tiendas y «Abrir en el navegador». A la derecha, un móvil con el Inicio de la app (con datos inventados): «Te queda este mes» con su halo violeta | La cifra sube de 0 a 412,30 €. Cae un aviso del banco («Mercadona −23,40 €») y se convierte en una fila. Se repite despacio y se para si el visitante no la mira |
| 2 | **Franja de hechos** | 4 hechos con icono: «No entra en tu banco» (`candado`), «Borra tu cuenta cuando quieras» (`trash`), «Android, iPhone y web» (`phone`), «Hecha en España» (`pin`) | Aparecen uno tras otro |
| 3 | **Bento de funciones** | 6 tarjetas de tamaños distintos: Movimientos (anillo de categorías), Juntos (tres burbujas de persona), Dinero («Lo que tienes»), Agenda (semana), Se apunta solo (aviso → fila), Informes (balance del mes) | Al pasar el ratón cada tarjeta hace su mini animación. Llevan a su página |
| 4 | **Historia al bajar** | El móvil se queda fijo en el centro y cambian 3 escenas: «Apunta en 3 segundos» (el teclado propio), «O deja que se apunte solo» (aviso del banco), «Y mira tu mes» (balance) | La pantalla del móvil cambia con el desplazamiento, sin secuestrar el scroll |
| 5 | **Juntos** | Banda oscura. «Cuentas claras con quien compartes». Una demo para tocar: escribe 60 € y salen tres burbujas de color que se reparten; un botón «Saldar todo» lo deja a cero. Al lado, un mensaje de WhatsApp de ejemplo con «Pedir». La frase: «La otra persona no necesita instalar nada» | Burbujas con rebote suave (el muelle de la app) y una sola celebración al saldar |
| 6 | **A tu gusto** | «Elige tu color»: 5 puntos (violeta, cobalto, turquesa, frambuesa y esmeralda) y un botón de claro/oscuro | Cambia el color del móvil y de toda la web en el momento. Lo más juguetón de la página |
| 7 | **Seguridad** | Sobria, en 4 filas sacadas de `privacidad.html`: tus datos son tuyos, no accedemos a tu banco, los avisos se leen en tu móvil, contamos el uso sin seguir a nadie. Enlace a `/seguridad/` | Solo aparecer |
| 8 | **Opiniones** | **Oculta hasta que haya opiniones reales con permiso** o nota real en las tiendas. Nada inventado | — |
| 9 | **Descarga** | En el ordenador, un QR grande y las dos insignias. En el móvil, solo la tienda de ese móvil y «o úsala en el navegador» | — |
| 10 | **Preguntas** | 6 preguntas que se despliegan: ¿Cuánto cuesta? ¿Necesita mi banco? ¿Mi pareja tiene que instalarla? ¿Funciona en iPhone? ¿Puedo borrar mis datos? ¿Se puede usar sin internet? | — |
| 11 | **Del blog** | Los 3 últimos artículos en tarjetas | — |

**Regla de Inicio:** cada sección tiene un titular de 6 palabras como mucho y una frase. El resto va en las páginas de función.

### 3.3 Plantillas

| Plantilla | Qué lleva, de arriba abajo |
|---|---|
| **Función** | Migas → titular y una frase con un móvil → 3 o 4 bloques que alternan captura y texto («Qué puedes hacer») → «Cómo funciona» en 3 pasos numerados → 4 preguntas → banda de descarga → «También te puede servir» (2 funciones) y 2 artículos |
| **Landing** | Titular que repite lo que la gente busca («Dividir gastos entre amigos, sin líos») → 3 ventajas con icono → una demo o herramienta → si es comparativa, una tabla honesta con fecha → preguntas → un único botón. Lleva la cabecera normal |
| **Herramienta** | Funciona sin cuenta y sin guardar nada. El resultado sale grande y debajo: «¿Lo quieres guardar y repartir? Hazlo en PalomApp» |
| **Descargar** | Reconoce el móvil y pone primero su tienda. 3 tarjetas: Android, iPhone y navegador. Tabla de qué hace cada una (los avisos se apuntan solos en Android y con Atajos en iPhone; en la web, no). QR en el ordenador. Mientras una tienda no esté abierta al público: «Muy pronto» o «Únete a la prueba» (pregunta 10) |
| **Legal** | Una columna de 720 px como la de `privacidad.html`, arriba «Última actualización» y un resumen de 3 líneas, en el escritorio un índice fijo al lado, y el cambio ES/EN |
| **Artículo** | Migas → etiqueta de categoría → titular → subtítulo → autor, fecha y minutos de lectura → **cuadro «Respuesta corta»** (2-3 frases) → índice → texto a 680 px con tablas → cuadro «Cómo hacerlo en PalomApp» con captura → preguntas → relacionados → compartir (WhatsApp y copiar enlace) |
| **Sobre nosotros** | Por qué nació (llevar las cuentas de casa sin discutir), 4 principios (claro, honesto con lo que cobramos, tus datos son tuyos, hecha con quien la usa), quién hay detrás (pregunta 5) y contacto |
| **Ayuda** | Buscador arriba, temas en tarjetas con icono (Empezar, Juntos, Cuentas, Avisos, Tu cuenta) y «Escríbenos» al final con el correo de `CONTACTO` |
| **Novedades** | Una lista por parche con fecha y sus puntos, como la hoja de la app, y RSS |
| **404** | El dibujo de la paloma de `marca/` y el texto «Esta página se ha ido volando». Un buscador y 3 enlaces: Inicio, Ayuda y Abrir la app |

### 3.4 Capturas y movimiento

- **Las capturas salen de la herramienta que ya existe**, `tests/capturas/` con `datos-falsos.js`. Se hace cada pantalla en claro y en oscuro, y la web pone una u otra según el tema. Nunca se usan datos reales.
- Solo el móvil de arriba, el de la historia y las demos de Juntos y del color se hacen en HTML «de verdad» con las piezas de `look.css`: se ven nítidas, cambian de color y de tema y pesan poco.
- **Movimiento:** al entrar en pantalla, las cosas aparecen y suben 12 px en 0,4 s, como `revelarAlVer` en la app. Si el navegador lo permite, va unido al desplazamiento. **Con «reducir movimiento» activado no se mueve nada** y todo se ve desde el principio. Nunca se mueve el scroll por el visitante.

### 3.5 Rendimiento y accesibilidad

| Meta | Cifra |
|---|---|
| Lo grande de la página se ve en (LCP) | ≤ 2,5 s en móvil |
| Responde al tocar (INP) | ≤ 200 ms |
| Nada salta al cargar (CLS) | ≤ 0,1 |
| Peso de HTML y CSS por página | < 60 KB comprimido (objetivo nuestro) |
| JavaScript por página | < 30 KB, sin frameworks (objetivo nuestro) |
| Imágenes | AVIF o WebP, con tamaños por pantalla y carga diferida bajo la primera pantalla |
| Letras | 2 archivos precargados de la propia web |
| Accesibilidad | WCAG 2.2 AA, zonas de toque de 44 px, enlace «Saltar al contenido», todo usable con teclado |
| Probado a | 360, 375 y 390 px, y en escritorio, en claro y en oscuro |

Sin scripts de terceros salvo la medición, que sería sin cookies (pregunta 9). Así no hace falta un banner de cookies (pendiente de confirmar: ver la sección «Lo que no hemos podido…»).

---

## 4. Blog, buscadores e IAs

### Dónde va

| Opción | Suma a la web principal | Mismo aspecto | Mantenimiento | Veredicto |
|---|---|---|---|---|
| **`palomapp.es/blog` (dentro, en el repo)** | Sí, todo cuenta para un solo sitio | Sí | Bajo: archivos de texto | **Recomendada** |
| `blog.palomapp.es` | Google lo trata más como otro sitio | Se puede | Medio: otro sitio en Search Console y en la medición | Descartada |
| Medium, Substack o WordPress aparte | No: la autoridad se va a otra web | No | Fácil de escribir, pero es otra herramienta | Descartada |
| Un CMS con formulario (Decap CMS sobre el repo) | Sí | Sí | Medio | **Más adelante**, si el dueño quiere escribir él con un formulario |

**Por qué dentro:** según Google, lo que va muy ligado al sitio principal debe ir dentro de él, y un subdominio añade trabajo técnico (Search Console, medición, DNS).

**Cómo se publica sin programar:** cada artículo es un archivo `web/blog/<tema>.md` con unas líneas de datos arriba (título, descripción, categoría, fecha y respuesta corta). Al publicar, el montador lo convierte en página, lo añade al índice, a su categoría, al `sitemap.xml`, al RSS y a `llms.txt`. El dueño puede pedírselo a Claude o crear el archivo desde la web de GitHub. Como todo, solo sale publicado cuando él dice «publica».

### Categorías

Pareja y casa · Amigos y viajes · Ahorro y presupuesto · Que se apunte solo · Guías de PalomApp · Novedades.

### Los 20 primeros temas

*Las palabras clave son una propuesta. No hemos comprobado cuánta gente las busca: lo hará Marketing con una herramienta de palabras clave.*

| # | Título | Palabra clave | Categoría |
|---|---|---|---|
| 1 | Cómo repartir los gastos en pareja: 3 formas y cuál elegir | repartir gastos en pareja | Pareja y casa |
| 2 | ¿Cuenta conjunta o cada uno la suya? | cuenta conjunta pareja | Pareja y casa |
| 3 | Gastos de un piso compartido: cómo llevarlos sin discutir | gastos piso compartido | Pareja y casa |
| 4 | Cómo dividir la cuenta del restaurante | dividir cuenta restaurante | Amigos y viajes |
| 5 | Dividir los gastos de un viaje con amigos | dividir gastos viaje | Amigos y viajes |
| 6 | Saldar deudas entre amigos con el menor número de pagos | saldar deudas entre amigos | Amigos y viajes |
| 7 | Bizum entre amigos: cómo llevar la cuenta | bizum gastos compartidos | Amigos y viajes |
| 8 | Cuánto cuesta la gasolina de un viaje y cómo repartirla | calcular gasolina viaje | Amigos y viajes |
| 9 | La regla 50/30/20 explicada con un sueldo español | regla 50 30 20 | Ahorro y presupuesto |
| 10 | Cómo hacer un presupuesto mensual en 15 minutos | presupuesto mensual | Ahorro y presupuesto |
| 11 | Empieza tu mes el día que cobras | mes desde el día de cobro | Ahorro y presupuesto |
| 12 | Fondo de emergencia: cuánto y dónde | fondo de emergencia | Ahorro y presupuesto |
| 13 | Ahorrar para la entrada de un piso, paso a paso | ahorrar entrada piso | Ahorro y presupuesto |
| 14 | Gastos fijos: cómo verlos todos de un vistazo | gastos fijos mensuales | Ahorro y presupuesto |
| 15 | Apuntar los gastos automáticamente con los avisos del banco | apuntar gastos automáticamente | Que se apunte solo |
| 16 | Atajos de iPhone para apuntar los pagos de Apple Pay | atajos iphone gastos | Que se apunte solo |
| 17 | Leer un ticket con una foto: cómo funciona | escanear ticket gastos | Que se apunte solo |
| 18 | Alternativas a Splitwise en España | alternativa splitwise | Guías de PalomApp |
| 19 | Qué hacer con tus grupos de Tricount | alternativa tricount | Guías de PalomApp |
| 20 | Tareas en pareja: una agenda para los dos | organizar tareas en pareja | Guías de PalomApp |

Los temas de dinero se explican sin aconsejar productos financieros: es información general, no recomendaciones de inversión.

### Lo técnico, en una tabla

| Pieza | Qué hace | Dónde |
|---|---|---|
| Datos para Google (schema.org) | `Organization` y `WebSite` en todas las páginas, `SoftwareApplication` en Inicio y Descargar (sin poner precio mientras no se decida), `FAQPage` donde haya preguntas, `Article` en cada artículo y `BreadcrumbList` con las migas | Los genera el montador |
| `sitemap.xml` | Lista de todas las páginas con su fecha y su versión en inglés | Lo genera el montador |
| `robots.txt` | Deja pasar a todos y no deja indexar `/app/`, `/panel.html` ni `/importar.html` | Archivo fijo |
| `llms.txt` | Una guía en texto para IAs: qué es PalomApp, sus funciones, su privacidad y los enlaces a las páginas clave y a los artículos. Es una propuesta abierta, no un estándar oficial, pero es barata de mantener | Lo genera el montador |
| Tarjetas para compartir (OpenGraph) | Título, descripción e imagen de 1200×630 en fondo oscuro con la paloma, por cada página | Plantilla y capturas automáticas |
| `hreflang` | Une cada página en español con su versión en inglés, más una por defecto | En cada página |
| Canónica | Cada página dice cuál es su dirección buena (sin parámetros y con `www`) | En cada página |

### Para que las IAs nos citen

- Cada página y cada artículo empieza con una **respuesta corta** de 2-3 frases que se entienda sola.
- **Preguntas con su respuesta** en el texto, no solo en el desplegable, y marcadas con `FAQPage`.
- **Datos con fecha y fuente** en tablas: las IAs citan lo que es concreto.
- Una página «PalomApp en pocas palabras» (dentro de `/prensa/`) con lo que es, para quién es, en qué plataformas está y qué no hace. Es la que más fácil se cita.
- Nada de texto escondido ni repetido para «engañar» al buscador.

---

## 5. Redes sociales

| Red | Uso | En la web |
|---|---|---|
| Instagram | Capturas, carruseles con los artículos y reels | Pie y página de prensa |
| TikTok | Vídeos cortos (el plan de Marketing) | Pie y página de prensa |
| WhatsApp | No es una cuenta: es el botón de compartir | Botón «Compartir» en artículos y herramientas |
| YouTube | Más adelante, solo si los vídeos funcionan | — |

Marketing propone el usuario `@palomapp_es`, que parecía libre en noviembre, porque `@palomapp` está ocupado en TikTok, X y YouTube (`docs/marketing/11`). Hay que crearlo antes de poner los enlaces (pregunta 8). Cada página lleva su tarjeta para compartir (§4), de modo que un enlace pegado en WhatsApp sale con imagen y título.

---

## 6. Enrutado: dónde vive la web y dónde la app

Hoy `www.palomapp.es/` es la app. Cuelgan de esa dirección los enlaces de invitación (`?unirse=`), los de personas sin app (`?soy=`), el de Google Play para borrar la cuenta (`?borrar-cuenta`), los correos de Supabase (que vuelven a la dirección de la que se pidieron), los iconos que se pusieron en la pantalla de inicio del móvil y los App Links de Android. *Damos por hecho que «paloma.es» quería decir `palomapp.es` (pregunta 1).*

### Opciones

| Opción | Qué es | Qué se rompe | Veredicto |
|---|---|---|---|
| **A. Web en la raíz y app en `/app/`, en el mismo dominio** | `palomapp.es/` es la web y `palomapp.es/app/` la app | Sin medidas, los enlaces antiguos caerían en la web. Con las medidas de abajo, nada. La sesión se mantiene porque es el mismo dominio | **Recomendada, con la parte buena de B** |
| B. Misma dirección, que muestre web o app según la sesión | `/` decide si enseña la web o la app | Una página que hace dos cosas: más lenta, liosa para Google y frágil | Descartada como tal. **Sí usamos su idea:** quien tiene sesión, a `/app/` |
| C1. Web en `palomapp.es/web/` | La app no se mueve | Nada, pero la web queda escondida y la dirección principal no presenta la app | Descartada: no es lo que pide el dueño |
| C2. App en `app.palomapp.es` | Otro dominio para la app | **Todos perderían la sesión.** Habría que cambiar App Links, Supabase y Turnstile | Descartada |

### Cómo se hace A sin romper nada

| Qué hay hoy | Qué pasaría | Medida |
|---|---|---|
| `palomapp.es/?unirse=…`, `?soy=…`, `?borrar-cuenta` | Caerían en la web | **Redirección en Vercel** si `/` llega con esos parámetros, hacia `/app/` con los mismos parámetros (Vercel los pasa tal cual) |
| Correos de Supabase: confirmar el alta y «¿Olvidaste tu contraseña?» | La app usa el flujo de Supabase que pone la clave tras la `#`, que nunca llega al servidor | Un **script diminuto al principio de la web**: si la dirección trae `#access_token`, `type=` o `error`, salta a `/app/` con todo |
| Quien ya tiene la sesión abierta y escribe `palomapp.es` | Vería la web | El mismo script: si el navegador tiene guardada una sesión de Supabase, salta a `/app/`. Si entró a propósito desde «Ver la web», se queda |
| Iconos de «Añadir a pantalla de inicio» (iPhone y Android) | Abren `/` | Se detecta que va a pantalla completa y salta a `/app/` |
| `APP_URL` en `app.js` (enlaces nuevos de invitación) | Seguiría generando `/?unirse=` | Funciona igual gracias a la redirección. Más adelante se cambia a `/app/` (tanda 6) y las redirecciones se quedan **para siempre** |
| La vuelta de los correos (`urlVuelta` en `data-layer.js` y `auth-signup.js`) | Usa la dirección desde la que se pide: desde `/app/` vuelve a `/app/` | **No hay que tocar `auth-signup.js`.** Hay que añadir `https://www.palomapp.es/app/` a las direcciones permitidas de Supabase (Auth → URL Configuration). Si faltara, Supabase vuelve a la raíz y el script lo salva |
| Turnstile (CAPTCHA) | Va por dominio, no por ruta | Nada (pendiente de comprobar en el panel de Cloudflare) |
| App de Android y de iPhone | Llevan dentro su propia copia de la web (`movil/www`) y al recibir un enlace solo miran los parámetros | Nada. **Ojo:** el filtro de enlaces de Android acepta cualquier ruta de `palomapp.es`. Hoy no se abre la app sola porque no hay `assetlinks.json`, pero el día que se ponga habría que limitarlo a `/` y `/app/`, o los enlaces del blog abrirían la app |
| `privacidad.html`, `borrar-cuenta.html`, `soporte.html` (en las tiendas) | — | Mismas direcciones, con el diseño nuevo. `borrar-cuenta.html` enlaza a `/?borrar-cuenta`: lo cubre la redirección |
| Caché | No hay service worker | Nada |
| Dominio antiguo `urlife-zeta.vercel.app` | Hay invitaciones antiguas con él | Redirigirlo a `www.palomapp.es` con la misma ruta y los mismos parámetros (pendiente de comprobar si ya se hace) |
| Google | Indexaría la pantalla de entrar | `/app/` con «noindex» |

**Borrador de las redirecciones** (orientativo; se prueba en una vista previa):

```json
{ "redirects": [
  { "source": "/", "has": [{ "type": "query", "key": "unirse" }], "destination": "/app/", "permanent": false },
  { "source": "/", "has": [{ "type": "query", "key": "soy" }], "destination": "/app/", "permanent": false },
  { "source": "/", "has": [{ "type": "query", "key": "borrar-cuenta" }], "destination": "/app/", "permanent": false },
  { "source": "/", "has": [{ "type": "query", "key": "code" }], "destination": "/app/", "permanent": false }
] }
```

**Dónde va el código sin mover la app:** la app se queda donde está en el repositorio, y así `movil/scripts/copiar-web.js` y las pruebas no cambian. La web va en `web/`. Al publicar, Vercel ejecuta un montador pequeño (`web/montar.js`, sin frameworks) que crea una carpeta de salida: la web en la raíz y los archivos de la app dentro de `/app/`. Hay que cambiar la configuración de Vercel (orden de montaje y carpeta de salida) y por eso se hace primero en una rama con vista previa.

**Pasos:**
1. El dueño decide (preguntas 1-3).
2. En una rama: montador, redirecciones y script, y una web mínima.
3. Pruebas automáticas de cada enlace antiguo (invitación, `soy`, borrar cuenta, correo de alta, correo de contraseña, sesión abierta, icono de pantalla de inicio), con Calidad y Datos y Seguridad.
4. Vista previa de Vercel: el dueño prueba con su móvil una invitación y entrar.
5. Añadir `/app/` en Supabase y publicar cuando el dueño diga «publica».
6. Vigilar una semana y, después, cambiar `APP_URL`.

---

## 7. Plan por tandas

| Tanda | Qué | Quién revisa |
|---|---|---|
| 0 | Decisiones 1-3; comprobar Supabase, Turnstile y el dominio antiguo | Dueño, Datos y Seguridad |
| 1 | Montador, redirecciones y app en `/app/`. Cabecera y pie. Inicio. Descargar. Legales (las 3 de hoy restyladas y las 3 nuevas). 404. `robots.txt`, `sitemap.xml`, `llms.txt` y tarjetas para compartir | Calidad, Datos y Seguridad |
| 2 | Las 6 páginas de función, Seguridad, Ayuda, Sobre nosotros y las capturas en claro y oscuro | Calidad |
| 3 | Blog (montador de Markdown, categorías, RSS, datos para Google), los 3 primeros artículos y Novedades automáticas | Marketing (textos), Calidad |
| 4 | 4 landings y las 2 herramientas (dividir la cuenta y gasolina) | Marketing, Calidad |
| 5 | Inglés, Prensa, Accesibilidad y redes | Marketing |
| 6 | `APP_URL` a `/app/` (solo enlaces nuevos) | Calidad |

Carpetas: `web/` (páginas, piezas comunes de cabecera y pie, `web/blog/*.md`, `web/estilo.css`, que reutiliza variables de `look.css`, y `web/montar.js`). Las pruebas van en `tests/` (redirecciones y script de salto con jsdom) y se amplía `tests/capturas/revisar.js` a las páginas de la web. La app no se toca, salvo `APP_URL` en la tanda 6.

---

## Riesgos

1. **Que un enlace antiguo caiga en la web en vez de en la app.** Es el riesgo principal. Se tapa con redirecciones, el script y pruebas de cada tipo de enlace antes de publicar.
2. **Cambiar cómo publica Vercel** (montador y carpeta de salida). Si falla, podría caerse la app en producción. Por eso va primero en una vista previa y se publica solo con el «sí» del dueño.
3. **Prometer de más:** «gratis», «seguro» y «sin límites». Solo se escribe lo que dice `privacidad.html` o lo que se puede comprobar. Las lecturas de tickets tienen límite (10 al mes en las cuentas nuevas).
4. **Comparativas con Splitwise y Tricount:** se puede comparar, pero solo con hechos que se puedan comprobar y con fecha. Si no, mejor no hacerlas.
5. **Vercel gratis es para uso no comercial** (`docs/35`). Mientras la app no cobre, vale.
6. **El trabajo de mantenerla:** 25-30 páginas y un blog. Las Novedades, el sitemap y `llms.txt` salen solos para no tener que repetir trabajo.

## Preguntas que debe decidir el dueño

1. **¿La dirección es `palomapp.es` (y no `paloma.es`)?** *Bloquea.*
2. **¿Web en la raíz y la app en `palomapp.es/app/`?** *Bloquea. Recomendado: sí.*
3. **Quien tiene la sesión abierta y entra en `palomapp.es`: ¿directo a la app?** *Bloquea la tanda 1. Recomendado: sí, con un enlace para ver la web.*
4. **¿Página de Precios?** Recomendado: no por ahora. Basta una respuesta en Preguntas: «Hoy PalomApp no cuesta nada. La lectura de tickets con foto tiene un límite al mes». Sin «gratis para siempre».
5. **¿Quién sale en «Sobre nosotros» y en el aviso legal?** La ley (LSSI) pide nombre, NIF, domicilio y correo si hay actividad económica (`docs/35`). *Bloquea el aviso legal.*
6. ¿Hacemos landings «Alternativa a Splitwise / Tricount»? Recomendado: sí, con una tabla honesta y con fecha.
7. ¿Qué tema usa la web? Recomendado: el del móvil, con un botón para cambiarlo. La otra opción es que sea siempre oscura.
8. ¿Creamos `@palomapp_es` en Instagram y TikTok? Hace falta antes de poner los enlaces.
9. ¿Medimos las visitas? Recomendado: una medición sin cookies y sin seguir a nadie, o ninguna.
10. Mientras una tienda no esté abierta al público, ¿qué pone el botón: «Muy pronto» o «Únete a la prueba»?
11. ¿Inglés desde el principio o en la tanda 5? Recomendado: en la tanda 5.
12. ¿La web habla en «nosotros», como «Escríbenos», mientras la app habla en «yo»? Recomendado: sí.

## Lo que no hemos podido averiguar o confirmar

- **Si Vercel da prioridad a los archivos o a las reglas** cuando una dirección coincide con las dos. La documentación consultada no lo dice claro. El montador evita depender de ello, pero hay que verlo en la vista previa.
- Qué direcciones de vuelta tiene permitidas hoy Supabase (no hemos entrado en el panel) y si Turnstile está limitado a un dominio.
- Si `urlife-zeta.vercel.app` ya redirige a `www.palomapp.es`.
- Si la medición de Vercel funciona sin cookies, de forma que no haga falta un banner.
- Cuánta gente busca cada palabra clave.
- Si las apps están ya publicadas en las tiendas (para poner los enlaces buenos) y desde qué versión de Android funciona la app.
- Las webs de referencia (Apple, Linear, Stripe, etc.) no se han revisado hoy página a página: lo que tomamos de cada una es una observación de diseño general.
- Nada de esto se ha probado en un móvil real.

## Fuentes

1. Vercel, «Rewrites on Vercel» (actualizada el 11/08/2026), consultada el 29/11/2026: https://vercel.com/docs/rewrites
2. Vercel, «How do I perform Vercel redirects based on query strings», consultada el 29/11/2026: https://vercel.com/kb/guide/how-do-i-perform-vercel-redirects-based-on-query-strings
3. Search Engine Roundtable, «Google's John Mueller On When To Use Subdomains» (23/11/2022), consultada el 29/11/2026: https://www.seroundtable.com/amp/google-seo-subdomains-34449.html
4. llmstxt.org, «The /llms.txt file» (propuesta v2.1), consultada el 29/11/2026: https://llmstxt.org/
5. web.dev, «How the Core Web Vitals metrics thresholds were defined», consultada el 29/11/2026: https://web.dev/articles/defining-core-web-vitals-thresholds
6. Del propio repositorio: `look.css`, `privacidad.html`, `app.js` (`APP_URL`, `ICONS`, `?unirse`/`?soy`), `data-layer.js`, `auth-signup.js`, `movil/` (AndroidManifest, `copiar-web.js`), `docs/35`, `docs/50`, `docs/marketing/10` y `11`.

*Para el PDF:* (1) un mapa del sitio en árbol (Inicio en el centro y las ramas Funciones, Para quién, Recursos, Legal y Blog); (2) un esquema del enrutado: los enlaces antiguos entran por `/` y las flechas van a `/app/` (redirección, script, sesión), con la web a un lado; (3) un boceto del Inicio en móvil con sus 11 secciones apiladas.
