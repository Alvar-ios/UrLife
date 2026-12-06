// 7/12: «Comparar con el banco» sencillo: el archivo se reconoce solo (formato Trade Republic y otros), resultado con añadir / quitar / corregir, aplicar y deshacer. Datos inventados.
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
// cabeceras reales de Trade Republic (con la hora en UTC en «datetime» y el día en «date»)
const TR = ['datetime,date,account_type,category,type,asset_class,name,symbol,shares,price,amount,fee,tax,currency,original_amount,original_currency,fx_rate,description,transaction_id,counterparty_name,counterparty_iban,payment_reference,mcc_code',
  '2026-09-03T08:10:00.100Z,2026-09-03,DEFAULT,CASH,CARD_TRANSACTION,,,,,,-32.400000,,,EUR,,,,MERCADONA,t1,,,,5411',
  '2026-09-07T09:00:00.100Z,2026-09-07,DEFAULT,CASH,CARD_TRANSACTION,,,,,,-10.990000,,,EUR,,,,SPOTIFY,t2,,,,5815',
  '2026-09-10T22:39:45.744731Z,2026-09-11,DEFAULT,CASH,CARD_TRANSACTION,,,,,,-20.500000,,,EUR,,,,CAFE,t3,,,,5814',
  '2026-09-12T10:00:00.100Z,2026-09-12,DEFAULT,CASH,CARD_TRANSACTION,,,,,,-8.000000,,,EUR,,,,PARKING,t4,,,,7523',
  '2026-09-14T10:00:00.100Z,2026-09-14,DEFAULT,CASH,TRANSFER_INBOUND,,,,,,1500.000000,,,EUR,,,,NOMINA EMPRESA,t5,,,,'].join('\n');
