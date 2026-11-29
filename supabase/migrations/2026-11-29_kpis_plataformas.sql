-- kpis_plataformas · 29/11/2026 · ADITIVO: una función nueva, solo lee.
-- Revisada por Datos y Seguridad (OK con cambios, ya incluidos). APLICADA el 29/11/2026.
-- Se deshace con:  drop function if exists public.kpis_plataformas(date, date);
create function public.kpis_plataformas(p_desde date, p_hasta date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_rol text := coalesce(nullif(current_setting('request.jwt.claim.role', true), ''),
                         nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role');
  v_d text;
  v_h text;
  r jsonb;
begin
  if not (v_rol = 'service_role'
          or (v_rol is null and auth.uid() is null and session_user not in ('authenticator', 'anon', 'authenticated'))
          or public.kpis_es_admin()) then
    raise exception 'no_autorizado' using errcode = '42501';
  end if;
  if p_desde is null or p_hasta is null or p_hasta < p_desde then
    raise exception 'fechas_no_validas' using errcode = '22023';
  end if;
  v_d := to_char(p_desde, 'YYYY-MM-DD');
  v_h := to_char(p_hasta, 'YYYY-MM-DD');
  with u as (select id from public.kpis_usuarios() where borrada is null),
       c as (select cf.user_id, cf.value v from public.config cf join u on u.id = cf.user_id where cf.key = 'app'),
       d as (select user_id,
               case when v -> 'plataformas' ->> 'android' ~ '^\d{4}-\d{2}-\d{2}$' then v -> 'plataformas' ->> 'android' end as an,
               case when v -> 'plataformas' ->> 'ios'     ~ '^\d{4}-\d{2}-\d{2}$' then v -> 'plataformas' ->> 'ios' end as io,
               case when v -> 'plataformas' ->> 'web'     ~ '^\d{4}-\d{2}-\d{2}$' then v -> 'plataformas' ->> 'web' end as we
             from c),
       e as (select user_id,
               coalesce(an >= v_d and an <= v_h, false) as a,
               coalesce(io >= v_d and io <= v_h, false) as i,
               coalesce(we >= v_d and we <= v_h, false) as w
             from d),
       t as (select count(*) filter (where a) na, count(*) filter (where i) ni, count(*) filter (where w) nw,
               count(*) filter (where (a::int + i::int + w::int) = 1)  ns,
               count(*) filter (where (a::int + i::int + w::int) >= 2) nv,
               count(*) filter (where (a::int + i::int + w::int) >= 1) nc
             from e)
  select jsonb_build_object(
    'periodo', jsonb_build_object('desde', p_desde, 'hasta', p_hasta),
    'android', public.kpis_n(na),
    'ios',     public.kpis_n(ni),
    'web',     public.kpis_n(nw),
    'solo_un_aparato', public.kpis_n(case when ns between 1 and 4 or nv between 1 and 4 then 1 else ns end),
    'varios_aparatos', public.kpis_n(case when ns between 1 and 4 or nv between 1 and 4 then 1 else nv end),
    'con_dato', public.kpis_n(nc),
    'cuentas_vivas', public.kpis_n((select count(*) from u)))
    into r from t;
  return r;
end $$;

revoke execute on function public.kpis_plataformas(date, date) from public, anon, authenticated, service_role;
grant execute on function public.kpis_plataformas(date, date) to authenticated, service_role;
