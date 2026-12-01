// instagram-publicaciones: devuelve las últimas 10 publicaciones de @palomapp_es con sus cifras de hoy.
// Solo para administradores del panel: la sesión del usuario debe cumplir kpis_es_admin() (igual que kpis_resumen).
// No guarda nada: lee en directo. Sin claves en el código (IG_TOKEN_INICIAL, IG_USER_ID como secretos).
import { createClient } from 'jsr:@supabase/supabase-js@2'

const BASE = 'https://graph.facebook.com/v21.0/'
const CABECERAS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type, x-client-info, apikey',
  'Content-Type': 'application/json',
}

function json(cuerpo: unknown, estado = 200): Response {
  return new Response(JSON.stringify(cuerpo), { status: estado, headers: CABECERAS })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CABECERAS })

  // 1) ¿Quién llama? La sesión del panel debe ser de un administrador.
  const sesion = req.headers.get('Authorization') ?? ''
  if (!sesion.startsWith('Bearer ')) return json({ error: 'sin sesión' }, 401)
  const sbUsuario = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: sesion } },
  })
  const { data: esAdmin, error: errAdmin } = await sbUsuario.rpc('kpis_es_admin')
  if (errAdmin || esAdmin !== true) return json({ error: 'no autorizado' }, 403)

  // 2) Lectura en directo de Instagram.
  const token = Deno.env.get('IG_TOKEN_INICIAL')
  const cuenta = Deno.env.get('IG_USER_ID')
  if (!token || !cuenta) return json({ error: 'falta configuración de Instagram' }, 500)

  const lista = new URL(`${BASE}${cuenta}/media`)
  lista.searchParams.set('fields', 'id,timestamp,media_type,permalink,like_count,comments_count')
  lista.searchParams.set('limit', '10')
  lista.searchParams.set('access_token', token)
  const rLista = await fetch(lista)
  if (!rLista.ok) return json({ error: `Instagram respondió ${rLista.status}` }, 502)
  const { data: medios = [] } = await rLista.json()

  const publicaciones = await Promise.all(
    medios.map(async (m: any) => {
      const fila: Record<string, unknown> = {
        fecha: m.timestamp,
        tipo: m.media_type,
        enlace: m.permalink,
        me_gusta: m.like_count ?? null,
        comentarios: m.comments_count ?? null,
      }
      const ins = new URL(`${BASE}${m.id}/insights`)
      ins.searchParams.set('metric', 'reach,saved,shares,total_interactions')
      ins.searchParams.set('access_token', token)
      try {
        const r = await fetch(ins)
        if (r.ok) {
          const { data = [] } = await r.json()
          for (const it of data) {
            const v = it.values?.[0]?.value ?? it.total_value?.value
            const clave = { reach: 'alcance', saved: 'guardados', shares: 'compartidos', total_interactions: 'interacciones' }[it.name as string]
            if (clave && v !== undefined) fila[clave] = Number(v)
          }
        }
      } catch (_e) {
        // Si una publicación falla, se devuelve sin esas cifras.
      }
      return fila
    }),
  )
  return json({ publicaciones })
})
