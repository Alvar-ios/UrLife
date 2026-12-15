// 15/12 · Blog: artículo «Nuevos billetes de euro» (imágenes dentro del texto, categoría Actualidad, sin banda de descarga, enlaces oficiales del BCE).
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'); let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const h = fs.readFileSync(path.join(R, 'blog', 'nuevos-billetes-de-euro-rios-y-aves', 'index.html'), 'utf8');
ok((h.match(/<div class="art-galeria/g) || []).length === 2, 'imágenes dentro del texto: una suelta y una galería de seis');
ok((h.match(/<figure><img src="[^"]*\/assets\/blog\/billetes-0[2-8]\.jpg"/g) || []).length === 7, 'siete láminas (la del conjunto y las seis del billete de cada ave)');
ok([...h.matchAll(/src="([^"]*\/assets\/blog\/[^"]+)"/g)].every((m) => fs.existsSync(path.join(R, m[1].replace(/^.*?\/assets\//, 'assets/')))), 'todas las imágenes existen montadas en assets/blog');
ok(!/Llévalo a la práctica/.test(h), 'sin banda de descarga junto a las imágenes del BCE (uso solo informativo)');
ok(!/class="art-video|<video/.test(h), 'sin vídeo de la app en un artículo informativo');
ok(/ecb\.pr261214~b573aaf2f2\.en\.html/.test(h) && /terms_use_design_proposals/.test(h), 'enlaza a la nota de prensa del BCE y a los términos de uso de sus imágenes');
ok(/Fuente: Banco Central Europeo/.test(h), 'cita al BCE como fuente de las imágenes');
ok(/href="[^"]*\/blog\/apuntar-gastos-automaticamente\/"/.test(h), 'enlace interno a otra guía del blog');
ok(fs.existsSync(path.join(R, 'blog', 'actualidad', 'index.html')) && /Actualidad/.test(fs.readFileSync(path.join(R, 'blog', 'index.html'), 'utf8')), 'existe la categoría Actualidad y sale en el blog');
process.exit(fails ? 1 : 0);
