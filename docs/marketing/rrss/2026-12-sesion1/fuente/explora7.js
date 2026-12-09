const { abrir } = require('./base.js');
const PREP = `const A=window.__APP__;const iso=(d)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'), hoy=new Date();
const f0=iso(new Date(hoy.getFullYear()-1,hoy.getMonth(),1));
const ser=(b,p,a)=>{const s=[];for(let d=new Date(f0+'T00:00:00');d<=hoy;d.setDate(d.getDate()+1))s.push([iso(d),b*(1+p*s.length/365)+Math.sin(s.length/9)*a+Math.sin(s.length/23)*a*1.6]);return s;};
const inv=[['a1','Fondo indexado mundial',30,3000,'Fondos'],['a2','Bitcoin',0.01,600,'Cripto'],['a3','Acciones España',40,1200,'Acciones']];

const S1=ser(100,0.14,1.2),S2=ser(60000,0.22,2500),S3=ser(30,0.08,0.5);
A.S.valoracion={ts:Date.now(),valores:{a1:{cierre_eur:S1[S1.length-1][1]},a2:{cierre_eur:S2[S2.length-1][1]},a3:{cierre_eur:S3[S3.length-1][1]}}};
A.S.historico={ts:Date.now(),clave:'a1,a2,a3|'+f0,series:{a1:S1,a2:S2,a3:S3}};`;
module.exports = PREP;
if (require.main === module) (async () => {
  const c = await abrir(); const { p, f, paso } = c;
  const espera = async (ms) => { for (let i = 0; i < ms / 50; i++) await paso(50); };
  const foto = async (n, ms) => { await espera(ms || 700); await p.screenshot({ path: '/tmp/rrss/' + n + '.jpg', type: 'jpeg', quality: 70 }); };
  const clicks = (q) => f.evaluate((q) => Array.from(document.querySelectorAll(q)).filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.getAttribute('data-click') + ' «' + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 25) + '»').join('\n'), q);
  const ev = (js) => f.evaluate('(function(){' + js + '\n})()');
  await ev(PREP + 'A.S.tab="dinero";A.render();window.scrollTo(0,0)'); await foto('d1', 900);
  console.log('DINERO:\n' + await clicks('#app [data-click]'));
  await ev('window.__APP__.S.dm3Tab="inversiones";window.__APP__.render()'); await foto('d2', 1200);
  await ev('window.__APP__.S.dm3Tab="deudas";window.__APP__.render()'); await foto('d3', 900);
  console.log('DEUDAS:\n' + await clicks('#app .dm3-tabs [data-click], #app main [data-click]'));
  await ev('window.__APP__.H.infVer(["m:" + (()=>{const d=new Date();d.setMonth(d.getMonth()-1);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")})()])'); await foto('d4', 1200);
  await c.b.close();
})();
