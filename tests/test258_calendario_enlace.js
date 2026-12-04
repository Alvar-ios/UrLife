// 4/12/2026 · docs/62 B3 fase 1: enlace secreto .ics para suscribir la agenda. Lógica del servidor + hoja de la app. Datos inventados.
const path = require('path');
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
console.error = () => {};
(async () => {
  const L = await import(path.join(__dirname, '..', 'supabase', 'functions', 'calendario', 'logica.js'));
  const ics = L.calendarioIcs([{ id: 'p1', tipo: 'plan', titulo: 'Cena, con Ana; fin', fecha: '2026-12-24', hora: '23:30:00', lugar: 'Casa' }, { id: 't-1', tipo: 'tarea', titulo: 'Pagar seguro', fecha: '2026-12-30', fechaFin: '2026-12-31', nota: 'Línea 1\nLínea 2' }, { id: 'x', fecha: 'mal' }], new Date('2026-12-04T10:00:00Z'));
  ok(/^BEGIN:VCALENDAR\r\n/.test(ics) && /END:VCALENDAR\r\n$/.test(ics) && (ics.match(/BEGIN:VEVENT/g) || []).length === 2, 'calendario válido con 2 eventos (el de fecha mala se ignora)');
  ok(/DTSTART:20261224T233000\r\nDTEND:20261225T003000/.test(ics), 'plan con hora: acaba una hora después, pasando de día');
  ok(/DTSTART;VALUE=DATE:20261230\r\nDTEND;VALUE=DATE:20270101/.test(ics) && /SUMMARY:☐ Pagar seguro/.test(ics), 'tarea de varios días: todo el día, con la casilla');
  ok(/SUMMARY:Cena\\, con Ana\\; fin/.test(ics) && /DESCRIPTION:Línea 1\\nLínea 2/.test(ics), 'comas, punto y coma y saltos de línea escapados');
  ok(ics.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75), 'ninguna línea pasa de 75 bytes');
  ok(L.tokenValido('a'.repeat(64)) && !L.tokenValido('a'.repeat(63)) && !L.tokenValido('A'.repeat(64)) && !L.tokenValido(null), 'solo valen códigos de 64 letras/números en minúscula');
  // app
  const e = makeEnv({ version: { tu: 1 }, cfg: { app: { nombre: 'Lucía' }, meta: { onboarded: true } }, session: { user: { email: 'a@a.com', id: 'uYo' } } });
  await sleep(150);
  const A = e.w.__APP__, H = A.H, S = A.S, doc = e.doc, sh = () => doc.querySelector('#sheetHost');
  e.w.SUPABASE_CONFIG = Object.assign({}, e.w.SUPABASE_CONFIG, { url: 'https://abc.supabase.co' });
  let tok = '', hay = true; const llamadas = [];
  S.db = Object.assign(S.db || {}, { rpc: async (n, a) => { llamadas.push(n); if (!hay) { const er = new Error('x'); er.code = 'PGRST202'; throw er; }
    if (n === 'calendario_enlace') { if (!tok && a.p_crear) tok = 'a'.repeat(64); return tok || null; } if (n === 'calendario_renovar') { tok = 'b'.repeat(64); return tok; } if (n === 'calendario_quitar') { tok = ''; return null; } return null; } });
  H.tuIr(['']); await sleep(80);
  ok(!!doc.querySelector('[data-click="calEnlaceAbrir"]'), 'en Tú → Agenda hay «Mi agenda en tu calendario»');
  await H.calEnlaceAbrir([]); await sleep(60);
  ok(/Crear mi enlace/.test(sh().textContent), 'sin enlace, ofrece crearlo');
  await H.calEnlaceCrear([]); await sleep(60);
  ok(doc.querySelector('#calUrl') && doc.querySelector('#calUrl').value === 'https://abc.supabase.co/functions/v1/calendario?t=' + 'a'.repeat(64), 'enseña el enlace con el código');
  ok(Array.from(doc.querySelectorAll('#sheetHost a.cal-op')).some((x) => /^webcal:\/\/abc\.supabase\.co/.test(x.href)) && /calendar\.google\.com\/calendar\/r\?cid=/.test(doc.querySelector('#sheetHost a.cal-op').href) && /outlook\.live\.com/.test(doc.querySelectorAll('#sheetHost a.cal-op')[1].href), 'un toque por calendario: Google, Outlook y iPhone/Mac (webcal)');
  await H.calEnlaceRenovar([]); await sleep(30);
  ok(tok === 'a'.repeat(64) && /Seguro/.test(sh().textContent), 'crear otro pide confirmar antes');
  await H.calEnlaceRenovar([]); await sleep(60);
  ok(tok === 'b'.repeat(64) && doc.querySelector('#calUrl').value.endsWith('b'.repeat(64)), 'tras confirmar, el enlace cambia');
  await H.calEnlaceQuitar([]); await H.calEnlaceQuitar([]); await sleep(60);
  ok(tok === '' && /Crear mi enlace/.test(sh().textContent), 'quitar (con confirmación) vuelve al principio');
  hay = false; await H.calEnlaceAbrir([]); await sleep(60);
  ok(/aún no está disponible/.test(sh().textContent), 'si el servidor no tiene las funciones, lo dice con calma');
  console.log(fails ? fails + ' FALLOS' : 'OK'); process.exit(fails ? 1 : 0);
})();
