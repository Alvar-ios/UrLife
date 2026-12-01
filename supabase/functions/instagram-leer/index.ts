// instagram-leer: lee cada día seguidores y publicaciones de @palomapp_es y los guarda en kpis_manual (fuente 'instagram').
// Token: secreto IG_TOKEN_INICIAL (token de Meta que empieza por EAA; renovación manual cada ~60 días).
// ID de la cuenta de Instagram: secreto IG_USER_ID. Sin claves en el código.
// Modo prueba: ?prueba=1 devuelve lo leído SIN guardar nada.
// Llamada: cabecera x-kpis-secreto = secreto KPIS_SECRETO (igual que kpis-leer).
import { createClient } from 'jsr:@supabase/supabase-js@2'

function fechaDe(d = new Date()): string {
  return d.toISOString().slice(0, 10)
}

// Lee las cifras de la cuenta de Instagram a través de la API de Meta (Graph).
async function leerInstagram(): Promise<Record<string, number>> {
  const token = Deno.env.get('IG_TOKEN_INICIAL')
  const cuenta = Deno.env.get('IG_USER_ID')
  if (!token || !cuenta) throw new Error('faltan los secretos IG_TOKEN_INICIAL o IG_USER_ID')
  const url = new URL(`https://graph.facebook.com/v21.0/${cuenta}`)
  url.searchParams.set('fields', 'followers_count,media_count')
  url.searchParams.set('access_token', token)
  const r = await fetch(url)
  // No se incluye la URL en el error: lleva el token.
  if (!r.ok) throw new Error(`Instagram respondió ${r.status}`)
  const j = await r.json()
  const cifras: Record<string, number> = {}
  if (j.followers_count !== undefined) cifras.seguidores = Number(j.followers_count)
  if (j.media_count !== undefined) cifras.publicaciones = Number(j.media_count)
  if (Object.keys(cifras).length === 0) throw new Error('Instagram no devolvió cifras')
  return cifras
}

Deno.serve(async (req) => {
  if (req.headers.get('x-kpis-secreto') !== Deno.env.get('KPIS_SECRETO')) {
    return new Response('no autorizado', { status: 401 })
  }
  const prueba = new URL(req.url).searchParams.get('prueba') === '1'
  const hoy = fechaDe()
  const resultado: Record<string, unknown> = { hoy, prueba }

  try {
    const cifras = await leerInstagram()
    resultado.instagram = cifras
    if (!prueba) {
      const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
      const filas = Object.entries(cifras).map(([clave, valor]) => ({ fecha: hoy, fuente: 'instagram', clave, valor }))
      const { error } = await sb.from('kpis_manual').upsert(filas, { onConflict: 'fecha,fuente,clave' })
      if (error) throw new Error('guardar Instagram: ' + error.message)
    }
  } catch (e) {
    resultado.instagram_error = String(e.message ?? e)
  }

  return new Response(JSON.stringify(resultado, null, 2), { headers: { 'Content-Type': 'application/json' } })
})
