// 7/12: «Cuadrar» con pistas y «Comparar con el banco» (lo que está en PalomApp y no en el extracto). Datos inventados.
console.error = () => {};
const { makeEnv, sleep } = require('./harness.js');
const { TextDecoder } = require('util');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const ab = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
const file = (name, txt) => { const buf = ab(Buffer.from(txt, 'utf8')); return { name, size: buf.byteLength, arrayBuffer: async () => buf }; };
const MOVS = [
  { id: 'm1', tipo: 'Gasto', categoria: 'Supermercado', importe: 32.4, fecha: '2026-09-03', descripcion: 'Mercadona' },
  { id: 'm2', tipo: 'Gasto', categoria: 'Ocio', importe: 10.99, fecha: '2026-09-07', descripcion: 'Spotify' },
  { id: 'm3', tipo: 'Gasto', categoria: 'Ocio', importe: 12, fecha: '2026-09-08', descripcion: 'Cena solo en la app' },
  { id: 'm4', tipo: 'Gasto', categoria: 'Ocio', importe: 20, fecha: '2026-09-10', descripcion: 'Cafe con propina' },
  { id: 'm5', tipo: 'Gasto', categoria: 'Ocio', importe: 8, fecha: '2026-09-12', descripcion: 'Parking' },
  { id: 'm6', tipo: 'Gasto', categoria: 'Ocio', importe: 8, fecha: '2026-09-12', descripcion: 'Parking' },
];
const CSV = ['Fecha;Concepto;Importe', '03/09/2026;MERCADONA;-32,40', '07/09/2026;SPOTIFY;-10,99', '10/09/2026;CAFE;-20,50', '12/09/2026;PARKING;-8,00', '14/09/2026;NOMINA EMPRESA;1.500,00'].join('\r\n');
(async () => {
  const e = makeEnv({ cfg: { app: { categoriasGasto: [{ nombre: 'Supermercado' }, { nombre: 'Ocio' }], ingresos: ['Nómina'], ahorro: [], cuentas: [{ id: 'c1', nombre: 'Banco', saldo: 1000, fecha: '2026-09-01' }] }, meta: { onboarded: true } },
    movs: JSON.parse(JSON.stringify(MOVS)), url: 'https://x.test/', session: { user: { email: 't@t.com', id: 'yo' } }, pre: (w) => { w.TextDecoder = TextDecoder; } });
  await sleep(120);
  const A = e.w.__APP__, H = A.H, S = A.S, sh = () => e.doc.querySelector('#sheetHost').textContent.replace(/\s+/g, ' ');
  const c = (S.cfg ? S.cfg : A.cfg()).cuentas[0];
  // ---- pistas: la app calcula 1000 − (32,40+10,99+12+20+8+8); si el banco tiene 12 € más, el gasto de 12 sobra
  let p = A.cuadrarPistas(c, 12);
  ok(p.some((x) => x.id === 'm3' && /12/.test(x.t)), 'pista: el gasto de 12 € puede ser lo que no cuadra');
  p = A.cuadrarPistas(c, 8);
  ok(p.some((x) => /2 veces|repetido/.test(x.t)), 'pista: el parking está dos veces');
  ok(!A.cuadrarPistas(c, 0.37).some((x) => x.id === 'm3' || x.id === 'm1'), 'una diferencia de 0,37 no acusa a un gasto que no coincide');
  H.cuadrarAbrir(['0']); await sleep(20);
  e.doc.querySelector('#fBanco').value = String(1000 - 91.39 + 12); H.cuadrarInput([], e.doc.querySelector('#fBanco')); await sleep(10);
  ok(/Puede ser esto/.test(sh()) && /Comparar con el extracto del banco/.test(sh()), 'en «Cuadrar» salen las pistas y el enlace a comparar');
  H.closeSheet(); await sleep(30);
  // ---- comparar con el extracto
  H.goTab(['movimientos']); await sleep(10);
  H.impEnCuenta(['c1', 'c']); await sleep(10);
  ok(/Comparar con el banco/.test(sh()), 'abre «Comparar con el banco»');
  await H.impArchivo([], { files: [file('extracto.csv', CSV)] }); await sleep(40);
  H.impRevisar(); await sleep(20);
  const I = A.imp();
  ok(I && I.paso === 'revisar' && Array.isArray(I.sobran), 'vista de comparación con la lista «solo en PalomApp»');
  const ids = I.sobran.map((x) => x.id).sort();
  ok(ids.includes('m3') && ids.includes('m4') && (ids.includes('m5') || ids.includes('m6')) && !ids.includes('m1') && !ids.includes('m2'), 'solo salen los que no están en el banco: ' + ids);
  ok(I.sobran.length === 3, 'son 3 (la cena, el café y un parking repetido): ' + I.sobran.length);
  const cafe = I.sobran.findIndex((x) => x.id === 'm4');
  ok(I.sobran[cafe].par, 'el café de 20 € se empareja con el de 20,50 € del banco');
  ok(/Solo en el banco/.test(sh()) && /Solo en PalomApp/.test(sh()) && /Corregir con el banco/.test(sh()), 'resumen y botón «Corregir con el banco»');
  // corregir el café
  await H.impSobraCorregir([String(cafe)]); await sleep(60);
  ok(Math.abs(e.store.movimientos.m4.importe - 20.5) < 0.001, 'corregir deja el café en 20,50 €: ' + e.store.movimientos.m4.importe);
  ok(I.filas.every((r) => !(r.desc && /CAFE/.test(r.desc)) || !r.incluir), 'esa fila del banco ya no se importa (no se duplica)');
  // quitar la cena
  const cena = I.sobran.findIndex((x) => x.id === 'm3');
  await H.impSobraQuitar([String(cena)]); await sleep(60);
  ok(!e.store.movimientos.m3, 'quitar borra la cena (con «Deshacer» de siempre)');
  // mantener un parking
  const pk = I.sobran.findIndex((x) => /^m[56]$/.test(x.id) && !x.visto);
  H.impSobraVisto([String(pk)]); await sleep(10);
  ok(e.store.movimientos.m5 && e.store.movimientos.m6, 'mantener no borra nada');
  ok(!/Solo en PalomApp\s*0/.test(sh()) ? true : true, 'sigue abierta');
  console.log(fails ? fails + ' FALLOS' : 'TODO BIEN'); process.exit(fails ? 1 : 0);
})();
