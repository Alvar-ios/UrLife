// kpis-leer: lee cada semana las cifras de YouTube y de la web (Vercel) y las guarda en kpis_manual.
// Solo lectura de fuentes públicas + upsert en kpis_manual (fecha, fuente, clave, valor).
// Sin claves en el código: todo sale de los secretos de Supabase.
// Modo prueba: ?prueba=1 devuelve lo leído SIN guardar nada.
// Llamada: cabecera x-kpis-secreto = secreto KPIS_SECRETO.
import { createClient } from 'jsr:@supabase/supabase-js@2'

// Lunes (UTC) de la semana de la fecha dada, en formato AAAA-MM-DD. Es la fecha de la fila semanal.
function lunes(d = new Date()): string {
  const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
  x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7))
  return x.toISOString().slice(0, 10)
}

// YouTube (opción A): datos públicos del canal con la clave de API.
async function leerYouTube(): Promise<Record<string, number>> {
  const key = Deno.env.get('YT_API_KEY')
  const id = Deno.env.get('YT_CHANNEL_ID')
  if (!key || !id) throw new Error('faltan secretos de YouTube')
  const url = new URL('https://www.googleapis.com/youtube/v3/channels')
  url.searchParams.set('part', 'statistics')
  url.searchParams.set('id', id)
  url.searchParams.set('key', key)
  const r = await fetch(url)
  // No se incluye la URL en el error: lleva la clave.
  if (!r.ok) throw new Error(`YouTube respondió ${r.status}`)
  const j = await r.json()
  const s = j.items?.[0]?.statistics
  if (!s) throw new Error('canal de YouTube no encontrado')
  const cifras: Record<string, number> = {}
  // Si el canal oculta sus suscriptores, el campo no llega: se omite.
  if (s.subscriberCount !== undefined) cifras.seguidores = Number(s.subscriberCount)
  cifras.visualizaciones = Number(s.viewCount)
  cifras.publicaciones = Number(s.videoCount)
  return cifras
}

// Vercel (web): visitas por día del rango (since/until en AAAA-MM-DD, by=day).
// Se suman las páginas vistas. Los visitantes no se suman entre días (se repetirían).
async function leerVercel(desde: string, hasta: string): Promise<{ paginas_vistas: number; visitas: number; dias: number; crudo: unknown }> {
  const token = Deno.env.get('VERCEL_TOKEN')
  const proyecto = Deno.env.get('VERCEL_PROJECT_ID')
  const equipo = Deno.env.get('VERCEL_TEAM_ID')
  if (!token || !proyecto) throw new Error('faltan secretos de Vercel')
  const url = new URL('https://api.vercel.com/v1/query/web-analytics/visits/aggregate')
  url.searchParams.set('projectId', proyecto)
  if (equipo) url.searchParams.set('teamId', equipo)
  url.searchParams.set('since', desde)
  url.searchParams.set('until', hasta)
  url.searchParams.set('by', 'day')
  const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
  if (!r.ok) throw new Error(`Vercel respondió ${r.status}`)
  const j = await r.json()
  const filas: { pageviews?: number }[] = Array.isArray(j.data) ? j.data : []
  const paginas_vistas = filas.reduce((suma, f) => suma + Number(f.pageviews ?? 0), 0)
  // Visitas = suma de visitantes por día (una persona que vuelve otro día cuenta dos veces).
  const visitas = filas.reduce((suma, f) => suma + Number((f as { visitors?: number }).visitors ?? 0), 0)
  return { paginas_vistas, visitas, dias: filas.length, crudo: j }
}

Deno.serve(async (req) => {
  if (req.headers.get('x-kpis-secreto') !== Deno.env.get('KPIS_SECRETO')) {
    return new Response('no autorizado', { status: 401 })
  }
  const prueba = new URL(req.url).searchParams.get('prueba') === '1'
  const fecha = lunes()
  const resultado: Record<string, unknown> = { fecha, prueba }
  const sb = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  // Cada fuente va por separado: si una falla, la otra se guarda igual.
  try {
    const cifras = await leerYouTube()
    resultado.youtube = cifras
    if (!prueba) {
      const filas = Object.entries(cifras).map(([clave, valor]) => ({ fecha, fuente: 'youtube', clave, valor }))
      const { error } = await sb.from('kpis_manual').upsert(filas, { onConflict: 'fecha,fuente,clave' })
      if (error) throw new Error('guardar YouTube: ' + error.message)
    }
  } catch (e) {
    resultado.youtube_error = String(e.message ?? e)
  }

  try {
    // Semana en curso: desde el lunes (fecha de la fila) hasta hoy. Se recalcula cada día.
    const hasta = new Date().toISOString().slice(0, 10)
    const desde = fecha
    const web = await leerVercel(desde, hasta)
    resultado.web = { paginas_vistas: web.paginas_vistas, visitas: web.visitas, dias: web.dias, desde, hasta }
    // Respuesta cruda solo en modo prueba, para comprobar la forma de los datos.
    if (prueba) resultado.vercel_cruda = web.crudo
    if (!prueba) {
      const { error } = await sb.from('kpis_manual').upsert(
        [
          { fecha, fuente: 'web', clave: 'paginas_vistas', valor: web.paginas_vistas },
          { fecha, fuente: 'web', clave: 'visitas', valor: web.visitas },
        ],
        { onConflict: 'fecha,fuente,clave' },
      )
      if (error) throw new Error('guardar web: ' + error.message)
    }
  } catch (e) {
    resultado.vercel_error = String(e.message ?? e)
  }

  return new Response(JSON.stringify(resultado, null, 2), {
    headers: { 'Content-Type': 'application/json' },
  })
})
