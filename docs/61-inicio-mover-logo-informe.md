# 61 · Inicio: mover piezas como en el iPhone, logo en la cabecera y el informe a mano (30/11/2026)

Rama `fase42/inicio`. Pedido del dueño tras revisar la interfaz.

## Mover las piezas (sin «modo edición»)
- Mantener ~350 ms una pieza de Inicio: se **levanta** (sombra y un poco más grande) sin cambiar nada de sitio. Si el dedo se mueve antes, es desplazar la pantalla.
- Sin soltar, se arrastra; las demás se apartan con una transición corta (las de medio ancho comparten fila de dos en dos, como al pintar Inicio). Al soltar, se posa y **queda guardado** (`cfg().inicioWidgets`). Mantener y soltar sin mover no cambia nada.
- Quitar, cambiar y añadir piezas sigue en el botón «Editar Inicio» de abajo (`S.inicioEd`); ya no se entra con la pulsación larga. La versión «Antes» (`inicioEd: antes`) conserva la pulsación larga que abre la hoja.
- Código: cada pieza va en `<div class="iw-p" data-iwi="i">` (`display: contents`: sin caja hasta que se levanta una); `iwColocar` y `iwPuesto` calculan dónde queda cada pieza (con el margen de arriba de cada una) y solo se usa `transform`, el DOM no se toca hasta soltar. Pruebas: `tests/test237_inicio_arrastrar.js`; con toques reales en Chromium: `node tests/capturas/mover_inicio.js`.

## Cabecera de Inicio
- En vez de «Inicio»: la paloma de la marca (`marcaHtml`) + «PalomApp» y la fecha debajo. El lector de pantalla sigue oyendo «Inicio».
- Cada ~30 s, una vez, el logo hace el aleteo de la bienvenida (`bvAleteo`). Solo si se ve Inicio, sin hoja ni ventana encima, sin mover piezas y sin «reducir movimiento». El temporizador no sigue al salir de Inicio (`logoAletearProgramar`).

## El informe a mano
- En el **+**: fila «Crear informe» (visible también en «Lo básico»), abre el informe del mes de ahora.
- En la **tarjeta del mes**: «Informe de noviembre» (solo el mes actual con apuntes; los meses cerrados ya tienen su botón en el balance).
- Los dos abren la pantalla de informes que ya existe con `infVer(mes)`.