(async () => {
  const e = makeEnv({ cfg: { app: { categoriasGasto: [{ nombre: 'Supermercado' }, { nombre: 'Ocio' }], ingresos: ['Nómina'], ahorro: [], cuentas: [{ id: 'c1', nombre: 'Banco', saldo: 1000, fecha: '2026-09-01' }] }, meta: { onboarded: true } },
    movs: JSON.parse(JSON.stringify(MOVS)), url: 'https://x.test/', session: { user: { email: 't@t.com', id: 'yo' } }, pre: (w) => { w.TextDecoder = TextDecoder; } });
  await sleep(120);
  const A = e.w.__APP__, H = A.H, sh = () => e.doc.querySelector('#sheetHost').textContent.replace(/\s+/g, ' ');
  H.goTab(['movimientos']); await sleep(10);
  H.impEnCuenta(['c1', 'c']); await sleep(10);
  ok(/Comparar con el banco/.test(sh()), 'abre «Comparar con el banco»');
  await H.impArchivo([], { files: [file('DOC-20260914-WA0026.csv', TR)] }); await sleep(60);
  let I = A.imp();
  ok(I.paso === 'cmp', 'no enseña la pantalla de columnas: va directo al resultado (paso ' + I.paso + ')');
  ok(I.map.fecha === 1 && I.map.importe === 10 && I.map.desc === 17, 'lee «date» (no «datetime»), «amount» y «description»: ' + JSON.stringify(I.map));
  ok(I.map.cat == null && I.map.tipo == null, 'ignora la «categoría» y el «tipo» del banco (CASH, DEFAULT)');
  ok(/Para que coincida con tu banco/.test(sh()) && /por añadir/.test(sh()) && /por quitar/.test(sh()) && /por corregir/.test(sh()), 'veredicto con los tres tipos de cambio');
  ok(/Añadir \(1\)/.test(sh()) && /Quitar \(2\)/.test(sh()) && /Corregir \(1\)/.test(sh()), 'secciones: añadir la nómina, quitar cena y un parking, corregir el café: ' + sh().slice(0, 400));
  ok(/coinciden|coincide/.test(sh()) && !/ya lo tenías|se parecen/.test(sh()), 'lo que coincide va resumido y sin avisos de importación');
  ok(/Aplicar 4/.test(sh()), 'botón «Aplicar 4 cambios»');

  /* 7/12 (2): saldos arriba y en directo; «Revisar» con dos movimientos unidos en uno */
  ok(/Saldos a hoy/.test(sh()) && /Tu banco/.test(sh()) && /PalomApp/.test(sh()), 'arriba salen los dos saldos');
  H.compBanco([], { value: '1000' }); const d1 = e.doc.querySelector('#cmpDifBox').textContent;
  ok(/Diferencia|Cuadra/.test(d1), 'al escribir el saldo del banco sale la diferencia');
  const appTxt = e.doc.querySelector('#cmpApp b').textContent;
  H.compBanco([], { value: appTxt }); ok(/Cuadra/.test(e.doc.querySelector('#cmpDifBox').textContent), 'si el banco dice lo mismo que PalomApp: «Cuadra»');
  H.compBanco([], { value: '1000' }); H.compTick(['q:m3'], { checked: false }); await sleep(10);
  const app2 = e.doc.querySelector('#cmpApp b').textContent; H.compTick(['q:m3'], { checked: true }); await sleep(10);
  ok(app2 !== e.doc.querySelector('#cmpApp b').textContent && e.doc.querySelector('#cmpBancoIn').value === '1000', 'el saldo de PalomApp cambia al marcar o desmarcar y el campo conserva lo escrito');
  H.compVista(['periodo']); await sleep(10);
  ok(/Según el archivo/.test(sh()) && /Lo que se movió del/.test(sh()) && /Cuadra/.test(e.doc.querySelector('#cmpDifBox').textContent), 'vista «Solo este periodo»: lo del archivo se calcula solo y con los cambios marcados cuadra con PalomApp');
  H.compTick(['q:m3'], { checked: false }); await sleep(10);
  ok(/Diferencia/.test(e.doc.querySelector('#cmpDifBox').textContent) && /12,00/.test(e.doc.querySelector('#cmpDifBox').textContent), 'en esa vista, no quitar la cena deja 12,00 € de diferencia');
  H.compTick(['q:m3'], { checked: true }); H.compVista(['total']); await sleep(10);
  ok(/Saldos a hoy/.test(sh()) && !!e.doc.querySelector('#cmpBancoIn'), 'se puede volver a «Saldo total»');
  const e2 = makeEnv({ cfg: { app: { categoriasGasto: [{ nombre: 'Compras' }], ingresos: ['Nómina'], ahorro: [], cuentas: [{ id: 'c1', nombre: 'Banco', saldo: 500, fecha: '2026-09-01' }] }, meta: { onboarded: true } },
    movs: [{ id: 'a1', tipo: 'Gasto', categoria: 'Compras', importe: 5, fecha: '2026-09-13', descripcion: 'Pan' }, { id: 'a2', tipo: 'Gasto', categoria: 'Compras', importe: 7, fecha: '2026-09-14', descripcion: 'Fruta' }, { id: 'a3', tipo: 'Gasto', categoria: 'Compras', importe: 3, fecha: '2026-09-25', descripcion: 'Lejos' }],
    url: 'https://x.test/', session: { user: { email: 't@t.com', id: 'yo' } }, pre: (w) => { w.TextDecoder = TextDecoder; } });
  await sleep(120); const A2 = e2.w.__APP__, H2 = A2.H, sh2 = () => e2.doc.querySelector('#sheetHost').textContent.replace(/\s+/g, ' ');
  H2.goTab(['movimientos']); await sleep(10); H2.impEnCuenta(['c1', 'c']); await sleep(10);
  const CSV2 = TR.split('\n')[0] + '\n2026-09-13T10:00:00.100Z,2026-09-13,DEFAULT,CASH,CARD_TRANSACTION,,,,,,-12.000000,,,EUR,,,,TIENDA DEL BARRIO,u1,,,,5411';
  await H2.impArchivo([], { files: [file('x.csv', CSV2)] }); await sleep(60);
  ok(/Añadir \(1\)/.test(sh2()) && /Revisar/.test(sh2()), 'una fila del banco por añadir con botón «Revisar»');
  const rid = A2.imp().filas.find((f) => f.id).id;
  H2.compRevisar([rid]); await sleep(10);
  ok(/Revisar este movimiento/.test(sh2()) && /Pan/.test(sh2()) && /Fruta/.test(sh2()) && !/Lejos/.test(sh2()), 'el popup enseña los de fechas cercanas (y no el lejano)');
  H2.compRevTick(['a1'], { checked: true }); H2.compRevTick(['a2'], { checked: true }); await sleep(10);
  ok(/5,00 \+ 7,00 = 12,00/.test(sh2()), 'suma los dos movimientos unidos: 5 + 7 = 12');
  H2.compRevUsar([]); await sleep(10);
  ok(/Todo coincide/.test(sh2()) && !/Añadir/.test(sh2()), 'al vincularlos no hay nada por añadir ni por quitar');
  H2.compRevisar([rid]); await sleep(10); H2.compRevTick(['a2'], { checked: false }); await sleep(10);
  ok(/Suman 5,00/.test(sh2()), 'con solo uno avisa de que no suma lo mismo');
  H2.compRevUsar([]); await sleep(10);
  ok(/Corregir \(1\)/.test(sh2()) && !/Quitar/.test(sh2()) && /Aplicar 1/.test(sh2()), 'un solo movimiento distinto se corrige al importe del banco');
  await H2.compAplicar(); await sleep(150);
  const st3 = e2.store.movimientos;
  ok(Math.abs(st3.a1.importe - 12) < 0.001 && st3.a1.fecha === '2026-09-13' && st3.a2 && st3.a3, 'corregido a 12 € y no toca los demás');
  // desmarcar quitar la cena
  H.compTick(['q:m3'], { checked: false }); await sleep(10);
  ok(/Aplicar 3/.test(sh()), 'al desmarcar uno queda «Aplicar 3 cambios»');
  H.compTick(['q:m3'], { checked: true }); await sleep(10);
  await H.compAplicar(); await sleep(150);
  const st = e.store.movimientos;
  ok(Math.abs(st.m4.importe - 20.5) < 0.001 && st.m4.fecha === '2026-09-11', 'corregido el café: 20,50 € y fecha del banco');
  ok(!st.m3 && !(st.m5 && st.m6), 'quitados la cena y el parking repetido');
  const nom = Object.values(st).find((m) => /NOMINA/.test(m.descripcion || ''));
  ok(nom && nom.tipo === 'Ingreso' && nom.importe === 1500, 'añadida la nómina como ingreso');
  ok(A.imp().paso === 'hecho' && /¡Hecho!/.test(sh()) && /Deshacer todo/.test(sh()), 'pantalla final con «Deshacer todo»');
  { const raw = Object.entries(e.store.movimientos).map(([id, v]) => Object.assign({ id }, v)); A.S._movsRaw = raw; A.S.movimientos = raw; } // en la app lo hace el aviso en tiempo real
  await H.compDeshacer(); await sleep(150);
  const st2 = e.store.movimientos; ok(st2.m3 && st2.m3.importe === 12 && Math.abs(st2.m4.importe - 20) < 0.001 && st2.m4.fecha === '2026-09-10' && !Object.values(st2).some((m) => /NOMINA/.test(m.descripcion || '')), 'deshacer devuelve todo a como estaba');
  // un archivo que no se reconoce: pantalla simple
  H.goTab(['movimientos']); await sleep(10); H.impEnCuenta(['c1', 'c']); await sleep(10);
  await H.impArchivo([], { files: [file('raro.csv', 'a;b;c\nx;y;z\nx;y;z')] }); await sleep(40);
  ok(A.imp().paso === 'columnas' && /No reconozco este archivo/.test(sh()) && !/Más detalle|Categoría/.test(sh()), 'si no lo reconoce: pantalla simple, solo fecha, importe y descripción');
  console.log(fails ? fails + ' FALLOS' : 'TODO BIEN'); process.exit(fails ? 1 : 0);
})();
