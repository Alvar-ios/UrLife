// 12/11: las pruebas corren en hora UTC (salvo que se pida otra con PRUEBAS_TZ=…): muchas calculan fechas con toISOString() y entre las 00:00 y la 01:00 (02:00 en verano) de Madrid daban el día anterior y fallaban sin motivo.
process.env.TZ = process.env.PRUEBAS_TZ || 'UTC';
const {JSDOM}=require('jsdom'),fs=require('fs');
// 01/12/2026: las pruebas dependían del día del mes real (con «hace 2 días» el día 1 o 2 cae en el mes anterior y falla).
// Por defecto el reloj se fija a mitad de mes (día 15 a las 12:00 UTC, o FECHA_ANCLA=AAAA-MM-DD) y corre desde ahí:
// la prueba y la app ven la misma fecha. FECHA_REAL=1 usa el reloj de verdad.
const RealDate = Date, T0 = RealDate.now();
const ANCLA = process.env.FECHA_REAL ? null : (process.env.FECHA_ANCLA ? RealDate.parse(process.env.FECHA_ANCLA + 'T12:00:00Z') : (() => { const n = new RealDate(); return RealDate.UTC(n.getUTCFullYear(), n.getUTCMonth(), 15, 12); })());
function relojDe(Base) { if (ANCLA === null) return Base; const ahora = () => ANCLA + (Base.now() - T0);
  return class extends Base { constructor(...a) { if (a.length) super(...a); else super(ahora()); } static now() { return ahora(); } }; }
if (ANCLA !== null) global.Date = relojDe(RealDate);
function makeEnv(seed){ // seed: {config:{app,meta}, movs:[]}
  const store={movimientos:{},tareas:{},golf:{},cfg:Object.assign({},seed.cfg||{})};
  if(store.cfg.app&&!seed.novedades&&!('novedadesVistas' in store.cfg.app))store.cfg.app=Object.assign({novedadesVistas:'9999-12-31'},store.cfg.app);
  (seed.movs||[]).forEach(m=>store.movimientos[m.id]=m);
  (seed.tareas||[]).forEach(t=>store.tareas[t.id]=t); // 13/11: tareas de ejemplo
  const subs=[];const notify=()=>subs.forEach(f=>f());
  const mkDoc=(k)=>({
    get:async()=>({exists:!!store.cfg[k],data:()=>store.cfg[k]}),
    set:async v=>{store.cfg[k]=v;notify()},
    update:async p=>{store.cfg[k]=Object.assign({},store.cfg[k]||{},p);notify()},
    onSnapshot:(cb)=>{const f=()=>cb({exists:!!store.cfg[k],data:()=>store.cfg[k]});subs.push(f);setTimeout(f,0);return()=>{}}});
  const Data={doc:p=>mkDoc(p.split('/')[1]),collection:n=>({onSnapshot:cb=>{setTimeout(()=>{cb({docs:Object.entries(store[n]).map(([id,v])=>({id:id,data:()=>v}))})},0);return()=>{}},add:async d=>{const id='n'+Math.random().toString(36).slice(2,8);store[n][id]=JSON.parse(JSON.stringify(d));return {id}},doc:id=>({id,set:async d=>{store[n][id]=JSON.parse(JSON.stringify(d))},delete:async()=>{delete store[n][id]}})})};
  const Auth={_f:[],onChange(f){this._f.push(f);setTimeout(()=>f(seed.session||{user:{email:'t@t.com'}}),0)},signIn(){},signOut(){},resetPassword(){}};
  const dom=new JSDOM('<div id="app"></div>',Object.assign({runScripts:'outside-only',pretendToBeVisual:true},seed.url?{url:seed.url}:{}));
  const w=dom.window;w.Auth=Auth;w.Data=Data;w.scrollTo=()=>{};
  w.Date=relojDe(w.Date); if(process.env.FECHA_MAS){const off=Number(process.env.FECHA_MAS)*864e5,D=w.Date;class FD extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+off);}static now(){return D.now()+off;}}w.Date=FD;} // 08/11 (Calidad): FECHA_MAS=14 npm test → la app cree que es dentro de 14 días (para ver qué pruebas caducan)
  if(seed.pre)seed.pre(w);
  if(process.env.I18N_RECOGER)require('./i18n/recoger.js')(w,process.env.I18N_RECOGER); // herramienta: apunta los textos que salen en pantalla (tests/i18n)
  w.__I18N_FORZAR=seed.idioma||'es'; // C1: las pruebas, en español salvo que pidan otro (seed.idioma:'en')
  w.eval(fs.readFileSync(require('path').join(__dirname,'..','i18n.js'),'utf8'));
  if(seed.idioma==='en'||seed.dicIngles)w.eval(fs.readFileSync(require('path').join(__dirname,'..','i18n-en.js'),'utf8'));
  w.eval(fs.readFileSync(require('path').join(__dirname,'..','app.js'),'utf8'));
  w.__APP__.S.verAnterior=Object.assign({presupuestos:1,inicioEd:1,juntos:2,tu:2,agenda:1,crear:2,importe:1,movResumen:0,dinero:4,balance:1,informe:1,bienvenida:2,apuntar:1,movNuevo:1,inversiones:1,movSel:1,ventanas:1,movGira:1,columnas:1,trayecto:1},w.__APP__.S.verAnterior||{}); // 13/11: Tú tiene 3 (0 por temas, 1 la de 22/10, 2 la primera) y la bienvenida 3 (0 por pasos, 1 la de 2 pantallas, 2 la de 4 pasos). 22/10: las pruebas antiguas miran Tú, Agenda y + de antes (las nuevas pasan version:{tu:1,…}). 10/11 (docs/38): y la bienvenida de 4 pasos (las nuevas, bienvenida:1)
  if(seed.abrirVersiones)Object.values(w.__APP__.VERSIONES).forEach(v=>{delete v.cerrada;}); // pruebas del propio botón «Antes»
  if(seed.version)w.__APP__.S.verAnterior=Object.assign(w.__APP__.S.verAnterior||{},seed.version); // p. ej. {movResumen:2}
  if(seed.verAnteriorInicio)w.__APP__.S.verAnterior=Object.assign(w.__APP__.S.verAnterior,{inicio:2}); // pruebas de la versión anterior de Inicio (botón «Antes»)
  return {w,store,doc:w.document};
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const click=(e,name,...a)=>{const sel='[data-click^="'+name+'"]';const el=[...e.doc.querySelectorAll(sel)].find(x=>a.length?x.getAttribute('data-click')===[name,...a.map(encodeURIComponent)].join('|'):true);if(!el)throw new Error('no '+name+' '+a);el.click();};
const change=(e,el,v)=>{el.value=v;el.dispatchEvent(new e.w.Event('change',{bubbles:true}))};


module.exports={makeEnv,sleep,ok:(c,m)=>{ok(c,m)},click,change,fails:()=>fails};
