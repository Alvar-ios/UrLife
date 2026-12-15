// seo-datos (docs/65 B): cada día guarda en kpis_manual lo que dicen Google Search Console (fuente 'gsc') y Bing Webmaster (fuente 'bing')
// de palomapp.es: clics, impresiones, posición media y CTR (Google), clics, impresiones y páginas indexadas (Bing),
// más las páginas y las búsquedas con más clics de cada día (Google). Google tarda 2-3 días en consolidar: se releen los últimos 10 días.
// Secretos (solo en Supabase, nunca en el código): GSC_CLAVE (el JSON de la cuenta de servicio de Google) y BING_WMT_KEY. KPIS_SECRETO protege la llamada.
// Modo prueba: ?prueba=1 devuelve lo leído SIN guardar. Modo sondeo: ?sondeo=1 solo dice qué sitios ve cada servicio (sin claves).
// Cada servicio es independiente: si uno falla, el otro se guarda igual y el fallo sale en la respuesta.
import { createClient } from 'jsr:@supabase/supabase-js@2'

type Fila = { fecha: string; fuente: string; clave: string; valor: number }
const DIA = 86400000
const fechaDe = (d = new Date()) => d.toISOString().slice(0, 10)
const redondea = (x: number, n = 2) => Math.round(x * 10 ** n) / 10 ** n
// Nombre válido para una clave del panel: a-z, 0-9 y _ (máx. 60 con el prefijo).
const slug = (s: string, max: number) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, max)
const rutaDe = (u: string) => { try { const p = new URL(u).pathname; return p === '/' || p === '' ? 'inicio' : p } catch { return u } }

/* ---------- Google Search Console (cuenta de servicio) ---------- */
const b64u = (b: ArrayBuffer | string) => {
  const bytes = typeof b === 'string' ? new TextEncoder().encode(b) : new Uint8Array(b)
  let s = ''; bytes.forEach((x) => (s += String.fromCharCode(x)))
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
async function tokenGoogle(clave: { client_email: string; private_key: string }): Promise<string> {
  const pem = clave.private_key.replace(/-----[A-Z ]+-----/g, '').replace(/\s+/g, '')
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0))
  const llave = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign'])
  const ahora = Math.floor(Date.now() / 1000)
  const cuerpo = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64u(JSON.stringify({
    iss: clave.client_email, scope: 'https://www.googleapis.com/auth/webmasters.readonly', aud: 'https://oauth2.googleapis.com/token', iat: ahora, exp: ahora + 3000 }))
  const firma = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', llave, new TextEncoder().encode(cuerpo))
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: cuerpo + '.' + b64u(firma) }) })
  const j = await r.json().catch(() => ({}))
  if (!r.ok || !j.access_token) throw new Error('Google no dio permiso (' + r.status + (j.error ? ' ' + j.error : '') + ')')
  return j.access_token
}
async function leerGoogle(prueba: boolean, sondeo: boolean) {
  const bruto = Deno.env.get('GSC_CLAVE')
  if (!bruto) throw new Error('falta el secreto GSC_CLAVE')
  let clave: any; try { clave = JSON.parse(bruto) } catch { throw new Error('GSC_CLAVE no es un JSON válido') }
  if (!clave.client_email || !clave.private_key) throw new Error('GSC_CLAVE no parece la clave de una cuenta de servicio')
  const token = await tokenGoogle(clave)
  const H = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }
  const sr = await fetch('https://www.googleapis.com/webmasters/v3/sites', { headers: H })
  const sj = await sr.json().catch(() => ({}))
  if (!sr.ok) throw new Error('Search Console respondió ' + sr.status)
  const sitios: string[] = (sj.siteEntry ?? []).map((s: any) => s.siteUrl)
  if (sondeo) return { sitios, filas: [] as Fila[] }
  const sitio = sitios.find((s) => s === 'sc-domain:palomapp.es') ?? sitios.find((s) => /palomapp\.es/.test(s))
  if (!sitio) throw new Error('la cuenta de servicio aún no ve palomapp.es en Search Console (hay que añadirla en Configuración → Usuarios y permisos). Ve: ' + (sitios.length ? sitios.join(', ') : 'ningún sitio'))
  const fin = fechaDe(new Date(Date.now() - 2 * DIA)), ini = fechaDe(new Date(Date.now() - 11 * DIA))
  const pedir = async (dimensiones: string[], limite: number) => {
    const r = await fetch('https://www.googleapis.com/webmasters/v3/sites/' + encodeURIComponent(sitio) + '/searchAnalytics/query',
      { method: 'POST', headers: H, body: JSON.stringify({ startDate: ini, endDate: fin, dimensions: dimensiones, rowLimit: limite }) })
    const j = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error('Search Console (consulta) respondió ' + r.status)
    return (j.rows ?? []) as { keys: string[]; clicks: number; impressions: number; ctr: number; position: number }[]
  }
  const filas: Fila[] = []
  for (const x of await pedir(['date'], 30)) {
    const f = x.keys[0]
    filas.push({ fecha: f, fuente: 'gsc', clave: 'clics', valor: x.clicks }, { fecha: f, fuente: 'gsc', clave: 'impresiones', valor: x.impressions },
      { fecha: f, fuente: 'gsc', clave: 'ctr_pct', valor: redondea(x.ctr * 100) }, { fecha: f, fuente: 'gsc', clave: 'posicion', valor: redondea(x.position) })
  }
  // páginas y búsquedas con clics, día a día (así se pueden sumar en cualquier periodo)
  for (const x of await pedir(['date', 'page'], 1000)) if (x.clicks > 0) filas.push({ fecha: x.keys[0], fuente: 'gsc', clave: 'pag_' + slug(rutaDe(x.keys[1]), 56), valor: x.clicks })
  try { for (const x of await pedir(['date', 'query'], 1000)) if (x.clicks > 0 && slug(x.keys[1], 56)) filas.push({ fecha: x.keys[0], fuente: 'gsc', clave: 'q_' + slug(x.keys[1], 56), valor: x.clicks }) } catch { /* las búsquedas son un extra */ }
  // una misma clave puede repetirse si dos páginas dan el mismo nombre: se suman
  const unicas = new Map<string, Fila>()
  for (const f of filas) { const k = f.fecha + '|' + f.clave; const a = unicas.get(k); if (a) a.valor += f.valor; else unicas.set(k, { ...f }) }
  return { sitios, sitio, filas: [...unicas.values()] }
}

