# 55 · Guía de avisos pulida (29/11/2026)

Objetivo: que cualquiera, en Android o en iPhone, active la lectura de los avisos de su banco sin dudar, y sepa si funciona.

## Qué se puede, según el móvil

| Móvil | Avisos de la app del banco | Cómo | Estado |
|---|---|---|---|
| Android | Sí | Acceso a notificaciones + batería sin restricciones | Verificado por el dueño (3 min) |
| iPhone con **iOS 27** (sale en septiembre de 2026, gratis, mismos iPhone que iOS 26: del 11 en adelante) | Sí | Atajos → Automatización → disparador **Notificación** (app del banco) → acción «Apuntar aviso en PalomApp» | **A confirmar en un iPhone con iOS 27** |
| iPhone con **iOS 26** | **No** | iOS 26 solo deja disparar con Mensaje, Correo, Hora, Alarma y Transacción (Wallet) | Verificado en fuentes (no en un iPhone) |

Con iOS 26 queda: **Apple Pay** (disparador Wallet/«Transacción» → «Apuntar pago de Apple Pay»). Por SMS (disparador «Mensaje») podría servir con bancos que mandan SMS, pero NO está probado y no está en la app.

## Qué dice la guía

- iPhone con iOS 27 (o versión desconocida): 4 pasos con «Paso N de 4» y «Atrás» (Abre Atajos · Elige tu banco · Añade PalomApp · Que no te pregunte) y la prueba.
- iPhone con iOS 26: «Tu iPhone tiene iOS 26. Para leer los avisos de tu banco necesitas iOS 27: actualizar es gratis.» → «Cómo actualizar» (Ajustes → General → Actualización de software), «Solo con Apple Pay», «Ahora no».
- Android: los pasos de siempre con «Paso N de M», «Atrás» y, en la prueba, «Si no llega» (batería, avisos del banco, No molestar).
- Prueba final: «Comprobar ahora» espera 5 minutos. Llega → «¡Funciona!» (✔). No llega → «No me ha llegado ningún aviso» (✘) con 4 cosas que revisar y «Probar otra vez».
- Tú → Avisos: «Activado» (✔) + «Último aviso recibido: hace X», o «No recibo avisos» (✘) + «Arreglar» (abre la guía en la ayuda en iPhone, en el acceso en Android).

## A confirmar en un iPhone con iOS 27

1. Nombre exacto del disparador en español («Notificación»?) y que deja elegir la app del banco.
2. Qué variable va en «Texto del aviso» de la acción: la guía dice «Entrada del atajo»; puede ser otra (título + cuerpo por separado).
3. Dónde está «Ejecutar inmediatamente» / «Preguntar antes de ejecutar» y que se puede dejar sin preguntar.
4. Que hace falta (o no) permitir que se ejecute con el iPhone bloqueado.
5. Que el aviso llega con el texto del banco y `LA.leer` lo entiende (importe y comercio).
6. Retraso real entre el pago y el movimiento (una fuente habla de ~3 min).
7. Que «Comprobar ahora» detecta un pago de verdad y «Probar PalomApp» solo la conexión.
8. Que el texto de «No me ha llegado ningún aviso» coincide con lo que de verdad hay que revisar.
9. iOS 26: «Cómo actualizar» (ruta de Ajustes) y que Apple Pay sigue funcionando.

## Nativo

Sin cambios en Java/Swift: `LA` (lector) intacto (test203). Solo `app.js`, `look.css`, pruebas (`test224`, `test149` ajustada) y capturas (`tests/capturas/guia_avisos.js`).
