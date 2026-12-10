// Dibujos de «¿Qué me compro con esto?» (calculadora de lotería): un símbolo por cosa, todos en una caja de 120×120.
// Colores: --g1 (el del objeto), --g2 (el detalle). Cada cosa los pone con su tinte; el resto es fijo.
// Cada cosa: [clave, nombre, unidad con artículo, precio, dibujo, tinte 0-5, comentario]. El precio es redondo y aproximado (diciembre de 2026).
const FONDOS = ['linear-gradient(150deg,#3B2A8E,#1A1050)', 'linear-gradient(150deg,#8E2A3F,#3A0F1C)', 'linear-gradient(150deg,#12664C,#06291F)', 'linear-gradient(150deg,#1B4FA3,#0A1F47)', 'linear-gradient(150deg,#9A5410,#3F2005)', 'linear-gradient(150deg,#9A2A6C,#40102D)'];
const EMO = {"cafe": ["hot-beverage", ""], "cana": ["beer-mug", ""], "menu": ["fork-and-knife-with-plate", ""], "decimo": ["admission-tickets", ""], "getafe": ["soccer-ball", "ticket"], "gta": ["video-game", ""], "ida": ["airplane", ""], "telaviv": ["airplane", "hotel"], "jamon": ["meat-on-bone", ""], "patinete": ["kick-scooter", ""], "gimnasio": ["person-lifting-weights", ""], "ps5": ["video-game", "sparkles"], "michelin": ["fork-and-knife-with-plate", "star"], "iphone": ["mobile-phone", ""], "thermomix": ["pot-of-food", ""], "tele": ["television", ""], "moto": ["motorcycle", ""], "vespa": ["motor-scooter", ""], "japon": ["map-of-japan", "shinto-shrine"], "rolex": ["watch", "sparkles"], "alquiler": ["house", "key"], "ibiza": ["automobile", ""], "zodiac": ["speedboat", ""], "boda": ["ring", "wedding"], "tesla": ["automobile", "high-voltage"], "entrada": ["office-building", "key"], "tractor": ["tractor", ""], "huerto": ["house-with-garden", ""], "cayenne": ["sport-utility-vehicle", ""], "velero": ["sailboat", ""], "benidorm": ["hotel", "beach-with-umbrella"], "ferrari": ["racing-car", ""], "heli": ["helicopter", ""], "yate": ["motor-boat", "sparkles"]};
const COMPRAS = [
  ['cafe', 'café en el bar', 'un café en el bar', 1.6, 'cafe', 4, 'Con leche y todo.'],
  ['cana', 'caña bien tirada', 'una caña bien tirada', 2, 'cana', 4, 'Y sin que se pase de espuma.'],
  ['menu', 'menú del día con postre y café', 'un menú del día con postre y café', 14, 'plato', 1, 'Con pan, que no falte el pan.'],
  ['decimo', 'décimo para el año que viene', 'un décimo para el año que viene', 20, 'decimo', 0, 'Por si acaso. Y a medias, ya sabes.'],
  ['getafe', 'par de entradas del Getafe–Leganés', 'un par de entradas para ver el Getafe–Leganés', 50, 'entradas', 3, 'Derbi del sur, con bocata incluido.'],
  ['gta', 'GTA VI', 'el GTA VI', 79.99, 'mando', 0, 'Al precio oficial. Y aún te queda para el finde.'],
  ['ida', 'viaje a Tel Aviv solo de ida', 'un viaje a Tel Aviv solo de ida', 150, 'avion1', 1, 'La vuelta ya la miramos otro día.'],
  ['telaviv', 'viaje a Tel Aviv, ida y vuelta, con hotel', 'un viaje a Tel Aviv de ida y vuelta, con hotel', 900, 'avion', 3, 'Cuatro noches y con vuelta, que es lo normal.'],
  ['jamon', 'jamón ibérico de bellota (pata entera)', 'un jamón ibérico de bellota, pata entera', 400, 'jamon', 1, 'Con jamonero y cuchillo.'],
  ['patinete', 'patinete eléctrico Xiaomi', 'un patinete eléctrico Xiaomi', 450, 'patinete', 3, 'Para llegar tarde, pero con estilo.'],
  ['gimnasio', 'año de gimnasio que no vas a pisar', 'un año de gimnasio que no vas a pisar', 480, 'mancuerna', 2, 'Enero lo pisas. Febrero ya no.'],
  ['ps5', 'PlayStation 5', 'una PlayStation 5', 550, 'consola', 3, 'El GTA VI se compra aparte.'],
  ['michelin', 'cena para dos en un restaurante con estrella Michelin', 'una cena para dos en un restaurante con estrella Michelin', 300, 'plato', 5, 'Con maridaje y todo.'],
  ['iphone', 'iPhone Pro', 'un iPhone Pro', 1300, 'movil', 0, 'Para hacer la foto al décimo premiado.'],
  ['thermomix', 'Thermomix', 'una Thermomix', 1600, 'robot', 2, 'Para hacer lo mismo que hacías, pero con pantalla.'],
  ['tele', 'tele OLED de 77 pulgadas', 'una tele OLED de 77 pulgadas', 2800, 'tele', 3, 'No cabe en el salón, pero qué más da.'],
  ['moto', 'moto de 125 cc', 'una moto de 125 cc', 3500, 'moto', 4, 'Para que no te pille el atasco.'],
  ['vespa', 'Vespa nueva', 'una Vespa nueva', 4500, 'moto', 5, 'Pelo al viento, casco puesto.'],
  ['japon', 'viaje a Japón para dos, dos semanas', 'un viaje a Japón para dos, dos semanas', 6000, 'torii', 1, 'Con Kioto y con trenes bala.'],
  ['rolex', 'Rolex Submariner', 'un Rolex Submariner', 10000, 'reloj', 0, 'Para llegar tarde con mucha clase.'],
  ['alquiler', 'año de alquiler en Madrid (a 1.000 € al mes)', 'un año de alquiler en Madrid, a 1.000 € al mes', 12000, 'casa', 2, 'Doce meses sin mirar el casero.'],
  ['ibiza', 'SEAT Ibiza nuevo', 'un SEAT Ibiza nuevo', 17000, 'coche', 3, 'El de toda la vida, pero a estrenar.'],
  ['zodiac', 'neumática Zodiac para ir a Formentera', 'una neumática Zodiac para ir a Formentera', 18000, 'lancha', 3, 'Con motor, que remando se tarda.'],
  ['boda', 'boda para 100 invitados', 'una boda para 100 invitados', 25000, 'aros', 5, 'Y la barra libre, esta vez, la pagas tú.'],
  ['tesla', 'Tesla Model Y', 'un Tesla Model Y', 45000, 'suv', 3, 'Sin pasar por la gasolinera.'],
  ['entrada', 'entrada de un piso en Madrid', 'la entrada de un piso en Madrid', 60000, 'casa', 0, 'El 20 % de uno de 300.000 €. Lo demás, la hipoteca.'],
  ['tractor', 'tractor John Deere', 'un tractor John Deere', 70000, 'tractor', 2, 'Para el huerto del pueblo. O para el atasco.'],
  ['huerto', 'casa con huerto en un pueblo de Soria', 'una casa con huerto en un pueblo de Soria', 80000, 'huerto', 2, 'Con huerto y con silencio.'],
  ['cayenne', 'Porsche Cayenne', 'un Porsche Cayenne', 100000, 'suv', 1, 'Para aparcarlo en doble fila con mucha clase.'],
  ['velero', 'velero Beneteau Oceanis', 'un velero Beneteau Oceanis', 190000, 'velero', 3, 'Con amarre aparte, claro.'],
  ['benidorm', 'apartamento con vistas en Benidorm', 'un apartamento con vistas en Benidorm', 220000, 'casa', 4, 'Con piscina comunitaria y todo.'],
  ['ferrari', 'Ferrari Roma', 'un Ferrari Roma', 250000, 'deportivo', 1, 'Con la ITV y todo, ojo.'],
  ['heli', 'helicóptero Robinson R44', 'un helicóptero Robinson R44', 450000, 'heli', 5, 'Para ir al súper. Y que se enteren.'],
  ['yate', 'yate Sunseeker de 15 metros', 'un yate Sunseeker de 15 metros', 1200000, 'yate', 0, 'Con patrón, que tú de esto no sabes.'],
].sort((a, b) => a[3] - b[3]);
// Dibujos: emojis «Fluent Emoji Flat» de Microsoft (licencia MIT, web-src/img/compras/LICENSE). Cada cosa lleva su dibujo y, a veces, uno pequeño de adorno.
const ARCHIVOS = [...new Set(Object.values(EMO).flat().filter(Boolean))];
const COMPRAS_FULL = COMPRAS.map((c) => c.slice(0, 4).concat([EMO[c[0]][0], c[5], c[6], EMO[c[0]][1]]));
module.exports = { COMPRAS: COMPRAS_FULL, FONDOS, ARCHIVOS };
