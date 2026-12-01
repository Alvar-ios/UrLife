// kpis-leer: lee cada día las cifras de YouTube y de la web (Vercel) y las guarda en kpis_manual.
// Diseño (1/12/2026):
//  · Páginas vistas y usuarios ÚNICOS se miden por periodo con una consulta propia (día, semana, mes).
//    Los únicos NO se suman entre días: se piden al periodo completo (7 días, 30 días, semana, mes).
//  · YouTube guarda totales acumulados como foto del día (seguidores, visualizaciones, publicaciones);
//    el panel calcula lo ganado por diferencia entre días.
// Sin claves en el código: todo sale de los secretos de Supabase.
// Modo prueba: ?prueba=1 devuelve lo leído SIN guardar nada.
// Llamada: cabecera x-kpis-secreto = secreto KPIS_SECRETO.
import { createClient } from 'jsr:@supabase/supabase-js@2'

// Fecha UTC en formato AAAA-MM-DD.
function fechaDe(d = new Date()): string {
  return d.toISOString().slice(0, 10)
}

// Fecha de hace n días (UTC), en AAAA-MM-DD.
function hace(n: number): string {
  return fechaDe(new Date(Date.now() - n * 86400000))
}

// Lunes (UTC) de la semana de la fecha dada.
function lunesDe(d = new Date()): string {
  const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
  x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7))
  return fechaDe(x)
}

// Primer día (UTC) del mes de la fecha dada.
function inicioMesDe(d = new Date()): string {
  return fechaDe(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)))
}

// YouTube: totales del canal con la clave de API (foto del día).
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

// Vercel: páginas vistas y visitantes únicos de un rango (since/until, AAAA-MM-DD).
async function contarVercel(desde: string, hasta: string): Promise<{ paginas_vistas: number; usuarios: number; crudo: unknown }> {
  const token = Deno.env.get('VERCEL_TOKEN')
  const proyecto = Deno.env.get('VERCEL_PROJECT_ID')
  const equipo = Deno.env.get('VERCEL_TEAM_ID')
  if (!token || !proyecto) throw new Error('faltan secretos de Vercel')
  const url = new URL('https://api.vercel.com/v1/query/web-analytics/visits/count')
  url.searchParams.set('projectId', proyecto)
  if (equipo) url.searchParams.set('teamId', equipo)
  url.searchParams.set('since', desde)
  url.searchParams.set('until', hasta)
  const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
  if (!r.ok) throw new Error(`Vercel respondió ${r.status}`)
  const j = await r.json()
  const d = j.data ?? {}
  return { paginas_vistas: Number(d.pageviews ?? 0), usuarios: Number(d.visitors ?? 0), crudo: j }
}

// Blog: visitas (páginas vistas) de todo lo que cuelga de /web/blog/, sumando las rutas del periodo.
// Vercel agrupa por ruta (requestPath) y aquí se suman las que empiezan por /web/blog/.
async function contarBlog(desde: string, hasta: string): Promise<{ visitas: number; rutas: number; crudo: unknown }> {
  const token = Deno.env.get('VERCEL_TOKEN')
  const proyecto = Deno.env.get('VERCEL_PROJECT_ID')
  const equipo = Deno.env.get('VERCEL_TEAM_ID')
  if (!token || !proyecto) throw new Error('faltan secretos de Vercel')
  const url = new URL('https://api.vercel.com/v1/query/web-analytics/visits/aggregate')
  url.searchParams.set('projectId', proyecto)
  if (equipo) url.searchParams.set('teamId', equipo)
  url.searchParams.set('since', desde)
  url.searchParams.set('until', hasta)
  url.searchParams.set('by', 'requestPath')
  url.searchParams.set('limit', '100')
  const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
  if (!r.ok) {
    // Se muestra el mensaje de Vercel (no lleva el token) para poder corregir la consulta.
    const texto = (await r.text()).slice(0, 300)
    throw new Error(`Vercel respondió ${r.status}: ${texto}`)
  }
  const j = await r.json()
  let visitas = 0, rutas = 0
  for (const fila of j.data ?? []) {
    const ruta = String(fila.requestPath ?? fila.path ?? '')
    if (ruta.startsWith('/web/blog/') || ruta === '/web/blog') {
      visitas += Number(fila.pageviews ?? 0)
      rutas += 1
    }
  }
  return { visitas, rutas, crudo: j }
}

