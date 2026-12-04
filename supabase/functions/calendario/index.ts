// Función «calendario» (docs/62 B3): sirve tu agenda como un calendario .ics que se puede suscribir (Google, Outlook, iPhone).
// Se publica SIN «Verify JWT»: quien llama es el programa de calendario de fuera, sin sesión. Lo protege el código secreto del enlace
// (tabla calendario_enlaces). Solo manda títulos, fechas, horas, lugares y notas de tareas y planes; nunca importes ni movimientos.
// Ventana: desde hace 30 días hasta dentro de 1 año. No registra datos personales.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { calendarioIcs, sumaDias, tokenValido } from './logica.js';

const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
const texto = (s: string, status: number) => new Response(s, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

Deno.serve(async (req) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return texto('metodo', 405);
  const t = new URL(req.url).searchParams.get('t') || '';
  if (!tokenValido(t)) return texto('no', 404);
  const { data: fila, error } = await sb.from('calendario_enlaces').select('user_id').eq('token', t).maybeSingle();
  if (error) { console.error('enlace', error.code); return texto('interno', 500); }
  if (!fila) return texto('no', 404);
  const uid = fila.user_id as string;
  const hoy = new Date().toISOString().slice(0, 10), desde = sumaDias(hoy, -30), hasta = sumaDias(hoy, 365);

  const { data: gr } = await sb.from('grupo_miembros').select('grupo_id').eq('user_id', uid).is('baja', null);
  const grupos = (gr || []).map((g: any) => g.grupo_id);
  const [tar, personales, deGrupo] = await Promise.all([
    sb.from('tareas').select('id,nombre,fecha_limite,fecha_inicio,fecha_fin,comentario,estado').eq('user_id', uid).neq('estado', 'Completado'),
    sb.from('agenda').select('id,tipo,titulo,fecha,fecha_fin,hora,lugar,nota,hecha_en').is('grupo_id', null).eq('creado_por', uid).is('borrado', null).gte('fecha', desde).lte('fecha', hasta),
    grupos.length ? sb.from('agenda').select('id,tipo,titulo,fecha,fecha_fin,hora,lugar,nota,hecha_en,privada,creado_por').in('grupo_id', grupos).is('borrado', null).gte('fecha', desde).lte('fecha', hasta) : Promise.resolve({ data: [] }),
  ]);
  const entradas: any[] = [];
  (tar.data || []).forEach((r: any) => {
    const f = r.fecha_inicio || r.fecha_limite; if (!f || f < desde || f > hasta) return;
    entradas.push({ id: 't-' + r.id, tipo: 'tarea', titulo: r.nombre, fecha: f, fechaFin: r.fecha_fin || r.fecha_limite, nota: r.comentario });
  });
  const ag = (r: any) => { if (r.tipo === 'tarea' && r.hecha_en) return; entradas.push({ id: 'a-' + r.id, tipo: r.tipo, titulo: r.titulo, fecha: r.fecha, fechaFin: r.fecha_fin, hora: r.hora, lugar: r.lugar, nota: r.nota }); };
  (personales.data || []).forEach(ag);
  (deGrupo.data || []).forEach((r: any) => { if (r.privada && r.creado_por !== uid) return; ag(r); });
  const cuerpo = calendarioIcs(entradas, new Date());
  return new Response(req.method === 'HEAD' ? null : cuerpo, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'private, max-age=900', 'Content-Disposition': 'inline; filename="palomapp.ics"' } });
});
