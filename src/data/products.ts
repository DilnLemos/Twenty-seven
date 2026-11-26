/**
 * PRODUCTOS DE PRUEBA (todos ficticios)
 * ------------------------------------------------------------
 * Marcas inventadas, precios de ejemplo. Para agregar un producto copia
 * una línea de `raw` y cambia los datos. No hay que tocar componentes.
 *
 * Formato: [slug, nombre, categoría, silueta, marca, precio|null, modalidad, colores, díasDesdeQueLlegó, destacado?, desdeX?]
 */
import type { ArtKind, Category, Mode, Product, ProductColor } from './types';

export const COLORS = {
  negro: { name: 'Negro', hex: '#1c1c1c' },
  blanco: { name: 'Blanco', hex: '#ecece6' },
  gris: { name: 'Gris', hex: '#8d8f94' },
  rojo: { name: 'Rojo', hex: '#d7322b' },
  azulRey: { name: 'Azul rey', hex: '#2a4fd6' },
  azulNoche: { name: 'Azul noche', hex: '#22304f' },
  oliva: { name: 'Verde oliva', hex: '#6b7041' },
  bosque: { name: 'Verde bosque', hex: '#2f5d3a' },
  beige: { name: 'Beige', hex: '#d9c7a3' },
  arena: { name: 'Arena', hex: '#c9b48a' },
  cafe: { name: 'Café', hex: '#6d4a32' },
  lila: { name: 'Lila', hex: '#9b84d6' },
  naranja: { name: 'Naranja', hex: '#f07a2a' },
  rosa: { name: 'Rosa', hex: '#f2a3c0' },
  vino: { name: 'Vinotinto', hex: '#6e1d2b' },
  crema: { name: 'Crema', hex: '#efe6d2' },
  amarillo: { name: 'Amarillo', hex: '#f2c230' },
} satisfies Record<string, ProductColor>;

const C = COLORS;

export const SIZES = {
  calzado: ['36', '37', '38', '39', '40', '41', '42', '43', '44'],
  ropa: ['S', 'M', 'L', 'XL'],
  unica: ['Única'],
} as const;

export const CATEGORIES: { id: Category; label: string; singular: string }[] = [
  { id: 'calzado', label: 'Calzado', singular: 'Calzado' },
  { id: 'gorras', label: 'Gorras', singular: 'Gorra' },
  { id: 'ropa', label: 'Ropa', singular: 'Ropa' },
  { id: 'accesorios', label: 'Accesorios', singular: 'Accesorio' },
];

/** Texto base por silueta (se puede sobrescribir por producto). */
const COPY: Record<ArtKind, { description: string; highlights: string[] }> = {
  tenis: {
    description: 'Tenis de caña baja para el día a día: combinan con jean, jogger o pantaloneta. Suela cómoda para caminar todo el día.',
    highlights: ['Comodidad', 'Suela antideslizante', 'Diseño urbano'],
  },
  'tenis-alto': {
    description: 'Caña alta con buen soporte en el tobillo. Se ven brutales con jogger recogido.',
    highlights: ['Soporte en tobillo', 'Diseño exclusivo', 'Resistentes'],
  },
  running: {
    description: 'Ideal para actividades deportivas: ventilación, flexibilidad y amortiguación para entrenar o caminar.',
    highlights: ['Ventilación', 'Flexibilidad', 'Amortiguación'],
  },
  guayo: {
    description: 'Guayos para cancha sintética del barrio o la liga. Buen agarre y ajuste firme.',
    highlights: ['Agarre en sintética', 'Ajuste firme', 'Livianos'],
  },
  chancla: {
    description: 'Chancla acolchada para después del partido, la casa o el río. Cero excusas.',
    highlights: ['Plantilla acolchada', 'Secado rápido', 'Comodidad'],
  },
  gorra: {
    description: 'Gorra con visera curva y ajuste trasero. Bordado frontal de alta densidad.',
    highlights: ['Bordado', 'Ajustable', 'Talla única'],
  },
  bucket: {
    description: 'Bucket en tela gruesa para sol de Valle. Plegable, va a todo lado.',
    highlights: ['Protege del sol', 'Plegable', 'Talla única'],
  },
  camiseta: {
    description: 'Camiseta en algodón peinado, horma urbana. Estampado que no se cuartea con las lavadas.',
    highlights: ['Algodón', 'Estampado duradero', 'Horma urbana'],
  },
  buzo: {
    description: 'Buzo perchado por dentro, capucha con cordón y bolsillo canguro. Para las noches frescas.',
    highlights: ['Perchado', 'Capucha', 'Bolsillo canguro'],
  },
  jogger: {
    description: 'Jogger con pretina elástica, cordón y puño en el tobillo para lucir los tenis.',
    highlights: ['Pretina elástica', 'Puños', 'Bolsillos'],
  },
  gafas: {
    description: 'Gafas con filtro UV400 y montura liviana. Incluye estuche.',
    highlights: ['Filtro UV400', 'Liviana', 'Incluye estuche'],
  },
  morral: {
    description: 'Morral con compartimento acolchado para portátil y bolsillo frontal de acceso rápido.',
    highlights: ['Compartimento portátil', 'Resistente al agua', 'Correas acolchadas'],
  },
  medias: {
    description: 'Medias de caña media en algodón con refuerzo en talón y punta.',
    highlights: ['Algodón', 'Refuerzo', 'Talla única (36–43)'],
  },
  canguro: {
    description: 'Canguro cruzado con cremallera y correa ajustable. Celular, billetera y llaves en su lugar.',
    highlights: ['Correa ajustable', 'Cremallera', 'Bolsillo interno'],
  },
};

