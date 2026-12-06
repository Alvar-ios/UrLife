// 7/12: flujo «Cuadrar» nuevo: ficha con dos tarjetas, saldo del banco → revisión sencilla (encuentra y arregla) o con extracto, atrás y salir con confirmación. Datos inventados.
console.error = () => {};
const { makeEnv, sleep } = require('./harness.js');
const { TextDecoder } = require('util');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const dia = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const ab = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
const file = (name, txt) => { const buf = ab(Buffer.from(txt, 'utf8')); return { name, size: buf.byteLength, arrayBuffer: async () => buf }; };
const CUENTAS = [{ id: 'c1', nombre: 'Banco', saldo: 1000, fecha: dia(-20) }, { id: 'c2', nombre: 'Otra', saldo: 300, fecha: dia(-20) }, { id: 'c3', nombre: 'Nueva' }];
const MOVS = [
  { id: 'm1', tipo: 'Gasto', categoria: 'Ocio', importe: 8, fecha: dia(-5), descripcion: 'Cine', cuentaId: 'c1' },
  { id: 'm2', tipo: 'Gasto', categoria: 'Ocio', importe: 8, fecha: dia(-5), descripcion: 'Cine', cuentaId: 'c1' },
  { id: 'm3', tipo: 'Gasto', categoria: 'Compras', importe: 40, fecha: dia(-8), descripcion: 'Super', cuentaId: 'c1' },
  { id: 'm4', tipo: 'Gasto', categoria: 'Compras', importe: 25, fecha: dia(-3), descripcion: 'Farmacia', cuentaId: 'c2' },
];
const env = async () => { const e = makeEnv({ cfg: { app: { categoriasGasto: [{ nombre: 'Ocio' }, { nombre: 'Compras' }], ingresos: ['Nómina'], ahorro: [], cuentas: JSON.parse(JSON.stringify(CUENTAS)) }, meta: { onboarded: true } },
  movs: JSON.parse(JSON.stringify(MOVS)), url: 'https://x.test/', session: { user: { email: 't@t.com', id: 'yo' } }, pre: (w) => { w.TextDecoder = TextDecoder; } }); await sleep(120); return e; };
