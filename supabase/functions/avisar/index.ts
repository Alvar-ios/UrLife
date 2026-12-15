// Avisos de Juntos con la app cerrada (Firebase Cloud Messaging). supabase/migrations/2026-11-13_avisos_juntos.sql.
// La llaman SOLO los disparadores de la base de datos (avisar_compartido, avisar_miembro) con pg_net y la cabecera x-avisar,
// que se comprueba contra el secreto «avisar_secreto» de Vault (avisar_secreto_ok). Publicada SIN «Verify JWT».
// Eventos: { evento: 'compartido', id }  ·  { evento: 'miembro', grupo_id, user_id, por }  ·  { evento: 'mensaje', id } (chat y comentarios; sin el texto)
// Todo se vuelve a leer de la base de datos con service_role: del evento solo se fía el id (y «por» al entrar en un grupo).
// Secreto necesario: FCM_SERVICE_ACCOUNT (JSON de la cuenta de servicio de Firebase). No registra datos personales.
// iPhone (29/11, docs/60): los móviles con token de Apple (64 hex) reciben el aviso DIRECTO de APNs. Secretos (opcionales; sin ellos
// no se avisa a iPhones y Android sigue igual): APNS_KEY_P8 (contenido del .p8), APNS_KEY_ID, APNS_TEAM_ID; APNS_BUNDLE (por defecto
// es.palomapp.finanzas) y APNS_SANDBOX=1 solo para compilaciones de prueba directas desde Xcode (TestFlight y App Store usan producción).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { MAX_DIA, apnsMalo, claveAviso, datosAviso, destinatariosCompartido, destinatariosMensaje, destinatariosMiembro, enSilencio, esTokenApns, firmarJwtApns, mensajeAPNs, mensajeFCM, prefsAvisos, textoAviso, tokenMalo } from './logica.js';

const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* ---- OAuth de Google con la cuenta de servicio (JWT RS256 firmado aquí), cacheado ~50 min ---- */
let cuenta: { client_email: string; private_key: string; project_id: string } | null = null;
let acceso: { token: string; hasta: number } | null = null;
const b64url = (b: ArrayBuffer | Uint8Array | string) => {
  const bytes = typeof b === 'string' ? new TextEncoder().encode(b) : new Uint8Array(b as ArrayBuffer);
  let s = ''; bytes.forEach((x) => { s += String.fromCharCode(x); });
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
function leerCuenta() {
  if (cuenta) return cuenta;
  const raw = Deno.env.get('FCM_SERVICE_ACCOUNT'); if (!raw) throw new Error('sin_cuenta_fcm');
  const c = JSON.parse(raw); if (!c.client_email || !c.private_key || !c.project_id) throw new Error('cuenta_fcm_mal');
  cuenta = c; return c;
}
async function tokenGoogle(): Promise<string> {
  if (acceso && acceso.hasta > Date.now()) return acceso.token;
  const c = leerCuenta(), ahora = Math.floor(Date.now() / 1000);
  const cab = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const cuerpo = b64url(JSON.stringify({ iss: c.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: 'https://oauth2.googleapis.com/token', iat: ahora, exp: ahora + 3600 }));
  const pem = c.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (ch) => ch.charCodeAt(0));
  const clave = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const firma = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', clave, new TextEncoder().encode(cab + '.' + cuerpo));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: cab + '.' + cuerpo + '.' + b64url(firma) }) });
  if (!r.ok) throw new Error('oauth_' + r.status);
  const j = await r.json();
  acceso = { token: j.access_token, hasta: Date.now() + 50 * 60 * 1000 };
  return acceso.token;
}
async function enviar(msg: unknown): Promise<{ ok: boolean; malo: boolean; status: number }> {
  const c = leerCuenta();
  const r = await fetch(`https://fcm.googleapis.com/v1/projects/${c.project_id}/messages:send`, {
    method: 'POST', headers: { Authorization: 'Bearer ' + await tokenGoogle(), 'Content-Type': 'application/json' }, body: JSON.stringify(msg) });
  if (r.ok) return { ok: true, malo: false, status: r.status };
  const t = await r.text().catch(() => '');
  if (r.status === 401) acceso = null;
  return { ok: false, malo: tokenMalo(r.status, t), status: r.status };
}


