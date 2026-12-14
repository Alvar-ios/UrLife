-- 14/12/2026 · Foto de un plan o viaje (tabla grupo_carpetas). APLICADA el 14/12 con el «sí» del dueño.
-- Igual que la foto del grupo (2026-11-23_grupos_foto): una miniatura JPEG/WEBP en la propia fila, como mucho 60 000 caracteres.
-- Solo AÑADE una columna opcional; no toca datos. La puede cambiar quien ya puede editar el tema (regla carpetas_editar de siempre).
-- La app la enseña solo si la columna existe (fotoCol): antes de aplicarla no cambia nada.
alter table public.grupo_carpetas add column if not exists foto text;
alter table public.grupo_carpetas drop constraint if exists grupo_carpetas_foto_formato;
alter table public.grupo_carpetas add constraint grupo_carpetas_foto_formato
  check (foto is null or (char_length(foto) <= 60000 and foto ~ '^data:image/(jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$'));
-- Deshacer (se pierden solo las fotos de los planes):
--   alter table public.grupo_carpetas drop constraint if exists grupo_carpetas_foto_formato;
--   alter table public.grupo_carpetas drop column if exists foto;
