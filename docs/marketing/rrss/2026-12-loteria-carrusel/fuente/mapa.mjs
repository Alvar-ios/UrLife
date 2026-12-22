// Dibuja el mapa de dónde cayó el Gordo 2026 (11.076) → mapa.svg. Se ejecuta una vez.
// Necesita: npm i es-atlas topojson-client d3-geo d3-composite-projections en una carpeta aparte; copiar node_modules/d3-composite-projections/d3-composite-projections.js como umd.cjs y lanzar con MAPA_MODS=<esa carpeta> node mapa.mjs
// Datos (EFE y Loterías, 22/12/2026): Aranda de Duero 202 series (808 M€), Cádiz 1,9 series (7,6 M€), Málaga 1 serie (4 M€), Plasencia 1 décimo (400.000 €).
import { createRequire } from 'module';
import fs from 'fs';
const req = createRequire(process.env.MAPA_MODS + '/x.js');
const topo = req('topojson-client'), d3 = req('d3-geo');
const { geoConicConformalSpain } = req(process.env.MAPA_MODS + '/node_modules/d3-composite-projections/umd.cjs');
const es = req('es-atlas/es/provinces.json');
const W = 920, H = 700;
const prov = topo.feature(es, es.objects.provinces);
const proj = geoConicConformalSpain().fitExtent([[10, 10], [W - 10, H - 10]], prov);
const path = d3.geoPath(proj);
const VERDE = '#1E7A4A';
const provs = prov.features.map((f) => `<path d="${path(f)}" fill="${f.properties.name === 'Burgos' ? 'rgba(30,122,74,.20)' : '#E9E3D8'}" stroke="#F8F4EE" stroke-width="1.6"/>`).join('');
const borde = `<path d="${proj.getCompositionBorders()}" fill="none" stroke="#c9c2b4" stroke-width="1.5" stroke-dasharray="4 5"/>`;
const sitios = [
  { n: 'Aranda de Duero', lon: -3.689, lat: 41.670, v: 808, t1: '808 millones', t2: '202 de las 205 series', lado: 'd', dy: -10 },
  { n: 'Plasencia', lon: -6.088, lat: 40.030, v: 0.4, t1: '400.000 €', t2: '1 décimo', lado: 'i', dy: 0 },
  { n: 'Cádiz', lon: -6.292, lat: 36.527, v: 7.6, t1: '7,6 millones', t2: '19 décimos', lado: 'i', dy: 6 },
  { n: 'Málaga', lon: -4.421, lat: 36.721, v: 4, t1: '4 millones', t2: '1 serie', lado: 'd', dy: 14 },
];
const puntos = sitios.map((s) => {
  const [x, y] = proj([s.lon, s.lat]); const r = Math.max(11, 80 * Math.sqrt(s.v / 808));
  const dx = s.lado === 'd' ? r + 18 : -(r + 18), an = s.lado === 'd' ? 'start' : 'end';
  const halo = s.v > 100 ? `<circle cx="${x}" cy="${y}" r="${r + 16}" fill="${VERDE}" opacity=".12"/>` : '';
  return `${halo}<circle cx="${x}" cy="${y}" r="${r}" fill="${VERDE}" opacity="${s.v > 100 ? .9 : 1}" stroke="#fff" stroke-width="3"/>` +
    `<text x="${x + dx}" y="${y + s.dy - 4}" text-anchor="${an}" font-family="B" font-weight="800" font-size="${s.v > 100 ? 38 : 30}" fill="#14162B" letter-spacing="-.5">${s.n}</text>` +
    (s.v > 100
      ? `<text x="${x + dx}" y="${y + s.dy + 30}" text-anchor="${an}" font-family="W" font-weight="700" font-size="28" fill="${VERDE}">${s.t1}</text><text x="${x + dx}" y="${y + s.dy + 62}" text-anchor="${an}" font-family="W" font-weight="500" font-size="24" fill="#6b6d80">${s.t2}</text>`
      : `<text x="${x + dx}" y="${y + s.dy + 28}" text-anchor="${an}" font-family="W" font-weight="600" font-size="24" fill="${VERDE}">${s.t1} <tspan fill="#6b6d80" font-weight="500">· ${s.t2}</tspan></text>`);
}).join('');
fs.writeFileSync(new URL('./mapa.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="display:block;overflow:visible">${provs}${borde}${puntos}</svg>`);
console.log('mapa.svg listo');
