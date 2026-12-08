# Banco conectado (prueba) · 8/12/2026

Prueba de leer los movimientos del banco con Enable Banking (open banking PSD2, solo lectura) y apuntarlos solos.

- **Quién puede**: solo quien deja entrar la función `banco-prueba`: `kpis_admins` (dueño) o los correos del secreto `BANCO_PRUEBA_CORREOS` (separados por comas). El resto no ve nada en la app.
- **Límite de la prueba gratis**: la aplicación de Enable Banking está en modo restringido: solo puede leer cuentas enlazadas desde el panel de Enable Banking. Kutxabank de Alfredo devolvió la sesión autorizada pero con 0 cuentas (no enlazada). Funcionó con el banco del dueño.
- **Flujo**: Tú → «Banco conectado (prueba)» → elegir banco → Conectar → permiso en el banco → vuelve a `palomapp.es/?code=…&state=pa-…` → `bkCapturar`/`bkRetorno` guardan `cfg().bancoConexion` (sin migración). Elegir en qué cuenta de PalomApp se apunta cada cuenta del banco.
- **Qué apunta**: solo desde el día de la conexión (nunca el pasado), solo movimientos contabilizados (BOOK). Reutiliza `avisoAMov` (categoría) y `avisoYaEsta(data, id, 'banco')` (no duplica lo ya apuntado a mano o por avisos). `origen: 'banco'`. El id sale de la referencia del banco + uid (determinista): leer dos veces no duplica y lo borrado no vuelve (`vistos`). Aparece en Inicio como «Apuntados de tu banco».
- **Cuándo lee**: al abrir la app y al volver a ella (cada 20 min como mucho) y con «Leer ahora».
- **Funciones** (`supabase/functions/banco-prueba`): permitido, bancos, empezar, sesion, leer, ver, cerrar. Clave solo en el secreto `ENABLE_KEY`.
- **Página de pruebas** `banco-prueba.html` (oculta, noindex).
- **Pendiente si sigue**: contrato de pago con Enable Banking (precio por presupuesto), empresa con NIF, renovar permiso cada ~90 días, lectura en servidor sin abrir la app, revisión de Datos y Seguridad.
- Pruebas: `tests/test274_banco_conectado.js`.
