-- PROPUESTA · NO APLICADA · 29/11/2026 · fase39/kpis-plataforma
-- Se aplica solo con el «sí» del dueño, DESPUÉS de que la app (una versión nueva) empiece a anotar el aparato en su configuración.
-- Hasta entonces no hay datos que contar: hoy NINGÚN sitio guarda si alguien usa Android, iPhone o web
-- (avisos_dispositivos.plataforma solo la escribe Android y siempre como 'android'; movimientos.origen solo dice «aviso»).
--
-- Qué hace (ADITIVO: una función nueva; no toca tablas, datos ni la función kpis_calcular de 320 líneas):
--   public.kpis_plataformas(p_desde, p_hasta) → jsonb con SOLO NÚMEROS: cuántas personas usaron cada aparato en el periodo.
--   Cada cuenta anota (la app, al abrir, como mucho una vez al día) en su configuración  plataformas = {"android":"AAAA-MM-DD","ios":"…","web":"…"}
--   con el último día que usó ese aparato. Nunca guarda modelo, versión, IP ni nada del aparato.
--   Cifras de 1 a 4 personas salen «<5» (kpis_n). Solo la pueden llamar el servicio interno y quien está en kpis_admins (igual que kpis_resumen).
--   Las cuentas de kpis_excluidas y las borradas no cuentan.
--   La fecha la escribe cada usuario en su propia configuración: se comprueba su forma (AAAA-MM-DD) antes de convertirla, así un valor raro no hace fallar el panel.
--
-- CÓMO SE DESHACE:  drop function if exists public.kpis_plataformas(date, date);
--
-- Antes de aplicar, solo lee:  select count(*) from public.config where key = 'app' and value ? 'plataformas';

create function public.kpis_plataformas(p_desde date, p_hasta date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_rol text := coalesce(nullif(current_setting('request.jwt.claim.role', true), ''),
                         nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role');
  r jsonb;
begin
  if not (v_rol = 'service_role'
          or (v_rol is null and auth.uid() is null and session_user not in ('authenticator', 'anon', 'authenticated'))
          or public.kpis_es_admin()) then
    raise exception 'no_autorizado' using errcode = '42501';
  end if;
  with u as (select id from public.kpis_usuarios() where borrada is null),
       c as (select cf.user_id, cf.value v from public.config cf join u on u.id = cf.user_id where cf.key = 'app'),
       d as (select user_id,
               -- el último día en cada aparato, solo si tiene forma de fecha
               case when v -> 'plataformas' ->> 'android' ~ '^\d{4}-\d{2}-\d{2}$' then (v -> 'plataformas' ->> 'android')::date end as an,
               case when v -> 'plataformas' ->> 'ios'     ~ '^\d{4}-\d{2}-\d{2}$' then (v -> 'plataformas' ->> 'ios')::date end as io,
               case when v -> 'plataformas' ->> 'web'     ~ '^\d{4}-\d{2}-\d{2}$' then (v -> 'plataformas' ->> 'web')::date end as we
             from c),
       e as (select user_id,
               coalesce(an >= p_desde and an <= p_hasta, false) as a, coalesce(io >= p_desde and io <= p_hasta, false) as i, coalesce(we >= p_desde and we <= p_hasta, false) as w
             from d)
  select jsonb_build_object(
    'periodo', jsonb_build_object('desde', p_desde, 'hasta', p_hasta),
    'android', public.kpis_n(count(*) filter (where a)),
    'ios',     public.kpis_n(count(*) filter (where i)),
    'web',     public.kpis_n(count(*) filter (where w)),
    'solo_un_aparato', public.kpis_n(count(*) filter (where (a::int + i::int + w::int) = 1)),
    'varios_aparatos', public.kpis_n(count(*) filter (where (a::int + i::int + w::int) >= 2)),
    'con_dato', public.kpis_n(count(*) filter (where (a::int + i::int + w::int) >= 1)),
    'cuentas_vivas', public.kpis_n((select count(*) from u)))
    into r from e;
  return r;
end $$;
revoke execute on function public.kpis_plataformas(date, date) from public, anon, authenticated, service_role;
grant execute on function public.kpis_plataformas(date, date) to authenticated, service_role;
