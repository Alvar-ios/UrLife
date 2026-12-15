// Función «trayecto» (docs/31): calculadora de gasolina del botón +.
//  · accion 'refrescar': si hoy aún no hay precios, los baja del Ministerio (Geoportal de carburantes, datos públicos)
//    y guarda la mediana por provincia y la de España en la tabla pública «precios_carburante». Lo dispara la app al
//    abrir la calculadora, así no hace falta ninguna tarea programada ni guardar claves en otro sitio.
//  · accion 'buscar': opciones de sitios mientras se escribe (España primero).
//  · accion 'distancia': km por carretera entre dos sitios con OpenRouteService (api.heigit.org). La clave va SOLO en el secreto
//    ORS_KEY de Supabase. Las direcciones no se guardan en ningún sitio.
// Solo responde a usuarios con sesión iniciada.
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json; charset=utf-8' };
const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: CORS });
const hoyMadrid = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date());
const MINISTERIO = 'https://sedeaplicaciones.minetur.gob.es/ServiciosRESTCarburantes/PreciosCarburantes/EstacionesTerrestres/';
// campo del Ministerio (sin «Precio ») → clave de la app
const CAMPOS: Record<string, string> = {
  'Gasoleo A': 'goA', 'Gasoleo Premium': 'goP', 'Diésel Renovable': 'goR', 'Biodiesel': 'bio',
  'Gasolina 95 E5': 'g95', 'Gasolina 95 E10': 'g95e10', 'Gasolina 95 E5 Premium': 'g95p', 'Gasolina 98 E5': 'g98', 'Bioetanol': 'bioet',
  'Gases licuados del petróleo': 'glp', 'Gas Natural Comprimido': 'gnc', 'Gas Natural Licuado': 'gnl', 'Hidrogeno': 'h2',
};
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const CAMPOS_N: Record<string, string> = Object.fromEntries(Object.entries(CAMPOS).map(([k, v]) => [norm(k), v]));

// Comprueba la sesión con Supabase (firma incluida), no solo leyendo el token: así no depende de que la función
// se publique con la verificación de JWT activada. Devuelve el id de la persona (o null).
async function conSesion(req: Request): Promise<string | null> {
  const t = (req.headers.get('Authorization') || '').replace(/^Bearer /i, '');
  if (!t) return null;
  try { const { data, error } = await sb.auth.getUser(t); return !error && data?.user?.id ? data.user.id : null; } catch { return null; }
}
// 15/12: tope de usos por persona y día (últimas 24 h), para que nadie gaste la cuota gratuita de rutas de todos.
// Los números son generosos para un uso normal (una persona calcula unos pocos trayectos al día).
const TOPE: Record<string, number> = { buscar: 400, distancia: 60, refrescar: 30 };
async function pasaTope(uid: string, accion: string): Promise<boolean> {
  const desde = new Date(Date.now() - 24 * 3600e3).toISOString();
  const { count, error } = await sb.from('trayecto_uso').select('id', { count: 'exact', head: true }).eq('user_id', uid).eq('accion', accion).gte('created_at', desde);
  if (error) { console.log('trayecto tope', error.message); return true; } // si no se puede contar, no se bloquea a nadie
  if ((count || 0) >= TOPE[accion]) return false;
  sb.from('trayecto_uso').insert({ user_id: uid, accion }).then(() => {}, () => {}); // sin esperar: no frena la respuesta
  if (Math.random() < 0.02) sb.from('trayecto_uso').delete().lt('created_at', new Date(Date.now() - 3 * 86400e3).toISOString()).then(() => {}, () => {}); // limpieza de lo viejo
  return true;
}
async function getJson(url: string, init: RequestInit = {}, ms = 30000) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms);
  try { const r = await fetch(url, { ...init, signal: ctl.signal }); const text = await r.text(); let data: any = null; try { data = JSON.parse(text); } catch { /* */ } return { ok: r.ok, status: r.status, data }; }
  catch (e) { return { ok: false, status: 0, data: null, err: String((e as Error)?.message || e).slice(0, 200) }; } finally { clearTimeout(t); }
}
const mediana = (xs: number[]) => { const a = xs.slice().sort((x, y) => x - y), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };

