-- 30/11/2026 · APLICADA con el «sí» del dueño. Datos y Seguridad: la tabla solo tiene fecha, provincia, producto, precio y número de gasolineras.
-- Para qué: que la herramienta pública «Gasolina de un viaje» de la web (palomapp.es/web/herramientas/gasolina/) pueda leer
-- el precio del día de la provincia sin tener sesión. Sin esto la herramienta funciona igual, pero con un precio orientativo.
-- Es ADITIVA: solo añade una política de lectura. La tabla solo tiene precios medianos del Ministerio y de Red Eléctrica
-- (fecha, provincia, producto, precio): no hay datos de ningún usuario. Nadie sin sesión puede escribir (no hay políticas de insert/update/delete).
-- Marcha atrás: drop policy "precios_carburante se lee sin sesión" on public.precios_carburante;
create policy "precios_carburante se lee sin sesión" on public.precios_carburante for select to anon, authenticated using (true);
