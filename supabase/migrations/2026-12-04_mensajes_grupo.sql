-- 04/12/2026 · mensajes_grupo (docs/62 B6, fase 1). APLICADA el 04/12 (con el «sí» del dueño; partes 1 y 2 juntas) y revisada por Datos y Seguridad.
-- Aditiva: una tabla nueva y 3 funciones. No toca ninguna tabla ni función que ya exista.
-- Qué es: una sola tabla para los dos usos. compartido_id con valor = comentario de un gasto; compartido_id vacío = chat del grupo.
-- Permisos: la tabla no tiene reglas para nadie con sesión (solo las funciones, que comprueban que eres miembro activo del grupo).
--   - leer: cualquier miembro activo (y solo mensajes de menos de 12 meses)
--   - escribir: miembro activo con cuenta; el autor es siempre quien llama (no se puede escribir «como» otro)
--   - borrar: solo el autor, o un administrador del grupo
--   - las personas sin cuenta no escriben ni leen (no tienen sesión)
-- Límites: texto de 1 a 1000 caracteres; 10 mensajes por minuto y persona; los comentarios deben ser de un gasto del mismo grupo.
-- Cómo se deshace (los mensajes se pierden, nada más):
--   drop function if exists public.mensajes_grupo(uuid, uuid, timestamptz, int), public.enviar_mensaje(uuid, uuid, text), public.borrar_mensaje(uuid), public.limpiar_mensajes_grupo();
--   drop table if exists public.mensajes_grupo;

create table public.mensajes_grupo (
  id uuid primary key default gen_random_uuid(),
  grupo_id uuid not null references public.grupos(id) on delete cascade,
  compartido_id uuid references public.compartidos(id) on delete cascade,   -- vacío = chat del grupo
  autor uuid not null references auth.users(id) on delete cascade,          -- si borra su cuenta, se van sus mensajes
  texto text not null check (char_length(texto) between 1 and 1000),
  creado_en timestamptz not null default now()
);
create index mensajes_grupo_chat on public.mensajes_grupo (grupo_id, creado_en desc) where compartido_id is null;
create index mensajes_grupo_gasto on public.mensajes_grupo (compartido_id, creado_en) where compartido_id is not null;
create index mensajes_grupo_autor on public.mensajes_grupo (autor, creado_en desc);

alter table public.mensajes_grupo enable row level security;
revoke all on public.mensajes_grupo from public, anon, authenticated;
-- Sin reglas: solo las funciones de abajo (security definer) leen y escriben.

-- Leer: p_compartido vacío = chat. Devuelve de más nuevo a más viejo; p_antes sirve para pedir los anteriores.
create function public.mensajes_grupo(p_grupo uuid, p_compartido uuid default null, p_antes timestamptz default null, p_limite int default 50)
returns table (id uuid, autor uuid, texto text, creado_en timestamptz)
language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $$
begin
  if auth.uid() is null or not public.es_miembro(p_grupo) then raise exception 'no_autorizado'; end if;
  return query
    select m.id, m.autor, m.texto, m.creado_en from public.mensajes_grupo m
    where m.grupo_id = p_grupo
      and m.compartido_id is not distinct from p_compartido
      and m.creado_en > now() - interval '12 months'
      and (p_antes is null or m.creado_en < p_antes)
    order by m.creado_en desc, m.id desc
    limit least(greatest(coalesce(p_limite, 50), 1), 100);
end $$;

-- Escribir
create function public.enviar_mensaje(p_grupo uuid, p_compartido uuid, p_texto text)
returns table (id uuid, autor uuid, texto text, creado_en timestamptz)
language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare t text := btrim(coalesce(p_texto, ''));
begin
  if auth.uid() is null or not public.es_miembro(p_grupo) then raise exception 'no_autorizado'; end if;
  if char_length(t) < 1 or char_length(t) > 1000 then raise exception 'texto_no_valido'; end if;
  if p_compartido is not null and not exists (select 1 from public.compartidos c where c.id = p_compartido and c.grupo_id = p_grupo) then raise exception 'gasto_no_valido'; end if;
  if (select count(*) from public.mensajes_grupo m where m.autor = auth.uid() and m.creado_en > now() - interval '1 minute') >= 10 then raise exception 'demasiados'; end if;
  return query insert into public.mensajes_grupo (grupo_id, compartido_id, autor, texto) values (p_grupo, p_compartido, auth.uid(), t)
    returning mensajes_grupo.id, mensajes_grupo.autor, mensajes_grupo.texto, mensajes_grupo.creado_en;
end $$;

-- Borrar: el autor o un administrador del grupo
create function public.borrar_mensaje(p_id uuid) returns void
language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare m public.mensajes_grupo%rowtype;
begin
  select * into m from public.mensajes_grupo where mensajes_grupo.id = p_id;
  if not found then return; end if;
  if auth.uid() is null or not public.es_miembro(m.grupo_id) then raise exception 'no_autorizado'; end if;
  if m.autor <> auth.uid() and not public.es_admin(m.grupo_id) then raise exception 'no_autorizado'; end if;
  delete from public.mensajes_grupo where mensajes_grupo.id = p_id;
end $$;

-- Limpieza de lo de más de 12 meses (la puede llamar pg_cron una vez por semana; opcional)
create function public.limpiar_mensajes_grupo() returns int
language sql security definer set search_path to 'public', 'pg_temp' as $$
  with d as (delete from public.mensajes_grupo where creado_en < now() - interval '12 months' returning 1) select count(*)::int from d $$;

revoke all on function public.mensajes_grupo(uuid, uuid, timestamptz, int), public.enviar_mensaje(uuid, uuid, text), public.borrar_mensaje(uuid), public.limpiar_mensajes_grupo() from public, anon;
grant execute on function public.mensajes_grupo(uuid, uuid, timestamptz, int), public.enviar_mensaje(uuid, uuid, text), public.borrar_mensaje(uuid) to authenticated;
-- limpiar_mensajes_grupo: solo service_role / pg_cron (no se da a authenticated)

-- ======================================================================================
-- Parte 2 (decidida el 04/12): avisos con la app cerrada y limpieza semanal. Va en el mismo paso que la tabla.
-- ANTES: desplegar la función «avisar» con el evento «mensaje» (supabase/functions/avisar). Sin el texto del mensaje: «Ana ha escrito en Piso».
-- Un aviso por persona y grupo cada 15 minutos (clave ms:), dentro del freno de 20 al día de siempre; respeta Tú → Avisos → Juntos.
-- Deshacer: drop trigger if exists avisar_mensaje on public.mensajes_grupo; drop function if exists public.avisar_mensaje(); select cron.unschedule('limpiar-mensajes-grupo');
-- ======================================================================================
create function public.avisar_mensaje() returns trigger
language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
begin
  if auth.uid() is null then return null; end if;
  perform public.avisar_llamar(jsonb_build_object('evento', 'mensaje', 'id', new.id));
  return null;
exception when others then
  raise warning 'avisar_mensaje: %', sqlerrm;   -- el mensaje se guarda igual
  return null;
end $$;
create trigger avisar_mensaje after insert on public.mensajes_grupo
  for each row execute function public.avisar_mensaje();
revoke all on function public.avisar_mensaje() from public, anon, authenticated;

-- Limpieza: lunes 03:30 UTC (el historial usa el lunes 03:15). Borra de verdad lo de más de 12 meses.
select cron.schedule('limpiar-mensajes-grupo', '30 3 * * 1', $c$select public.limpiar_mensajes_grupo()$c$);