Deno.serve(async (req) => {
  if (req.headers.get('x-kpis-secreto') !== Deno.env.get('KPIS_SECRETO')) {
    return new Response('no autorizado', { status: 401 })
  }
  const prueba = new URL(req.url).searchParams.get('prueba') === '1'
  const ahora = new Date()
  const hoy = fechaDe(ahora)
  const semana = lunesDe(ahora)
  const mes = inicioMesDe(ahora)
  const resultado: Record<string, unknown> = { hoy, semana, mes, prueba }
  const sb = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  // Cada fuente va por separado: si una falla, la otra se guarda igual.
  try {
    const cifras = await leerYouTube()
    resultado.youtube = cifras
    if (!prueba) {
      const filas = Object.entries(cifras).map(([clave, valor]) => ({ fecha: hoy, fuente: 'youtube', clave, valor }))
      const { error } = await sb.from('kpis_manual').upsert(filas, { onConflict: 'fecha,fuente,clave' })
      if (error) throw new Error('guardar YouTube: ' + error.message)
    }
  } catch (e) {
    resultado.youtube_error = String(e.message ?? e)
  }

  try {
    const dia = await contarVercel(hoy, hoy)
    const v7 = await contarVercel(hace(6), hoy)
    const v30 = await contarVercel(hace(29), hoy)
    const sem = await contarVercel(semana, hoy)
    const mesC = await contarVercel(mes, hoy)
    resultado.web = {
      dia: { paginas_vistas: dia.paginas_vistas },
      unicos: { '7d': v7.usuarios, '30d': v30.usuarios, semana: sem.usuarios, mes: mesC.usuarios },
    }
    // Respuesta cruda solo en modo prueba, para comprobar la forma de los datos.
    if (prueba) resultado.vercel_cruda = { dia: dia.crudo, v7: v7.crudo, v30: v30.crudo, semana: sem.crudo, mes: mesC.crudo }
    if (!prueba) {
      const { error } = await sb.from('kpis_manual').upsert(
        [
          { fecha: hoy, fuente: 'web', clave: 'paginas_vistas', valor: dia.paginas_vistas },
          { fecha: hoy, fuente: 'web', clave: 'usuarios_7d', valor: v7.usuarios },
          { fecha: hoy, fuente: 'web', clave: 'usuarios_30d', valor: v30.usuarios },
          { fecha: semana, fuente: 'web', clave: 'usuarios_semana', valor: sem.usuarios },
          { fecha: mes, fuente: 'web', clave: 'usuarios_mes', valor: mesC.usuarios },
        ],
        { onConflict: 'fecha,fuente,clave' },
      )
      if (error) throw new Error('guardar web: ' + error.message)
    }
  } catch (e) {
    resultado.vercel_error = String(e.message ?? e)
  }

  // Blog: visitas del día completo de ayer (la lectura de hoy estaría incompleta).
  try {
    const ayer = hace(1)
    // Desde ayer 00:00 hasta hoy 00:00 = el día completo de ayer (con el mismo día, Vercel solo cuenta una hora).
    const b = await contarBlog(ayer, hoy)
    resultado.blog = { fecha: ayer, visitas: b.visitas, rutas: b.rutas }
    if (prueba) resultado.blog_cruda = b.crudo
    if (!prueba) {
      const { error } = await sb.from('kpis_manual').upsert(
        [{ fecha: ayer, fuente: 'blog', clave: 'visitas', valor: b.visitas }],
        { onConflict: 'fecha,fuente,clave' },
      )
      if (error) throw new Error('guardar blog: ' + error.message)
    }
  } catch (e) {
    resultado.blog_error = String(e.message ?? e)
  }

  return new Response(JSON.stringify(resultado, null, 2), {
    headers: { 'Content-Type': 'application/json' },
  })
})
