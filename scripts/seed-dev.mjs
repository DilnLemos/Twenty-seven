// Genera seed/dev.sql con productos ficticios SOLO para desarrollo local.
// La base de producción arranca vacía: el catálogo real se carga desde /admin.
import { mkdirSync, writeFileSync } from 'node:fs';

// [slug, nombre, precio, modalidad, sección, desdeX]
const demo = [
  ['tenis-urbano-blanco', 'Tenis Urbano Blanco', 189900, 'disponible', 'hombres'],
  ['tenis-ruta-negro', 'Tenis Ruta Negro', 219900, 'disponible', 'hombres'],
  ['gorra-27-neon', 'Gorra 27 Neón', 59900, 'disponible', 'hombres'],
  ['camiseta-oversize-gris', 'Camiseta Oversize Gris', 79900, 'disponible', 'hombres'],
  ['buzo-capota-negro', 'Buzo Capota Negro', 149900, 'disponible', 'hombres'],
  ['jogger-cargo-oliva', 'Jogger Cargo Oliva', 129900, 'disponible', 'hombres'],
  ['morral-asfalto', 'Morral Asfalto 22L', 99900, 'disponible', 'hombres'],
  ['tenis-original-encargo', 'Tenis Original (encargo)', 420000, 'pedido', 'hombres', true],
  ['gafas-originales-encargo', 'Gafas Originales (encargo)', 260000, 'pedido', 'hombres', true],
  ['gorra-bucket-crema', 'Gorra Bucket Crema', 54900, 'disponible', 'hombres'],
  ['tenis-kids-colores', 'Tenis Kids Colores', 129900, 'disponible', 'women-kids'],
  ['top-deportivo-rosa', 'Top Deportivo Rosa', 69900, 'disponible', 'women-kids'],
  ['buzo-crop-lila', 'Buzo Crop Lila', 119900, 'disponible', 'women-kids'],
  ['tenis-mujer-encargo', 'Tenis Mujer Original (encargo)', 380000, 'pedido', 'women-kids', true],
];

const q = (v) => `'${String(v).replaceAll("'", "''")}'`;
const base = Date.now();
const rows = demo.map(([slug, name, price, mode, section, from], i) => {
  const at = new Date(base - i * 86_400_000).toISOString();
  return `(${q(slug)},${q(name)},${price},${from ? 1 : 0},${q(mode)},${q(section)},'/placeholder.svg',${q(at)},1,${q(at)})`;
});

mkdirSync('seed', { recursive: true });
writeFileSync(
  'seed/dev.sql',
  `INSERT OR REPLACE INTO products (slug,name,price,price_from,mode,section,image,added_at,active,updated_at) VALUES\n${rows.join(',\n')};\n`,
);
console.log(`seed/dev.sql: ${demo.length} productos`);
