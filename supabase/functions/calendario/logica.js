// Calendario de PalomApp en formato .ics (docs/62 B3). Lógica pura, sin red: la usan la función «calendario» y las pruebas.
const CRLF = '\r\n';
const esc = (s) => String(s == null ? '' : s).replace(/[\;,]/g, (c) => '\\' + c).replace(/\r?\n/g, '\\n');
const dia = (iso) => String(iso).replace(/-/g, '');
export function sumaDias(iso, n) { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
// La línea no puede pasar de 75 bytes: se parte con un espacio al principio de la siguiente
export function plegar(l) {
  const out = []; let cur = '', n = 0;
  for (const ch of l) { const b = new TextEncoder().encode(ch).length; if (n + b > 74) { out.push(cur); cur = ' '; n = 1; } cur += ch; n += b; }
  out.push(cur); return out.join(CRLF);
}
export const tokenValido = (t) => /^[0-9a-f]{64}$/.test(String(t || ''));
// Entradas: { id, titulo, fecha, fechaFin?, hora?, lugar?, nota?, tipo }  (fecha 'AAAA-MM-DD', hora 'HH:MM[:SS]')
export function eventoIcs(e, sello) {
  if (!e || !e.fecha || !/^\d{4}-\d{2}-\d{2}$/.test(e.fecha)) return [];
  const L = ['BEGIN:VEVENT', 'UID:' + e.id + '@palomapp', 'DTSTAMP:' + sello];
  if (e.hora && /^\d{2}:\d{2}/.test(e.hora)) {
    const h = Number(e.hora.slice(0, 2)), m = e.hora.slice(3, 5); let fd = e.fecha, hh = h + 1; if (hh > 23) { hh -= 24; fd = sumaDias(e.fecha, 1); }
    L.push('DTSTART:' + dia(e.fecha) + 'T' + e.hora.slice(0, 2) + m + '00', 'DTEND:' + dia(fd) + 'T' + String(hh).padStart(2, '0') + m + '00');
  } else {
    const fin = e.fechaFin && e.fechaFin > e.fecha ? e.fechaFin : e.fecha;
    L.push('DTSTART;VALUE=DATE:' + dia(e.fecha), 'DTEND;VALUE=DATE:' + dia(sumaDias(fin, 1)));
  }
  L.push('SUMMARY:' + esc((e.tipo === 'tarea' ? '☐ ' : '') + (e.titulo || 'Sin título')));
  if (e.lugar) L.push('LOCATION:' + esc(e.lugar));
  if (e.nota) L.push('DESCRIPTION:' + esc(e.nota));
  L.push('END:VEVENT'); return L;
}
export function calendarioIcs(entradas, ahora) {
  const sello = (ahora instanceof Date ? ahora : new Date()).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//PalomApp//Agenda//ES', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:PalomApp', 'REFRESH-INTERVAL;VALUE=DURATION:PT6H', 'X-PUBLISHED-TTL:PT6H', 'X-WR-TIMEZONE:Europe/Madrid'];
  (entradas || []).forEach((e) => eventoIcs(e, sello).forEach((l) => L.push(l)));
  L.push('END:VCALENDAR');
  return L.map(plegar).join(CRLF) + CRLF;
}
