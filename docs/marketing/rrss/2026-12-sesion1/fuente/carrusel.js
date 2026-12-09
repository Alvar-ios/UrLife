const { abrir } = require('./base.js'); const PREP = require('./explora7.js'); const fs = require('fs');
const CARAS = JSON.parse(fs.readFileSync('/home/claude/rrss/caras.json', 'utf8'));
const MES = (() => { const d = new Date(); d.setMonth(d.getMonth() - 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); })();
const k = (n) => '<span class="k">' + n + '</span>';
const NOTI = (top, tit, txt, ic) => `<div class="noti" style="left:240px;top:${top}px"><div class="ic">${ic || '€'}</div><div style="flex:1"><b>${tit} <i>ahora</i></b><p>${txt}</p></div></div>`;
const CTA = (tit, sub) => ({ tel: false, tit: '', libre: `<div style="position:absolute;left:0;right:0;top:300px;text-align:center"><svg viewBox="0 0 512 512" width="260" height="260"><g transform="translate(256 256) scale(.82) translate(-256 -290)"><path d="M84 238 Q112 202 172 198 Q224 196 256 246 Q288 196 340 194 Q402 194 430 214" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/><circle cx="256" cy="334" r="48" fill="#FFC93C"/></g></svg>
  <div style="font-weight:700;font-size:80px;line-height:1.03;letter-spacing:-2px;margin:40px 90px 0">${tit}</div><div style="font-size:36px;color:#c8cbe0;margin:34px 120px 0;line-height:1.3">${sub}</div>
  <div style="margin-top:80px;display:inline-block;padding:22px 44px;border-radius:40px;background:#FFC93C;color:#16205A;font-weight:700;font-size:36px">PalomApp · Tu dinero y tus planes</div></div>` });
const CARA = (n, nombre, color, regla, ej) => ({ tel: false, tit: '', libre: `<div style="position:absolute;left:70px;right:70px;top:190px">
  <div style="width:300px;height:300px;border-radius:50%;background:${color}22;color:${color};display:flex;align-items:center;justify-content:center">${CARAS['cara' + n].replace('<svg ', '<svg width="210" height="210" ')}</div>
  <div style="font-weight:700;font-size:96px;letter-spacing:-2px;margin-top:50px;color:${color}">${nombre}</div>
  <div style="font-size:44px;line-height:1.28;margin-top:26px;font-weight:600">${regla}</div>
  <div style="font-size:36px;line-height:1.3;margin-top:44px;color:#c8cbe0;background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.08);border-radius:30px;padding:30px 36px">${ej}</div></div>
  <div style="position:absolute;left:70px;right:70px;bottom:90px;display:flex;justify-content:space-between;align-items:flex-end">${[1, 2, 3, 4, 5].map((m) => { const on = m === n, col = ['', '#FF6B6B', '#FF9F43', '#A6ABC6', '#3DDC97', '#3DDC97'][m], nom = ['', 'Muy apretado', 'Apretado', 'Justo', 'Bueno', 'Muy bueno'][m];
    return '<div style="text-align:center;width:180px;opacity:' + (on ? 1 : 0.38) + '"><div style="margin:0 auto;width:' + (on ? 130 : 96) + 'px;height:' + (on ? 130 : 96) + 'px;border-radius:50%;background:' + col + (on ? '33' : '1f') + ';color:' + col + ';display:flex;align-items:center;justify-content:center;' + (on ? 'box-shadow:0 0 0 4px ' + col : '') + '">' + CARAS['cara' + m].replace('<svg ', '<svg width="' + (on ? 92 : 66) + '" height="' + (on ? 92 : 66) + '" ') + '</div><div style="font-size:24px;font-weight:600;margin-top:14px;color:' + (on ? col : '#c8cbe0') + '">' + nom + '</div></div>'; }).join('')}</div>` });
