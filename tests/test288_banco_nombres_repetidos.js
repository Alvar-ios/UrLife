// 15/12/2026 (vídeo de Paloma, banco conectado): nombres del banco legibles («COMPRA TARJ. 5402XXXXXXXX1234 BAR PEPE S.L. HONDARRI-GUIPUZCOA» → «Bar Pepe»)
// y lo que apuntaste a mano no se repite aunque el banco lo traiga días después y con otro nombre. Datos inventados.
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
console.error = () => {};
const iso = (n) => { const x = new Date(); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
(async () => {
  const e = makeEnv({ cfg: { app: { nombre: 'Lucía' }, meta: { onboarded: true } }, movs: [
    { id: 'aaaaaaaa-1111-4111-a111-111111111111', tipo: 'Gasto', categoria: 'Restaurantes y bares', descripcion: 'Cena con Ana', importe: 46.8, fecha: iso(-3), creadoEn: Date.now() - 3 * 864e5 },
    { id: 'aaaaaaaa-2222-4222-a222-222222222222', tipo: 'Gasto', categoria: 'Supermercado', descripcion: 'Mercadona', importe: 23.4, fecha: iso(-1), creadoEn: Date.now() - 864e5 },
    { id: 'bbbbbbbb-3333-4333-a333-333333333333', tipo: 'Gasto', categoria: 'Supermercado', descripcion: 'Mercadona', importe: 23.4, fecha: iso(0), creadoEn: Date.now(), origen: 'banco' },
  ] });
  await sleep(120);
  const A = e.w.__APP__, N = A.bkNombre;
  // 1. nombres
  ok(N('COMPRA TARJ. 5402XXXXXXXX1234 BAR PEPE S.L. HONDARRI-GUIPUZCOA') === 'Bar Pepe', 'Sabadell: «COMPRA TARJ. 5402XXXXXXXX1234 BAR PEPE S.L. HONDARRI-GUIPUZCOA» → «Bar Pepe» (' + N('COMPRA TARJ. 5402XXXXXXXX1234 BAR PEPE S.L. HONDARRI-GUIPUZCOA') + ')');
  ok(N('COMPRA TARJ. 4567XXXXXXXX9876 MERCADONA AVDA ESPANA-MAJADAHONDA') === 'Mercadona', 'la calle y la localidad del final se van (' + N('COMPRA TARJ. 4567XXXXXXXX9876 MERCADONA AVDA ESPANA-MAJADAHONDA') + ')');
  ok(N('PAGO CON TARJETA DE CREDITO SUMUP *CAFE DE LA PLAZA') === 'Cafe de la Plaza', 'sin «pago con tarjeta», sin «SUMUP *» y en minúsculas bonitas (' + N('PAGO CON TARJETA DE CREDITO SUMUP *CAFE DE LA PLAZA') + ')');
  ok(N('COMPRA TARJ. 1234 CAFETERIA SOL') === 'Cafeteria Sol', 'el formato de antes sigue igual (' + N('COMPRA TARJ. 1234 CAFETERIA SOL') + ')');
  ok(N('Amazon.es') === 'Amazon.es' && N('Coca-Cola') === 'Coca-Cola', 'lo que ya está bien no se toca');
  const d = A.bkAMov({ fecha: iso(0), importe: '12.30', signo: 'DBIT', texto: 'COMPRA TARJ. 5402XXXXXXXX1234 BAR PEPE S.L. HONDARRI-GUIPUZCOA', contraparte: '' }, '', 'Banco de Sabadell');
  ok(d.descripcion === 'Bar Pepe' && !/X{4}|\d{4}/.test(d.descripcion), 'el movimiento se apunta como «Bar Pepe»');
  // 2. emparejar con lo apuntado a mano
  const g = A.bkGemelo({ tipo: 'Gasto', importe: 46.8, fecha: iso(-1), descripcion: 'Bar Pepe' }, new Set());
  ok(g && g.descripcion === 'Cena con Ana', 'la cena apuntada a mano hace 3 días es la misma que trae el banco 2 días después con otro nombre');
  ok(!A.bkGemelo({ tipo: 'Gasto', importe: 46.8, fecha: iso(6), descripcion: 'Bar Pepe' }, new Set()), 'más de 5 días después ya no se da por el mismo');
  ok(!A.bkGemelo({ tipo: 'Gasto', importe: 46.9, fecha: iso(-1), descripcion: 'Bar Pepe' }, new Set()), 'con otro importe, no');
  ok(!A.bkGemelo({ tipo: 'Gasto', importe: 46.8, fecha: iso(-1), descripcion: 'Bar Pepe' }, new Set(['aaaaaaaa11'])), 'si ya se emparejó con otro del banco, no se usa dos veces');
  // 3. los que ya entraron repetidos
  const r = A.bkRepetidos();
  ok(r.length === 1 && r[0].banco.id.startsWith('bbbbbbbb') && r[0].tuyo.descripcion === 'Mercadona', '«Posibles repetidos»: el Mercadona del banco y el tuyo');
  console.log(fails ? '\n' + fails + ' FALLOS' : '\nTODO OK'); process.exit(fails ? 1 : 0);
})();