let ultimoIntento = 0; // si el Ministerio falla, no se reintenta en esta instancia hasta pasados 15 minutos
async function refrescar() {
  const fecha = hoyMadrid();
  const { count } = await sb.from('precios_carburante').select('*', { count: 'exact', head: true }).eq('fecha', fecha);
  if (count && count > 0) return { ok: true, fecha, ya: true };
  if (Date.now() - ultimoIntento < 15 * 60e3) return { error: 'reintento_pronto' };
  ultimoIntento = Date.now();
  const r = await getJson(MINISTERIO, { headers: { Accept: 'application/json' } }, 60000);
  const lista: any[] = r.data?.ListaEESSPrecio || [];
  if (!lista.length) return { error: 'sin_datos' };
  const por: Record<string, Record<string, number[]>> = {}; // provincia → producto → precios
  for (const e of lista) {
    if (e['Tipo Venta'] && e['Tipo Venta'] !== 'P') continue; // solo venta al público
    const prov = String(e.IDProvincia || '').padStart(2, '0');
    for (const [k, v] of Object.entries(e)) {
      if (!k.startsWith('Precio ')) continue;
      const prod = CAMPOS_N[norm(k.slice(7))]; const p = Number(String(v || '').replace(',', '.'));
      if (!prod || !(p > 0.2 && p < 40)) continue;
      for (const pv of [prov, 'ES']) ((por[pv] = por[pv] || {})[prod] = por[pv][prod] || []).push(p);
    }
  }
  const filas: any[] = [];
  for (const [provincia, ps] of Object.entries(por)) for (const [producto, xs] of Object.entries(ps)) filas.push({ fecha, provincia, producto, precio: Math.round(mediana(xs) * 1000) / 1000, gasolineras: xs.length });
  // Luz en casa: media del día de la tarifa regulada (PVPC) de Red Eléctrica, en €/kWh. Si falla, la app usa su valor orientativo.
  const luz = await getJson('https://apidatos.ree.es/es/datos/mercados/precios-mercados-tiempo-real?start_date=' + fecha + 'T00:00&end_date=' + fecha + 'T23:59&time_trunc=hour');
  const serie = (luz.data?.included || []).find((x: any) => /pvpc/i.test(x?.attributes?.title || '') || /pvpc/i.test(x?.type || ''));
  const vals = (serie?.attributes?.values || []).map((x: any) => Number(x.value)).filter((x: number) => x > 0);
  if (vals.length) filas.push({ fecha, provincia: 'ES', producto: 'eCasa', precio: Math.round(vals.reduce((a: number, b: number) => a + b, 0) / vals.length) / 1000, gasolineras: null });
  const { error } = await sb.from('precios_carburante').upsert(filas, { onConflict: 'fecha,provincia,producto' });
  if (error) return { error: 'guardar' };
  // Solo se guardan 60 días
  const d = new Date(fecha + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 60);
  await sb.from('precios_carburante').delete().lt('fecha', d.toISOString().slice(0, 10));
  return { ok: true, fecha, filas: filas.length };
}

