-- 04/12/2026 · calendario_enlace (docs/62 B3, fase 1). APLICADA el 04/12 (con el «sí» del dueño); función «calendario» desplegada sin Verify JWT.
-- Aditiva: una tabla y 3 funciones nuevas; no toca nada que ya exista.
-- Qué es: un enlace secreto (.ics) para «suscribir» tu agenda de PalomApp en Google Calendar, Outlook o el calendario del iPhone.
-- Solo de PalomApp hacia fuera (el calendario de fuera no escribe en PalomApp). La función «calendario» (sin Verify JWT) lo sirve.
-- Seguridad: el enlace lleva un código de 64 letras/números al azar; quien lo tenga ve los títulos, lugares y notas de tus tareas y planes
--   (nunca importes ni movimientos). Se puede crear otro (el anterior deja de valer) o quitarlo. Al borrar la cuenta se borra con ella.
-- Cómo se deshace: drop function if exists public.calendario_enlace(), public.calendario_renovar(), public.calendario_quitar(); drop table if exists public.calendario_enlaces;

create table public.calendario_enlaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  token text not null unique check (char_length(token) = 64),
  creado_en timestamptz not null default now()
);
alter table public.calendario_enlaces enable row level security;
revoke all on public.calendario_enlaces from public, anon, authenticated;
-- Sin reglas: solo las funciones de abajo y la función de borde (service_role) la tocan.

-- Mi enlace (lo crea la primera vez). Devuelve null si no tengo.
create function public.calendario_enlace(p_crear boolean default false) returns text
language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare v_t text;
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  select token into v_t from public.calendario_enlaces where user_id = auth.uid();
  if v_t is null and p_crear then
    v_t := encode(extensions.gen_random_bytes(32), 'hex');
    insert into public.calendario_enlaces (user_id, token) values (auth.uid(), v_t)
      on conflict (user_id) do update set token = public.calendario_enlaces.token returning token into v_t;
  end if;
  return v_t;
end $$;

-- Crear otro: el anterior deja de valer
create function public.calendario_renovar() returns text
language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare v_t text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  insert into public.calendario_enlaces (user_id, token) values (auth.uid(), v_t)
    on conflict (user_id) do update set token = excluded.token, creado_en = now();
  return v_t;
end $$;

create function public.calendario_quitar() returns void
language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  delete from public.calendario_enlaces where user_id = auth.uid();
end $$;

revoke all on function public.calendario_enlace(boolean), public.calendario_renovar(), public.calendario_quitar() from public, anon;
grant execute on function public.calendario_enlace(boolean), public.calendario_renovar(), public.calendario_quitar() to authenticated;