const sinc = (e) => { const A = e.w.__APP__, raw = Object.entries(e.store.movimientos).map(([id, v]) => Object.assign({ id }, v)); A.S._movsRaw = raw; A.S.movimientos = raw.filter((m) => m.tipo !== 'Traspaso'); };
(async () => {
  let e = await env(), A = e.w.__APP__, H = A.H; const sh = () => e.doc.querySelector('#sheetHost').textContent.replace(/\s+/g, ' ');
  const escribir = (v) => { const el = e.doc.querySelector('#fBanco'); el.value = v; el.dispatchEvent(new e.w.Event('input', { bubbles: true })); };
  /* 1. Ficha */
  H.cuentaVer(['c1']); await sleep(15);
  ok(/Saldo real/.test(sh()) && !/lo que dice tu banco/.test(sh()) && !/Corriente/.test(sh()) && /944,00/.test(sh()), 'ficha: tarjeta «Saldo real» con 944,00 € y sin los textos de antes');
  ok(/Cuadrar/.test(sh()) && !/Importar extracto en esta cuenta/.test(sh()) && !/Comparar con el extracto/.test(sh()), 'un solo botón «Cuadrar» (sin los enlaces de importar y comparar)');
  H.cuentaVer(['c3']); await sleep(15);
  ok(/Añadir tu banco/.test(sh()), 'cuenta sin saldo: «Añadir tu banco»');
  H.cuadrarAbrir([2, 'c3']); await sleep(15);
  ok(/Pásame el extracto/.test(sh()) && /Subir el extracto/.test(sh()) && !/Cuánto tienes hoy/.test(sh()), 'cuenta nueva: pide solo el extracto');
  H.cuadrarManual([]); await sleep(10);
  ok(/¿Cuánto tienes hoy en esta cuenta\?/.test(sh()) && /Guardar/.test(sh()), 'sin extracto: escribe el saldo a mano');
  escribir('1.250,50'); H.cuadrarNuevoOk(['']); await sleep(20);
  ok(A.cfg().cuentas[2].saldo === 1250.5 && A.cfg().cuentas[2].fecha, 'guarda el saldo de partida (1.250,50 → 1250,5)');
  /* 2. Cuadrar → saldo del banco → opciones */
  H.cuentaVer(['c1']); await sleep(10); H.cuadrarAbrir([0, 'c1']); await sleep(15);
  ok(/¿Qué saldo pone tu banco hoy\?/.test(sh()) && !/Revisión sencilla/.test(sh()), 'primero pide el saldo del banco');
  escribir('944'); await sleep(5);
  ok(/Cuadra/.test(sh()) && /Listo/.test(sh()) && !/Revisión sencilla/.test(sh()), 'si coincide: «Cuadra» y «Listo»');
  escribir('952'); await sleep(5);
  ok(/Diferencia/.test(sh()) && /\+8,00/.test(sh()) && /Revisión sencilla/.test(sh()) && /Con extracto/.test(sh()), 'si no: diferencia +8,00 y las dos opciones');
  /* 3. Revisión sencilla: repetido */
  H.cuadrarIr(['sencilla']); await sleep(15);
  ok(/He encontrado esto/.test(sh()) && /2 veces el mismo día/.test(sh()) && /Quitarlo/.test(sh()), 'encuentra el cine repetido y propone quitarlo');
  /* atrás y salir */
  e.w.__atras(); await sleep(15);
  ok(/¿Qué saldo pone tu banco hoy\?/.test(sh()) && e.doc.querySelector('#fBanco').value === '952', 'atrás vuelve al paso del saldo y conserva lo escrito');
  H.cuadrarIr(['sencilla']); await sleep(10);
  H.closeSheet([]); await sleep(10);
  ok(!!e.doc.querySelector('#popupBackdrop') && /¿Salir de cuadrar\?/.test(e.doc.body.textContent) && !!e.doc.querySelector('#sheetBackdrop'), 'cerrar a medias pregunta antes');
  H.popupCerrar([]); await sleep(10);
  ok(/He encontrado esto/.test(sh()), '«Seguir» deja la revisión como estaba');
  await H.cuadrarArreglar([A.S && 0]); await sleep(40);
  ok(Object.keys(e.store.movimientos).filter((k) => /^m[12]$/.test(k)).length === 1, 'arreglar quita uno de los dos');
  ok(/¡Cuadra!/.test(sh()) && /Deshacer/.test(sh()), 'tras arreglar: «¡Cuadra!» con «Deshacer»');
  await H.cuadrarDeshacer([]); await sleep(40); sinc(e);
  ok(e.store.movimientos.m1 && e.store.movimientos.m2, 'deshacer lo devuelve');
  /* 4. Está en otra cuenta */
  e = await env(); A = e.w.__APP__; H = A.H;
  H.cuadrarAbrir([0, 'c1']); await sleep(10); escribir('919'); H.cuadrarIr(['sencilla']); await sleep(15);
  ok(/He encontrado esto/.test(sh()) && /Farmacia/.test(sh()) && /Pasarlo a esta cuenta/.test(sh()), 'un gasto de 25 € apuntado en otra cuenta: propone pasarlo');
  const k = e.w.__APP__.S; await H.cuadrarArreglar([0]); await sleep(40);
  ok(e.store.movimientos.m4.cuentaId === 'c1' && /¡Cuadra!/.test(sh()), 'lo pasa a esta cuenta y cuadra');
  H.cuadrarListo([]); await sleep(20);
  ok(A.cfg().cuentas[0].cuadre && A.cfg().cuentas[0].saldo === 919 && !e.doc.querySelector('#popupBackdrop'), '«Listo» guarda el cuadre sin preguntar');
  /* 5. No lo encuentra → con extracto */
  e = await env(); A = e.w.__APP__; H = A.H;
  H.cuadrarAbrir([0, 'c1']); await sleep(10); escribir('931,60'); H.cuadrarIr(['sencilla']); await sleep(15);
  ok(/No he encontrado el error/.test(sh()) && /Con extracto/.test(sh()), 'si no hay arreglo claro lo dice y ofrece el extracto');
  H.cuadrarIr(['extracto']); await sleep(15);
  ok(/Comparar con el banco/.test(sh()) && /Atrás/.test(sh()), 'abre el extracto con «Atrás»');
  const CSV = 'date,amount,description\n' + dia(-8) + ',-40.00,SUPER\n' + dia(-5) + ',-8.00,CINE\n' + dia(-5) + ',-8.00,CINE\n' + dia(-2) + ',-12.40,PARKING';
  await H.impArchivo([], { files: [file('ext.csv', CSV)] }); await sleep(60);
  ok(A.imp().paso === 'cmp' && e.doc.querySelector('#cmpBancoIn').value === '931,60', 'el saldo escrito pasa a la comparación');
  ok(/He encontrado el error/.test(sh()) && /PARKING/.test(sh()) && /Arreglarlo/.test(sh()), 'con el extracto encuentra el gasto que falta (parking 12,40 €)');
  H.compRevisar([A.imp().filas.find((f) => /PARKING/.test(f.desc)).id]); await sleep(10);
  e.w.__atras(); await sleep(10);
  ok(A.imp().paso === 'cmp' && !A.imp().cmpRev && /Comparación con el banco/.test(sh()), 'atrás desde «Revisar» vuelve a la comparación (no cierra)');
  await H.compSolo([A.imp().filas.find((f) => /PARKING/.test(f.desc)) ? 'a:' + A.imp().filas.find((f) => /PARKING/.test(f.desc)).id : '']); await sleep(120);
  ok(Object.values(e.store.movimientos).some((m) => /PARKING/.test(m.descripcion || '')) && /Comprobar el saldo/.test(sh()), 'añade solo ese y ofrece comprobar el saldo');
  H.cmpAtras([]); await sleep(15);
  ok(/¿Qué saldo pone tu banco hoy\?/.test(sh()) && /Cuadra/.test(sh()), 'al volver al saldo: «Cuadra»');
  console.log(fails ? fails + ' FALLOS' : 'TODO BIEN'); process.exit(fails ? 1 : 0);
})();
