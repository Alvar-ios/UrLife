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
  var eur = function (n) { return EN ? '€' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'; };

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

  // ---- Descargar: pone primero tu móvil ----
  var ua = navigator.userAgent || '', so = /android/i.test(ua) ? 'android' : /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : '';
  if (so) {
    var plats = $('[data-plats]');
    if (plats) { var mio = $('.plat[data-so="' + so + '"]', plats); if (mio) { plats.insertBefore(mio, plats.firstChild); mio.classList.add('tuyo'); } }
    // En el móvil, de las dos tiendas se enseña solo la suya (en la portada).
    $$('.hero .tiendas, .descarga .tiendas').forEach(function (t) { $$('.tienda', t).forEach(function (b) { if (b.getAttribute('data-so') !== so) b.hidden = true; }); });
  }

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
})();
