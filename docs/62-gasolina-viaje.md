# 62 · Gasolina de un viaje (8/12/2026)

Idea del dueño: el trayecto no es un gasto nuevo. Ya echaste gasolina (y la apuntaste); aquí decides repartir con otros
lo que costó un viaje concreto.

## Decisiones del dueño
- Se quita «Apuntar» (no se entiende y duplicaba el repostaje).
- El conductor paga su parte por defecto; se puede quitar («Tú pones el coche»).
- Mapa: no, por coste. Opciones de sitios al escribir.

## Tandas
1. **Que funcione** (servidor): OpenRouteService se mudó a `api.heigit.org` (las búsquedas antiguas daban 410). Función
   `trayecto` v26: `buscar` (opciones al escribir, España primero) y `distancia` acepta coordenadas ya elegidas
   (`deC`/`aC`). Si su buscador falla, Nominatim; si su ruta falla, OSRM. Desplegada el 8/12 (compatible con la app de antes).
2. **No duplicar**: el reparto se guarda como gasto compartido pagado por ti y marcado en `cfg().repartos[id]` (privado,
   sin migración). Para ti: no sale de tu banco (`flujosCompartidos`, `compSaleDeCuenta`), no lleva copia en tus
   movimientos (`saveCompartido`) y en `movsEfectivos` entra como gasto negativo por lo que te deben (`repartoGas`).
   Al saldar, lo que te pagan entra en tu cuenta como siempre. Para los demás es un gasto compartido normal.
3. **Diseño**: tarjetas Ruta / Tu coche / ¿Con quién?, teclado de la app (`trTecAbrir`, `T.dec` para 3 decimales),
   combustible en tarjetas con icono y color (`TR_ICONOS`, iconos `gota` y `llama`), consumo con − / + y «Poco · Normal ·
   Mucho», precio en panel de gasolinera con cifras que giran (`trPanelHtml`, `trPanelPintar`).
4. **Con quién y guardar**: caras del grupo o persona (`trDests`, `trMiembros`), «Pagan su parte» (`F.incl`, `F.yoPago`),
   peajes y parking (`F.extraOn`), botón «Guardar en <grupo>» que guarda directo con «Deshacer» (`trRepartir`). Desde un
   grupo («Más» → gasolina) sale ese grupo elegido y vuelve a él.
5. **Extras** (pendiente): trayectos guardados con sus pueblos (ya se guardan si se eligieron de la lista), gastos del coche por km.

Versión anterior en `VERSIONES.trayecto` (cerrada; solo para las pruebas antiguas, `harness.js` fija `trayecto:1`).
Pruebas: `tests/test273_trayecto_reparto.js`; capturas `node tests/capturas/trayecto_v2.js` (Chromium).

## Segunda vuelta (8/12, tras verlo el dueño)
- Menos botones: la ruta es una sola pieza (salida y llegada unidas por una línea, icono propio `cambioV` para darles la
  vuelta) y debajo km + «Ida | Ida y vuelta». «Calcular los km» solo como enlace si no se eligió de la lista.
- Combustible y precio integrados: iconos del combustible y debajo un panel con los tipos (los 3 comunes y el elegido),
  cada uno con su precio; el elegido se marca con el color del combustible y su precio se cambia tocándolo. Inspirado en la
  gasolinera pero con los colores de la app (se ve bien en claro y en oscuro).
- Con quién: el grupo en una línea («Cambiar») y sus caras con «paga / conduce / no va».
- Peajes y parking son gastos de verdad: hoja propia para apuntar uno (se crea como gasto tuyo al guardar) o elegirlo de tus
  movimientos de los últimos 10 días (primero lo que parece de coche). Entran en el reparto; «Deshacer» quita también los creados.
- «Revisar y guardar» abre «¿Lo guardo así?»: ruta, km, litros, precio, gasolina + peajes, total, lo de cada uno y «Te deben»,
  con la casilla «Guardar este trayecto para repetirlo». «Atrás» (y el atrás del móvil) vuelve sin guardar.
