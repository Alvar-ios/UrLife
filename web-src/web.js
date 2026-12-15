// Web de PalomApp: tema y color, menú, animaciones al verse y las demos. Sin librerías.
(function () {
  'use strict';
  var d = document, raiz = d.documentElement;
  var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var guardar = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento: no pasa nada */ } };
  // Idioma de la página (en las de /en/, textos y números en inglés).
  var EN = document.documentElement.lang === 'en';
  var L = function (es, en) { return EN ? en : es; };
  var eur = function (n) { return EN ? '€' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }) + ' €'; };

  // ---- Tema (auto, claro, oscuro) y color ----
  function pintarTema() {
    var t = raiz.getAttribute('data-tema') || 'auto';
    $$('[data-tema]', d.body).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-tema') === t)); });
  }
  $$('.tema [data-tema]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-tema');
      raiz.setAttribute('data-tema', t); guardar('pw-tema', t === 'auto' ? null : t); pintarTema();
    });
  });
  pintarTema();
  function pintarPaleta() {
    var p = raiz.getAttribute('data-paleta') || 'violeta';
    $$('.pal').forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-paleta') === p)); b.tabIndex = b.getAttribute('data-paleta') === p ? 0 : -1; });
  }
  $$('.pal').forEach(function (b, i, todos) {
    b.addEventListener('click', function () {
      var p = b.getAttribute('data-paleta');
      if (p === 'violeta') raiz.removeAttribute('data-paleta'); else raiz.setAttribute('data-paleta', p);
      guardar('pw-paleta', p === 'violeta' ? null : p); pintarPaleta();
    });
    b.addEventListener('keydown', function (e) { // flechas, como un grupo de opciones
      var k = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!k) return; e.preventDefault();
      var o = todos[(i + k + todos.length) % todos.length]; o.click(); o.focus();
    });
  });
  pintarPaleta();

  // ---- Cabecera: línea fina al bajar ----
  var cab = $('#cab');
  if (cab) {
    var lin = function () { cab.classList.toggle('bajado', window.scrollY > 8); };
    lin(); addEventListener('scroll', lin, { passive: true });
  }

  // ---- Menús desplegables de la cabecera (Funciones, Para quién) en escritorio ----
  var megas = $$('.nav-mega').map(function (caja) {
    var bm = $('[data-mega]', caja), mega = $('.mega', caja), tm;
    var abrir = function (si) {
      if (si) megas.forEach(function (o) { if (o.caja !== caja) o.abrir(false); });
      bm.setAttribute('aria-expanded', String(si)); mega.hidden = !si;
    };
    bm.addEventListener('click', function () { abrir(mega.hidden); });
    caja.addEventListener('mouseenter', function () { if (matchMedia('(hover: hover)').matches) { clearTimeout(tm); abrir(true); } });
    caja.addEventListener('mouseleave', function () { if (matchMedia('(hover: hover)').matches) tm = setTimeout(function () { abrir(false); }, 160); });
    $$('a', mega).forEach(function (a) { a.addEventListener('click', function () { abrir(false); }); });
    return { caja: caja, bm: bm, mega: mega, abrir: abrir };
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') megas.forEach(function (m) { if (!m.mega.hidden) { m.abrir(false); m.bm.focus(); } }); });
  d.addEventListener('click', function (e) { megas.forEach(function (m) { if (!m.caja.contains(e.target)) m.abrir(false); }); });

  // ---- Menú del móvil: hoja que sube desde abajo ----
  var hoja = $('#hoja'), fondo = $('.hoja-fondo'), bmenu = $('[data-menu]'), antes = null;
  function menu(si) {
    if (!hoja) return;
    if (si) {
      antes = d.activeElement; hoja.hidden = false; fondo.hidden = false; raiz.classList.add('hoja-on');
      requestAnimationFrame(function () { requestAnimationFrame(function () { hoja.classList.add('abierta'); fondo.classList.add('abierta'); }); });
      bmenu.setAttribute('aria-expanded', 'true');
      setTimeout(function () { var p = $('a, button', hoja); if (p) p.focus({ preventScroll: true }); }, 60);
    } else {
      hoja.classList.remove('abierta'); fondo.classList.remove('abierta'); raiz.classList.remove('hoja-on');
      bmenu.setAttribute('aria-expanded', 'false');
      setTimeout(function () { hoja.hidden = true; fondo.hidden = true; }, quieto ? 0 : 420);
      if (antes) antes.focus({ preventScroll: true });
    }
  }
  if (bmenu) bmenu.addEventListener('click', function () { menu(true); });
  $$('[data-cerrar]').forEach(function (b) { b.addEventListener('click', function () { menu(false); }); });
  $$('[data-cerrar-ir]').forEach(function (a) { a.addEventListener('click', function () { antes = null; menu(false); }); });
  d.addEventListener('keydown', function (e) {
    if (!hoja || hoja.hidden) return;
    if (e.key === 'Escape') menu(false);
    if (e.key === 'Tab') { // el foco se queda dentro de la hoja
      var f = $$('a[href], button', hoja); if (!f.length) return;
      if (e.shiftKey && d.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && d.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  // Arrastrar la hoja hacia abajo la cierra.
  if (hoja) {
    var y0 = null;
    hoja.addEventListener('touchstart', function (e) { y0 = hoja.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
    hoja.addEventListener('touchmove', function (e) { if (y0 == null) return; var dy = e.touches[0].clientY - y0; if (dy > 0) { hoja.style.transition = 'none'; hoja.style.transform = 'translateY(' + dy + 'px)'; } }, { passive: true });
    hoja.addEventListener('touchend', function (e) {
      if (y0 == null) return; var dy = e.changedTouches[0].clientY - y0; y0 = null;
      hoja.style.transition = ''; hoja.style.transform = '';
      if (dy > 90) menu(false);
    });
  }

  // ---- Aparecer al verse ----
  var obs = 'IntersectionObserver' in window && !quieto ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); obs.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 }) : null;
  $$('.rev, .bt').forEach(function (el) { if (obs) obs.observe(el); else el.classList.add('visto'); });

  // ---- Cifra que cuenta ----
  function contar(el, de, a, ms) {
    if (quieto) { el.textContent = eur(a); return; }
    var t0 = null;
    (function paso(t) {
      if (!t0) t0 = t; var p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      el.textContent = eur(de + (a - de) * e);
      if (p < 1) requestAnimationFrame(paso);
    })(performance.now());
  }

  // ---- Móvil de arriba: un aviso del banco cae y se convierte en movimiento ----
  var mh = $('.movil-hero');
  if (mh) {
    var cifra = $('[data-cifra]', mh), gast = $('[data-gastado]', mh), barra = $('.ap-barra i', mh);
    var A = +cifra.getAttribute('data-a'), B = +cifra.getAttribute('data-luego'), GA = +gast.getAttribute('data-a'), GB = +gast.getAttribute('data-luego');
    if (quieto) { mh.classList.add('f-fila', 'f-calma'); cifra.textContent = eur(B); gast.textContent = eur(GB); barra.style.width = '76%'; }
    else {
      var vivo = false, timers = [], primera = true;
      var poner = function (f, ms) { timers.push(setTimeout(f, ms)); };
      var parar = function () { timers.forEach(clearTimeout); timers = []; };
      var ciclo = function () {
        parar();
        mh.classList.remove('f-aviso', 'f-fila', 'f-calma');
        if (primera) { contar(cifra, 0, A, 1400); barra.style.width = '78%'; primera = false; }
        else { contar(cifra, B, A, 700); gast.textContent = eur(GA); barra.style.width = '78%'; }
        poner(function () { mh.classList.add('f-aviso'); }, 2000);
        poner(function () { mh.classList.add('f-fila'); contar(cifra, A, B, 900); contar(gast, GA, GB, 900); barra.style.width = '76%'; }, 4200);
        poner(function () { mh.classList.add('f-calma'); }, 6000);
        poner(function () { if (vivo) ciclo(); }, 10500);
      };
      var visto = new IntersectionObserver(function (es) {
        var v = es[0].isIntersecting;
        if (v && !vivo) { vivo = true; ciclo(); } else if (!v && vivo) { vivo = false; parar(); }
      }, { threshold: .35 });
      cifra.textContent = eur(0);
      visto.observe(mh);
      d.addEventListener('visibilitychange', function () { if (d.hidden) { vivo = false; parar(); } });
    }
  }

  // ---- Historia: el paso que está en el centro manda la pantalla del móvil fijo ----
  var pasos = $$('.hist-paso'), escenas = $$('.hist-esc');
  if (pasos.length && escenas.length && 'IntersectionObserver' in window) {
    var marcar = function (i) {
      pasos.forEach(function (p, n) { p.classList.toggle('on', n === i); });
      escenas.forEach(function (s, n) { s.classList.toggle('on', n === i); });
    };
    marcar(0);
    var obsP = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) marcar(+e.target.getAttribute('data-paso')); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    pasos.forEach(function (p) { obsP.observe(p); });
  }

  // ---- Portada viva: gráficos que se dibujan al llegar y al tocarlos ----
  var vibra = function (ms) { try { if (!quieto && navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
  var reanimar = function (el) { el.classList.remove('anima'); void el.offsetWidth; el.classList.add('anima'); };
  $$('.bento .bt').forEach(function (bt) {
    if ('IntersectionObserver' in window) {
      var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { reanimar(bt); o.disconnect(); } }); }, { threshold: 0.4 });
      o.observe(bt);
    } else bt.classList.add('anima');
    var ult = 0;
    var otra = function () { var t = Date.now(); if (t - ult > 1600) { ult = t; reanimar(bt); } };
    bt.addEventListener('mouseenter', otra);
    bt.addEventListener('click', otra);
    bt.addEventListener('focusin', otra);
  });

  // ---- «Apunta en tres segundos»: el teclado se toca; si nadie lo toca, se apunta solo ----
  $$('[data-tec]').forEach(function (tec) {
    var cif = $('[data-v]', tec), cifB = $('.ap-tec-cifra', tec), toast = $('[data-toast]', tec);
    var chips = $$('.ap-ch', tec), teclas = $$('.ap-k', tec), btnG = $('[data-guardar]', tec);
    var txt = '12,50', fresco = true, solo = false, tocado = false, ultimo = 0, hecho = 0, guardando = false;
    var pinta = function () { cif.textContent = txt || '0'; cifB.classList.remove('pop'); void cifB.offsetWidth; cifB.classList.add('pop'); };
    var teclear = function (k) {
      if (fresco || solo) { txt = ''; fresco = false; solo = false; }
      if (k === '⌫') txt = txt.slice(0, -1);
      else if (k === ',') { if (txt.indexOf(',') < 0) txt = (txt || '0') + ','; }
      else { var p = txt.split(','); if (p.length > 1 ? p[1].length < 2 : p[0].length < 4) txt = (txt === '0' ? '' : txt) + k; }
      pinta();
    };
    var pulsa = function (el) { el.classList.add('pulsa'); setTimeout(function () { el.classList.remove('pulsa'); }, 150); };
    var elegir = function (c) { chips.forEach(function (x) { x.classList.toggle('on', x === c); }); };
    var guardar = function () {
      if (guardando) return; guardando = true; solo = false; hecho++;
      var c = chips.filter(function (x) { return x.classList.contains('on'); })[0];
      toast.textContent = (c ? $('em', c).textContent : '') + ' · −' + (txt || '0') + ' €';
      tec.classList.add('guardado'); vibra(18);
      setTimeout(function () { tec.classList.remove('guardado'); txt = ''; cif.textContent = '0'; guardando = false; ultimo = Date.now() - 5500; }, 1700);
    };
    teclas.forEach(function (b) { b.addEventListener('click', function () { tocado = true; ultimo = Date.now(); if (guardando) return; teclear(b.getAttribute('data-k')); pulsa(b); vibra(6); }); });
    chips.forEach(function (c) { c.addEventListener('click', function () { tocado = true; ultimo = Date.now(); elegir(c); pulsa(c); vibra(8); }); });
    btnG.addEventListener('click', function () { tocado = true; ultimo = Date.now(); if (!txt) { teclear('1'); } guardar(); });

    // Solo: teclea una cifra, elige la categoría y guarda; para en cuanto alguien toca.
    var GUION = [['2', '3', ',', '4', '0', 0], ['8', ',', '9', '5', 3], ['4', ',', '2', '0', 2], ['1', '2', ',', '5', '0', 1]];
    var cual = 0, idx = -1, vista = false;
    var escenaOn = function () { var e = tec.closest ? tec.closest('.hist-esc') : null; return !e || e.classList.contains('on'); };
    var libre = function () { return !quieto && vista && !d.hidden && escenaOn() && !guardando && Date.now() - ultimo > 6500; };
    new IntersectionObserver(function (es) { vista = es[0].isIntersecting; }, { threshold: 0.3 }).observe(tec);
    (function tic() {
      var espera = 330;
      if (libre()) {
        var g = GUION[cual % GUION.length];
        if (idx < 0) { txt = ''; fresco = false; solo = true; pinta(); idx = 0; espera = 500; }
        else if (idx < g.length - 1) { var k = g[idx++]; teclas.forEach(function (b) { if (b.getAttribute('data-k') === k) { pulsa(b); } }); var raw = txt; if (k === ',') { if (raw.indexOf(',') < 0) txt = (raw || '0') + ','; } else txt = raw + k; pinta(); espera = 280; }
        else if (idx === g.length - 1) { elegir(chips[g[idx]]); pulsa(chips[g[idx]]); idx++; espera = 700; }
        else { guardar(); idx = -1; cual++; espera = 2600; }
      } else if (idx >= 0 && !guardando) { idx = -1; }
      setTimeout(tic, espera);
    })();
  });

  // ---- «Elige tu color»: el panel se toca ----
  var gv = $('.gusto-vis');
  if (gv) {
    var quedaB = $('[data-queda]', gv), barra = $('[data-barra]', gv), tarj = $('.gusto-tarjeta', gv);
    var lista = $('[data-lista]', gv), plant = $('template[data-nuevas]', gv), btnA = $('[data-apuntar]', gv), flota = $('.gusto-flota', gv);
    var queda = 412.3, total = 650, nuevas = plant ? Array.prototype.slice.call(plant.content.children) : [], n = 0;
    var anchoBarra = function () { if (barra) barra.style.width = Math.max(6, Math.round(queda / total * 100)) + '%'; };
    anchoBarra();
    var vista2 = function (k) {
      $$('[data-gv]', gv).forEach(function (b) { var on = b.getAttribute('data-gv') === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
      $$('.gv', gv).forEach(function (p) {
        var on = p.getAttribute('data-gvp') === k;
        if (on && !p.classList.contains('on')) { p.classList.remove('on'); void p.offsetWidth; }
        p.classList.toggle('on', on);
      });
    };
    $$('[data-gv]', gv).forEach(function (b) { b.addEventListener('click', function () { gv.classList.add('tocado'); vista2(b.getAttribute('data-gv')); vibra(6); }); });
    if (btnA) btnA.addEventListener('click', function () {
      gv.classList.add('tocado'); vibra(14);
      var f = nuevas[n % nuevas.length].cloneNode(true); n++;
      var imp = parseNum($('.ap-imp', f).textContent.replace('−', '-').replace(/ /g, ' '));
      var gasto = Math.abs(imp) || 5;
      f.classList.add('nueva'); lista.insertBefore(f, lista.firstChild);
      while (lista.children.length > 4) lista.removeChild(lista.lastChild);
      var de = queda; queda = Math.max(40, queda - gasto); if (n % 6 === 0) queda = 412.3;
      contar(quedaB, de, queda, 650); anchoBarra();
      tarj.classList.remove('late'); void tarj.offsetWidth; tarj.classList.add('late');
      flota.textContent = '−' + eur(gasto); flota.classList.remove('sube'); void flota.offsetWidth; flota.classList.add('sube');
      if (!$('.gv.on', gv) || $('.gv.on', gv).getAttribute('data-gvp') !== 'lis') vista2('lis');
    });
  }

  // Número escrito a mano. En español «1.234,56»; en inglés «1,234.56». Si se escribe al revés, se entiende igual.
  var parseNum = function (txt) {
    var x = String(txt).replace(/[\s€]/g, '');
    var c = x.lastIndexOf(','), p = x.lastIndexOf('.');
    if (c >= 0 && p >= 0) x = c > p ? x.replace(/\./g, '').replace(',', '.') : x.replace(/,/g, '');
    else if (c >= 0) x = (EN && /^\d{1,3}(,\d{3})+$/.test(x)) ? x.replace(/,/g, '') : x.replace(',', '.');
    else if (p >= 0 && !EN && /^\d{1,3}(\.\d{3})+$/.test(x)) x = x.replace(/\./g, '');
    return parseFloat(x);
  };

  // ---- Demo de Juntos ----
  var demo = $('[data-demo]');
  if (demo) {
    var inp = $('[data-demo-imp]', demo), res = $('[data-demo-res]', demo), wa = $('[data-demo-wa]', demo);
    var bS = $('[data-demo-saldar]', demo), bO = $('[data-demo-otra]', demo), caras = $$('.demo-cara', demo), tplOk = $('[data-ic-ok]', demo);
    var saldado = false;
    var leer = function () { var v = parseNum(inp.value); return isFinite(v) && v > 0 ? Math.min(v, 99999) : 0; };
    var pintar = function (salta) {
      var tot = leer(), parte = Math.round(tot / 3 * 100) / 100, otros = Math.round((tot - parte) * 100) / 100;
      caras.forEach(function (c) {
        $('[data-parte]', c).textContent = saldado ? (c.getAttribute('data-cara') === 'tu' ? eur(parte) : L('En paz', 'All square')) : eur(parte);
        if (salta && !quieto) { c.classList.remove('salta'); void c.offsetWidth; c.classList.add('salta'); }
      });
      wa.textContent = eur(parte);
      res.innerHTML = saldado ? '<span class="paz">' + (tplOk ? tplOk.innerHTML : '') + L('Todo saldado', 'All settled') + '</span>' : (tot ? L('Te deben', "You're owed") + ' <b>' + eur(otros) + '</b>' : L('Escribe cuánto costó', 'Enter what it cost'));
    };
    var ultimo = '';
    inp.addEventListener('input', function () {
      inp.value = inp.value.replace(/[^0-9.,]/g, '');
      if (saldado) { saldado = false; bS.hidden = false; bO.hidden = true; }
      var ahora = String(leer()); pintar(ahora !== ultimo); ultimo = ahora;
    });
    bS.addEventListener('click', function () { if (!leer()) return; saldado = true; bS.hidden = true; bO.hidden = false; pintar(true); bO.focus(); });
    bO.addEventListener('click', function () { saldado = false; bO.hidden = true; bS.hidden = false; inp.value = '60'; pintar(true); inp.focus(); });
    pintar(false);
  }

  // ---- Descargar: siempre en el mismo orden (iPhone, Android, navegador); ya no se esconde ninguna tienda ----

  // ---- Legales: el índice marca la sección en la que estás ----
  var ind = $$('.legal-indice a');
  if (ind.length && 'IntersectionObserver' in window) {
    var obsL = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) ind.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); });
    }, { rootMargin: '-20% 0px -70% 0px' });
    $$('.prosa section').forEach(function (s) { obsL.observe(s); });
  }

  // ---- Herramienta «Dividir una cuenta»: todo en el navegador, sin guardar nada ----
  var cd = $('[data-dividir]');
  if (cd) {
    var cT = $('[data-total]', cd), cP = $('[data-pers]', cd), cC = $('[data-cada]', cd), cD = $('[data-detalle]', cd), cW = $('[data-wa]', cd);
    var pers = 4, prop = 0;
    var num = function (x) { var n = parseNum(x); return isFinite(n) && n > 0 ? n : 0; };
    var calc = function () {
      var tot = num(cT.value), cent = Math.round(tot * (1 + prop / 100) * 100), base = Math.floor(cent / pers), resto = cent - base * pers;
      cP.textContent = pers;
      cC.textContent = eur(base / 100);
      var det = 'Total ' + eur(cent / 100) + (prop ? L(' con ' + prop + ' % de propina', ' with a ' + prop + '% tip') : '');
      if (resto) det += ' · ' + resto + (EN ? (resto === 1 ? ' person pays' : ' people pay') + ' 1 cent more' : (resto === 1 ? ' persona paga' : ' personas pagan') + ' 1 céntimo más');
      cD.textContent = tot ? det : L('Escribe el total de la cuenta', 'Enter the bill total');
      cW.href = 'https://wa.me/?text=' + encodeURIComponent(L('Somos ' + pers + ': toca a ' + eur(base / 100) + ' cada uno (' + det.charAt(0).toLowerCase() + det.slice(1) + ').', 'There are ' + pers + ' of us: ' + eur(base / 100) + ' each (' + det.charAt(0).toLowerCase() + det.slice(1) + ').'));
      cW.hidden = !tot;
    };
    cT.addEventListener('input', calc);
    $('[data-mas]', cd).addEventListener('click', function () { if (pers < 50) { pers++; calc(); } });
    $('[data-menos]', cd).addEventListener('click', function () { if (pers > 2) { pers--; calc(); } });
    $$('[data-prop]', cd).forEach(function (b) { b.addEventListener('click', function () { prop = +b.getAttribute('data-prop'); $$('[data-prop]', cd).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); calc(); }); });
    calc();
  }
  // ---- Herramienta «Gasolina de un viaje»: lo que escribes se queda en el navegador; solo se pide el precio del día de la provincia ----
  var cg = $('[data-gasolina]');
  if (cg) {
    var combs = JSON.parse(cg.getAttribute('data-combustibles')); // [clave, nombre, precio orientativo, consumo típico]
    var gKm = $('[data-km]', cg), gCons = $('[data-cons]', cg), gPrecio = $('[data-precio]', cg), gNota = $('[data-precio-nota]', cg);
    var gComb = $('[data-comb]', cg), gProv = $('[data-prov]', cg), gPers = $('[data-pers]', cg), gCoste = $('[data-coste]', cg);
    var gDet = $('[data-detalle]', cg), gCada = $('[data-cada]', cg), gWa = $('[data-wa]', cg);
    var gVuelta = 0, gN = 1, gConsTocado = false, gPrecioTocado = false, hoy = {}; // hoy[provincia] = { producto: { precio, fecha, prov } }
    var nG = function (t) { t = String(t).replace(/\s|€/g, ''); if (/,/.test(t)) t = t.replace(/\./g, '').replace(',', '.'); var n = parseFloat(t); return isFinite(n) && n > 0 ? n : 0; };
    var coma = function (n, d) { return n.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d }); };
    var combDe = function () { return combs.filter(function (c) { return c[0] === gComb.value; })[0] || combs[0]; };
    var fechaCorta = function (f) { var x = new Date(f + 'T12:00:00'); return isNaN(x) ? '' : x.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', ''); };
    var nombreProv = function () { var t = gProv.options[gProv.selectedIndex].text; return t === 'Toda España' ? 'España' : t; };
    var calcG = function () {
      var km = nG(gKm.value) * (gVuelta ? 2 : 1), cons = nG(gCons.value), pr = nG(gPrecio.value), n = gN;
      gPers.textContent = n;
      var litros = km * cons / 100, cent = Math.round(litros * pr * 100);
      var ok = km > 0 && cons > 0 && pr > 0;
      gCoste.textContent = ok ? coma(cent / 100, 2) + ' €' : '— €';
      gDet.textContent = ok ? coma(km, km % 1 ? 1 : 0) + ' km · ' + coma(litros, 1) + ' litros · ' + coma(pr, 3) + ' €/l' : 'Escribe los kilómetros, el consumo y el precio';
      var base = Math.floor(cent / n), resto = cent - base * n;
      gCada.hidden = !(ok && n > 1);
      if (ok && n > 1) gCada.textContent = 'Toca a ' + coma(base / 100, 2) + ' € cada uno' + (resto ? ' (' + resto + (resto === 1 ? ' persona paga' : ' personas pagan') + ' 1 céntimo más)' : '') + '.';
      gWa.hidden = !ok;
      var txt = 'La gasolina del viaje (' + coma(km, km % 1 ? 1 : 0) + ' km) sale por unos ' + coma(cent / 100, 2) + ' €' + (n > 1 ? ': ' + coma(base / 100, 2) + ' € cada uno entre ' + n : '') + '.';
      gWa.href = 'https://wa.me/?text=' + encodeURIComponent(txt);
    };
    var ponerPrecio = function () {
      var c = combDe(), d = (hoy[gProv.value] || {})[c[0]];
      if (gPrecioTocado) { gNota.textContent = 'Tu precio'; }
      else if (d) { gPrecio.value = coma(d.precio, 3); gNota.textContent = 'Media en ' + (d.prov === 'ES' ? 'España' : nombreProv()) + ', ' + fechaCorta(d.fecha); }
      else { gPrecio.value = coma(c[2], 2); gNota.textContent = 'Precio orientativo'; }
      calcG();
    };
    // Dirección y clave pública de Supabase: las del archivo /config.js de la app (el mismo que ya usa), no se escribe nada aquí.
    var cfgSupabase = function (fin) {
      var c = window.SUPABASE_CONFIG;
      if (c && c.url && c.anonKey) return fin(c);
      var s = d.createElement('script'); s.src = '/config.js';
      s.onload = function () { c = window.SUPABASE_CONFIG; fin(c && c.url && c.anonKey ? c : null); };
      s.onerror = function () { fin(null); };
      d.head.appendChild(s);
    };
    var cargarHoy = function () {
      var prov = gProv.value;
      if (hoy[prov]) return ponerPrecio();
      cfgSupabase(function (c) {
        if (!c || !window.fetch) return;
        var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 5000);
        var url = c.url + '/rest/v1/precios_carburante?select=fecha,provincia,producto,precio&order=fecha.desc&limit=200&provincia=in.(' + (prov === 'ES' ? 'ES' : prov + ',ES') + ')';
        fetch(url, { headers: { apikey: c.anonKey, Authorization: 'Bearer ' + c.anonKey }, signal: ctl ? ctl.signal : undefined })
          .then(function (r) { return r.ok ? r.json() : []; })
          .then(function (filas) {
            var por = {};
            (Array.isArray(filas) ? filas : []).forEach(function (f) {
              if (!(f.precio > 0)) return;
              var ya = por[f.producto];
              // la de la provincia gana a la de España; entre iguales, la más reciente (vienen ordenadas)
              if (!ya || (f.provincia === prov && ya.prov !== prov)) por[f.producto] = { precio: +f.precio, fecha: f.fecha, prov: f.provincia };
            });
            hoy[prov] = por; if (gProv.value === prov) ponerPrecio();
          })
          .catch(function () { /* sin precio del día: se queda el orientativo */ })
          .then(function () { clearTimeout(t); });
      });
    };
    try { var pg = localStorage.getItem('pw-prov'); if (pg && gProv.querySelector('option[value="' + pg + '"]')) gProv.value = pg; } catch (e) { /* sin almacenamiento */ }
    gKm.addEventListener('input', calcG); gCons.addEventListener('input', function () { gConsTocado = true; calcG(); });
    gPrecio.addEventListener('input', function () { gPrecioTocado = true; gNota.textContent = 'Tu precio'; calcG(); });
    gComb.addEventListener('change', function () { gPrecioTocado = false; if (!gConsTocado) gCons.value = coma(combDe()[3], 1); ponerPrecio(); });
    gProv.addEventListener('change', function () { gPrecioTocado = false; guardar('pw-prov', gProv.value); ponerPrecio(); cargarHoy(); });
    $('[data-mas]', cg).addEventListener('click', function () { if (gN < 9) { gN++; calcG(); } });
    $('[data-menos]', cg).addEventListener('click', function () { if (gN > 1) { gN--; calcG(); } });
    $$('[data-vuelta]', cg).forEach(function (b) { b.addEventListener('click', function () { gVuelta = +b.getAttribute('data-vuelta'); $$('[data-vuelta]', cg).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); calcG(); }); });
    ponerPrecio(); cargarHoy();
  }
  // ---- Calculadora «Lotería compartida»: todo en el navegador; los números solo viajan en el enlace que compartes ----
  var cl = $('[data-loteria]');
  if (cl) {
    var PREM = JSON.parse(cl.getAttribute('data-premios')), COMP = JSON.parse(cl.getAttribute('data-compras') || '[]');
    var lSel = $('[data-premio]', cl), lOtro = $('[data-otro]', cl), lOtroImp = $('[data-otro-imp]', cl), lDec = $('[data-dec]', cl), lPers = $('[data-pers]', cl);
    var lIg = $('[data-iguales]', cl), lDis = $('[data-distinto]', cl), lFilas = $('[data-filas]', cl), lSuma = $('[data-suma]', cl);
    var lTit = $('[data-res-tit]', cl), lRes = $('[data-res]', cl), lDet = $('[data-detalle]', cl), lRep = $('[data-reparto]', cl), lWa = $('[data-wa]', cl);
    var st = { s: 'navidad', p: 'gordo', o: 1000, d: 1, m: 'i', n: 4, g: [['Tú', 10], ['Ana', 5], ['Luis', 5]] };
    var miles = function (n) { return n.toLocaleString('es-ES', { maximumFractionDigits: 2 }) + ' €'; };
    // Cifras redondas sin «,00» (los premios grandes no caben con céntimos en un móvil pequeño).
    var eurL = function (n) { return Math.round(n * 100) % 100 ? eur(n) : miles(n); };
    // Igual que calc-cuentas.js (la prueba 277 lo comprueba): céntimos sueltos a los restos más grandes.
    var repartir = function (cent, pesos) {
      var tot = pesos.reduce(function (a, b) { return a + b; }, 0);
      if (!(tot > 0)) return pesos.map(function () { return 0; });
      var ex = pesos.map(function (p) { return cent * p / tot; }), base = ex.map(Math.floor);
      var sobra = cent - base.reduce(function (a, b) { return a + b; }, 0);
      ex.map(function (x, i) { return [x - base[i], i]; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).forEach(function (r) { if (sobra > 0) { base[r[1]]++; sobra--; } });
      return base;
    };
    // «¿Qué me compro con esto?»: igual que candidatas() de calc-cuentas.js (la prueba 277 lo comprueba).
    var candidatas = function (euros) {
      var c = Math.round(euros * 100);
      var da = COMP.filter(function (x) { return Math.round(x[3] * 100) <= c; });
      if (!da.length) return [];
      var buenas = da.filter(function (x) { return Math.round(x[3] * 100) * 8 >= c; });
      return (buenas.length ? buenas : [da[da.length - 1]]).map(function (x) { return x[0]; });
    };
    var cBtn = $('[data-compra-btn]', cl), cCaja = $('[data-compra]', cl), cTile = $('[data-compra-tile]', cl), cIntro = $('[data-compra-intro]', cl), cNom = $('[data-compra-nombre]', cl), cNota = $('[data-compra-nota]', cl), cOtra = $('[data-compra-otra]', cl);
    var FONDOS = ['linear-gradient(150deg,#3B2A8E,#1A1050)', 'linear-gradient(150deg,#8E2A3F,#3A0F1C)', 'linear-gradient(150deg,#12664C,#06291F)', 'linear-gradient(150deg,#1B4FA3,#0A1F47)', 'linear-gradient(150deg,#9A5410,#3F2005)', 'linear-gradient(150deg,#9A2A6C,#40102D)'];
    var compra = null, vistas = [], miParteAct = 0, introAct = '';
    var elegir = function (cands) {
      var libres = cands.filter(function (k) { return vistas.indexOf(k) < 0; });
      if (!libres.length) { vistas = []; libres = cands; }
      var k = libres[Math.floor(Math.random() * libres.length)];
      vistas.push(k);
      return COMP.filter(function (x) { return x[0] === k; })[0];
    };
    var pintarCompra = function () {
      if (!compra) { cCaja.hidden = true; return; }
      var it = compra, c = Math.floor(Math.round(miParteAct * 100) / Math.round(it[3] * 100)), sobra = Math.round((miParteAct - c * it[3]) * 100) / 100;
      var ruta = cl.getAttribute('data-compras-ruta');
      cTile.style.background = FONDOS[it[5]];
      cTile.innerHTML = '<i class="ct-c ct-c1"></i><i class="ct-c ct-c2"></i><i class="ct-c ct-c3"></i><img class="ct-main" src="' + ruta + it[4] + '.svg" alt="" width="128" height="128">' + (it[7] ? '<img class="ct-extra" src="' + ruta + it[7] + '.svg" alt="" width="64" height="64">' : '') + '<span class="ct-precio">' + miles(it[3]) + '</span>';
      cIntro.textContent = introAct;
      cNom.innerHTML = c > 1 ? '<b>' + c.toLocaleString('es-ES') + ' ×</b> ' + it[1] : '<b>' + it[2].replace(/^(un|una|el|la) /, '$1&nbsp;') + '</b>';
      cNota.textContent = it[6] + (sobra >= 1 ? ' Te sobran ' + miles(sobra) + '.' : '');
      cCaja.hidden = false;
    };
    var textoCompra = function () { return compra ? (introAct + ' ' + (Math.floor(Math.round(miParteAct * 100) / Math.round(compra[3] * 100)) > 1 ? Math.floor(Math.round(miParteAct * 100) / Math.round(compra[3] * 100)).toLocaleString('es-ES') + ' × ' + compra[1] : compra[2]) + '.') : ''; };
    cBtn.addEventListener('click', function () { var c = candidatas(miParteAct); if (!c.length) return; compra = elegir(c); pintarCompra(); calcL(); try { cCaja.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* sin scroll suave */ } });
    cOtra.addEventListener('click', function () { var c = candidatas(miParteAct); if (!c.length) return; compra = elegir(c); pintarCompra(); calcL(); });
    // Fechas de los sorteos: cuántos días faltan (en el navegador, con la fecha de hoy).
    $$('[data-sorteo-fecha]').forEach(function (li) {
      var f = li.getAttribute('data-fecha').split('-'), hoy = new Date(), d0 = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()), d1 = new Date(+f[0], +f[1] - 1, +f[2]);
      var dias = Math.round((d1 - d0) / 86400000), em = $('[data-falta]', li);
      em.textContent = dias > 1 ? 'Faltan ' + dias + ' días' : dias === 1 ? '¡Es mañana!' : dias === 0 ? '¡Es hoy!' : 'Ya se jugó';
      if (dias >= 0 && dias <= 14) li.classList.add('cerca');
    });
    var premioDe = function () { var f = PREM[st.s].filter(function (x) { return x[0] === st.p; })[0] || PREM[st.s][0]; return f[0] === 'otro' ? st.o : f[2]; };
    var nombreDe = function () { var f = PREM[st.s].filter(function (x) { return x[0] === st.p; })[0] || PREM[st.s][0]; return f[0] === 'otro' ? 'un premio' : (f[0] === 'gordo' ? 'el Gordo' : f[1].charAt(0).toLowerCase() + f[1].slice(1)); };
    var opciones = function () {
      lSel.innerHTML = PREM[st.s].map(function (x) { return '<option value="' + x[0] + '">' + x[1] + (x[2] ? ' · ' + miles(x[2]) : '') + '</option>'; }).join('');
      if (!PREM[st.s].some(function (x) { return x[0] === st.p; })) st.p = PREM[st.s][0][0];
      lSel.value = st.p;
    };
    var limpiar = function (t) { return String(t).replace(/[<>&"]/g, '').slice(0, 20); };
    var pintarFilas = function () {
      lFilas.innerHTML = st.g.map(function (f, i) {
        return '<li class="calc-persona"><input type="text" maxlength="20" autocomplete="off" value="' + limpiar(f[0]) + '" placeholder="Nombre" aria-label="Nombre de la persona ' + (i + 1) + '" data-nom="' + i + '">' +
          '<span class="calc-num"><input type="text" inputmode="decimal" autocomplete="off" value="' + String(f[1]).replace('.', ',') + '" aria-label="Lo que puso la persona ' + (i + 1) + '" data-eur="' + i + '"><b>€</b></span>' +
          (st.g.length > 2 ? '<button type="button" class="calc-quitar" data-quitar="' + i + '" aria-label="Quitar a la persona ' + (i + 1) + '">×</button>' : '') + '</li>';
      }).join('');
    };
    var enlace = function () {
      var q = 's=' + st.s + '&p=' + st.p + (st.p === 'otro' ? '&o=' + st.o : '') + '&d=' + st.d + '&m=' + st.m + (st.m === 'i' ? '&n=' + st.n : '&g=' + encodeURIComponent(st.g.map(function (f) { return limpiar(f[0]).replace(/[:,]/g, ' ') + ':' + f[1]; }).join(',')));
      return location.origin + location.pathname + '?' + q;
    };
    var calcL = function () {
      var premio = premioDe(), cP = Math.round(premio * 100);
      var hacDec = Math.round(Math.max(0, premio - 40000) * 0.2 * 100);
      var bruto = cP * st.d, hac = hacDec * st.d, neto = bruto - hac;
      var pesos = st.m === 'i' ? Array.apply(null, Array(st.n)).map(function () { return 1; }) : st.g.map(function (f) { return f[1] > 0 ? f[1] : 0; });
      var cada = repartir(neto, pesos), totPuesto = pesos.reduce(function (a, b) { return a + b; }, 0);
      lDec.textContent = st.d; lPers.textContent = st.n;
      lOtro.hidden = st.p !== 'otro';
      lIg.hidden = st.m !== 'i'; lDis.hidden = st.m === 'i';
      var ok = premio > 0 && totPuesto > 0;
      var det = (st.d > 1 ? st.d + ' décimos · ' : '') + 'Premio ' + miles(bruto / 100) + ' · ' + (hac ? 'Hacienda ' + miles(hac / 100) + ' · Os quedan ' + miles(neto / 100) : 'Sin impuestos: no pasa de 40.000 € por décimo');
      lDet.textContent = ok ? det : 'Escribe el premio y lo que puso cada uno';
      if (st.m === 'i') {
        var min = Math.min.apply(null, cada), mas = cada.filter(function (c) { return c > min; }).length;
        lTit.textContent = st.n === 1 ? 'Te tocan' : 'A cada uno le tocan';
        lRes.textContent = ok ? eurL(min / 100) : '— €';
        if (ok && mas) lDet.textContent += ' · ' + mas + (mas === 1 ? ' persona cobra' : ' personas cobran') + ' 1 céntimo más';
        lRep.hidden = true;
      } else {
        lTit.textContent = 'En total os quedan';
        lRes.textContent = ok ? eurL(neto / 100) : '— €';
        lRep.hidden = !ok;
        lRep.innerHTML = ok ? st.g.map(function (f, i) { return '<li><span><b>' + (limpiar(f[0]) || 'Persona ' + (i + 1)) + '</b><small>puso ' + miles(pesos[i]) + ' · ' + (Math.round(pesos[i] / totPuesto * 1000) / 10).toLocaleString('es-ES') + ' %</small></span><b>' + eurL(cada[i] / 100) + '</b></li>'; }).join('') : '';
        lSuma.textContent = totPuesto ? 'Entre todos pusisteis ' + miles(totPuesto) + '.' : '';
      }
      var miParte = st.m === 'i' ? Math.min.apply(null, cada) / 100 : cada[0] / 100, quien = st.m === 'i' || /^t[uú]$/i.test(st.g[0][0]) || !st.g[0][0] ? 'Con tus' : 'Con los';
      miParteAct = ok ? miParte : 0;
      introAct = quien === 'Con los' ? 'Con los ' + miles(miParteAct) + ' de ' + (limpiar(st.g[0][0]) || 'la persona 1') + ' se compra' : 'Con tus ' + miles(miParteAct) + ' te compras';
      var hayCompra = ok && candidatas(miParteAct).length > 0;
      cBtn.hidden = !hayCompra;
      if (!hayCompra) compra = null;
      else if (compra && Math.round(compra[3] * 100) > Math.round(miParteAct * 100)) compra = elegir(candidatas(miParteAct));
      pintarCompra();
      var dap = ok && compra ? textoCompra() : '';
      lWa.hidden = !ok;
      var txt = '¡Nos ha tocado ' + nombreDe() + '! (' + miles(premio) + ' al décimo' + (st.d > 1 ? ', ' + st.d + ' décimos' : '') + '). ' + (hac ? 'Quitando lo de Hacienda nos quedan ' + miles(neto / 100) : 'Son ' + miles(neto / 100) + ' sin impuestos') +
        (st.m === 'i' ? (st.n > 1 ? ': ' + eurL(Math.min.apply(null, cada) / 100) + ' para cada uno.' : '.') : ':\n' + st.g.map(function (f, i) { return '· ' + (limpiar(f[0]) || 'Persona ' + (i + 1)) + ': ' + eurL(cada[i] / 100); }).join('\n')) +
        (dap ? '\n' + dap : '') + '\nPalomApp es gratis. Cuentas hechas aquí: ' + enlace();
      lWa.href = 'https://wa.me/?text=' + encodeURIComponent(txt);
      try { history.replaceState(null, '', enlace().replace(location.origin, '')); } catch (e) { /* sin historial: no pasa nada */ }
    };
    // Lo que venga en el enlace compartido.
    (function () {
      var q = {}; location.search.slice(1).split('&').forEach(function (x) { var k = x.split('='); if (k[0]) q[k[0]] = decodeURIComponent((k[1] || '').replace(/\+/g, ' ')); });
      if (PREM[q.s]) st.s = q.s;
      if (q.p) st.p = q.p;
      var n;
      if ((n = parseNum(q.o)) > 0) st.o = Math.min(n, 1e8);
      if ((n = parseInt(q.d, 10)) >= 1) st.d = Math.min(n, 50);
      if (q.m === 'd' || q.m === 'i') st.m = q.m;
      if ((n = parseInt(q.n, 10)) >= 1) st.n = Math.min(n, 50);
      if (q.g) { var g = q.g.split(',').map(function (x) { var k = x.split(':'); return [limpiar(k[0]), Math.max(0, parseNum(k[1]) || 0)]; }).filter(function (f) { return f[0] || f[1]; }).slice(0, 30); if (g.length >= 1) st.g = g; }
    })();
    opciones(); pintarFilas();
    lOtroImp.value = miles(st.o).replace(' €', '');
    $$('[data-sorteo]', cl).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-sorteo') === st.s)); });
    $$('[data-modo]', cl).forEach(function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-modo') === 'iguales') === (st.m === 'i'))); });
    $$('[data-sorteo]', cl).forEach(function (b) { b.addEventListener('click', function () { st.s = b.getAttribute('data-sorteo'); $$('[data-sorteo]', cl).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); opciones(); calcL(); }); });
    $$('[data-modo]', cl).forEach(function (b) { b.addEventListener('click', function () { st.m = b.getAttribute('data-modo') === 'iguales' ? 'i' : 'd'; $$('[data-modo]', cl).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); calcL(); }); });
    lSel.addEventListener('change', function () { st.p = lSel.value; calcL(); if (st.p === 'otro') lOtroImp.focus(); });
    lOtroImp.addEventListener('input', function () { var n = parseNum(lOtroImp.value); st.o = isFinite(n) && n > 0 ? Math.min(n, 1e8) : 0; calcL(); });
    $('[data-dec-mas]', cl).addEventListener('click', function () { if (st.d < 50) { st.d++; calcL(); } });
    $('[data-dec-menos]', cl).addEventListener('click', function () { if (st.d > 1) { st.d--; calcL(); } });
    $('[data-mas]', cl).addEventListener('click', function () { if (st.n < 50) { st.n++; calcL(); } });
    $('[data-menos]', cl).addEventListener('click', function () { if (st.n > 1) { st.n--; calcL(); } });
    $('[data-anadir]', cl).addEventListener('click', function () { if (st.g.length < 30) { st.g.push(['', 5]); pintarFilas(); calcL(); var u = $$('[data-nom]', lFilas).pop(); if (u) u.focus(); } });
    lFilas.addEventListener('input', function (e) {
      var t = e.target, i;
      if (t.hasAttribute('data-nom')) { i = +t.getAttribute('data-nom'); st.g[i][0] = limpiar(t.value); }
      else if (t.hasAttribute('data-eur')) { i = +t.getAttribute('data-eur'); var n = parseNum(t.value); st.g[i][1] = isFinite(n) && n > 0 ? Math.min(n, 1e6) : 0; }
      calcL();
    });
    lFilas.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-quitar]') : null;
      if (!b) return; st.g.splice(+b.getAttribute('data-quitar'), 1); pintarFilas(); calcL();
    });
    calcL();
  }
  // ---- Visor de últimos artículos (home): las flechas mueven una «página» y se apagan en los extremos ----
  $$('[data-visor]').forEach(function (v) {
    var sec = v.parentNode, fls = $$('[data-vis]', sec), caja = $('[data-vis-fl]', sec);
    var pasos = function () { var t = $('.visor-t', v); return t ? t.getBoundingClientRect().width + 14 : v.clientWidth; };
    var pintar = function () {
      var max = v.scrollWidth - v.clientWidth - 2;
      if (caja) caja.hidden = max <= 0;
      fls.forEach(function (b) { b.disabled = +b.getAttribute('data-vis') < 0 ? v.scrollLeft <= 2 : v.scrollLeft >= max; });
    };
    fls.forEach(function (b) {
      b.addEventListener('click', function () { var n = Math.max(1, Math.round(v.clientWidth / pasos())); v.scrollBy({ left: +b.getAttribute('data-vis') * n * pasos(), behavior: quieto ? 'auto' : 'smooth' }); });
    });
    v.addEventListener('scroll', function () { window.requestAnimationFrame(pintar); }, { passive: true });
    v.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); v.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * pasos(), behavior: quieto ? 'auto' : 'smooth' }); } });
    window.addEventListener('resize', pintar); pintar();
  });
  // ---- Vídeos de nuestras redes: al pulsar la portada se cambia por el vídeo (antes no se descarga nada) ----
  d.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-rv]') : null;
    if (!b) return;
    $$('.rv-vid video').forEach(function (v) { v.pause(); });
    var v = d.createElement('video'), img = $('img', b);
    v.src = b.getAttribute('data-rv'); v.controls = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.autoplay = true;
    if (img) v.poster = img.currentSrc || img.src;
    v.setAttribute('aria-label', (b.getAttribute('aria-label') || '').replace(/^Ver el vídeo /, ''));
    b.parentNode.replaceChild(v, b);
    var p = v.play && v.play(); if (p && p.catch) p.catch(function () { /* el navegador no deja empezar solo: queda el botón de play del vídeo */ });
    v.focus({ preventScroll: true });
  });
  // Si empieza otro vídeo, el anterior se para.
  d.addEventListener('play', function (e) { if (e.target.tagName === 'VIDEO') $$('.rv-vid video').forEach(function (v) { if (v !== e.target) v.pause(); }); }, true);
})();
