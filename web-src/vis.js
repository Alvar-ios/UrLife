// Dibujitos de la app en HTML para las páginas de función y las landings (datos inventados).
// Cada uno devuelve un trozo de HTML que va dentro de un marco «.fv» (ver estilo.css, «Páginas de función»).
const { ic } = require('./plantilla.js');
const { fila, donut } = require('./pantallas.js');

// Tarjeta grande con degradado (como «Te queda este mes» de la app).
const cifra = (eti, valor, sub, pct) => `<div class="v-cifra"><small>${eti}</small><b>${valor}</b>${pct != null ? `<div class="ap-barra"><i style="width:${pct}%"></i></div>` : ''}${sub ? `<p>${sub}</p>` : ''}</div>`;

// Lista de movimientos.
const lista = (filas, tit) => `<div class="v-lista">${tit ? `<p class="v-tit">${tit}</p>` : ''}<div class="ap-lista">${filas.map((f) => fila.apply(null, f)).join('')}</div></div>`;

// Chips de categoría (la elegida, rellena).
const chips = (items, on) => `<div class="ap-chips v-chips">${items.map(([i, t], n) => `<span class="${n === on ? 'on' : ''}">${ic(i)}${t}</span>`).join('')}</div>`;

// Anillo de categorías con su leyenda.
const anillo = () => `<div class="v-anillo">${donut}<div class="bt-mov-ley">${[['Súper', 'var(--c-cat-1)', '546 €'], ['Comer fuera', 'var(--c-cat-2)', '344 €'], ['Transporte', 'var(--c-cat-3)', '258 €'], ['Casa', 'var(--c-cat-4)', '172 €']].map(([t, c, v]) => `<span><i style="background:${c}"></i>${t}<b>${v}</b></span>`).join('')}</div></div>`;

// Burbujas de personas con lo que deben o les deben.
const personas = (ps) => `<div class="v-personas">${ps.map(([n, c, v, t], i) => `<div class="v-per" style="--c:${c};--i:${i}"><span>${n.length > 2 ? n[0] : n}</span><b>${n}</b><small class="${/^\+/.test(v) ? 'v-mas' : /^−/.test(v) ? 'v-menos' : ''}">${v}</small>${t ? `<em>${t}</em>` : ''}</div>`).join('')}</div>`;

// Aviso del banco que se convierte en movimiento.
const aviso = (txt, f) => `<div class="v-aviso"><div class="bt-solo-aviso"><span class="ap-aviso-ic">${ic('bank')}</span><span><small>Tu banco · ahora</small><b>${txt}</b></span></div><span class="v-flecha">${ic('arrowDown')}</span>${fila.apply(null, f.concat(['bt-solo-fila']))}</div>`;

// Barras de meses.
const barras = (vals, etis) => `<div class="v-barras">${vals.map((h, i) => `<span><i style="--h:${h}%;--i:${i}"></i><small>${etis[i]}</small></span>`).join('')}</div>`;

// Una meta con su avance.
const metas = (ms) => `<div class="v-metas">${ms.map(([i, t, v, de, pct, c]) => `<div class="v-meta"><span class="ap-ic" style="--c:${c}">${ic(i)}</span><div><p><b>${t}</b><span>${v} <small>de ${de}</small></span></p><div class="v-prog"><i style="--w:${pct}%;--c:${c}"></i></div></div></div>`).join('')}</div>`;

// Semana con tareas.
const semana = (tareas) => `<div class="v-semana"><div class="bt-age-vis">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => `<span class="${i === 3 ? 'hoy' : ''}"><small>${d}</small><b>${24 + i}</b><i>${'<em></em>'.repeat([1, 0, 2, 1, 3, 1, 0][i])}</i></span>`).join('')}</div><ul class="v-tareas">${tareas.map(([t, s, hecho, c]) => `<li class="${hecho ? 'hecha' : ''}"><span class="v-check" style="--c:${c || 'var(--accent)'}">${hecho ? ic('check') : ''}</span><span><b>${t}</b><small>${s}</small></span></li>`).join('')}</ul></div>`;

// Filas de un balance (entró, gastaste, apartaste) y lo que quedó.
const balance = (filas, total, eti) => `<div class="ap-bal v-bal">${filas.map(([t, v, w, c]) => `<div class="ap-bal-f"><span>${t}</span><b>${v}</b><i style="--w:${w}%;--c:${c}"></i></div>`).join('')}<div class="ap-bal-tot"><span>${eti || 'Te quedó'}</span><b>${total}</b></div></div>`;

// Mensaje de WhatsApp de ejemplo.
const whatsapp = (txt, btn) => `<div class="v-wa"><p>${txt}</p>${btn ? `<span>${ic('send')}${btn}</span>` : ''}</div>`;

// Filas de texto con icono (para listas de «lo que sí» y «lo que no»).
const puntos = (ps) => `<ul class="v-puntos">${ps.map(([i, t, c]) => `<li><span class="ap-ic" style="--c:${c || 'var(--accent)'}">${ic(i)}</span>${t}</li>`).join('')}</ul>`;

module.exports = { cifra, lista, chips, anillo, personas, aviso, barras, metas, semana, balance, whatsapp, puntos };