// 8/12: OpenRouteService se mudó a api.heigit.org (las direcciones antiguas de búsqueda dan 410). Con la misma clave.
// Si su buscador falla, se prueba Nominatim (OpenStreetMap, uso ligero) y, para la ruta, OSRM.
const HEIGIT = 'https://api.heigit.org';
type Sitio = { c: [number, number]; label: string; sub: string };
const etiqueta = (p: any): Sitio['sub'] => [p?.locality || p?.county, p?.region].filter((x: any, i: number, a: any[]) => x && a.indexOf(x) === i).join(', ').slice(0, 80);
const deFeature = (f: any): Sitio => ({ c: f.geometry.coordinates, label: String(f.properties?.name || f.properties?.label || '').slice(0, 70), sub: etiqueta(f.properties) });
async function pelias(tipo: 'search' | 'autocomplete', txt: string, n: number, key: string): Promise<Sitio[] | null> {
  const r = await getJson(HEIGIT + '/pelias/v1/' + tipo + '?size=' + n + '&boundary.country=ES&lang=es&text=' + encodeURIComponent(txt), { headers: { Authorization: key } }, 12000);
  if (r.status === 429) throw new Error('limite');
  if (r.status === 401 || r.status === 403) { console.log('trayecto pelias clave', r.status); return null; }
  if (!r.ok) { console.log('trayecto pelias', tipo, r.status); return null; }
  return (r.data?.features || []).filter((f: any) => f?.geometry?.coordinates).map(deFeature);
}
async function nominatim(txt: string, n: number): Promise<Sitio[]> {
  const r = await getJson('https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&accept-language=es&countrycodes=es&limit=' + n + '&q=' + encodeURIComponent(txt), { headers: { 'User-Agent': 'PalomApp/1.0 (https://palomapp.es)' } }, 12000);
  if (!r.ok) { console.log('trayecto nominatim', r.status); return []; }
  return (r.data || []).map((x: any) => { const ad = x.address || {}; const nom = String(x.name || x.display_name || '').split(',')[0];
    return { c: [Number(x.lon), Number(x.lat)] as [number, number], label: nom.slice(0, 70), sub: [ad.city || ad.town || ad.village || ad.municipality, ad.province || ad.state].filter((v: any, i: number, a: any[]) => v && v !== nom && a.indexOf(v) === i).join(', ').slice(0, 80) }; });
}
async function buscar(txt: string, n: number, auto: boolean): Promise<Sitio[]> {
  const key = (Deno.env.get('ORS_KEY') || '').trim();
  let r: Sitio[] | null = null;
  if (key) r = await pelias(auto ? 'autocomplete' : 'search', txt, n, key);
  if (!r || !r.length) r = await nominatim(txt, n);
  return r;
}
async function ruta(p1: [number, number], p2: [number, number]): Promise<number | null> {
  const key = (Deno.env.get('ORS_KEY') || '').trim();
  if (key) {
    const r = await getJson(HEIGIT + '/openrouteservice/v2/directions/driving-car', { method: 'POST', headers: { Authorization: key, 'Content-Type': 'application/json' }, body: JSON.stringify({ coordinates: [p1, p2] }) }, 15000);
    if (r.status === 429) throw new Error('limite');
    const m = r.data?.routes?.[0]?.summary?.distance; if (m > 0) return m;
    console.log('trayecto ruta heigit', r.status);
  }
  const o = await getJson('https://router.project-osrm.org/route/v1/driving/' + p1.join(',') + ';' + p2.join(',') + '?overview=false', {}, 15000);
  const m = o.data?.routes?.[0]?.distance; if (m > 0) return m;
  console.log('trayecto ruta osrm', o.status); return null;
}
const coord = (x: any): [number, number] | null => Array.isArray(x) && x.length === 2 && x.every((v: any) => typeof v === 'number' && isFinite(v)) && Math.abs(x[0]) <= 180 && Math.abs(x[1]) <= 90 ? [x[0], x[1]] : null;
async function distancia(de: string, a: string, cDe: [number, number] | null, cA: [number, number] | null) {
  try {
    const p1 = cDe ? { c: cDe, label: de, sub: '' } : (await buscar(de, 1, false))[0]; if (!p1) return { error: 'no_encontrado_de' };
    const p2 = cA ? { c: cA, label: a, sub: '' } : (await buscar(a, 1, false))[0]; if (!p2) return { error: 'no_encontrado_a' };
    const m = await ruta(p1.c, p2.c);
    if (!(m && m > 0)) return { error: 'sin_ruta' };
    return { km: Math.round(m / 100) / 10, desde: p1.label + (p1.sub ? ', ' + p1.sub : ''), hasta: p2.label + (p2.sub ? ', ' + p2.sub : '') };
  } catch (e) { const m = (e as Error).message; if (m !== 'limite') console.log('trayecto red', m); return { error: m === 'limite' ? m : 'red' }; }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const uid = await conSesion(req);
  if (!uid) return json({ error: 'sin_sesion' }, 401);
  let b: any = {}; try { b = await req.json(); } catch { /* */ }
  if (TOPE[b.accion] && !(await pasaTope(uid, b.accion))) return json({ error: 'limite' });
  if (b.accion === 'refrescar') return json(await refrescar());
  if (b.accion === 'distancia') {
    const de = String(b.de || '').trim().slice(0, 120), a = String(b.a || '').trim().slice(0, 120);
    if (!de || !a) return json({ error: 'faltan' }, 400);
    return json(await distancia(de, a, coord(b.deC), coord(b.aC)));
  }
  if (b.accion === 'buscar') { // opciones mientras se escribe (no se guarda nada)
    const t = String(b.texto || '').trim().slice(0, 100); if (t.length < 3) return json({ sitios: [] });
    try { return json({ sitios: (await buscar(t, 6, true)).map((x) => ({ n: x.label, s: x.sub, c: x.c })) }); }
    catch { return json({ error: 'limite' }); }
  }
  return json({ error: 'accion' }, 400);
});
