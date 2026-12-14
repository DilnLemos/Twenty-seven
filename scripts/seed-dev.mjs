// Genera seed/dev.sql con productos ficticios SOLO para desarrollo local.
// La base de producción arranca vacía: el catálogo real se carga desde /admin.
import { mkdirSync, writeFileSync } from 'node:fs';

const ZAP = ['36', '37', '38', '39', '40', '41', '42', '43', '44'];
const ZAP_N = ['24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '34', '35'];
const ROPA = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const GORRA = ['Ajustable'];

// [slug, nombre, precio, modalidad, sección, categoría, tallas, colores, desdeX]
const demo = [
  ['tenis-running-blanco-neon', 'Tenis running blanco neón', 289000, 'disponible', 'hombre', 'zapatos', ZAP, ['blanco', 'amarillo']],
  ['tenis-urbano-negro', 'Tenis Urbano Negro', 219900, 'disponible', 'hombre', 'zapatos', ZAP.slice(1), ['negro']],
  ['tenis-urbano-blanco', 'Tenis Urbano Blanco', 189900, 'disponible', 'hombre', 'zapatos', ZAP.slice(1), ['blanco']],
  ['tenis-retro-cana-alta', 'Tenis retro caña alta', 249900, 'disponible', 'hombre', 'zapatos', ZAP.slice(2), ['blanco', 'rojo']],
  ['hoodie-oversize-gris', 'Hoodie oversize gris', 159000, 'disponible', 'hombre', 'ropa', ROPA, ['gris']],
  ['camiseta-basica-negra', 'Camiseta básica negra', 59900, 'disponible', 'hombre', 'ropa', ROPA, ['negro', 'blanco']],
  ['gorra-trucker-gris-neon', 'Gorra trucker gris neón', 69000, 'disponible', 'hombre', 'gorras', GORRA, ['gris', 'amarillo']],
  ['gorra-27-negra', 'Gorra 27 negra', 59900, 'disponible', 'hombre', 'gorras', GORRA, ['negro']],
  ['tenis-original-encargo', 'Tenis original (encargo)', 420000, 'pedido', 'hombre', 'zapatos', ZAP, ['blanco', 'negro'], true],
  ['tenis-mujer-plataforma', 'Tenis plataforma blanco', 239900, 'disponible', 'mujer', 'zapatos', ZAP.slice(0, 6), ['blanco', 'rosa']],
  ['tenis-mujer-rosa', 'Tenis urbano rosa', 209900, 'disponible', 'mujer', 'zapatos', ZAP.slice(0, 6), ['rosa']],
  ['top-deportivo-lila', 'Top deportivo lila', 69900, 'disponible', 'mujer', 'ropa', ROPA, ['morado']],
  ['buzo-crop-beige', 'Buzo crop beige', 119900, 'disponible', 'mujer', 'ropa', ROPA, ['beige']],
  ['gorra-mujer-rosa', 'Gorra rosa', 54900, 'disponible', 'mujer', 'gorras', GORRA, ['rosa']],
  ['tenis-mujer-encargo', 'Tenis mujer original (encargo)', 380000, 'pedido', 'mujer', 'zapatos', ZAP.slice(0, 6), ['blanco'], true],
  ['tenis-infantil-velcro', 'Tenis infantil con velcro', 139000, 'pedido', 'ninos', 'zapatos', ZAP_N, ['amarillo', 'blanco'], true],
  ['tenis-kids-colores', 'Tenis kids colores', 129900, 'disponible', 'ninos', 'zapatos', ZAP_N, ['azul', 'rojo']],
  ['camiseta-kids-verde', 'Camiseta kids verde', 49900, 'disponible', 'ninos', 'ropa', ROPA.slice(0, 4), ['verde']],
  ['gorra-kids-azul', 'Gorra kids azul', 44900, 'disponible', 'ninos', 'gorras', GORRA, ['azul']],
];

const q = (v) => `'${String(v).replaceAll("'", "''")}'`;
const j = (v) => q(JSON.stringify(v));
const base = Date.now();
const rows = demo.map(([slug, name, price, mode, section, category, sizes, colors, from], i) => {
  const at = new Date(base - i * 86_400_000).toISOString();
  return `(${q(slug)},${q(name)},${price},${from ? 1 : 0},${q(mode)},${q(section)},${q(category)},${j(sizes)},${j(colors)},'/placeholder.svg',${q(at)},1,${q(at)})`;
});

mkdirSync('seed', { recursive: true });
writeFileSync(
  'seed/dev.sql',
  `INSERT OR REPLACE INTO products (slug,name,price,price_from,mode,section,category,sizes,colors,image,added_at,active,updated_at) VALUES\n${rows.join(',\n')};\n`,
);
console.log(`seed/dev.sql: ${demo.length} productos`);
