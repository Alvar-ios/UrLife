// Función «banco-prueba» (docs/63): PRUEBA de lectura de cuentas con Enable Banking (open banking PSD2, solo lectura).
// Solo la puede usar el dueño (tabla kpis_admins) y los correos invitados del secreto BANCO_PRUEBA_CORREOS. La clave privada va SOLO en el secreto ENABLE_KEY de Supabase y el
// identificador de la aplicación en ENABLE_APP (no es secreto, pero así no se toca el código).
//  · 'bancos'  → lista de bancos de España.
//  · 'empezar' → {banco, state}: devuelve la dirección del banco donde dar permiso.
//  · 'sesion'  → {code}: cambia el código que vuelve del banco por una sesión con sus cuentas.
//  · 'leer'    → {cuenta, desde}: saldos y movimientos de una cuenta de la sesión.
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json; charset=utf-8' };
const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: CORS });
const API = 'https://api.enablebanking.com';
const REDIRECT = 'https://palomapp.es/';
const APP_ID = Deno.env.get('ENABLE_APP') || 'c0db33b3-07ae-4ce6-87db-ca24359702e2';

async function esDueno(req: Request): Promise<boolean> {
  const t = (req.headers.get('Authorization') || '').replace(/^Bearer /i, '');
  if (!t) return false;
  try {
    const { data, error } = await sb.auth.getUser(t);
    if (error || !data?.user) return false;
    // Invitados a la prueba: correos en el secreto BANCO_PRUEBA_CORREOS (separados por comas). No se dan por kpis_admins
    // para que no vean el panel del dueño.
    const invitados = (Deno.env.get('BANCO_PRUEBA_CORREOS') || '').toLowerCase().split(',').map((x) => x.trim()).filter(Boolean);
    if (data.user.email && invitados.includes(data.user.email.toLowerCase())) return true;
    const { data: fila } = await sb.from('kpis_admins').select('user_id').eq('user_id', data.user.id).maybeSingle();
    return !!fila;
  } catch { return false; }
}

