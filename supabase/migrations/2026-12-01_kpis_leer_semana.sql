-- kpis-leer: lectura automática cada día (07:00 UTC) de YouTube y de la web (Vercel) → kpis_manual.
-- Cada día se rehace la fila de la semana en curso (lunes → hoy); la última pasada de cada semana queda como definitiva.
-- Requiere UN secreto en Vault llamado «kpis_secreto_cron» con el MISMO valor que el secreto KPIS_SECRETO de la función.
-- Hasta que no exista, la función no se llama (no pasa nada).
-- Se crea así (en el editor SQL de Supabase, sustituyendo el valor; NO se pega en el chat):
--   select vault.create_secret('VALOR_DE_KPIS_SECRETO', 'kpis_secreto_cron', 'Cron kpis-leer');
-- Deshacer: select cron.unschedule('kpis-leer-semana'); drop function public.kpis_leer_semana();

create or replace function public.kpis_leer_semana()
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
    url := 'https://slvlovbjccnrtslqbumo.supabase.co/functions/v1/kpis-leer',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-kpis-secreto', v_sec),
    body := '{}'::jsonb
  );
end;
$$;

revoke all on function public.kpis_leer_semana() from public, anon, authenticated;

-- Si ya existe, pg_cron la sustituye por la nueva programación.
select cron.schedule('kpis-leer-semana', '0 7 * * *', $$select public.kpis_leer_semana()$$);
