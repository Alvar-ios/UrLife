// 14/12/2026 (seguridad, C1): el nombre de una persona va siempre DENTRO de las comillas de «title» en su cara; un nombre con código no crea atributos nuevos. Datos inventados.
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
console.error = () => {};
(async () => {
  const e = makeEnv({ cfg: { app: { nombre: 'Lucía' }, meta: { onboarded: true } } });
  await sleep(80);
  const A = e.w.__APP__, doc = e.doc;
  const malo = 'x onpointerdown=alert(1)// "><img src=x onerror=alert(2)>';
  const html = A.caraHtml ? A.caraHtml('uX', malo) : null;
  ok(typeof html === 'string', 'caraHtml está disponible para la prueba');
  const d = doc.createElement('div'); d.innerHTML = html || '';
  const el = d.firstElementChild, attrs = el ? Array.from(el.attributes).map((a) => a.name).sort() : [];
  ok(el && attrs.join(',') === 'class,style,title', 'la cara solo tiene class, style y title (tiene: ' + attrs.join(',') + ')');
  ok(el && el.getAttribute('title') === malo, 'el nombre entero queda como texto del title');
  ok(!d.querySelector('img'), 'no se cuela ninguna etiqueta');
  console.log(fails ? 'FAILED ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch((err) => { console.log(String(err && err.stack || err)); process.exit(1); });
