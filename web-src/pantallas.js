// Maquetas de la app hechas en HTML (datos inventados): el móvil, filas y pantallas que usan Inicio y las páginas de función.
const { ic } = require('./plantilla.js');

const movil = (pantalla, cls) => `<div class="movil ${cls || ''}"><div class="movil-pant">${pantalla}</div></div>`;
const barraEstado = '<div class="ap-estado"><span>9:41</span><span class="ap-estado-d"><i></i><i></i><i></i></span></div>';
const fila = (icn, col, t, s, imp, cls) => `<div class="ap-fila ${cls || ''}"><span class="ap-ic" style="--c:${col}">${ic(icn)}</span><span class="ap-txt"><b>${t}</b><small>${s}</small></span><span class="ap-imp${imp.startsWith('+') ? ' ap-in' : ''}">${imp}</span></div>`;

// El Inicio de la app, con el aviso del banco que cae y se convierte en movimiento.
const pantallaInicio = `${barraEstado}
<div class="ap-cab"><small>Hola, Lucía</small><b>Inicio</b></div>
<div class="ap-hero">
  <small>Te queda este mes</small>
  <b class="ap-cifra" data-cifra data-desde="0" data-a="412.30" data-luego="388.90">412,30&nbsp;€</b>
  <div class="ap-barra"><i></i></div>
  <div class="ap-hero-pie"><span>Entró <b>1.850,00&nbsp;€</b></span><span>Gastado <b data-gastado data-a="1437.70" data-luego="1461.10">1.437,70&nbsp;€</b></span></div>
</div>
<p class="ap-sec">Hoy</p>
<div class="ap-lista">
  <div class="ap-nueva">${fila('cart', 'var(--c-cat-1)', 'Mercadona', 'Súper · Tarjeta', '−23,40&nbsp;€')}</div>
  ${fila('fork', 'var(--c-cat-2)', 'Café con Marta', 'Comer fuera', '−2,80&nbsp;€')}
  ${fila('car', 'var(--c-cat-3)', 'Metro', 'Transporte', '−1,50&nbsp;€')}
  ${fila('swap', 'var(--c-cat-4)', 'Bizum de Leo', 'Cena del viernes', '+20,00&nbsp;€')}
</div>
<div class="ap-aviso" aria-hidden="true"><span class="ap-aviso-ic">${ic('bank')}</span><span><small>Tu banco · ahora</small><b>Pago con tarjeta en MERCADONA por 23,40&nbsp;€</b></span></div>
<div class="ap-tabbar" aria-hidden="true">${['home', 'list', 'plus', 'users', 'wallet'].map((n, i) => `<span class="${i === 0 ? 'on' : ''}${n === 'plus' ? ' fab' : ''}">${ic(n)}</span>`).join('')}</div>`;

// Escenas de la historia (teclado, aviso, balance).
const escenaTeclado = `${barraEstado}<div class="ap-tec" data-tec>
  <small class="ap-tec-l">Nuevo gasto</small>
  <b class="ap-tec-cifra"><i data-v>12,50</i><span>€</span></b>
  <div class="ap-chips">${[['cart', 'Súper'], ['fork', 'Comer fuera', 1], ['car', 'Transporte'], ['heart', 'Salud']].map(([i, t, on]) => `<button type="button" class="ap-ch${on ? ' on' : ''}">${ic(i)}<em>${t}</em></button>`).join('')}</div>
  <div class="ap-teclas">${['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫'].map((k) => `<button type="button" class="ap-k" data-k="${k}" aria-label="${k === '⌫' ? 'Borrar' : k}">${k}</button>`).join('')}</div>
  <button type="button" class="ap-guardar" data-guardar><span class="ap-g-t">Guardar</span><span class="ap-g-ok">${ic('check')}</span></button>
  <div class="ap-toast" aria-live="polite"><span class="ap-toast-ic">${ic('check')}</span><span data-toast></span></div>
</div>`;
const escenaAviso = `${barraEstado}<div class="ap-cab"><small>Movimientos</small><b>Noviembre</b></div>
<div class="ap-aviso ap-aviso-fijo"><span class="ap-aviso-ic">${ic('bank')}</span><span><small>Tu banco · hace 1 min</small><b>Pago con tarjeta en FARMACIA CENTRO por 8,95&nbsp;€</b></span></div>
<div class="ap-flecha">${ic('arrowDown')}</div>
<div class="ap-lista">${fila('heart', 'var(--c-cat-3)', 'Farmacia', 'Salud · De tus avisos', '−8,95&nbsp;€', 'ap-resalta')}${fila('cart', 'var(--c-cat-1)', 'Mercadona', 'Súper', '−23,40&nbsp;€')}${fila('fork', 'var(--c-cat-2)', 'Café', 'Comer fuera', '−2,80&nbsp;€')}</div>`;
const escenaBalance = `${barraEstado}<div class="ap-cab"><small>Octubre, cerrado</small><b>Tu mes</b></div>
<div class="ap-bal">
  ${[['Entró', '1.850&nbsp;€', 100, 'var(--income)'], ['Gastaste', '1.312&nbsp;€', 71, 'var(--expense)'], ['Apartaste', '300&nbsp;€', 16, 'var(--savings)']].map(([t, v, w, c]) => `<div class="ap-bal-f"><span>${t}</span><b>${v}</b><i style="--w:${w}%;--c:${c}"></i></div>`).join('')}
  <div class="ap-bal-tot"><span>Te quedó</span><b>238&nbsp;€</b></div>
</div>`;

