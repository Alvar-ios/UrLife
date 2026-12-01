-- instagram-leer: lectura automática cada día (07:20 UTC) de seguidores y publicaciones de @palomapp_es → kpis_manual.
-- Usa el MISMO secreto de Vault que kpis-leer («kpis_secreto_cron»); no crea tablas ni borra nada.
-- Deshacer: select cron.unschedule('instagram-leer-diario'); drop function public.instagram_leer_diario();

create or replace function public.instagram_leer_diario()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sec text;
begin
  select decrypted_secret into v_sec
  from vault.decrypted_secrets
  where name = 'kpis_secreto_cron';

  if v_sec is null then
    return;
  end if;

  perform net.http_post(
    url := 'https://slvlovbjccnrtslqbumo.supabase.co/functions/v1/instagram-leer',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-kpis-secreto', v_sec),
    body := '{}'::jsonb
  );
end;
$$;

revoke all on function public.instagram_leer_diario() from public, anon, authenticated;

select cron.schedule('instagram-leer-diario', '20 7 * * *', $$select public.instagram_leer_diario()$$);
