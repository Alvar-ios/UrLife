-- Historial diario de las publicaciones de Instagram (una fila por publicación y día). ADITIVA: tabla nueva.
-- Solo escribe el servicio (instagram-leer). Los administradores del panel leen con instagram_historial(),
-- que comprueba kpis_es_admin(). Sin datos personales: id de publicación, tipo, fecha y cifras.
-- Deshacer: drop function public.instagram_historial(date, date); drop table public.instagram_publicaciones_dia;

create table public.instagram_publicaciones_dia (
  fecha date not null,
  publicacion_id text not null,
  tipo text,
  publicada timestamptz,
  me_gusta integer,
  comentarios integer,
  alcance integer,
  guardados integer,
  compartidos integer,
  interacciones integer,
  primary key (fecha, publicacion_id)
);

alter table public.instagram_publicaciones_dia enable row level security;
revoke all on public.instagram_publicaciones_dia from public, anon, authenticated;

create or replace function public.instagram_historial(p_desde date, p_hasta date)
returns setof public.instagram_publicaciones_dia
language sql
stable
security definer
set search_path = ''
as $$
  select * from public.instagram_publicaciones_dia
  where public.kpis_es_admin()
    and fecha between p_desde and p_hasta
  order by fecha desc, publicada desc;
$$;

revoke all on function public.instagram_historial(date, date) from public, anon;
grant execute on function public.instagram_historial(date, date) to authenticated;
