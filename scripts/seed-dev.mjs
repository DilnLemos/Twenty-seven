// Genera seed/dev.sql con los productos de prueba de src/data/products.ts.
// Solo para desarrollo local: la base de producción arranca vacía.
import { mkdirSync, writeFileSync } from 'node:fs';
import { products } from '../src/data/products.ts';

const q = (v) => (v == null ? 'NULL' : `'${String(v).replaceAll("'", "''")}'`);
const j = (v) => q(JSON.stringify(v));
const now = new Date().toISOString();

const rows = products.map(
  (p) =>
    `(${q(p.slug)},${q(p.name)},${q(p.category)},${q(p.kind)},${q(p.brand)},${p.price ?? 'NULL'},${p.priceFrom ? 1 : 0},` +
    `${q(p.mode)},${j(p.sizes)},${j(p.colors)},${q(p.description)},${j(p.highlights)},${p.featured ? 1 : 0},NULL,${q(p.addedAt)},1,${q(now)})`,
);

mkdirSync('seed', { recursive: true });
writeFileSync(
  'seed/dev.sql',
  `INSERT OR REPLACE INTO products (slug,name,category,kind,brand,price,price_from,mode,sizes,colors,description,highlights,featured,image_key,added_at,active,updated_at) VALUES\n${rows.join(',\n')};\n`,
);
console.log(`seed/dev.sql: ${products.length} productos`);
