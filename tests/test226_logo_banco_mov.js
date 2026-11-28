// 28/11 · fase32/logo-banco-mov: la cuenta de cada movimiento sale como logo pequeño del banco (o el punto de color si no hay logo); con una sola cuenta no sale nada.
const fs = require('fs'), path = require('path');
const { makeEnv, sleep } = require('./harness.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
console.error = () => {};
(async () => {
  const hoy = new Date().toISOString().slice(0, 10);
  const movs = [
    { id: 'a', tipo: 'Gasto', categoria: 'Comida', importe: 5, fecha: hoy, descripcion: 'Café', cuentaId: 'c1' },
    { id: 'b', tipo: 'Gasto', categoria: 'Comida', importe: 7, fecha: hoy, descripcion: 'Menú', cuentaId: 'c2' },
    { id: 'c', tipo: 'Gasto', categoria: 'Comida', importe: 9, fecha: hoy, descripcion: 'Cena', cuentaId: 'c3' }];
  const mk = (cuentas) => makeEnv({ version: { juntos: 0 }, cfg: { app: { cuentas }, meta: { onboarded: true } }, movs });
  const ver = async (e) => { await sleep(150); const A = e.w.__APP__; A.S.tab = 'movimientos'; A.S.movVista = 'lista'; A.S.movPeriodo = 'todo'; A.render(); await sleep(100); return e.doc; };
  const varias = [{ id: 'c1', nombre: 'Mi BBVA', saldo: 100, banco: 'bbva' }, { id: 'c2', nombre: 'Cuenta rara', saldo: 50 }, { id: 'c3', nombre: 'Efectivo', saldo: 10, banco: 'coinbase' }];
  const d = await ver(mk(varias));
  const logos = [...d.querySelectorAll('#movList .mov-ic .cuenta-logo')], puntos = [...d.querySelectorAll('#movList .mov-ic i.cuenta-dot')];
  ok(logos.length === 1 && /logos\/bbva-app\.png/.test(logos[0].innerHTML), 'la cuenta con banco y logo muestra su logo guardado en la app (sin red)');
  ok(logos[0] && logos[0].getAttribute('aria-label') === 'Mi BBVA' && logos[0].getAttribute('title') === 'Mi BBVA', 'el logo dice el nombre de la cuenta (aria-label y title)');
  ok(puntos.length === 2, 'sin banco, o con banco sin logo, sale el punto de color de siempre');
  ok(!d.querySelector('#movList .mov-ic .cuenta-logo img[src^="http"]'), 'ningún logo se pide a internet');
  const solo = await ver(mk([{ id: 'c1', nombre: 'Mi BBVA', saldo: 100, banco: 'bbva' }]));
  ok(!solo.querySelector('#movList .cuenta-logo') && !solo.querySelector('#movList .mov-ic .cuenta-dot'), 'con una sola cuenta no sale ni logo ni punto, como hoy');
  const src = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8'), css = fs.readFileSync(path.join(__dirname, '..', 'look.css'), 'utf8');
  ok(/const LOGO_BANCO_MOV = true;/.test(src), 'hay un interruptor LOGO_BANCO_MOV para quitar los logos de un golpe');
  ok(/\.mov-ic \.cuenta-logo\.bco-ficha\s*\{[^}]*width:\s*17px/.test(css), 'look.css: logo de 17 px en la esquina del icono');
  console.log(fails ? fails + ' FALLOS' : 'todo bien'); process.exit(fails ? 1 : 0);
})();
