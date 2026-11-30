-- Foto y color de perfil visibles para quienes comparten grupo contigo · 30/11/2026 · PROPUESTA, SIN APLICAR.
-- Necesita la revisión de Datos y Seguridad y el «sí» del dueño (dado el 30/11 para la idea; falta el «aplica» de este SQL).
-- ADITIVA: una tabla nueva y dos funciones nuevas. No toca ninguna tabla ni dato que ya exista.
--
-- Qué hace
--   · perfiles_publicos: una fila por persona con su miniatura de perfil (JPEG, ≤ 16 000 caracteres, como en la app) y su color.
--     La tabla tiene la seguridad por filas activada y NINGUNA regla: nadie con sesión la lee ni la escribe directamente.
--   · perfil_publico_guardar(avatar, color): cada persona guarda SOLO la suya (auth.uid()). null y null = «sin foto ni color propios»
--     (la fila se queda, sin datos, para que quien comparte grupo lo note al refrescar).
--   · perfil_publico_miembros(): devuelve la foto y el color de las personas que están EN ALGÚN GRUPO ACTIVO contigo (baja nula en los dos).
--     Nunca de alguien con quien no compartes grupo; nunca de quien ya dejó el grupo o borró su cuenta.
--   · Borrar mi cuenta: la función «borrar-cuenta» (Edge Function, service_role) debe borrar también la fila (ver el cambio en esa función;
--     hay que volver a desplegarla). Aunque no lo hiciera, quien se da de baja deja de salir en perfil_publico_miembros().
--
-- Se deshace con (solo se pierden las fotos y colores publicados; cada app sigue teniendo los suyos en su configuración):
--   begin;
--   drop function if exists public.perfil_publico_miembros();
--   drop function if exists public.perfil_publico_guardar(text, text);
--   drop table if exists public.perfiles_publicos;
--   commit;

begin;

create table public.perfiles_publicos (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  avatar      text,
  color       text,
  actualizado timestamptz not null default now(),
  constraint perfiles_publicos_avatar check (
    avatar is null or (char_length(avatar) <= 16000 and avatar ~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$')),
  constraint perfiles_publicos_color check (color is null or color ~ '^#[0-9A-Fa-f]{6}$')
);
alter table public.perfiles_publicos enable row level security;
revoke all on table public.perfiles_publicos from public, anon, authenticated;
-- Sin reglas (policies): solo se llega a ella a través de las dos funciones de abajo (y con service_role, que se salta las reglas).

-- Guardar la mía.
create function public.perfil_publico_guardar(p_avatar text, p_color text) returns void
language plpgsql security definer set search_path to '' as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'sin_sesion'; end if;
  if p_avatar is not null and (char_length(p_avatar) > 16000 or p_avatar !~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$') then
    raise exception 'avatar_no_valido'; end if;
  if p_color is not null and p_color !~ '^#[0-9A-Fa-f]{6}$' then raise exception 'color_no_valido'; end if;
  insert into public.perfiles_publicos (user_id, avatar, color, actualizado) values (v_uid, p_avatar, p_color, now())
  on conflict (user_id) do update set avatar = excluded.avatar, color = excluded.color, actualizado = now();
end $$;
revoke all on function public.perfil_publico_guardar(text, text) from public, anon;
grant execute on function public.perfil_publico_guardar(text, text) to authenticated;

-- Leer los de quienes comparten algún grupo activo conmigo (una sola llamada para todos mis grupos).
create function public.perfil_publico_miembros() returns table (user_id uuid, avatar text, color text)
language sql stable security definer set search_path to '' as $$
  select p.user_id, p.avatar, p.color
  from public.perfiles_publicos p
  where auth.uid() is not null
    and p.user_id <> auth.uid()
    and (p.avatar is not null or p.color is not null)
    and exists (select 1
                from public.grupo_miembros yo
                join public.grupo_miembros el on el.grupo_id = yo.grupo_id
                where yo.user_id = auth.uid() and yo.baja is null
                  and el.user_id = p.user_id and el.baja is null)
  order by p.actualizado desc
  limit 300;
$$;
revoke all on function public.perfil_publico_miembros() from public, anon;
grant execute on function public.perfil_publico_miembros() to authenticated;

commit;