type Row = [
  slug: string,
  name: string,
  category: Category,
  kind: ArtKind,
  brand: string,
  price: number | null,
  mode: Mode,
  colors: ProductColor[],
  daysAgo: number,
  featured?: boolean,
  priceFrom?: boolean,
];

const raw: Row[] = [
  // ---------- CALZADO ----------
  ['tenis-ruta-low', 'Tenis Ruta Low', 'calzado', 'tenis', 'Urbano Lab', 189900, 'disponible', [C.blanco, C.negro], 1, true],
  ['tenis-cauca-retro', 'Tenis Cauca Retro', 'calzado', 'tenis-alto', 'Norte 27', 239900, 'disponible', [C.rojo, C.negro], 2, true],
  ['tenis-asfalto-one', 'Tenis Asfalto One', 'calzado', 'tenis', 'Asfalto', 159900, 'disponible', [C.negro, C.gris], 9],
  ['running-brisa-air', 'Running Brisa Air', 'calzado', 'running', 'Brisa Sport', 219900, 'disponible', [C.azulRey, C.negro], 3, true],
  ['running-pulso-x', 'Running Pulso X', 'calzado', 'running', 'Pulso', 249900, 'pedido', [C.naranja, C.gris], 4, false, true],
  ['tenis-kilo-skate', 'Tenis Kilo Skate', 'calzado', 'tenis', 'Kilo Street', 149900, 'disponible', [C.negro, C.crema], 12],
  ['botin-norte-high', 'Botín Norte High', 'calzado', 'tenis-alto', 'Norte 27', 269900, 'pedido', [C.cafe, C.negro], 6, false, true],
  ['guayo-cancha-pro', 'Guayo Cancha Pro', 'calzado', 'guayo', 'Brisa Sport', 179900, 'disponible', [C.rojo, C.azulNoche], 5, true],
  ['guayo-barrio-tf', 'Guayo Barrio TF', 'calzado', 'guayo', 'Kilo Street', 139900, 'disponible', [C.negro, C.amarillo], 15],
  ['chancla-valle-slide', 'Chancla Valle Slide', 'calzado', 'chancla', 'Cañaduzal', 59900, 'disponible', [C.negro, C.beige], 20],
  ['chancla-panela-comfort', 'Chancla Panela Comfort', 'calzado', 'chancla', 'Cañaduzal', 69900, 'disponible', [C.cafe, C.crema], 24],
  ['tenis-urbano-court', 'Tenis Urbano Court', 'calzado', 'tenis', 'Urbano Lab', 199900, 'disponible', [C.blanco, C.bosque], 7, true],
  ['tenis-ruta-23-suede', 'Tenis Ruta 23 Suede', 'calzado', 'tenis', 'Ruta Valle', 229900, 'pedido', [C.arena, C.gris], 8, false, true],
  ['running-asfalto-run', 'Running Asfalto Run', 'calzado', 'running', 'Asfalto', 189900, 'disponible', [C.gris, C.negro], 18],
  ['tenis-alto-mono', 'Tenis Alto Mono', 'calzado', 'tenis-alto', 'Kilo Street', 209900, 'disponible', [C.negro, C.blanco], 11],
  ['tenis-pulso-bajo', 'Tenis Pulso Bajo', 'calzado', 'tenis', 'Pulso', 179900, 'disponible', [C.azulRey, C.blanco], 14],
  ['running-brisa-trail', 'Running Brisa Trail', 'calzado', 'running', 'Brisa Sport', null, 'pedido', [C.oliva, C.negro], 10],
  ['tenis-clasico-original', 'Tenis Clásico Original (encargo)', 'calzado', 'tenis', 'Ruta Valle', null, 'pedido', [C.blanco, C.negro], 13],
  ['tenis-brisa-pastel', 'Tenis Brisa Pastel', 'calzado', 'tenis', 'Brisa Sport', 169900, 'disponible', [C.rosa, C.lila], 16],
  ['bota-asfalto-trabajo', 'Bota Asfalto Trabajo', 'calzado', 'tenis-alto', 'Asfalto', 249900, 'disponible', [C.cafe, C.arena], 30],

  // ---------- GORRAS ----------
  ['gorra-27-neon', 'Gorra 27 Neón', 'gorras', 'gorra', 'Norte 27', 69900, 'disponible', [C.negro, C.gris], 1, true],
  ['gorra-trucker-valle', 'Gorra Trucker Valle', 'gorras', 'gorra', 'Ruta Valle', 59900, 'disponible', [C.blanco, C.negro], 6],
  ['gorra-plana-kilo', 'Gorra Plana Kilo', 'gorras', 'gorra', 'Kilo Street', 79900, 'disponible', [C.azulNoche, C.vino], 9],
  ['gorra-dad-urbano', 'Gorra Dad Urbano', 'gorras', 'gorra', 'Urbano Lab', 54900, 'disponible', [C.beige, C.oliva], 17],
  ['gorra-snap-asfalto', 'Gorra Snap Asfalto', 'gorras', 'gorra', 'Asfalto', 74900, 'pedido', [C.rojo, C.negro], 4, false, true],
  ['bucket-brisa', 'Bucket Brisa', 'gorras', 'bucket', 'Brisa Sport', 64900, 'disponible', [C.negro, C.crema], 12],
  ['bucket-monte', 'Bucket Monte', 'gorras', 'bucket', 'Kilo Street', 69900, 'disponible', [C.oliva, C.arena], 21],
  ['gorra-pulso-sport', 'Gorra Pulso Sport', 'gorras', 'gorra', 'Pulso', 59900, 'disponible', [C.blanco, C.azulRey], 25],
  ['gorra-original-importada', 'Gorra Original Importada (encargo)', 'gorras', 'gorra', 'Norte 27', null, 'pedido', [C.negro, C.azulNoche], 3],
  ['gorra-canaduzal', 'Gorra Cañaduzal', 'gorras', 'gorra', 'Cañaduzal', 49900, 'disponible', [C.amarillo, C.negro], 28],

  // ---------- ROPA ----------
  ['camiseta-27-oversize', 'Camiseta 27 Oversize', 'ropa', 'camiseta', 'Norte 27', 69900, 'disponible', [C.negro, C.blanco], 2, true],
  ['camiseta-norte-del-valle', 'Camiseta Norte del Valle', 'ropa', 'camiseta', 'Urbano Lab', 59900, 'disponible', [C.blanco, C.gris], 10],
  ['camiseta-asfalto-boxy', 'Camiseta Asfalto Boxy', 'ropa', 'camiseta', 'Asfalto', 64900, 'disponible', [C.arena, C.negro], 13],
  ['camiseta-brisa-dry', 'Camiseta Brisa Dry', 'ropa', 'camiseta', 'Brisa Sport', 54900, 'disponible', [C.azulRey, C.rojo], 19],
  ['buzo-kilo-hood', 'Buzo Kilo Hood', 'ropa', 'buzo', 'Kilo Street', 139900, 'disponible', [C.gris, C.negro], 5, true],
  ['buzo-norte-27', 'Buzo Norte 27', 'ropa', 'buzo', 'Norte 27', 149900, 'pedido', [C.vino, C.negro], 7, false, true],
  ['buzo-urbano-zip', 'Buzo Urbano Zip', 'ropa', 'buzo', 'Urbano Lab', 159900, 'disponible', [C.bosque, C.negro], 22],
  ['jogger-cargo-monte', 'Jogger Cargo Monte', 'ropa', 'jogger', 'Kilo Street', 109900, 'disponible', [C.oliva, C.beige], 3, true],
  ['jogger-asfalto-tech', 'Jogger Asfalto Tech', 'ropa', 'jogger', 'Asfalto', 99900, 'disponible', [C.negro, C.gris], 11],
  ['jogger-brisa-sport', 'Jogger Brisa Sport', 'ropa', 'jogger', 'Brisa Sport', 89900, 'disponible', [C.azulNoche, C.negro], 26],
  ['polo-ruta-valle', 'Polo Ruta Valle', 'ropa', 'camiseta', 'Ruta Valle', 79900, 'disponible', [C.rojo, C.blanco], 15],
  ['jogger-pulso-relax', 'Jogger Pulso Relax', 'ropa', 'jogger', 'Pulso', 94900, 'pedido', [C.crema, C.cafe], 9, false, true],
  ['camiseta-hincha-amarilla', 'Camiseta Hincha Amarilla', 'ropa', 'camiseta', 'Norte 27', 74900, 'disponible', [C.amarillo, C.azulRey], 1],
  ['buzo-canaduzal-crew', 'Buzo Cañaduzal Crew', 'ropa', 'buzo', 'Cañaduzal', 119900, 'disponible', [C.crema, C.lila], 29],

  // ---------- ACCESORIOS ----------
  ['gafas-ruta-sol', 'Gafas Ruta Sol', 'accesorios', 'gafas', 'Ruta Valle', 49900, 'disponible', [C.negro, C.cafe], 8],
  ['gafas-brisa-sport', 'Gafas Brisa Sport', 'accesorios', 'gafas', 'Brisa Sport', 69900, 'disponible', [C.azulRey, C.negro], 14],
  ['morral-asfalto-22l', 'Morral Asfalto 22L', 'accesorios', 'morral', 'Asfalto', 129900, 'disponible', [C.negro, C.gris], 4, true],
  ['morral-kilo-mini', 'Morral Kilo Mini', 'accesorios', 'morral', 'Kilo Street', 99900, 'pedido', [C.oliva, C.beige], 12, false, true],
  ['medias-27-pack-x3', 'Medias 27 (pack x3)', 'accesorios', 'medias', 'Norte 27', 29900, 'disponible', [C.blanco, C.negro], 6],
  ['medias-brisa-crew', 'Medias Brisa Crew', 'accesorios', 'medias', 'Brisa Sport', 19900, 'disponible', [C.gris, C.lila], 23],
  ['canguro-urbano-lab', 'Canguro Urbano Lab', 'accesorios', 'canguro', 'Urbano Lab', 69900, 'disponible', [C.negro, C.arena], 16],
  ['canguro-pulso-reflect', 'Canguro Pulso Reflect', 'accesorios', 'canguro', 'Pulso', 79900, 'pedido', [C.gris, C.naranja], 20, false, true],
  ['gafas-originales-encargo', 'Gafas Originales (encargo)', 'accesorios', 'gafas', 'Norte 27', null, 'pedido', [C.negro, C.cafe], 2],
];

