// 14/12/2026 · Bienvenida v3: portada con «Solo quiero mirar», «¿Qué te trae por aquí?» (frases → herramientas), «¿Qué quieres conseguir primero?»,
// «Tus datos son tuyos», «Probar sin mi banco» y final con el objetivo. Todo saltable. Tocando de verdad. Datos inventados.
const T = require('./toques_comun.js');
const { abrir, tocar, escribir, pantalla, app, ok, paso, fin, sleep } = T;
T.fallosConocidos([]);
const V = { bienvenida: 4 };
const p_ = (e) => e.S.onboarding && e.S.onboarding.paso;
const seguir = (e) => tocar(e, 'bvSig', null, null, 500);
(async () => {
  paso('Camino completo: portada → trae → objetivo → privacidad → sin banco → final');
  let e = await abrir({ cfg: {}, version: V });
  ok(p_(e) === 'hola' && /Hola, soy PalomApp/.test(pantalla(e)) && /Solo quiero mirar/.test(pantalla(e)), 'portada con «Solo quiero mirar»');
  ok(!!e.doc.querySelector('.bv3 .bv3-seg') && !/Tu PalomApp al/.test(pantalla(e)), 'barra por pasos (sin «Tu PalomApp al X %»)');
  ok(/opcional/.test(e.doc.querySelector('label[for="obNombre"]').textContent), 'el nombre es opcional');
  await escribir(e, '#obNombre', 'Marta'); await seguir(e);
  ok(p_(e) === 'obj' && /Marta, ¿qué te trae por aquí\?/.test(pantalla(e)) && app(e).nombre === 'Marta', '«¿Qué te trae?» con su nombre');
  ok(e.doc.querySelectorAll('#app .bv3-op').length === 8 && !e.doc.querySelector('#app .bv3-op.on'), '8 frases y ninguna marcada');
  ok(/Seguir sin elegir/.test(e.doc.querySelector('.ob2-pie').textContent), 'sin elegir, el botón lo dice');
  await tocar(e, 'bvTrae', 'Me voy de viaje con amigos'); await tocar(e, 'bvTrae', 'Quiero ahorrar para algo');
  ok(e.doc.querySelectorAll('#app .bv3-op.on').length === 2 && e.S.onboarding.objs.juntos && e.S.onboarding.objs.metas && !e.S.onboarding.objs.gastos, 'cada frase enciende lo suyo (viaje → Juntos, ahorrar → Metas)');
  await seguir(e);
  ok(p_(e) === 'O3' && /¿Qué quieres conseguir primero\?/.test(pantalla(e)), 'pantalla del objetivo');
  const ops = Array.from(e.doc.querySelectorAll('#app .bv3-obj b')).map((b) => b.textContent);
  ok(ops.indexOf('Que el viaje salga redondo') >= 0 && ops.indexOf('Ahorrar para algo concreto') >= 0 && ops.indexOf('Acabar de pagar lo que debo') < 0, 'solo los objetivos de lo elegido (' + ops.join(' · ') + ')');
  await tocar(e, 'bvObjetivo', 'Ahorrar para algo concreto');
  ok(e.doc.querySelector('#app .bv3-obj.on') && /Ahorrar/.test(e.doc.querySelector('#app .bv3-obj.on').textContent), 'se marca uno');
  await seguir(e);
  ok(p_(e) === 'P3' && /Tus datos son tuyos/.test(pantalla(e)) && /No vendo tus datos/.test(pantalla(e)) && /No te pido las claves de tu banco/.test(pantalla(e)) && /Lo borras todo con un botón/.test(pantalla(e)), 'privacidad con las cuatro promesas');
  ok(/Leer la privacidad completa/.test(pantalla(e)), 'enlace a la privacidad completa');
  ok((app(e).bienv || {}).objetivo === 'ahorrar' && ((app(e).bienv || {}).trae || []).join(',') === 'viaje,ahorrar', 'se guardan lo que le trae y el objetivo');
  await seguir(e);
  ok(p_(e) !== 'G1', 'sin «llego justo a fin de mes» no pregunta el banco');
  // sigue: Juntos (J1) y metas
  ok(['J1', 'M1'].indexOf(p_(e)) >= 0, 'sigue con lo elegido (' + p_(e) + ')');

  paso('Probar sin mi banco');
  e = await abrir({ cfg: {}, version: V });
  await seguir(e); await tocar(e, 'bvTrae', 'Llego justo a fin de mes'); await seguir(e); await seguir(e); await seguir(e);
  ok(p_(e) === 'G1' && /Probar sin mi banco/.test(e.doc.querySelector('.ob2-pie').textContent), 'en «¿Cuál es tu banco?» está «Probar sin mi banco»');
  await tocar(e, 'bvSinBanco', null, null, 500);
  ok(['G1', 'G2', 'G3'].indexOf(p_(e)) < 0 && e.S.onboarding.sinBanco, 'se salta banco, saldo y mes (' + p_(e) + ')');
  ok(((app(e).bienv || {}).saltadas || []).indexOf('G2') >= 0, 'queda como saltado (sale en Primeros pasos)');

  paso('Solo quiero mirar');
  e = await abrir({ cfg: {}, version: V });
  await tocar(e, 'bvSaltarTodo', null, null, 600);
  ok(!e.S.onboarding && ((app(e).bienv || {}).saltadas || []).indexOf('todo') >= 0, 'entra a la app directamente');
  fin('bienvenida_v3');
})().catch((err) => { console.log('FAIL ' + String(err && err.stack || err)); process.exit(1); });
