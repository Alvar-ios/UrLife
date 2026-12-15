-- 15/12/2026 · «Invito yo» (feedback de Paloma). Solo AÑADE una columna opcional: no cambia ni borra nada de lo que hay.
-- compartidos.invitacion = { "para": [uid, …], "oculto": true|false } o null.
--   para: a quién invita quien pagó (no les toca nada: el reparto es entero de quien pagó, modo «importe»).
--   oculto: si a los invitados la app les enseña un regalo en vez del importe. Es solo de la app: el dato lo pueden leer
--   (las reglas de la tabla no cambian) y el total del viaje lo incluye.
-- Deshacer: alter table public.compartidos drop column invitacion;
alter table public.compartidos add column if not exists invitacion jsonb;
alter table public.compartidos drop constraint if exists compartidos_invitacion_forma;
alter table public.compartidos add constraint compartidos_invitacion_forma check (
  invitacion is null or (
    jsonb_typeof(invitacion) = 'object'
    and jsonb_typeof(invitacion -> 'para') = 'array'
    and jsonb_array_length(invitacion -> 'para') between 1 and 50
    and (invitacion -> 'oculto' is null or jsonb_typeof(invitacion -> 'oculto') = 'boolean')
  )
);
