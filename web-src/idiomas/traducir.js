// Pasa una página montada en español al inglés, trozo a trozo: cada texto (o atributo, o dato de buscadores) se busca ENTERO
// en el diccionario (idiomas/en*.js). Lo que no está se anota en `faltan` y la prueba 230 falla: así ninguna frase se queda en español sin que se vea.
// Los importes y porcentajes de las maquetas (1.850,00 € → €1,850.00) se pasan con reglas, no con el diccionario.
// Todo texto con letras tiene que estar en el diccionario (los nombres que no cambian, como «Android», van también, igual en los dos lados).
const hayLetras = (t) => /[a-zA-Záéíóúñ]{2,}/.test(String(t).replace(/&[a-z]+;|&#\d+;/gi, ' '));
// Solo cifras, signos y «min»: no hay nada que traducir (p. ej. «· 2 min»).
const SOLO_CIFRAS = /^[\s\d·.,:;\-–—+/%€]*(min|h)?[\s\d·.,:;\-–—+/%€]*$/;
const quitaTags = (t) => String(t).replace(/<[^>]+>/g, '');
// ¿Parece español? (tildes, ñ, ¿ ¡ o palabras muy de español). Lo que no lo parece (marcas, números, «Android») se deja tal cual.
const ES_RE = /[áéíóúñ¿¡ü]|\b(el|la|los|las|de|del|que|con|para|por|una|tu|tus|te|se|es|en|y|al|su|sin|como|muy|ya|más|todo|esta|este|cada|hoy|solo)\b/i;
const parecesEspanol = (t) => ES_RE.test(quitaTags(t).replace(/&[a-z]+;|&#\d+;/gi, ' '));

const sinCifras = (t) => String(t).replace(/(−|\+|-)?[\d.,]+(?:&nbsp;|\s)?[€%]/g, ' ');
function miles(n) { return n.replace(/\./g, '').replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function reglas(s) {
  return s
    .replace(/(−|\+|-)?(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?(?:&nbsp;|\s)?€/g, (m, sg, ent, dec) => (sg || '') + '€' + miles(ent) + (dec ? '.' + dec : ''))
    .replace(/(\d+),(\d+)(?:&nbsp;|\s)%/g, '$1.$2%')
    .replace(/(\d+)(?:&nbsp;|\s)%/g, '$1%');
}

function crear(dic0, propios) {
  const dic = Object.assign({}, dic0);
  (propios || []).forEach((t) => { if (!(t in dic)) dic[t] = t; });
  const claves = Object.keys(dic);
  const ricas = claves.filter((k) => k.includes('<')).sort((a, b) => b.length - a.length);
  const sin = new Map();
  claves.forEach((k) => { const q = quitaTags(k); if (!sin.has(q)) sin.set(q, quitaTags(dic[k])); });
  const faltan = new Set();

  const buscar = (t) => (Object.prototype.hasOwnProperty.call(dic, t) ? dic[t] : null);
  // Un texto suelto (ya sin espacios de los lados): diccionario, o reglas de importes; si parece español y no está, se anota.
  function texto(t, donde) {
    const x = buscar(t);
    if (x !== null) return x;
    const r = reglas(t);
    if (SOLO_CIFRAS.test(t) || !hayLetras(sinCifras(t))) return r; // solo importes y porcentajes: se pasan con las reglas
    faltan.add((donde ? donde + ' · ' : '') + t);
    return t;
  }
  const dato = (t) => { // un texto dentro de datos para buscadores (sin etiquetas)
    const x = buscar(t); if (x !== null) return x;
    if (sin.has(t)) return sin.get(t);
    if (!hayLetras(sinCifras(t)) || /^https?:|^[\w.+-]+@[\w.-]+$/.test(t)) return reglas(t);
    faltan.add('JSON-LD · ' + t);
    return t;
  };
  const recorre = (v, clave) => {
    if (typeof v === 'string') return /^(url|@id|@type|item|image|logo|email|datePublished|dateModified|mainEntityOfPage|inLanguage|operatingSystem|applicationCategory|priceCurrency|price)$/.test(clave || '') ? v : dato(v);
    if (Array.isArray(v)) return v.map((x) => recorre(x, clave));
    if (v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) o[k] = recorre(v[k], k); return o; }
    return v;
  };

  function html(h) {
    let s = h;
    // 1) Frases con etiquetas dentro (<b>…</b>): se cambian enteras.
    for (const k of ricas) if (s.includes(k)) s = s.split(k).join(dic[k]);
    // 2) Trozo a trozo: etiquetas (con sus atributos), texto y datos de buscadores.
    let propio = false;
    return s.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<[^>]+>)/).map((seg, i) => {
      // Entre <!--en--> y <!--/en--> el texto ya está escrito en inglés (artículos del blog): se deja tal cual y se quitan las marcas.
      if (seg === '<!--en-->') { propio = true; return ''; }
      if (seg === '<!--/en-->') { propio = false; return ''; }
      if (propio) return seg;
      if (i % 2 === 0) {
        if (!seg.trim()) return seg;
        const m = seg.match(/^(\s*)([\s\S]*?)(\s*)$/);
        return m[1] + texto(m[2].replace(/\s+/g, ' ')) + m[3];
      }
      if (seg.startsWith('<script')) {
        const m = seg.match(/^(<script[^>]*application\/ld\+json[^>]*>)([\s\S]*)(<\/script>)$/);
        if (!m) return seg;
        return m[1] + JSON.stringify(recorre(JSON.parse(m[2]))).replace(/</g, '\\u003c') + m[3];
      }
      if (seg.startsWith('<style') || seg.startsWith('<!--') || seg.startsWith('</')) return seg;
      const meta = /^<meta\s/.test(seg);
      const metaTexto = meta && /(name="description"|property="og:(title|description)")/.test(seg);
      return seg.replace(/(\s)(aria-label|alt|title|placeholder|content|value)="([^"]*)"/g, (m, sp, at, val) => {
        if (at === 'content' && !metaTexto) return m;
        if (!val.trim()) return m;
        return sp + at + '="' + texto(val, at) + '"';
      });
    }).join('');
  }
  return { html, texto: dato, faltan, reglas };
}

module.exports = { crear, parecesEspanol, quitaTags, reglas };
