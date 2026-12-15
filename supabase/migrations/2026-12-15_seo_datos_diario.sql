-- seo-datos: lectura automática cada día (08:10 UTC) de Google Search Console y Bing Webmaster → kpis_manual (fuentes 'gsc' y 'bing').
-- Usa el MISMO secreto de Vault que instagram-leer y kpis-leer («kpis_secreto_cron»); no crea tablas ni borra nada.
-- Deshacer: select cron.unschedule('seo-datos-diario'); drop function public.seo_datos_diario();

create or replace function public.seo_datos_diario()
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
    url := 'https://slvlovbjccnrtslqbumo.supabase.co/functions/v1/seo-datos',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-kpis-secreto', v_sec),
    body := '{}'::jsonb
  );
end;
$$;

revoke all on function public.seo_datos_diario() from public, anon, authenticated;

select cron.schedule('seo-datos-diario', '10 8 * * *', $$select public.seo_datos_diario()$$);
