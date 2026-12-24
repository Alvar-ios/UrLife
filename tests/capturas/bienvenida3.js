// 14/12 · Capturas de la bienvenida v3 (Chromium, no va en `npm test`). Datos inventados.
// Uso: node tests/capturas/bienvenida3.js [carpeta] [--solo=portada,trae] [--vp=390x844] [--temas=oscuro]
// Avisa si una pantalla necesita desplazarse (deben caber sin scroll a 375 × 667).
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARG = {}, LIBRES = [];
process.argv.slice(2).forEach((a) => { const m = /^--([a-z0-9-]+)(?:=(.*))?$/.exec(a); if (m) ARG[m[1]] = m[2] === undefined ? true : m[2]; else LIBRES.push(a); });
const RAIZ = path.join(__dirname, '..', '..'), SALIDA = path.resolve(LIBRES[0] || '/tmp/bv3');
const VPS = ARG.vp ? String(ARG.vp).split(',').map((x) => x.split('x').map(Number)) : [[375, 667], [390, 844]];
const TEMAS = ARG.temas ? String(ARG.temas).split(',').map((t) => (/osc/.test(t) ? 'dark' : 'light')) : ['dark', 'light'];
const IR = (paso, extra) => 'const ob=A.S.onboarding;' + (extra || '') + 'ob.paso="' + paso + '";ob._pintado=null;A.render()';
const PANT = [
  ['portada', ''],
  ['trae', IR('obj', 'ob.hist=["hola"];ob.nombre="Lucía";')],
  ['trae-elegido', IR('obj', 'ob.hist=["hola"];') + ';A.H.bvTrae(["finmes"]);A.H.bvTrae(["viaje"]);A.H.bvTrae(["ahorrar"])'],
  ['objetivo', IR('obj', 'ob.hist=["hola"];') + ';A.H.bvTrae(["finmes"]);A.H.bvTrae(["viaje"]);A.H.bvTrae(["ahorrar"]);A.H.bvSig([]);setTimeout(()=>A.H.bvObjetivo(["ahorrar"]),60)'],
  ['objetivo-todo', IR('obj', 'ob.hist=["hola"];') + ';["finmes","saber","pareja","viaje","ahorrar","deuda","invertir","organizar"].forEach((k)=>A.H.bvTrae([k]));A.H.bvSig([])'],
  ['privacidad', IR('P3', 'ob.hist=["hola","obj","O3"];ob.objs={gastos:true};')],
  ['banco', IR('G1', 'ob.hist=["hola","obj","O3","P3"];ob.objs={gastos:true};ob.bancos=["bbva"];')],
  ['saldo', 'A.S.config=Object.assign({},A.S.config,{cuentas:[{id:"c1",nombre:"BBVA",banco:"bbva",tipo:"corriente",saldo:null,fecha:"2026-12-14",principal:true}]});' + IR('G2', 'ob.hist=["hola","obj","O3","P3","G1"];ob.objs={gastos:true};ob.vals={"saldo:c1":"1234,5"};ob.tecCampo="saldo:c1";')],
  ['mes', IR('G3', 'ob.hist=["hola","obj","O3","P3","G1","G2"];ob.objs={gastos:true};')],
  ['grupo', IR('J1', 'ob.hist=["hola","obj","O3","P3"];ob.objs={juntos:true};')],
  ['grupo-crear', IR('J2', 'ob.hist=["hola","obj","O3","P3","J1"];ob.objs={juntos:true};ob.jCamino="crear";')],
  ['meta', IR('M1', 'ob.hist=["hola","obj","O3","P3"];ob.objs={metas:true};ob.metaPlant="viaje";')],
  ['meta-cifra', IR('M2', 'ob.hist=["hola","obj","O3","P3","M1"];ob.objs={metas:true};ob.metaPlant="viaje";ob.vals={meta:"1200"};ob.tecCampo="meta";')],
  ['deuda', IR('D1', 'ob.hist=["hola","obj","O3","P3"];ob.objs={deudas:true};ob.tecCampo="dq";')],
  ['tarea', IR('T1', 'ob.hist=["hola","obj","O3","P3"];ob.objs={agenda:true};')],
  ['invitacion', 'const ob=A.S.onboarding;ob.invite={token:"x",info:{valida:true,tipo:"grupo",nombre:"Piso de la calle Mayor",invita:"Ana",miembros:3}};ob.paso="I1";ob._pintado=null;A.render()'],
  ['final-lleno', 'A.S.config=Object.assign({},A.S.config,{mesInicio:1,cuentas:[{id:"c1",nombre:"BBVA",banco:"bbva",tipo:"corriente",saldo:1234.5,fecha:"2026-12-14",principal:true}],ahorro:[{id:"m1",nombre:"Viaje a Lisboa",objetivo:1200}]});' + IR('F', 'ob.hist=["hola","obj"];ob.objs={gastos:true,metas:true};ob.objetivo="ahorrar";ob.nombre="Lucía";')],
  ['final', IR('F', 'ob.hist=["hola","obj"];ob.objs={gastos:true,metas:true};ob.objetivo="ahorrar";ob.nombre="Lucía";')],
];
(async () => {
  fs.mkdirSync(SALIDA, { recursive: true });
  const b = await chromium.launch(), avisos = [];
  const lista = ARG.solo ? PANT.filter((x) => String(ARG.solo).split(',').indexOf(x[0]) >= 0) : PANT;
  for (const [w, h] of VPS) for (const tema of TEMAS) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: tema, deviceScaleFactor: 2, locale: 'es-ES' });
    await ctx.addInitScript(() => { try { localStorage.setItem('idioma', 'es'); } catch (e) { /* */ } });
    for (const [id, js] of lista) {
      const p = await ctx.newPage(); const err = [];
      p.on('pageerror', (e) => err.push(e.message));
      await p.route('**/*', (r) => {
        const u = r.request().url();
        if (/data-layer\.js$/.test(u)) return r.fulfill({ path: path.join(__dirname, 'datos-falsos.js'), contentType: 'text/javascript' });
        if (/supabase|config\.js$|auth-signup\.js$|fonts\.g/.test(u)) return r.fulfill({ body: '', contentType: /css|fonts/.test(u) ? 'text/css' : 'text/javascript' });
        return r.continue();
      });
      await p.goto('file://' + path.join(RAIZ, 'app.html') + '#bienvenida');
      await p.waitForFunction(() => window.__APP__ && document.querySelector('#app').textContent.length > 50, null, { timeout: 15000 });
      await p.waitForTimeout(500);
      if (js) await p.evaluate((code) => { const A = window.__APP__; eval(code); }, js);
      await p.waitForTimeout(1500);
      const r = await p.evaluate(() => ({ alto: document.scrollingElement.scrollHeight, vp: innerHeight, paso: (window.__APP__.S.onboarding || {}).paso, v3: !!document.querySelector('.bv3') }));
      if (r.alto > r.vp + 2) avisos.push(id + ' ' + w + 'x' + h + ' ' + tema + ': hay scroll (' + r.alto + ' > ' + r.vp + ')');
      if (!r.v3) avisos.push(id + ': no es la v3');
      err.forEach((e) => avisos.push(id + ' error: ' + e));
      await p.screenshot({ path: path.join(SALIDA, id + '-' + w + 'x' + h + '-' + (tema === 'dark' ? 'oscuro' : 'claro') + '.png') });
      await p.close();
    }
    await ctx.close();
  }
  await b.close();
  console.log(avisos.length ? avisos.join('\n') : 'Sin avisos');
})();