const C = {
  c1: { prep: '', slides: [
    { desliza: true, tit: '5 cosas que PalomApp hace <em>por ti</em>', txt: '(sin que te enteres)', app: 'A.S.tab="inicio";A.render()' },
    { tit: k(1) + 'Apunta lo que pagas <em>con tarjeta</em>', txt: 'Llega la notificación del banco y el gasto ya está apuntado. <span style="font-size:26px;opacity:.75">(Android · iPhone con Apple Pay)</span>', app: 'A.S.movimientos.unshift({id:"av1",tipo:"Gasto",categoria:"Restaurantes",importe:12.8,fecha:A.todayISO(),descripcion:"Bar La Esquina",origen:"aviso",creadoEn:Date.now(),metodoPago:"Tarjeta"});A.S.tab="inicio";A.render();setTimeout(()=>window.scrollTo(0,250),300)', libre: (t) => NOTI(t + 70, 'Tu banco', 'Pago con tarjeta de 12,80 € en Bar La Esquina', '€') },
    { tit: k(2) + 'Lee tus <em>tickets</em>', txt: 'Le haces una foto y saca el comercio, el total y cada artículo.', app: `window.__reducirFoto=async()=>({b64:'x',tipo:'image/jpeg'});window.__ticketsApi=()=>new Promise((r)=>setTimeout(()=>r({usados:3,limite:60,modelo:'rapido',ticket:{es_ticket:true,comercio:'Supermercado del barrio',total:23.85,categoria:'Supermercado',articulos:[{nombre:'Pan de masa madre',cantidad:1,importe:2.6},{nombre:'Tomates',cantidad:1,importe:3.15},{nombre:'Leche (6 uds)',cantidad:1,importe:5.94},{nombre:'Café molido',cantidad:1,importe:4.29},{nombre:'Yogures',cantidad:2,importe:3.18},{nombre:'Huevos',cantidad:1,importe:2.39},{nombre:'Plátanos',cantidad:1,importe:2.29}]}}),300));A.leerTicket(new Blob(['x']));setTimeout(()=>__fechasES(),900)` },
    { tit: k(3) + 'Te dice <em>en qué se va</em>', txt: 'Cada gasto en su categoría, siempre con el mismo color.', app: 'A.H.closeSheet([]);A.S.tab="movimientos";A.render();setTimeout(()=>A.H.setMovVista(["resumen"]),50)' },
    { tit: k(4) + 'Un <em>informe</em> cada mes', txt: 'Con una carita y una frase clara. Sin hojas de cálculo.', app: `A.H.infVer(['m:${MES}'])` },
    { tit: k(5) + 'Vigila tus <em>presupuestos</em>', txt: 'Ves cuáles van más justos antes de pasarte.', app: 'A.H.closeSheet([]);A.S.config.inicioWidgets=[{t:"presu"},{t:"gastos"}];A.S.tab="inicio";A.render();setTimeout(()=>window.scrollTo(0,440),200)' },
    CTA('Guárdalo para cuando empieces a <em style="font-style:normal;color:#FFC93C">ahorrar</em>', 'Apunta, entiende y decide. Todo en una app.'),
  ] },
  c2: { prep: '', slides: [
    { desliza: true, tit: 'Cómo dividir los gastos de un <em>viaje</em> sin discutir', app: 'A.S.tab="juntos";A.render()' },
    { tit: k(1) + 'Crea el <em>grupo</em> del viaje', txt: 'Metes a quien quieras, tenga la app o no.', app: 'A.H.grupoVer(["g-lisboa"])' },
    { tit: k(2) + 'Apunta cada gasto y <em>quién pagó</em>', txt: 'Se reparte solo entre los que estáis.', app: `A.H.closeSheet([]);setTimeout(()=>{A.H.compRapido(['g:g-lisboa']);setTimeout(()=>{['1','2','0'].forEach((x)=>document.querySelector('#sheetHost [data-click="tecK|'+x+'"]').click());const F=A.form();F.cat='Restaurantes';F.desc='Cena';setTimeout(()=>{const s=document.querySelector('#sheetHost .sheet'),r=document.querySelector('[data-click^="crPagador"]');if(s&&r)s.scrollTop=r.offsetTop-150;},200)},300)},300)` },
    { tit: k(3) + 'Quien no tiene la app, <em>también cuenta</em>', txt: 'Le llega por WhatsApp lo que le toca, con el detalle.', app: `document.querySelector('#sheetHost [data-click="tecK|ok"]').click()`, despues: async (c) => { const t = await c.f.evaluate(() => { const a = document.querySelector('#sheetHost a.wa-btn'); return a ? decodeURIComponent(a.getAttribute('href').split('text=')[1]).replace(/https?:\/\/\S+/, 'palomapp.es/…') : ''; }); return `<div class="burbuja" style="left:230px;top:820px"><div class="cab">Para Pablo</div><div class="msg">${t}</div></div>`; } },
    { tit: k(4) + 'La <em>gasolina</em>, calculada', txt: 'Con el precio del día en tu provincia y entre cuántos vais.', app: 'A.H.closeSheet([]);A.S.config.trayecto={prod:"goA",consumo:5.8,provincia:"28",guardados:[]};A.S.preciosCarb={prov:"28",cuando:Date.now(),datos:{goA:{precio:1.459,provincia:"28",fecha:A.todayISO()}}};A.render();setTimeout(()=>{A.H.trAbrir([]);setTimeout(()=>{A.H.trModo(["km"]);setTimeout(()=>{const el=document.querySelector("#trKm");el.value="626";A.H.trKm([],el);A.H.trPers([1]);A.H.trPers([1]);A.H.trPers([1]);},150);},250)},300)' },
    { tit: k(5) + '¿De dónde sale <em>lo que debo</em>?', txt: 'Te lo explica línea a línea.', app: 'A.H.closeSheet([]);setTimeout(()=>A.H.origenVer(["g-lisboa","u-ana"]),300)' },
    { tit: k(6) + 'Saldad <em>de una vez</em>', txt: 'Un pago por persona y listo. Y si te equivocas, «Deshacer».', app: 'A.H.closeSheet([]);setTimeout(()=>{A.H.personaVer(["u-ana"]);setTimeout(()=>A.H.saldarTodo(["u-ana"]),400)},300)' },
    CTA('Mándaselo a quien siempre dice <em style="font-style:normal;color:#FFC93C">«ya te hago un Bizum»</em>', ''),
  ] },
  c3: { prep: '', slides: [
    { desliza: true, tit: '¿Qué significa la <em>carita</em> de tu informe?', txt: 'Cada mes cerrado, PalomApp lo resume en una de 5.', app: `A.H.infVer(['m:${MES}'])` },
    CARA(5, 'Muy bueno', '#3DDC97', 'Te queda un 25 % o más de lo que entra, sin pasarte de ningún presupuesto.', 'Entran 1.600 € y te quedan 450 €.'),
    CARA(4, 'Bueno', '#3DDC97', 'Te queda entre un 10 % y un 25 %. (O más, pero te pasaste en algún presupuesto.)', 'Entran 1.600 € y te quedan 250 €.'),
    CARA(3, 'Justo', '#A6ABC6', 'Te queda menos de un 10 %. Llegas, pero sin margen.', 'Entran 1.600 € y te quedan 90 €.'),
    CARA(2, 'Apretado', '#FF9F43', 'Gastaste algo más de lo que entró: hasta un 10 % más.', 'Entran 1.600 € y gastas 1.700 €.'),
    CARA(1, 'Muy apretado', '#FF6B6B', 'Gastaste un 10 % o más por encima de lo que entró.', 'Entran 1.600 € y gastas 1.900 €.'),
    CTA('¿Cuál te ha salido <em style="font-style:normal;color:#FFC93C">este mes</em>?', 'Lo que apartas para tus metas no cuenta como gasto. La carita sale en meses cerrados con ingresos y al menos 10 apuntes.'),
  ] },
  c4: { prep: '', slides: [
    { desliza: true, tit: 'Organizarse <em>en pareja</em>: dinero y planes', app: 'A.H.personaVer(["u-ana"])' },
    { tit: k(1) + 'Los gastos de casa, <em>a medias</em>', txt: 'Apuntáis los dos y la app lleva la cuenta.', app: 'A.H.closeSheet([]);setTimeout(()=>A.H.grupoVer(["g-ana"]),300)' },
    { tit: k(2) + 'Una <em>meta</em> para los dos', txt: 'El viaje, el piso, la boda… cada uno aporta y lo veis juntos.', app: 'A.H.closeSheet([]);A.S.tab="dinero";A.S.dm3Tab="metas";A.render();setTimeout(()=>A.H.objNueva(["ahorro"]),300)' },
    { tit: k(3) + 'La <em>agenda</em>, compartida', txt: 'Planes, tareas y encargos: «te toca la compra».', app: 'A.H.closeSheet([]);A.S.tab="agenda";A.render()' },
    { tit: k(4) + 'Os enteráis <em>al momento</em>', txt: 'Cuando el otro apunta algo, te llega una notificación.', app: 'A.S.tab="juntos";A.render()', libre: (t) => NOTI(t + 70, 'Juntos', 'Ana apuntó Compra del súper · te toca 32,00 €', '<svg viewBox="0 0 512 512" width="56" height="56"><g transform="translate(256 256) scale(.82) translate(-256 -290)"><path d="M84 238 Q112 202 172 198 Q224 196 256 246 Q288 196 340 194 Q402 194 430 214" fill="none" stroke="#fff" stroke-width="30" stroke-linecap="round"/><circle cx="256" cy="334" r="56" fill="#FFC93C"/></g></svg>') },
    { tit: k(5) + 'Lo tuyo, <em>tuyo</em>. Lo común, de los dos.', txt: 'Cada uno ve sus cuentas; lo compartido, los dos.', app: 'A.S.tab="dinero";A.S.dm3Tab="cuentas";A.render()' },
    CTA('Etiqueta a <em style="font-style:normal;color:#FFC93C">tu persona</em>', 'Y empezad a apuntar juntos.'),
  ] },
};
(async () => {
  const solo = process.argv[2];
  for (const [id, car] of Object.entries(C)) {
    if (solo && solo !== id) continue;
    const dir = '/home/claude/rrss/carruseles/' + id; fs.mkdirSync(dir, { recursive: true });
    const c = await abrir({ stage: 'carrusel.html', h: 1350 });
    const espera = async (ms) => { for (let i = 0; i < ms / 50; i++) await c.paso(50); };
    await c.f.evaluate('(function(){' + PREP + '\n})()');
    for (let i = 0; i < car.slides.length; i++) {
      const s = car.slides[i];
      const r = await c.p.evaluate((o) => SL.set(o), { n: i ? i + 1 : 0, total: car.slides.length, tit: s.tit, txt: s.txt, tel: s.tel, libre: typeof s.libre === 'string' ? s.libre : '', desliza: s.desliza });
      if (s.app) { try { await c.f.evaluate('(function(){const A=window.__APP__;' + s.app + '\n})()'); } catch (e) { console.log(id, i, e.message); } }
      await espera(1600);
      let extra = typeof s.libre === 'function' ? s.libre(r.telTop) : '';
      if (s.despues) { await espera(800); extra += await s.despues(c); }
      if (extra) await c.p.evaluate((h) => { document.querySelector('#libre').innerHTML = h; }, extra);
      await espera(200);
      await c.p.screenshot({ path: dir + '/' + String(i + 1).padStart(2, '0') + '.jpg', type: 'jpeg', quality: 94 });
    }
    await c.b.close(); console.log('hecho ' + id);
  }
})();