// Rejilla de funciones: cada tarjeta con su pequeño dibujo.
const donut = (() => {
  const partes = [[38, 'var(--c-cat-1)'], [24, 'var(--c-cat-2)'], [18, 'var(--c-cat-3)'], [12, 'var(--c-cat-4)'], [8, 'var(--line-2)']];
  let cum = 0;
  const arcos = partes.map(([p, c]) => { const s = `<circle r="15.9" cx="21" cy="21" fill="none" stroke="${c}" stroke-width="5" pathLength="100" stroke-dasharray="${(p - 1.4).toFixed(1)} 100" stroke-dashoffset="${(-cum).toFixed(1)}"/>`; cum += p; return s; }).join('');
  return `<svg class="bt-donut" viewBox="0 0 42 42" aria-hidden="true">${arcos}</svg>`;
})();


// Movimientos: Resumen con el anillo y los últimos.
const pantallaMovs = `${barraEstado}<div class="ap-cab"><small>Noviembre</small><b>Movimientos</b></div>
<div class="ap-seg"><span class="on">Resumen</span><span>Lista</span><span>Calendario</span></div>
<div class="ap-tarj ap-anillo">${donut}<div><small>Gastado</small><b>1.320&nbsp;€</b><span>de 1.850&nbsp;€ que entró</span></div></div>
<p class="ap-sec">Últimos</p>
<div class="ap-lista">${fila('cart', 'var(--c-cat-1)', 'Mercadona', 'Súper', '−23,40&nbsp;€')}${fila('fork', 'var(--c-cat-2)', 'Pizza con Leo', 'Comer fuera', '−14,00&nbsp;€')}${fila('car', 'var(--c-cat-3)', 'Gasolina', 'Transporte', '−45,00&nbsp;€')}${fila('home', 'var(--c-cat-4)', 'Luz', 'Casa', '−38,20&nbsp;€')}</div>`;

// Juntos: un grupo con tu situación y los saldos.
const cara = (n, c) => `<span class="ap-cara" style="--c:${c}">${n}</span>`;
const pantallaJuntos = `${barraEstado}<div class="ap-cab"><small>Grupo</small><b>Piso Lavapiés</b></div>
<div class="ap-fichas"><div class="ap-ficha ap-ficha-mal"><small>Debes</small><b>0&nbsp;€</b><span>nadie</span></div><div class="ap-ficha ap-ficha-bien"><small>Te deben</small><b>62,50&nbsp;€</b><span>2 personas</span></div></div>
<div class="ap-seg"><span>Gastos</span><span class="on">Saldos</span><span>Más</span></div>
<div class="ap-lista">${[['M', 'var(--p2)', 'Marta', 'te debe', '+40,00&nbsp;€'], ['L', 'var(--p3)', 'Leo', 'te debe', '+22,50&nbsp;€'], ['A', 'var(--p1)', 'Ana', 'en paz', '0,00&nbsp;€']].map(([i, c, n, s, v]) => `<div class="ap-fila">${cara(i, c)}<span class="ap-txt"><b>${n}</b><small>${s}</small></span><span class="ap-imp${v.startsWith('+') ? ' ap-in' : ''}">${v}</span></div>`).join('')}</div>
<span class="ap-boton">Saldar todo</span>`;

// Dinero: lo que tienes, cuentas y una meta.
const pantallaDinero = `${barraEstado}<div class="ap-cab"><small>Dinero</small><b>Lo que tienes</b></div>
<div class="ap-hero ap-hero-s"><small>Cuentas + inversiones − deudas</small><b class="ap-cifra">12.480&nbsp;€</b></div>
<p class="ap-sec">Cuentas</p>
<div class="ap-lista">${fila('bank', '#1F4FBF', 'Cuenta nómina', 'Banco', '3.240,00&nbsp;€')}${fila('piggy', 'var(--c-cat-1)', 'Ahorro', 'Banco', '6.900,00&nbsp;€')}${fila('chart', 'var(--savings)', 'Inversiones', '+6,1&nbsp;% desde el inicio', '2.940,00&nbsp;€')}</div>
<p class="ap-sec">Metas</p>
<div class="ap-tarj ap-meta"><span><b>Viaje a Japón</b><small>1.350 de 3.000&nbsp;€</small></span><i><em style="width:45%"></em></i></div>`;

// Agenda: la semana con tareas.
const pantallaAgenda = `${barraEstado}<div class="ap-cab"><small>Noviembre</small><b>Agenda</b></div>
<div class="ap-tarj ap-sem">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => `<span class="${i === 3 ? 'hoy' : ''}"><small>${d}</small><b>${24 + i}</b></span>`).join('')}</div>
<p class="ap-sec">Hoy</p>
<div class="ap-lista ap-tareas">${[['Pagar el alquiler', 'Con Marta · 9:00', 1], ['Recoger el paquete', '18:30', 0], ['Comprar regalo de Leo', 'Encargo de Marta', 0]].map(([t, s, h]) => `<div class="ap-fila${h ? ' hecha' : ''}"><span class="ap-ck">${h ? ic('check') : ''}</span><span class="ap-txt"><b>${t}</b><small>${s}</small></span></div>`).join('')}</div>
<p class="ap-sec">Mañana</p>
<div class="ap-lista ap-tareas"><div class="ap-fila"><span class="ap-ck"></span><span class="ap-txt"><b>Cena en casa de Ana</b><small>21:00 · Plan del grupo</small></span></div></div>`;

module.exports = { pantallaMovs, pantallaJuntos, pantallaDinero, pantallaAgenda, movil, barraEstado, fila, pantallaInicio, escenaTeclado, escenaAviso, escenaBalance, donut };
