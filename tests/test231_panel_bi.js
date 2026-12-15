// 29/11/2026 · fase38/panel-bi. El panel de datos (panel.html) estilo BI: Vistazo + App, Web, Blog, Redes, Tiendas y Sistema.
// Se carga en jsdom (sin red): con datos de demostración (?demo) y con un Supabase falso (sin cifras de fuera).
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const panel = fs.readFileSync(path.join(__dirname, '..', 'panel.html'), 'utf8');
const script = panel.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
const PAGS = ['vistazo', 'app', 'web', 'blog', 'buscadores', 'redes', 'tiendas', 'sistema'];
function entorno(url, rpc, manual) {
  const dom = new JSDOM('<main id="app"></main>', { url, runScripts: 'outside-only', pretendToBeVisual: true }), w = dom.window;
  const guardados = [];
  w.SUPABASE_CONFIG = { url: 'https://ejemplo.supabase.co', anonKey: 'publica' };
  w.supabase = { createClient: () => ({ auth: { getSession: async () => ({ data: { session: { user: { id: 'u' } } } }), signInWithPassword: async () => ({}), signOut: async () => ({}) },
    rpc: async (n, a) => (typeof rpc === 'function' ? rpc(n, a) : rpc), from: (t) => ({ select: () => ({ order: () => ({ limit: async () => ({ data: t === 'kpis_manual' ? manual || [] : [] }) }) }), upsert: async (f) => { guardados.push(f); return {}; } }) }) };
  w.eval(script); w.__guardados = guardados; return w;
}
const texto = (w) => w.document.body.textContent;
(async () => {
  /* ---------- A. modo demo: todas las páginas se dibujan y van marcadas ---------- */
  let w = entorno('https://palomapp.es/panel.html?demo'); await sleep(50);
  ok(/MODO DEMO/.test(texto(w)) && /No son cifras reales/.test(texto(w)), 'A · el modo demo dice que los datos son inventados');
  for (const p of PAGS) {
    w.__panel.ir(p); await sleep(5);
    const t = texto(w);
    ok(!/No se pudo dibujar|NaN|undefined|Infinity/.test(t), 'A · ' + p + ': se dibuja sin errores ni «NaN»/«undefined»');
  }
  w.__panel.ir('vistazo');
  ok(w.document.querySelectorAll('.kpi').length === 8, 'A · Vistazo: 8 cifras clave');
  ok(w.document.querySelector('.salud') && w.document.querySelector('.embudo') && w.document.querySelector('.cohort') && w.document.querySelector('.tabla'), 'A · Vistazo: salud, embudo, retención y canales');
  ok(w.document.querySelectorAll('.delta').length >= 6, 'A · comparación con el periodo anterior en las cifras');
  ok(w.document.querySelectorAll('.nav button[data-pag]').length === 8 && w.document.querySelectorAll('.tabs-m button[data-pag]').length === 8, 'A · 8 páginas en la barra lateral y en las pestañas del móvil');
  w.__panel.ir('app');
  ok(/Retención por cohortes/i.test(texto(w)) && /Qué usan/.test(texto(w)) && /Juntos/.test(texto(w)), 'A · App: retención, funciones y Juntos');
  ok(/Android, iPhone y web/.test(texto(w)) && !/Todavía no se mide/.test(texto(w)) && w.document.querySelectorAll('.barras').length >= 3, 'A · App (demo): Android/iPhone/web con barras y «Un aparato / Varios»');
  w.__panel.ir('buscadores');
  ok(/Clics desde buscadores/.test(texto(w)) && /Posición media en Google/.test(texto(w)) && /Páginas que más clics traen/.test(texto(w)) && /Qué buscan/.test(texto(w)), 'A · Buscadores (demo): clics, posición, páginas y búsquedas');
  // periodo
  w.document.querySelector('[data-per="90d"]').click(); await sleep(20);
  ok(w.__panel.ST.per === '90d' && /frente a los 90 días anteriores/.test(texto(w)), 'A · cambiar el periodo a 90 días');
  // tema
  const tema0 = w.document.documentElement.dataset.theme; w.document.querySelector('#tema').click();
  ok(tema0 === 'dark' && w.document.documentElement.dataset.theme === 'light', 'A · oscuro de serie y se cambia a claro');
  // hoja de apuntar en demo: no guarda
  w.document.querySelector('#apuntar').click(); await sleep(40);
  w.document.querySelector('#hV').value = '12'; w.document.querySelector('#hG').click(); await sleep(10);
  ok(/no se guarda/i.test(w.document.querySelector('#hM').textContent) && !w.__guardados.length, 'A · en demo «Apuntar» no guarda nada');

  /* ---------- B. utilidades ---------- */
  const P = w.__panel;
  ok(P.fmtTxt(4134) === '4.134' && P.fmtTxt(1234567) === '1.234.567' && P.fmtTxt(12.5, ' %') === '12,5 %' && P.fmtTxt('<5') === '<5' && P.fmtTxt(null) === '—', 'B · cifras con punto de miles, coma decimal, «<5» y «—»');
  const c = P.leerCsv('fecha,fuente,dato,valor\n2026-11-23,web,visitas,812\n2026-11-23;Web;Pág Inicio;420,5\nmal,web,x,1\n2026-11-23,web,visitas,900');
  ok(c.filas.length === 2 && c.malas === 1, 'B · CSV: cabecera fuera, línea rota descartada, repetida = la última');
  ok(c.filas.some((f) => f.clave === 'visitas' && f.valor === 900) && c.filas.some((f) => f.fuente === 'web' && f.clave === 'pag_inicio' && f.valor === 420.5), 'B · CSV: con punto y coma, decimales con coma y nombres limpiados');

  /* ---------- C. con Supabase: sin cifras de fuera = estados vacíos, nunca cifras inventadas ---------- */
  const R = { periodo: { calculado: '2026-11-29T08:00:00Z' },
    producto: { altas: 12, apuntan_en_24h: { pct: 50, base: 12 }, grupo_en_7_dias: { pct: 25, base: 12 }, activas: { mes: 30, semana: 20, ultimo_dia: '<5', dia_entre_mes_pct: 12 },
      retencion_por_semana_de_alta: [{ semana: '2026-11-16', altas: 6, ret_7d_pct: 33, ret_30d_pct: null }], grupos: { creados: 3, abiertos: 5, activos_periodo: 2, activos_7_dias: 2 },
      personas_por_grupo: { media: 2.4 }, herramientas_configuradas_hoy: { metas: 8 }, herramientas_usadas_en_periodo: { tickets: '<5' } },
    marketing: { invitaciones: { creadas: 6, usadas_de_esas: 3, usadas_pct: 50 }, enlaces_sin_cuenta: { creados: 1, usados: 0 }, altas_por_invitacion: 5, altas_directas: 7,
      crecimiento_semanal: [{ semana: '2026-11-09', altas: 5, cuentas_al_acabar: 40, activas: 25 }, { semana: '2026-11-16', altas: 4, cuentas_al_acabar: 44, activas: 27 }, { semana: '2026-11-23', altas: 3, cuentas_al_acabar: 47, activas: 30 }] },
    datos_seguridad: { base_de_datos_mb: 60, usuarios_auth: { cuentas_vivas: 47, entraron_30_dias: 30 }, cuentas_borradas: { en_periodo: 0, total: 1 }, coste_mes: { total_usd: 1.2, tickets_usd: 1, supabase_usd: 0, apuntado_a_mano_usd: 0.2, por_activa_usd: 0.04 }, tickets_por_modelo: {}, filas_por_tabla: {} },
    calidad: { tickets_fallidos: 0, tickets_fallidos_pct: 0, tareas_programadas: {} }, a_mano: {} };
  w = entorno('https://palomapp.es/panel.html', { data: R }, []); await sleep(60);
  ok(!/MODO DEMO/.test(texto(w)) && /Activas al mes/.test(texto(w)), 'C · con datos reales no sale el aviso de demo');
  const kv = [...w.document.querySelectorAll('.kpi')].find((k) => /Páginas vistas \(web\)/.test(k.textContent));
  ok(kv && /—/.test(kv.querySelector('.v').textContent) && !kv.querySelector('.delta'), 'C · Páginas vistas (web) sin datos: «—» y sin comparación');
  for (const p of ['web', 'blog', 'redes', 'tiendas']) { w.__panel.ir(p);
    ok(/aún no tiene|aún no tienen/.test(texto(w)) && w.document.querySelector('[data-apuntar]') && !w.document.querySelector('.kpi'), 'C · ' + p + ': estado vacío con «Apuntar a mano», sin cifras'); }
  w.__panel.ir('app');
  ok(/<5/.test(texto(w)), 'C · «<5» se respeta');
  ok(/Todavía no se mide/.test(texto(w)) && w.__panel.ST.PLAT === null, 'C · sin la función kpis_plataformas (hoy): «Todavía no se mide», sin cifras inventadas');
  // la función propuesta llega con cifras y «<5»: se dibujan; una respuesta rara (sin forma) se ignora
  const plat = { periodo: {}, android: 7, ios: '<5', web: 12, solo_un_aparato: 14, varios_aparatos: '<5', con_dato: 18, cuentas_vivas: 47 };
  w = entorno('https://palomapp.es/panel.html', (n) => (n === 'kpis_plataformas' ? { data: plat } : { data: R }), []); await sleep(60); w.__panel.ir('app');
  ok(!/Todavía no se mide/.test(texto(w)) && /Android/.test(texto(w)) && /iPhone/.test(texto(w)) && /18 de 47 cuentas/.test(texto(w)) && /<5/.test(texto(w)), 'D · con kpis_plataformas: barras, «<5» respetado y «18 de 47 cuentas»');
  w = entorno('https://palomapp.es/panel.html', (n) => (n === 'kpis_plataformas' ? { data: { android: 'x' } } : n === 'kpis_resumen' ? { data: R } : { data: R }), []); await sleep(60); w.__panel.ir('app');
  ok(/Todavía no se mide/.test(texto(w)), 'D · una respuesta sin la forma esperada se ignora');
  w = entorno('https://palomapp.es/panel.html', (n) => (n === 'kpis_plataformas' ? { error: { message: 'function public.kpis_plataformas does not exist' } } : { data: R }), []); await sleep(60); w.__panel.ir('app');
  ok(/Todavía no se mide/.test(texto(w)) && /Activas al mes/.test(texto(w)), 'D · si la función no existe, el resto del panel funciona igual');
  // con una cifra de fuera apuntada, la página se enciende
  const hoy = new Date(); const f = (d) => { const z = new Date(hoy); z.setDate(z.getDate() - d); return z.toISOString().slice(0, 10); };
  w = entorno('https://palomapp.es/panel.html', { data: R }, [{ fecha: f(40), fuente: 'instagram', clave: 'seguidores', valor: 100 }, { fecha: f(3), fuente: 'instagram', clave: 'seguidores', valor: 130 },
    { fecha: f(5), fuente: 'web', clave: 'paginas_vistas', valor: 200 }, { fecha: f(12), fuente: 'web', clave: 'paginas_vistas', valor: 300 }, { fecha: f(45), fuente: 'web', clave: 'paginas_vistas', valor: 250 }]); await sleep(60);
  ok(w.__panel.ST.MAN.length === 5, 'C · lee kpis_manual');
  const kv2 = [...w.document.querySelectorAll('.kpi')].find((k) => /Páginas vistas \(web\)/.test(k.textContent));
  ok(kv2 && /500/.test(kv2.textContent) && /\+100 %/.test(kv2.textContent), 'C · páginas vistas = suma del periodo (500) frente a las 250 de antes (+100 %)');
  const ks = [...w.document.querySelectorAll('.kpi')].find((k) => /Seguidores en redes/.test(k.textContent));
  ok(ks && /130/.test(ks.textContent) && /\+30 %/.test(ks.textContent), 'C · seguidores = la última cifra (130) frente a la de antes (100)');
  // YouTube: visualizaciones = lo ganado en el periodo (total que crece), no la suma de totales
  const wy = entorno('https://palomapp.es/panel.html', { data: R }, [{ fecha: f(40), fuente: 'youtube', clave: 'visualizaciones', valor: 1000 }, { fecha: f(10), fuente: 'youtube', clave: 'visualizaciones', valor: 1400 }, { fecha: f(3), fuente: 'youtube', clave: 'visualizaciones', valor: 1500 }]); await sleep(60);
  ok(wy.__panel.man('youtube', 'visualizaciones', f(29), f(0)) === 500, 'C · YouTube: visualizaciones = lo ganado en el periodo (1500 − 1000 = 500), no la suma de totales');
  // Usuarios únicos: la última ventana guardada (7 o 30 días); en 90 días no hay cifra
  const wu = entorno('https://palomapp.es/panel.html', { data: R }, [{ fecha: f(0), fuente: 'web', clave: 'usuarios_30d', valor: 420 }]); await sleep(60);
  wu.__panel.ir('web'); ok(/Usuarios únicos/.test(texto(wu)) && /420/.test(texto(wu)), 'C · usuarios únicos de 30 días = la última cifra guardada');
  w.__panel.ir('redes'); ok(/Instagram/.test(texto(w)) && /YouTube, LinkedIn/.test(texto(w)), 'C · Redes: Instagram con cifras y avisa de las que faltan');
  // guardar a mano: va a kpis_manual con la clave limpia
  w.document.querySelector('#apuntar').click(); await sleep(40);
  const sel = w.document.querySelector('#hC'); sel.value = 'seguidores'; w.document.querySelector('#hV').value = '140'; w.document.querySelector('#hG').click(); await sleep(30);
  ok(w.__guardados.length === 1 && w.__guardados[0].fuente === 'instagram' && w.__guardados[0].clave === 'seguidores' && w.__guardados[0].valor === 140, 'C · «Apuntar» guarda en kpis_manual (fuente, dato, valor)');
  /* ---------- D. buscadores: la función y su tarea diaria existen y no llevan claves ---------- */
  const fn = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'functions', 'seo-datos', 'index.ts'), 'utf8');
  ok(/GSC_CLAVE/.test(fn) && /BING_WMT_KEY/.test(fn) && /x-kpis-secreto/.test(fn) && !/BEGIN PRIVATE KEY/.test(fn), 'D · seo-datos lee las claves de los secretos y pide el secreto de la llamada');
  ok(/onConflict: 'fecha,fuente,clave'/.test(fn) && /fuente: 'gsc'/.test(fn) && /fuente: 'bing'/.test(fn), 'D · seo-datos guarda en kpis_manual sin duplicar (gsc y bing)');
  ok(fs.existsSync(path.join(__dirname, '..', 'supabase', 'migrations', '2026-12-15_seo_datos_diario.sql')), 'D · la tarea diaria de seo-datos está en una migración');
  console.log(fails ? '\n' + fails + ' FALLOS' : '\nTODO OK');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