/* ---- iPhone: APNs directo (JWT ES256 con la clave .p8), pase cacheado ~40 min (Apple pide entre 20 y 60) ---- */
let apnsPase: { token: string; hasta: number } | null = null;
function apnsConfig() {
  const k = Deno.env.get('APNS_KEY_P8'), id = Deno.env.get('APNS_KEY_ID'), team = Deno.env.get('APNS_TEAM_ID');
  if (!k || !id || !team) return null;
  return { k, id, team, bundle: Deno.env.get('APNS_BUNDLE') || 'es.palomapp.finanzas', host: Deno.env.get('APNS_SANDBOX') === '1' ? 'api.sandbox.push.apple.com' : 'api.push.apple.com' };
}
async function enviarApns(c: NonNullable<ReturnType<typeof apnsConfig>>, token: string, m: { headers: Record<string, string>; payload: unknown }): Promise<{ ok: boolean; malo: boolean; status: number; razon: string }> {
  if (!apnsPase || apnsPase.hasta < Date.now()) apnsPase = { token: await firmarJwtApns(c.k, c.id, c.team), hasta: Date.now() + 40 * 60 * 1000 };
  const r = await fetch(`https://${c.host}/3/device/${token}`, { method: 'POST', headers: { ...m.headers, authorization: 'bearer ' + apnsPase.token, 'content-type': 'application/json' }, body: JSON.stringify(m.payload) });
  if (r.ok) return { ok: true, malo: false, status: r.status, razon: '' };
  let razon = ''; try { razon = String((await r.json())?.reason || ''); } catch { /* sin cuerpo */ }
  if (r.status === 403) apnsPase = null; // pase caducado o mal: la próxima vez se firma otro
  return { ok: false, malo: apnsMalo(r.status, razon), status: r.status, razon };
}