/* ---------- Bing Webmaster ---------- */
const BING = 'https://ssl.bing.com/webmaster/api.svc/json/'
const fechaBing = (s: string) => { const m = /\/Date\((-?\d+)/.exec(s); return m ? fechaDe(new Date(Number(m[1]))) : null }
async function leerBing(sondeo: boolean) {
  const key = Deno.env.get('BING_WMT_KEY')
  if (!key) throw new Error('falta el secreto BING_WMT_KEY')
  const pedir = async (metodo: string, extra = '') => {
    const r = await fetch(BING + metodo + '?apikey=' + encodeURIComponent(key) + extra)
    const j = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error('Bing (' + metodo + ') respondió ' + r.status)
    return j.d
  }
  const lista = ((await pedir('GetUserSites')) ?? []) as { Url: string }[]
  const sitios = lista.map((s) => s.Url)
  if (sondeo) return { sitios, filas: [] as Fila[] }
  const sitio = sitios.find((s) => /^https?:\/\/www\.palomapp\.es\/?$/.test(s)) ?? sitios.find((s) => /palomapp\.es/.test(s))
  if (!sitio) throw new Error('Bing no tiene palomapp.es entre tus sitios. Ve: ' + (sitios.join(', ') || 'ninguno'))
  const filas: Fila[] = []
  const desde = fechaDe(new Date(Date.now() - 11 * DIA))
  for (const x of ((await pedir('GetRankAndTrafficStats', '&siteUrl=' + encodeURIComponent(sitio))) ?? []) as any[]) {
    const f = fechaBing(String(x.Date)); if (!f || f < desde) continue
    filas.push({ fecha: f, fuente: 'bing', clave: 'clics', valor: Number(x.Clicks) || 0 }, { fecha: f, fuente: 'bing', clave: 'impresiones', valor: Number(x.Impressions) || 0 })
  }
  try {
    const rastreo = ((await pedir('GetCrawlStats', '&siteUrl=' + encodeURIComponent(sitio))) ?? []) as any[]
    const ult = rastreo.map((x) => ({ f: fechaBing(String(x.Date)), n: Number(x.InIndex) })).filter((x) => x.f && x.n >= 0).sort((a, b) => (a.f! < b.f! ? -1 : 1)).pop()
    if (ult) filas.push({ fecha: ult.f!, fuente: 'bing', clave: 'paginas_indexadas', valor: ult.n })
  } catch { /* las páginas indexadas son un extra */ }
  return { sitios, sitio, filas }
}

Deno.serve(async (req) => {
  if (req.headers.get('x-kpis-secreto') !== Deno.env.get('KPIS_SECRETO')) return new Response('no autorizado', { status: 401 })
  const url = new URL(req.url)
  const prueba = url.searchParams.get('prueba') === '1', sondeo = url.searchParams.get('sondeo') === '1'
  const res: Record<string, unknown> = { hoy: fechaDe(), prueba, sondeo }
  const todas: Fila[] = []
  for (const [nombre, fn] of [['google', () => leerGoogle(prueba, sondeo)], ['bing', () => leerBing(sondeo)]] as const) {
    try {
      const r = await fn()
      res[nombre] = { sitios: r.sitios, sitio: (r as any).sitio ?? null, filas: r.filas.length, ...(prueba ? { muestra: r.filas.slice(0, 12) } : {}) }
      todas.push(...r.filas)
    } catch (e) { res[nombre + '_error'] = String((e as Error).message ?? e).slice(0, 300) }
  }
  if (!prueba && !sondeo && todas.length) {
    try {
      const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
      for (let i = 0; i < todas.length; i += 500) {
        const { error } = await sb.from('kpis_manual').upsert(todas.slice(i, i + 500), { onConflict: 'fecha,fuente,clave' })
        if (error) throw new Error(error.message)
      }
      res.guardadas = todas.length
    } catch (e) { res.guardar_error = String((e as Error).message ?? e) }
  }
  return new Response(JSON.stringify(res, null, 2), { headers: { 'Content-Type': 'application/json' } })
})
