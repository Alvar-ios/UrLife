// 4/12/2026 · docs/62 B7 (IA): solo el nombre limpio sale a la función; la respuesta se recuerda y sale como sugerencia.
console.error = () => {};
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const e = makeEnv({ cfg: { app: { nombre: 'Lucía' }, meta: { onboarded: true } }, movs: [] });
  await sleep(150);
  const A = e.w.__APP__, w = e.w; const llamadas = [];
  w.SUPABASE_CONFIG = { url: 'https://x.supabase.co', anonKey: 'k' };
  w.Auth = Object.assign({}, w.Auth, { getSession: async () => ({ access_token: 't' }) });
  w.fetch = async (url, o) => { llamadas.push({ url, body: JSON.parse(o.body) }); return { ok: true, json: async () => ({ res: JSON.parse(o.body).comercios.map((c) => (/zorro/.test(c) ? 'Ocio' : '')) }) }; };
  ok(A.miaClave('COMPRA TARJ. 4512 Bar El Zorro 28220 MADRID') === 'bar el zorro 28220 madrid'.replace(' 28220', ''), 'la clave quita números y palabras vacías: «' + A.miaClave('COMPRA TARJ. 4512 Bar El Zorro 28220 MADRID') + '»');
  ok(A.miaClave('Bizum a María López') === '' && A.miaClave('Transferencia de Juan') === '', 'Bizum y transferencias no salen nunca');
  ok(A.miaCategoria('Bar El Zorro', 'Gasto') === '', 'antes de preguntar, nada');
  const n = await A.miaPedir(['Bar El Zorro 4512', 'Bizum Pepe', 'Tienda Rara 7']);
  ok(n === 1 && llamadas.length === 1, 'una sola llamada con lo que no se sabe (' + llamadas.length + ')');
  ok(JSON.stringify(llamadas[0].body) === JSON.stringify({ comercios: ['bar el zorro', 'tienda rara'] }), 'solo se manda el nombre limpio: ' + JSON.stringify(llamadas[0].body));
  ok(A.miaCategoria('BAR EL ZORRO 99', 'Gasto') === 'Ocio' && A.sugerirCategoria('Bar El Zorro', 'Gasto') === 'Ocio', 'la respuesta se recuerda y sale como sugerencia');
  await A.miaPedir(['Bar El Zorro', 'Tienda Rara']);
  ok(llamadas.length === 1, 'lo ya sabido o ya preguntado no se vuelve a preguntar');
  ok(A.miaClave('Pago ES1234567890 farmacia') === '' && A.miaClave('Cobro ref a1b2c3 tienda') === '', 'IBAN y referencias con letras y números no salen');
  A.saveConfig && 0; await e.w.__APP__.H.marcasIAToggle([]); await sleep(30);
  const antes = llamadas.length; await A.miaPedir(['Otro Sitio Nuevo']);
  ok(llamadas.length === antes && A.cfg().marcasIA === false, 'con el ajuste apagado no se manda nada');
  console.log(fails ? 'FALLOS: ' + fails : 'Todo bien'); process.exit(fails ? 1 : 0);
})();