/* ---- secreto del disparador (se recuerda el último que valió) ---- */
let secretoBueno = '';
async function secretoOk(v: string) {
  if (!v || v.length < 32) return false;
  if (secretoBueno && v === secretoBueno) return true;
  const { data, error } = await sb.rpc('avisar_secreto_ok', { p_valor: v });
  if (error) { console.error('secreto', error.code); return false; }
  if (data === true) secretoBueno = v;
  return data === true;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'metodo' }, 405);
  if (!(await secretoOk((req.headers.get('x-avisar') || '').trim()))) return json({ error: 'no' }, 401);
  let ev: any; try { ev = await req.json(); } catch { return json({ error: 'peticion' }, 400); }

  // 1. Datos del evento
  let gid = '', dest: any[] = [], gasto: any = null, msg: any = null;
  if (ev?.evento === 'compartido' && UUID.test(String(ev.id || ''))) {
    const { data: c, error } = await sb.from('compartidos').select('id,grupo_id,tipo,descripcion,categoria,importe,pagado_por,reparto,creado_por,borrado,invitacion').eq('id', ev.id).maybeSingle();
    if (error) { console.error('gasto', error.code); return json({ error: 'interno' }, 500); }
    if (!c) return json({ ok: true, enviados: 0 });
    gid = c.grupo_id; gasto = c;
  } else if (ev?.evento === 'miembro' && UUID.test(String(ev.grupo_id || '')) && UUID.test(String(ev.user_id || '')) && UUID.test(String(ev.por || ''))) {
    gid = ev.grupo_id;
  } else if (ev?.evento === 'mensaje' && UUID.test(String(ev.id || ''))) {
    const { data: ms, error } = await sb.from('mensajes_grupo').select('id,grupo_id,compartido_id,autor').eq('id', ev.id).maybeSingle();
    if (error) { console.error('mensaje', error.code); return json({ error: 'interno' }, 500); }
    if (!ms) return json({ ok: true, enviados: 0 });
    gid = ms.grupo_id; msg = ms; ev.grupo_id = ms.grupo_id; ev.autor = ms.autor; ev.cubo = 'q' + Math.floor(Date.now() / 900000);
  } else return json({ error: 'evento' }, 400);

  const [{ data: g }, { data: miembros }, { data: invitados }] = await Promise.all([
    sb.from('grupos').select('id,nombre,tipo,cerrado').eq('id', gid).maybeSingle(),
    sb.from('grupo_miembros').select('user_id,nombre,baja').eq('grupo_id', gid),
    sb.from('grupo_invitados').select('id,reclamado_por').eq('grupo_id', gid).not('reclamado_por', 'is', null),
  ]);
  if (!g || g.cerrado) return json({ ok: true, enviados: 0 });
  dest = gasto ? destinatariosCompartido(gasto, miembros, invitados) : msg ? destinatariosMensaje(msg, miembros) : destinatariosMiembro(ev, miembros);
  if (!dest.length) return json({ ok: true, enviados: 0 });

  // 2. Preferencias (Tú → Avisos → Juntos) y móviles con token
  const uids = [...new Set(dest.map((d) => d.uid))];
  const [{ data: cfgs }, { data: moviles }] = await Promise.all([
    sb.from('config').select('user_id,avisos:value->avisos,herramientas:value->herramientas').eq('key', 'app').in('user_id', uids),
    sb.from('avisos_dispositivos').select('id,user_id,token,idioma,zona,plataforma').in('user_id', uids).eq('activo', true).not('token', 'is', null),
  ]);
  const prefs: Record<string, { juntos: boolean; silencio: boolean }> = {};
  (cfgs || []).forEach((r: any) => { prefs[r.user_id] = prefsAvisos(r.avisos, r.herramientas); });
  const nombres: Record<string, string> = {}; (miembros || []).forEach((m: any) => { nombres[m.user_id] = m.nombre; });
  const ctx = { grupo: { nombre: g.nombre, tipo: g.tipo }, nombres, gasto: gasto ? { descripcion: gasto.descripcion, categoria: gasto.categoria } : null };
  const dia = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date());

  let enviados = 0, quitados = 0, sinApns = 0;
  for (const d of dest) {
    const p = prefs[d.uid] || prefsAvisos(null);
    const suyos = (moviles || []).filter((m: any) => m.user_id === d.uid);
    if (!p.juntos || !suyos.length) continue;
    // 3. Freno (20 al día) y no repetir
    const { data: vale, error: e2 } = await sb.rpc('avisar_apuntar', { p_user: d.uid, p_clave: claveAviso(ev, d, dia), p_max: MAX_DIA });
    if (e2) { console.error('apuntar', e2.code); continue; }
    if (vale !== true) continue;
    const datos = datosAviso({ ...ev, grupo_id: gid }, d);
    for (const m of suyos) {
      const txt = textoAviso(d, m.idioma === 'en' ? 'en' : 'es', ctx); if (!txt) continue;
      const noche = p.silencio && enSilencio(m.zona);
      try {
        if (esTokenApns(m.token)) { // iPhone: directo a Apple
          const ap = apnsConfig(); if (!ap) { sinApns++; continue; }
          const ra = await enviarApns(ap, m.token, mensajeAPNs(txt, datos, noche, ap.bundle));
          if (ra.ok) enviados++;
          else if (ra.malo) { await sb.from('avisos_dispositivos').update({ token: null }).eq('id', m.id).eq('token', m.token); quitados++; }
          else console.error('apns', ra.status, ra.razon);
          continue;
        }
        const r = await enviar(mensajeFCM(m.token, txt, datos, noche));
        if (r.ok) enviados++;
        else if (r.malo) { await sb.from('avisos_dispositivos').update({ token: null }).eq('id', m.id).eq('token', m.token); quitados++; }
        else console.error('fcm', r.status);
      } catch (e) { console.error('fcm', (e as Error).message); }
    }
  }
  if (sinApns) console.error('apns: faltan los secretos APNS_KEY_P8, APNS_KEY_ID y APNS_TEAM_ID (iPhones sin avisar: ' + sinApns + ')');
  return json({ ok: true, enviados, quitados });
});
