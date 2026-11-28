const path=require('path'),fs=require('fs');const {chromium}=require('playwright');
const R='/home/claude/wt-juntos3',D=fs.readFileSync(R+'/tests/capturas/datos-falsos.js','utf8')+`;(function(){var D=window.Data;D.recargar=D.recargar||function(){};D.carburantes=D.carburantes||{ultimos:async function(){return null}};})();`;
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:360,height:740},isMobile:true,hasTouch:true,deviceScaleFactor:2});await c.addInitScript('try{localStorage.clear()}catch(e){}');const p=await c.newPage();
await p.route('**/*',r=>{const u=r.request().url();if(/data-layer\.js$/.test(u))return r.fulfill({body:D,contentType:'text/javascript'});if(/supabase|config\.js$|auth-signup\.js$|captcha\.js$|fonts\.g/.test(u))return r.fulfill({body:'',contentType:/css|fonts/.test(u)?'text/css':'text/javascript'});if(/^(file|data|blob):/.test(u))return r.continue();return r.abort();});
await p.goto('file://'+R+'/index.html');await p.waitForFunction(()=>window.__APP__&&window.__APP__.S&&window.__APP__.S.config&&document.querySelector('#app').textContent.length>50);await p.waitForTimeout(500);
await p.evaluate(()=>{const A=window.__APP__;A.S.tab='juntos';A.S.juntosVer='';A.render()});await p.waitForTimeout(800);
await p.tap('.jv6-vsel button:last-child');await p.waitForTimeout(600);
console.log('vista',await p.evaluate(()=>[!!document.querySelector('.jv6-circ'),window.__APP__.cfg().juntosAmigosVista,document.querySelectorAll('.entra,.reveal,[class*=entra]').length]));
await p.tap('.jv6-circ .jv-c:not(.jv6-inv-c)');await p.waitForTimeout(700);
console.log('hoja',await p.evaluate(()=>[!!document.querySelector('#sheetBackdrop'),(document.querySelector('#sheetBackdrop')||{}).textContent.slice(0,60)]));
await p.evaluate(()=>window.__atras&&window.__atras());await p.waitForTimeout(600);
console.log('tras atrás',await p.evaluate(()=>[!!document.querySelector('#sheetBackdrop'),!!document.querySelector('.jv6-circ')]));
await p.reload();await p.waitForFunction(()=>window.__APP__&&window.__APP__.S&&window.__APP__.S.config);await p.waitForTimeout(500);
await b.close()})()
