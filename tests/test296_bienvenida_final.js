// 24/12/2026 · Final de la bienvenida v3: «¡Todo listo!» (no «¡Lista!», que sonaba en femenino), «Ya está hecho» con lo configurado y lo que espera en Inicio. Datos inventados.
const T = require('./toques_comun.js');
const { abrir, tocar, escribir, pantalla, ok, paso, fin } = T;
T.fallosConocidos([]);
const V = { bienvenida: 4 };
const p_ = (e) => e.S.onboarding && e.S.onboarding.paso;
const seguir = (e) => tocar(e, 'bvSig', null, null, 500);
(async () => {
  paso('Con nombre y una meta sin crear: «¡Todo listo, Marta!» y «Crea tu primera meta» en lo que espera');
  const e = await abrir({ cfg: {}, version: V });
  await escribir(e, '#obNombre', 'Marta'); await seguir(e);
  await tocar(e, 'bvTrae', 'Quiero ahorrar para algo'); await seguir(e);
  await tocar(e, 'bvObjetivo', 'Ahorrar para algo concreto'); await seguir(e); await seguir(e);
  for (let i = 0; i < 8 && p_(e) !== 'F'; i++) await tocar(e, 'bvSaltar', null, null, 400);
  ok(p_(e) === 'F', 'llega al final (' + p_(e) + ')');
  const t = pantalla(e);
  ok(/¡Todo listo, Marta!/.test(t) && !/¡Lista/.test(t), '«¡Todo listo, Marta!» y nunca «¡Lista!»');
  ok(/Tu objetivo/.test(t) && /Ahorrar para algo concreto/.test(t), 'enseña el objetivo');
  ok(/En Inicio te espera/.test(t) && /Crea tu primera meta/.test(t), 'y lo que le espera en Inicio');
  ok(!e.doc.querySelector('#app .bv3-fin-previa'), 'sin la maqueta de relleno');
  fin('bienvenida_final');
})();