/** Fecha de referencia del catálogo de prueba. */
const BASE_DATE = Date.UTC(2026, 10, 25);

function sizesFor(category: Category): string[] {
  if (category === 'calzado') return [...SIZES.calzado];
  if (category === 'ropa') return [...SIZES.ropa];
  return [...SIZES.unica];
}

export const products: Product[] = raw.map(
  ([slug, name, category, kind, brand, price, mode, colors, daysAgo, featured, priceFrom]) => ({
    slug,
    name,
    category,
    kind,
    brand,
    price,
    priceFrom: priceFrom ?? false,
    mode,
    // Ejemplo de stock parcial: algunos tenis disponibles no tienen todas las tallas en tienda
    sizes:
      category === 'calzado' && mode === 'disponible' && daysAgo % 3 === 0
        ? sizesFor(category).slice(1, -1)
        : slug === 'tenis-brisa-pastel'
          ? ['36', '37', '38', '39', '40']
          : sizesFor(category),
    colors,
    addedAt: new Date(BASE_DATE - daysAgo * 86_400_000).toISOString().slice(0, 10),
    description: COPY[kind].description,
    highlights: COPY[kind].highlights,
    featured: featured ?? false,
  }),
);

export const brands: string[] = [...new Set(products.map((p) => p.brand))].sort((a, b) =>
  a.localeCompare(b, 'es'),
);

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}
