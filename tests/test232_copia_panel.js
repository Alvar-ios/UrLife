// 1/12/2026 · fase54/copia-panel. «Copia para enviar» del panel: un .html con las cifras de ese momento,
// navegable (periodos y pestañas) y sin conexión. Se prueba en jsdom: se genera la copia desde el panel
// (con un Supabase falso) y luego se abre esa copia SIN red.
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const panel = fs.readFileSync(path.join(__dirname, '..', 'panel.html'), 'utf8');
const script = panel.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
const PAGS = ['vistazo', 'app', 'web', 'blog', 'redes', 'tiendas', 'sistema'];

// Datos de demostración (del propio panel en ?demo) para alimentar un Supabase falso.
const demo = new JSDOM(panel.replace(/<script src="[^"]*"><\/script>/g, ''), { url: 'https://palomapp.es/panel.html?demo', runScripts: 'outside-only', pretendToBeVisual: true });
demo.window.eval(script);
const D = demo.window.__panel.ST;
const R = D.R, PLAT = D.PLAT, MAN = D.MAN;

function entorno(url, rpc, manual) {
  const dom = new JSDOM(panel.replace(/<script src="[^"]*"><\/script>/g, ''), { url, runScripts: 'outside-only', pretendToBeVisual: true }), w = dom.window;
  w.SUPABASE_CONFIG = { url: 'https://ejemplo.supabase.co', anonKey: 'clave-de-prueba' };
  w.supabase = { createClient: () => ({ auth: { getSession: async () => ({ data: { session: { user: { id: 'u' } } } }), signInWithPassword: async () => ({}), signOut: async () => ({}) },
    rpc: async (n, a) => rpc(n, a), from: (t) => ({ select: () => ({ order: () => ({ limit: async () => ({ data: t === 'kpis_manual' ? manual : [] }) }) }) }) }) };
  return w;
}
const rpcFalso = (n) => (n === 'kpis_resumen' ? { data: R } : n === 'kpis_plataformas' ? { data: PLAT } : { error: { message: 'sin datos de prueba' } });

(async () => {
  // 1) Panel normal (con sesión falsa): debe tener el botón «Copia para enviar»
  const w = entorno('https://palomapp.es/panel.html', rpcFalso, MAN);
  w.eval(script);
  await sleep(60);
  ok(!!w.document.querySelector('#copia'), '1 · el panel normal tiene el botón «Copia para enviar»');

  // 2) Generar la copia: capturamos el archivo que se descargaría
  let capturado = null;
  const B = w.Blob;
  w.Blob = function (partes, opts) { const b = new B(partes, opts); b.__texto = partes.join(''); capturado = b; return b; };
  w.URL.createObjectURL = () => 'blob:prueba';
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  w.document.querySelector('#copia').click();
  await sleep(300);
  ok(!!capturado, '2 · al pulsar, se prepara un archivo');
  const html = capturado ? capturado.__texto : '';
  ok(/^<!DOCTYPE html>/.test(html) && /window\.PANEL_COPIA=/.test(html), '2 · el archivo es un .html con los datos dentro');
  ok(!/ejemplo\.supabase\.co/.test(html) && !/<script src="[^"]*(supabase|config\.js)/.test(html), '3 · el archivo no lleva la conexión ni la clave');
  ok(html.indexOf('window.PANEL_COPIA=') < html.indexOf('</head>'), '4 · los datos van en la cabecera, antes del panel');

  // 3) Abrir la copia SIN red y sin conexión: sin cargar nada de fuera
  const { VirtualConsole } = require('jsdom'); const vc = new VirtualConsole(); vc.on('jsdomError', (e) => console.log('ERRCOPIA', e.message)); const c = new JSDOM(html, { url: 'file:///copia.html', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
  const cw = c.window;
  await sleep(120);
  const t = () => cw.document.getElementById('app').textContent; // solo lo que pinta el panel (no el código)
  ok(cw.document.documentElement.classList.contains('copia'), '5 · la copia se marca como copia');
  ok(/COPIA del/.test(t()) && /no se actualizan/.test(t()), '6 · la copia lo dice arriba: no se actualiza');
  ok(!cw.document.querySelector('#salir') && /html\.copia #recargar/.test(html), '7 · no hay «Salir» y «Volver a calcular» se oculta');
  ok(/html\.copia #copia/.test(html), '8 · el botón de copiar se oculta dentro de la copia');
    for (const p of PAGS) {
    cw.__panel.ir(p); await sleep(5);
    ok(!/No se pudo dibujar|NaN|undefined/.test(t()), '10 · copia · ' + p + ': se dibuja sin errores');
  }
  cw.__panel.ir('redes'); await sleep(5);
  ok(/No se incluyó Instagram/.test(t()), '11 · sin Instagram en vivo, la copia lo dice en vez de quedarse vacía');
  const per7 = cw.document.querySelector('[data-per="7d"]');
  if (per7) per7.click();
  await sleep(20);
  ok(cw.__panel.ST.per === '7d', '12 · se puede cambiar de periodo dentro de la copia');
  ok(!/No se pudo dibujar/.test(t()), '13 · el periodo cambiado sigue dibujándose');
  console.log(fails ? 'FALLOS: ' + fails : 'Todo bien');
  process.exit(fails ? 1 : 0);
})();
