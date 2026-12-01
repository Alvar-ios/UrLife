// instagram-leer: cada día guarda en kpis_manual (fuente 'instagram') las cifras de @palomapp_es:
//   seguidores, publicaciones (foto del día) y, del día de AYER (ventana de un día):
//   alcance, visitas_perfil, clics_perfil, cuentas_interaccion, interacciones.
// Token: secreto IG_TOKEN_INICIAL (EAA; renovación manual cada ~60 días). ID: secreto IG_USER_ID.
// Modo prueba: ?prueba=1 devuelve lo leído SIN guardar. Modo sondeo: ?sondeo=1 devuelve la respuesta cruda de Meta (sin tokens).
// Llamada: cabecera x-kpis-secreto = secreto KPIS_SECRETO. Sin claves en el código.
import { createClient } from 'jsr:@supabase/supabase-js@2'

const BASE = 'https://graph.facebook.com/v21.0/'
// Métrica de Meta → clave en el panel.
const MAPA_CUENTA: Record<string, string> = {
  reach: 'alcance',
  profile_views: 'visitas_perfil',
  website_clicks: 'clics_perfil',
  accounts_engaged: 'cuentas_interaccion',
  total_interactions: 'interacciones',
}

function fechaDe(d = new Date()): string {
  return d.toISOString().slice(0, 10)
}

// Medianoche UTC de un día AAAA-MM-DD, en segundos (formato de Meta).
function unixDe(fecha: string): number {
  return Math.floor(Date.parse(fecha + 'T00:00:00Z') / 1000)
}

async function pedir(url: URL): Promise<{ estado: number; cuerpo: any }> {
  const r = await fetch(url)
  return { estado: r.status, cuerpo: await r.json() }
}

// Seguidores y publicaciones (foto de hoy).
async function leerPerfil(cuenta: string, token: string): Promise<Record<string, number>> {
  const url = new URL(BASE + cuenta)
  url.searchParams.set('fields', 'followers_count,media_count')
  url.searchParams.set('access_token', token)
  const { estado, cuerpo } = await pedir(url)
  // No se incluye la URL en el error: lleva el token.
  if (estado !== 200) throw new Error(`Instagram (perfil) respondió ${estado}`)
  const cifras: Record<string, number> = {}
  if (cuerpo.followers_count !== undefined) cifras.seguidores = Number(cuerpo.followers_count)
  if (cuerpo.media_count !== undefined) cifras.publicaciones = Number(cuerpo.media_count)
  return cifras
}

// Serie diaria de los últimos 7 días (sin metric_type: Meta da un valor por día).
// Cada valor se guarda con la fecha del día al que corresponde (fecha de end_time menos 1 día).
async function leerSerie(cuenta: string, token: string): Promise<{ dias: Record<string, Record<string, number>> }> {
  const hoy = fechaDe()
  const url = new URL(`${BASE}${cuenta}/insights`)
  url.searchParams.set('metric', Object.keys(MAPA_CUENTA).join(','))
  url.searchParams.set('period', 'day')
  url.searchParams.set('since', String(unixDe(fechaDe(new Date(Date.now() - 7 * 86400000)))))
  url.searchParams.set('until', String(unixDe(hoy)))
  url.searchParams.set('access_token', token)
  const { estado, cuerpo } = await pedir(url)
  if (estado !== 200) throw new Error(`Instagram (estadísticas) respondió ${estado}`)
  const dias: Record<string, Record<string, number>> = {}
  for (const item of cuerpo.data ?? []) {
    const clave = MAPA_CUENTA[item.name]
    if (!clave) continue
    for (const v of item.values ?? []) {
      if (v.value === undefined || !v.end_time) continue
      const dia = fechaDe(new Date(Date.parse(v.end_time) - 86400000))
      if (dia >= hoy) continue // el día de hoy aún no está completo
      dias[dia] = dias[dia] ?? {}
      dias[dia][clave] = Number(v.value)
    }
  }
  return { dias }
}

// Respuesta cruda de Meta para comprobar qué devuelve cada llamada (sin tokens).
async function sondear(cuenta: string, token: string): Promise<Record<string, unknown>> {
  const hoy = fechaDe()
  const llamadas: Record<string, string> = {
    perfil: `${cuenta}?fields=followers_count,media_count,username,biography`,
    serie_7_dias: `${cuenta}/insights?metric=${Object.keys(MAPA_CUENTA).join(',')}&period=day&since=${unixDe(fechaDe(new Date(Date.now() - 7 * 86400000)))}&until=${unixDe(hoy)}`,
    audiencia_edad: `${cuenta}/insights?metric=follower_demographics&period=lifetime&metric_type=total_value&breakdown=age&timeframe=last_30_days`,
    publicaciones: `${cuenta}/media?fields=id,timestamp,media_type,like_count,comments_count&limit=5`,
  }
  const salida: Record<string, unknown> = {}
  for (const [nombre, ruta] of Object.entries(llamadas)) {
    const url = new URL(BASE + ruta)
    url.searchParams.set('access_token', token)
    try {
      const { estado, cuerpo } = await pedir(url)
      salida[nombre] = { estado, respuesta: cuerpo }
    } catch (e) {
      salida[nombre] = { error: String((e as Error).message ?? e) }
    }
  }
  return salida
}

Deno.serve(async (req) => {
  if (req.headers.get('x-kpis-secreto') !== Deno.env.get('KPIS_SECRETO')) {
    return new Response('no autorizado', { status: 401 })
  }
  const url = new URL(req.url)
  const prueba = url.searchParams.get('prueba') === '1'
  const hoy = fechaDe()
  const token = Deno.env.get('IG_TOKEN_INICIAL')
  const cuenta = Deno.env.get('IG_USER_ID')
  if (!token || !cuenta) return new Response('faltan los secretos IG_TOKEN_INICIAL o IG_USER_ID', { status: 500 })

  if (url.searchParams.get('sondeo') === '1') {
    const salida = await sondear(cuenta, token)
    return new Response(JSON.stringify({ hoy, sondeo: true, ...salida }, null, 2), { headers: { 'Content-Type': 'application/json' } })
  }

  const resultado: Record<string, unknown> = { hoy, prueba }
  const filas: { fecha: string; fuente: string; clave: string; valor: number }[] = []
  try {
    const perfil = await leerPerfil(cuenta, token)
    resultado.perfil = perfil
    for (const [clave, valor] of Object.entries(perfil)) filas.push({ fecha: hoy, fuente: 'instagram', clave, valor })
  } catch (e) {
    resultado.perfil_error = String((e as Error).message ?? e)
  }
  try {
    const { dias } = await leerSerie(cuenta, token)
    resultado.dias = dias
    for (const [fecha, cifras] of Object.entries(dias)) {
      for (const [clave, valor] of Object.entries(cifras)) filas.push({ fecha, fuente: 'instagram', clave, valor })
    }
  } catch (e) {
    resultado.serie_error = String((e as Error).message ?? e)
  }

  if (!prueba && filas.length) {
    try {
      const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
      const { error } = await sb.from('kpis_manual').upsert(filas, { onConflict: 'fecha,fuente,clave' })
      if (error) throw new Error('guardar Instagram: ' + error.message)
      resultado.guardadas = filas.length
    } catch (e) {
      resultado.guardar_error = String((e as Error).message ?? e)
    }
  }
  return new Response(JSON.stringify(resultado, null, 2), { headers: { 'Content-Type': 'application/json' } })
})