const b64u = (b: ArrayBuffer | Uint8Array | string) => {
  const u = typeof b === 'string' ? new TextEncoder().encode(b) : new Uint8Array(b as ArrayBuffer);
  let s = ''; for (const x of u) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
async function jwt(): Promise<string> {
  const pem = (Deno.env.get('ENABLE_KEY') || '').trim();
  if (!pem) throw new Error('falta_clave');
  if (/BEGIN RSA PRIVATE KEY/.test(pem)) throw new Error('clave_formato_pkcs1');
  const der = Uint8Array.from(atob(pem.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '')), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const ahora = Math.floor(Date.now() / 1000);
  const cab = b64u(JSON.stringify({ typ: 'JWT', alg: 'RS256', kid: APP_ID }));
  const cuerpo = b64u(JSON.stringify({ iss: 'enablebanking.com', aud: 'api.enablebanking.com', iat: ahora, exp: ahora + 3600 }));
  const firma = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(cab + '.' + cuerpo));
  return cab + '.' + cuerpo + '.' + b64u(firma);
}
async function eb(metodo: string, ruta: string, cuerpo?: unknown) {
  const r = await fetch(API + ruta, { method: metodo, headers: { Authorization: 'Bearer ' + await jwt(), 'Content-Type': 'application/json' }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
  const texto = await r.text(); let data: any = null; try { data = JSON.parse(texto); } catch { /* */ }
  return { ok: r.ok, status: r.status, data: data ?? { texto: texto.slice(0, 300) } };
}

// el concepto puede venir como lista, como texto o como objeto según el banco; la referencia solo si lleva letras (no un número de operación)
function textoDe(m: any): string {
  const r = m.remittance_information; let t = '';
  if (Array.isArray(r)) t = r.join(' '); else if (typeof r === 'string') t = r; else if (r && typeof r === 'object') t = Object.values(r).filter((v) => typeof v === 'string').join(' ');
  if (!t.trim()) t = m.note || '';
  if (!t.trim() && /[A-Za-z]{3}/.test(String(m.reference_number || '')) && !/^[A-Za-z0-9-]{16,}$/.test(String(m.reference_number))) t = String(m.reference_number);
  return String(t).trim().slice(0, 140);
}
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  if (!(await esDueno(req))) return json({ error: 'no_autorizado' }, 403);
  let b: any = {}; try { b = await req.json(); } catch { /* */ }
  try {
    if (b.accion === 'permitido') return json({ ok: true }); // si llega aquí, esDueno ya lo dejó pasar
    if (b.accion === 'cerrar') { // termina la sesión en el banco (al desconectar desde la app)
      const r = await eb('DELETE', '/sessions/' + encodeURIComponent(String(b.id || '')));
      return json({ ok: r.ok, status: r.status });
    }
    if (b.accion === 'bancos') {
      const r = await eb('GET', '/aspsps?country=ES');
      return json({ ok: r.ok, status: r.status, bancos: (r.data?.aspsps || []).map((x: any) => ({ n: x.name, psu: x.psu_types })), detalle: r.ok ? undefined : r.data });
    }
    if (b.accion === 'empezar') {
      const hasta = new Date(Date.now() + 89 * 864e5).toISOString();
      const r = await eb('POST', '/auth', { access: { valid_until: hasta }, aspsp: { name: String(b.banco || ''), country: 'ES' }, state: String(b.state || 'bp-x'), redirect_url: REDIRECT, psu_type: b.empresa ? 'business' : 'personal', language: 'es' });
      return json({ ok: r.ok, status: r.status, url: r.data?.url, detalle: r.ok ? undefined : r.data });
    }
    if (b.accion === 'sesion') {
      const r = await eb('POST', '/sessions', { code: String(b.code || '') });
      return json({ ok: r.ok, status: r.status, sesion: r.ok ? { id: r.data.session_id, banco: r.data.aspsp?.name, hasta: r.data.access?.valid_until, cuentas: (r.data.accounts || []).map((a: any) => ({ uid: a.uid, iban: a.account_id?.iban, nombre: a.name, tipo: a.cash_account_type, moneda: a.currency })) } : undefined, detalle: r.ok ? undefined : r.data });
    }
    if (b.accion === 'ver') { // diagnóstico: qué devuelve el banco para una sesión (sin IBAN completo)
      const r = await eb('GET', '/sessions/' + encodeURIComponent(String(b.id || '')));
      const d = r.data || {}; const enm = (x: any) => typeof x === 'string' ? x.replace(/(.{4}).*(.{4})/, '$1…$2') : x;
      return json({ ok: r.ok, status: r.status, claves: Object.keys(d), estado: d.status, banco: d.aspsp?.name, hasta: d.access?.valid_until, cuentas: Array.isArray(d.accounts) ? d.accounts.length : null, cuentas_datos: Array.isArray(d.accounts_data) ? d.accounts_data.length : null, forma: (d.accounts || []).slice(0, 3).map((a: any) => typeof a === 'string' ? 'texto' : Object.keys(a || {})), iban: (d.accounts || []).map((a: any) => enm(a?.account_id?.iban)), detalle: r.ok ? undefined : d });
    }
    if (b.accion === 'leer') {
      const uid = encodeURIComponent(String(b.cuenta || ''));
      const sal = await eb('GET', `/accounts/${uid}/balances`);
      const desde = String(b.desde || new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10));
      let movs: any[] = [], clave = '', paginas = 0, ultimo: any = null;
      do {
        const r = await eb('GET', `/accounts/${uid}/transactions?date_from=${desde}${clave ? '&continuation_key=' + encodeURIComponent(clave) : ''}`);
        ultimo = r; if (!r.ok) break;
        movs = movs.concat(r.data?.transactions || []); clave = r.data?.continuation_key || ''; paginas++;
      } while (clave && paginas < 10);
      try { // diagnóstico sin datos personales: qué campos vienen rellenos, códigos de comercio y la FORMA de los textos (letras→a, números→9)
        const lleno = (v: any) => v != null && v !== '' && !(Array.isArray(v) && !v.length) && !(typeof v === 'object' && !Array.isArray(v) && !Object.values(v).some((y) => y != null && y !== ''));
        const cuenta: Record<string, number> = {}, mccs: Record<string, number> = {};
        for (const x of movs) { for (const k of Object.keys(x)) if (lleno(x[k])) cuenta[k] = (cuenta[k] || 0) + 1; if (x.merchant_category_code) mccs[x.merchant_category_code] = (mccs[x.merchant_category_code] || 0) + 1; }
        const forma = (v: any) => JSON.stringify(v ?? null).replace(/[A-Za-zÀ-ÿ]/g, 'a').replace(/[0-9]/g, '9').slice(0, 80);
        console.log('tx-diag', JSON.stringify({ n: movs.length, llenos: cuenta, mccs, muestra: movs.slice(0, 4).map((x: any) => ({ remit: forma(x.remittance_information), ref: forma(x.reference_number), ent: forma(x.entry_reference), cred: forma(x.creditor), agente: forma(x.creditor_agent), codigo: forma(x.bank_transaction_code) })) }));
      } catch { /* */ }
      if (!ultimo || !ultimo.ok) return json({ ok: false, status: ultimo?.status, detalle: ultimo?.data }, 200); // sin movimientos no se da por leído
      return json({
        ok: sal.ok || (ultimo && ultimo.ok), status: [sal.status, ultimo?.status],
        saldos: (sal.data?.balances || []).map((x: any) => ({ tipo: x.balance_type, importe: x.balance_amount?.amount, moneda: x.balance_amount?.currency, fecha: x.reference_date || x.last_change_date_time })),
        movimientos: movs.map((m: any) => ({ ref: m.transaction_id || m.entry_reference || m.reference_number || '', fecha: m.booking_date || m.value_date || m.transaction_date, importe: m.transaction_amount?.amount, moneda: m.transaction_amount?.currency, signo: m.credit_debit_indicator, estado: m.status,
          // el nombre puede venir en sitios distintos según el banco: el que paga/cobra, el concepto, la nota o, si no hay nada, el tipo de operación
          texto: textoDe(m), contraparte: m.creditor?.name || m.debtor?.name || m.creditor_agent?.name || '', tipoBanco: (m.bank_transaction_code?.description || '').toString().slice(0, 60),
          mcc: /^\d{4}$/.test(String(m.merchant_category_code || '')) ? String(m.merchant_category_code) : '' })),
        paginas, detalle: (sal.ok && ultimo?.ok) ? undefined : { saldos: sal.ok ? undefined : sal.data, movimientos: ultimo?.ok ? undefined : ultimo?.data },
      });
    }
    return json({ error: 'accion_desconocida' }, 400);
  } catch (e) { return json({ error: String((e as Error)?.message || e).slice(0, 200) }, 500); }
});
