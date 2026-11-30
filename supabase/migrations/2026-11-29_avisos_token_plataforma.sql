-- avisos_token con plataforma · 29/11/2026 · ADITIVO: no toca datos, solo la función.
-- Antes todos los móviles se apuntaban como 'android' aunque fueran iPhone (solo era una etiqueta; el envío ya distingue por la forma del token).
-- Ahora la app dice su plataforma. Las apps ya instaladas siguen funcionando: no mandan nada y sale 'android' como siempre.
-- Las filas que ya existen NO se tocan: se corrigen solas la próxima vez que cada móvil guarde su token.
-- Se deshace con: volver a crear avisos_token(uuid, text, text, text) como en 2026-11-13_avisos_juntos.sql y
--   drop function public.avisos_token(uuid, text, text, text, text);
create function public.avisos_token(p_id uuid, p_token text, p_idioma text default 'es', p_zona text default 'Europe/Madrid', p_plataforma text default 'android') returns uuid
language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare v_uid uuid := auth.uid(); v_pl text := case when p_plataforma in ('android', 'ios', 'web') then p_plataforma else 'android' end;
begin
  if v_uid is null then raise exception 'sin_sesion'; end if;
  if p_id is null then raise exception 'sin_id'; end if;
  if p_token is not null and char_length(p_token) not between 20 and 4096 then raise exception 'token'; end if;
  if p_token is not null then
    update public.avisos_dispositivos set token = null where id <> p_id and token = p_token;
  end if;
  if (select count(*) from public.avisos_dispositivos where user_id = v_uid and id <> p_id) >= 10 then
    raise exception 'demasiados_moviles';
  end if;
  insert into public.avisos_dispositivos (id, user_id, token, plataforma, idioma, zona)
  values (p_id, v_uid, p_token, v_pl, coalesce(p_idioma, 'es'), coalesce(p_zona, 'Europe/Madrid'))
  on conflict (id) do update set token = excluded.token, plataforma = excluded.plataforma, idioma = excluded.idioma, zona = excluded.zona, visto = now(), activo = true
    where public.avisos_dispositivos.user_id = v_uid;
  if not found then raise exception 'id_de_otro'; end if;
  return p_id;
end $$;
revoke all on function public.avisos_token(uuid, text, text, text, text) from public, anon;
grant execute on function public.avisos_token(uuid, text, text, text, text) to authenticated;
-- La de 4 datos sobra (con la nueva, una llamada sin plataforma sería ambigua).
drop function public.avisos_token(uuid, text, text, text);
