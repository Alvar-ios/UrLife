process.env.DATOS = '/home/claude/nochebuena/datos.js';
const { abrir, grabar } = require('./base.js');
(async () => {
  const c = await abrir();
  await c.f.evaluate(() => { const A = window.__APP__; A.S.tab = 'juntos'; A.render(); window.scrollTo(0, 0); });
  for (let i = 0; i < 20; i++) await c.paso(50);
  await c.p.evaluate(() => { Math.random = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })(); });
  const app = (js) => async (x) => { await x.f.evaluate('(function(){const A=window.__APP__;' + js + '\n})()'); };
  const esc = (js) => async (x) => { await x.p.evaluate(js); };
  const hoja = "const s=document.querySelector('#sheetHost .sheet');";
  const G = [
    [0, esc(`ESC.entra();ESC.destello();ESC.cap('Este año, que lo<br>cuente <em>PalomApp</em>')`)],
    [0.9, esc(`ESC.noti('Juntos','Mamá apuntó Pan y aperitivo · 18,00 €')`)],
    [1.5, app(`const U=window.__ULTIMA;window.__compNext({ id:'k4', grupoId:U.G, fecha:A.todayISO(), tipo:'Gasto', categoria:'Supermercado', descripcion:'Pan y aperitivo', importe:18, pagadoPor:U.MAM, reparto:U.rep, modo:'igual', creadoPor:U.MAM, createdAt:new Date().toISOString() })`)],
    [2.3, esc(`ESC.notiFuera()`)],
    [2.4, app(`__toque('[data-click="grupoVer|g-noche"]')`)],
    [3.1, esc(`ESC.cap('Cada uno apunta<br>lo que <em>paga</em>')`)],
    [3.7, app(hoja + `if(s)__scroll(560,900,s)`)],
    [5.8, esc(`ESC.cap('Y la app hace<br>las <em>cuentas</em>')`)],
    [5.9, app(hoja + `if(s)__scroll(0,400,s)`)],
    [6.5, app(`__toque('[data-click="grupoTab|saldos"]')`)],
    [7.7, esc(`ESC.golpe('<em>3 pagos</em>','y todos en paz');ESC.monedas(540,1150,22)`)],
    [8.7, app(hoja + `if(s)__scroll(420,800,s)`)],
    [10.0, esc(`ESC.cap('')`)],
    [10.35, esc(`ESC.cap('¿Quién pone la casa<br><em>este año</em>?')`)],
  ];
  await grabar(c, '/home/claude/nochebuena/clip-app.mp4', 12.6, G);
  await c.b.close(); console.log('hecho');
})();
