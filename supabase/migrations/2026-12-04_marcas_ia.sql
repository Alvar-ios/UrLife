-- 04/12/2026 · docs/62 B7: categoría de un comercio por IA (solo el nombre del comercio), con memoria común.
-- ADITIVA: dos tablas nuevas, sin tocar ninguna existente. Ni la app (anon/authenticated) ni nadie con sesión las lee ni las escribe:
-- solo la función `marcas-ia` (service_role). Sin políticas = sin acceso con sesión.
-- comercios_categoria: «nombre de comercio limpio → categoría estándar». Nunca guarda importes, fechas, personas ni categorías propias de nadie.
-- marcas_ia_uso: una fila por consulta a la IA, para el límite diario (por persona y entre todos).
-- Deshacer: drop table public.marcas_ia_uso; drop table public.comercios_categoria;

begin;

create table if not exists public.comercios_categoria (
  clave      text primary key check (char_length(clave) between 3 and 60),
  categoria  text not null check (char_length(categoria) between 2 and 40),
  veces      integer not null default 1,
  created_at timestamptz not null default now()
);
alter table public.comercios_categoria enable row level security;
revoke all on public.comercios_categoria from anon, authenticated;

create table if not exists public.marcas_ia_uso (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  n          integer not null default 1 check (n between 1 and 50),
  created_at timestamptz not null default now()
);
create index if not exists marcas_ia_uso_user_dia on public.marcas_ia_uso (user_id, created_at);
create index if not exists marcas_ia_uso_dia on public.marcas_ia_uso (created_at);
alter table public.marcas_ia_uso enable row level security;
revoke all on public.marcas_ia_uso from anon, authenticated;

commit;
