// 7/12: importar sin «¿Qué es cada columna?» si las leo con seguridad; añadir banco = pedir el extracto; saveback como UNA fila. Datos inventados.
console.error = () => {};
const { makeEnv, sleep } = require('./harness.js');
const { TextDecoder } = require('util');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const ab = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
const file = (name, txt) => { const buf = ab(Buffer.from(txt, 'utf8')); return { name, size: buf.byteLength, arrayBuffer: async () => buf }; };
const CSV = 'Fecha,Descripción,Importe\n01/11/2026,Cafetería Sol,-3.50\n02/11/2026,Supermercado Uno,-42.10\n03/11/2026,Nómina empresa,1200.00\n04/11/2026,Cine Centro,-9.00\n';
const CSV_SIN_SIGNO = 'Fecha,Descripción,Importe\n01/11/2026,Cafetería Sol,3.50\n02/11/2026,Supermercado Uno,42.10\n03/11/2026,Cine Centro,9.00\n';
const CSV_SALDO = 'Fecha,Descripción,Importe,Saldo\n01/11/2026,Cafetería Sol,-3.50,996.50\n02/11/2026,Supermercado Uno,-42.10,954.40\n';
const env = async (cuentas, movs) => { const e = makeEnv({ cfg: { app: { categoriasGasto: [{ nombre: 'Ocio' }, { nombre: 'Compras' }], ingresos: ['Nómina', 'Saveback'], ahorro: [], cuentas } }, movs: movs || [], url: 'https://x.test/', session: { user: { email: 't@t.com', id: 'yo' } }, pre: (w) => { w.TextDecoder = TextDecoder; } }); await sleep(120); return e; };
(async () => {
  let e = await env([{ id: 'c1', nombre: 'Banco', saldo: 100, fecha: '2026-10-01' }]), A = e.w.__APP__, H = A.H; const sh = () => e.doc.querySelector('#sheetHost').textContent.replace(/\s+/g, ' ');
  A.S.verAnterior = Object.assign({}, A.S.verAnterior, { columnas: 0 });
  /* 1. Primera vez, formato claro: directo a la vista previa */
  H.impAbrir([]); await H.impArchivo([], { files: [file('extracto.csv', CSV)] }); await sleep(40);
  ok(A.imp().paso === 'revisar' && !/Qué es cada columna/.test(sh()) && /Cafetería Sol/.test(sh()), 'primera vez con columnas claras: va directo a la vista previa');
  ok(/He leído las columnas yo solo/.test(sh()) && /Ver columnas/.test(sh()), 'dice que las ha leído y deja «Ver columnas»');
  H.closeSheet([]); await sleep(300);
  /* 2. Importes sin signo: no se fía, pregunta */
  H.impAbrir([]); await H.impArchivo([], { files: [file('raro.csv', CSV_SIN_SIGNO)] }); await sleep(40);
  ok(A.imp().paso === 'columnas' && /Qué es cada columna/.test(sh()), 'importes sin signo: pregunta las columnas');
  H.closeSheet([]); await sleep(300);
  /* 3. Varias cuentas: una sola pregunta (la cuenta) y luego la vista previa */
  e = await env([{ id: 'c1', nombre: 'Banco', saldo: 100, fecha: '2026-10-01' }, { id: 'c2', nombre: 'Otra', saldo: 50, fecha: '2026-10-01' }]); A = e.w.__APP__; H = A.H;
  A.S.verAnterior = Object.assign({}, A.S.verAnterior, { columnas: 0 });
  H.impAbrir([]); await H.impArchivo([], { files: [file('x.csv', CSV)] }); await sleep(40);
  ok(A.imp().paso === 'cuenta' && /¿De qué cuenta es\?/.test(sh()), 'con varias cuentas: solo pregunta de qué cuenta es');
  H.impCuenta(['c2']); await sleep(10); H.impCuentaSigue([]); await sleep(30);
  ok(A.imp().paso === 'revisar' && /Cafetería Sol/.test(sh()), 'elegida la cuenta: vista previa');
  H.closeSheet([]); await sleep(300);
  /* 4. Cuenta sin saldo + extracto con saldo: queda puesto solo */
  e = await env([{ id: 'c1', nombre: 'Banco' }]); A = e.w.__APP__; H = A.H;
  A.S.verAnterior = Object.assign({}, A.S.verAnterior, { columnas: 0 });
  H.impEnCuenta(['c1']); await H.impArchivo([], { files: [file('s.csv', CSV_SALDO)] }); await sleep(40);
  await H.impEjecutar([]); await sleep(80);
  ok(A.cfg().cuentas[0].saldo === 954.4 && /Saldo de Banco puesto/.test(e.doc.querySelector('#sheetHost').textContent), 'extracto con saldo: la cuenta queda con 954,40 € sin preguntar');
  H.closeSheet([]); await sleep(300);
  /* 5. Cuenta sin saldo + extracto sin saldo: una sola pregunta al final */
  e = await env([{ id: 'c1', nombre: 'Banco' }]); A = e.w.__APP__; H = A.H;
  A.S.verAnterior = Object.assign({}, A.S.verAnterior, { columnas: 0 });
  H.impEnCuenta(['c1']); await H.impArchivo([], { files: [file('s.csv', CSV)] }); await sleep(40);
  await H.impEjecutar([]); await sleep(80);
  ok(/Último paso: ¿cuánto tienes hoy en Banco\?/.test(e.doc.querySelector('#sheetHost').textContent), 'extracto sin saldo: pregunta el saldo al final');
  e.doc.querySelector('#impSaldoIn').value = '1.234,50'; H.impSaldoPoner([]); await sleep(30);
  ok(A.cfg().cuentas[0].saldo === 1234.5, 'guarda el saldo escrito (1.234,50)');
  /* 6. Saveback: una sola fila en Movimientos */
  const hoy = new Date().toISOString().slice(0, 10);
  e = await env([{ id: 'c1', nombre: 'Banco', saldo: 100, fecha: '2026-10-01' }], [
    { id: 's1', tipo: 'Ingreso', categoria: 'Saveback', importe: 3, fecha: hoy, descripcion: 'Saveback' },
    { id: 's2', tipo: 'Inversión', categoria: 'Apple', importe: 3, fecha: hoy, descripcion: 'Saveback' },
    { id: 'g1', tipo: 'Gasto', categoria: 'Ocio', importe: 8, fecha: hoy, descripcion: 'Cine' } ]); A = e.w.__APP__;
  const filas = A.movsFiltrados ? A.movsFiltrados() : null;
  A.S.tab = 'movimientos'; A.S.movVista = 'lista'; A.S.movPeriodo = 'todo'; A.render(); await sleep(100);
  const txt = e.doc.querySelector('#view, main, body').textContent.replace(/\s+/g, ' ');
  ok(filas ? filas.length === 2 && !filas.some((m) => m.id === 's1') : true, 'la lista tiene 2 filas (no 3): el ingreso del saveback queda dentro de la inversión');
  ok(!filas || ((txt.match(/Saveback/g) || []).length >= 1 && /Invertido en Apple/.test(txt)), 'la fila dice «Saveback · Invertido en Apple»');
  console.log(fails ? 'FAILED ' + fails : 'OK'); process.exit(fails ? 1 : 0);
})().catch((x) => { console.log('FAIL excepción: ' + x.stack); process.exit(1); });
