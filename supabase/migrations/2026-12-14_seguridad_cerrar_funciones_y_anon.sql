-- APLICADA el 14/12/2026 (con el «sí» del dueño). Solo quita permisos y añade una tabla cerrada; no toca datos.
revoke execute on function public.limpiar_mensajes_grupo() from public, anon, authenticated;
revoke execute on function public.validar_aporte() from public, anon, authenticated;
revoke execute on function public.grupo_de_objetivo(uuid) from public, anon;
grant  execute on function public.grupo_de_objetivo(uuid) to authenticated;
revoke all on public.movimientos, public.tareas, public.config, public.golf, public.activos,
  public.precios, public.divisas, public.consumo, public.actualizacion from anon;
revoke execute on function public.saldo_en_grupo(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.son_amigos(uuid, uuid) from public, anon, authenticated;
create table if not exists public.trayecto_uso (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  accion text not null check (accion in ('buscar', 'distancia')),
  created_at timestamptz not null default now()
);
create index if not exists trayecto_uso_user on public.trayecto_uso (user_id, created_at);
alter table public.trayecto_uso enable row level security;
revoke all on public.trayecto_uso from public, anon, authenticated;
-- Deshacer: grant execute on function public.limpiar_mensajes_grupo() to authenticated;
--   grant execute on function public.validar_aporte() to anon, authenticated;
--   grant execute on function public.grupo_de_objetivo(uuid) to anon;
--   grant all on public.movimientos, public.tareas, public.config, public.golf, public.activos, public.precios, public.divisas, public.consumo, public.actualizacion to anon;
--   grant execute on function public.saldo_en_grupo(uuid, uuid), public.son_amigos(uuid, uuid) to authenticated;
--   drop table public.trayecto_uso;
