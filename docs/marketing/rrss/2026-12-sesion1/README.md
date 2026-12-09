# Sesión de RRSS 1 (10/12/2026): 4 vídeos y 4 carruseles

Todo con la app de verdad (rama `main` del 10/12), en oscuro y con **datos inventados** (`fuente/datos-rrss.js`: Marta, Ana, Leo, Sergio y Pablo; ninguna cifra es real).

## Vídeos (vertical 1080 × 1920, 30 fps, 22–25 s)

Voz en off: ElevenLabs, voz «Clara» (española, joven y cercana), modelo v4. Música: compuesta con código (`fuente/musica.py`), sin derechos de nadie. Sonido a unos −15 LUFS (lo normal en Reels/TikTok). Cada vídeo acaba con el nombre «PalomApp» y la paloma aleteando en el sitio de la «m» (versión sencilla del 10/12).

| Vídeo | Archivo | Voz |
|---|---|---|
| 1 · Apunta un gasto en 3 segundos | `videos/1-apunta-en-3-segundos.mp4` | ¿Apuntas tus gastos? Ya. Nadie lo hace, porque da pereza. Con PalomApp, un café son tres toques: el importe, el icono… y listo. ¿El ticket del súper? Una foto, y lo lee ella sola. Y cuando te llega la notificación del banco, el gasto se apunta sin que hagas nada. Ni excusas, ni Excel. PalomApp. |
| 2 · Juntos: cuentas claras | `videos/2-juntos-cuentas-claras.mp4` | Cena con amigos. Llega la cuenta… y todos miran al techo. En PalomApp, apuntas la cena, eliges con quién, y se reparte sola. ¿Alguien no tiene la app? Le mandas lo que debe por WhatsApp, con el detalle. Y al final, saldáis todo de una vez. Las cuentas claras… y los amigos, también. |
| 3 · Tu mes de un vistazo | `videos/3-tu-mes-de-un-vistazo.mp4` | ¿Sabes cuánto te queda hasta fin de mes? PalomApp te lo dice nada más abrirla. Y pones delante lo que más te importa: mantienes pulsado, lo mueves… y lo que sobra, a la papelera. Cuando acaba el mes, te hace un informe con carita, para que sepas cómo vas de un vistazo. Tu dinero, sin sustos. |
| 4 · Ahorra para algo | `videos/4-ahorra-para-algo.mp4` | Ahorrar «para algo» no funciona. Ahorrar para Japón… sí. Creas tu meta, y con cada aporte el tarro se va llenando. Tus inversiones, con lo que ganas de verdad, de la semana al año. Y tus deudas, con lo que te queda y cuándo terminas. Lo que tienes, lo que quieres… y cuándo llegas. |

Pies de publicación propuestos:
1. «Tres toques y listo. O una foto del ticket. O ni eso: la notificación del banco lo apunta sola. #finanzaspersonales #ahorro #appsutiles»
2. «La cena se reparte sola y quien no tiene la app se entera por WhatsApp. Etiqueta al del "ya te hago un Bizum". #gastoscompartidos #viajes»
3. «Abres la app y sabes cuánto te queda. Y cada mes, un informe con carita. #organizacion #dinero»
4. «Ahorrar para algo concreto funciona mejor. ¿Para qué ahorras tú? #ahorro #metas»

## Carruseles (1080 × 1350, formato 4:5 de Instagram)

1. `carruseles/1` — 5 cosas que PalomApp hace por ti (sin que te enteres): notificaciones del banco, tickets, categorías, informe, presupuestos. 7 diapositivas.
2. `carruseles/2` — Cómo dividir los gastos de un viaje sin discutir: grupo, quién pagó, quien no tiene la app, gasolina, «¿De dónde sale?», saldar. 8 diapositivas.
3. `carruseles/3` — ¿Qué significa la carita de tu informe?: los 5 niveles con la regla real de la app (`infNivel`) y un ejemplo. 7 diapositivas.
4. `carruseles/4` — Organizarse en pareja: dinero y planes: gastos a medias, meta compartida, agenda, notificaciones de Juntos (texto real de `avisar`), lo tuyo y lo común. 7 diapositivas.

## Cómo se hizo (por si hay que repetirlo)

`fuente/`: la app se abre en Chromium dentro de un móvil dibujado (`stage.html` / `carrusel.html`) con un reloj virtual (`reloj.js`) que hace que cada fotograma salga sin tirones. Los guiones con tiempos están en `v1.js`–`v4.js` (las frases van al ritmo de la voz) y los carruseles en `carrusel.js`. Las rutas apuntan a `/home/claude/…` (el entorno donde se montó).
