// 15/12 · Blog: artículo «Nuevos billetes de euro» (imágenes dentro del texto, categoría Actualidad, sin banda de descarga, enlaces oficiales del BCE).
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'); let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const h = fs.readFileSync(path.join(R, 'blog', 'nuevos-billetes-de-euro-rios-y-aves', 'index.html'), 'utf8');
ok((h.match(/<div class="art-galeria/g) || []).length === 7, 'imágenes dentro del texto: la del conjunto y un par (anverso y reverso) por billete');
ok([5, 10, 20, 50, 100, 200].every((n) => h.includes('billete-' + n + '-anverso.jpg') && h.includes('billete-' + n + '-reverso.jpg')), 'cada billete (5, 10, 20, 50, 100 y 200) enseña su anverso y su reverso');
ok((h.match(/<figcaption>(Anverso|Reverso)<\/figcaption>/g) || []).length === 12, 'los doce pies de foto dicen «Anverso» o «Reverso»');
ok((h.match(/<div class="art-galeria apaisada">/g) || []).length === 6 && /<figure><img src="[^"]*billete-5-anverso\.jpg" width="900" height="\d+"/.test(h), 'las imágenes apaisadas llevan su tamaño real');
ok(/Una reflexión: el dinero en Europa, hoy/.test(h) && /ecb\.space2024/.test(h) && /ecb\.pr260101/.test(h), 'reflexión sobre el dinero en Europa, con enlaces del BCE');
ok([...h.matchAll(/src="([^"]*\/assets\/blog\/[^"]+)"/g)].every((m) => fs.existsSync(path.join(R, m[1].replace(/^.*?\/assets\//, 'assets/')))), 'todas las imágenes existen montadas en assets/blog');
ok(!/Llévalo a la práctica/.test(h), 'sin banda de descarga junto a las imágenes del BCE (uso solo informativo)');
ok(!/class="art-video|<video/.test(h), 'sin vídeo de la app en un artículo informativo');
ok(/ecb\.pr261214~b573aaf2f2\.en\.html/.test(h) && /terms_use_design_proposals/.test(h), 'enlaza a la nota de prensa del BCE y a los términos de uso de sus imágenes');
ok(/Fuente: Banco Central Europeo/.test(h), 'cita al BCE como fuente de las imágenes');
ok(/href="[^"]*\/blog\/apuntar-gastos-automaticamente\/"/.test(h), 'enlace interno a otra guía del blog');
ok(fs.existsSync(path.join(R, 'blog', 'actualidad', 'index.html')) && /Actualidad/.test(fs.readFileSync(path.join(R, 'blog', 'index.html'), 'utf8')), 'existe la categoría Actualidad y sale en el blog');
// home: visor de últimos artículos con flechas
const home = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
ok(/data-visor/.test(home) && (home.match(/class="blog-t visor-t"/g) || []).length >= 3 && /data-vis="-1"/.test(home) && /data-vis="1"/.test(home), 'home: visor de últimos artículos con flechas (anterior y siguiente) y al menos tres entradas');
ok(/nuevos-billetes-de-euro-rios-y-aves/.test(home.slice(home.indexOf('data-visor'))), 'home: el visor incluye el artículo más reciente');
ok(/Latest articles/.test(fs.readFileSync(path.join(R, 'en', 'index.html'), 'utf8')), 'home en inglés: «Latest articles»');
// Regla del dueño (15/12): todo artículo del blog sale también en inglés, enlazado con su versión en español.
const BL = path.join(R, 'web-src', 'blog'), BE = path.join(R, 'web-src', 'blog-en');
const parEn = fs.readdirSync(BE).map((f) => (fs.readFileSync(path.join(BE, f), 'utf8').match(/^es: (.+)$/m) || [])[1]);
const sinEn = fs.readdirSync(BL).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, '')).filter((s) => !parEn.includes(s));
ok(sinEn.length === 0, 'todo artículo en español tiene su versión en inglés' + (sinEn.length ? ' · faltan: ' + sinEn.join(', ') : ''));
const he = fs.readFileSync(path.join(R, 'en', 'blog', 'new-euro-banknotes-rivers-and-birds', 'index.html'), 'utf8');
ok(/hreflang="es" href="[^"]*\/blog\/nuevos-billetes-de-euro-rios-y-aves\/"/.test(he) && (he.match(/<div class="art-galeria/g) || []).length === 7 && /Rivers and birds/.test(he), 'billetes en inglés: enlazado con el español y con sus siete galerías');
process.exit(fails ? 1 : 0);
