export type Mode = 'disponible' | 'pedido';
export type Section = 'hombre' | 'mujer' | 'ninos';
export type Category = 'zapatos' | 'ropa' | 'gorras';

export const SECTIONS: { id: Section; label: string }[] = [
  { id: 'hombre', label: 'Hombre' },
  { id: 'mujer', label: 'Mujer' },
  { id: 'ninos', label: 'Niños' },
];

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'zapatos', label: 'Zapatos' },
  { id: 'ropa', label: 'Ropa' },
  { id: 'gorras', label: 'Gorras' },
];

/** "para hombre", "para mujer", "para niños": el público al que se dirige la sección (SEO y alt de imágenes). */
export const audienceOf = (s: Section) => ({ hombre: 'hombre', mujer: 'mujer', ninos: 'niños' })[s];

/** Texto alternativo de la foto: producto + público + tienda y ciudad. */
export const photoAlt = (p: Pick<Product, 'name' | 'section'>) => `${p.name} para ${audienceOf(p.section)} – TwentySeven Roldanillo`;

export const isSection = (v: string | undefined): v is Section => SECTIONS.some((s) => s.id === v);
export const isCategory = (v: string | undefined | null): v is Category => CATEGORIES.some((c) => c.id === v);

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => String(from + i));

/** Tallas según el tipo de producto (referencia "Filtro de talla" del Figma). */
export function sizeScale(category: Category, section: Section): string[] {
  if (category === 'zapatos') return section === 'ninos' ? range(24, 35) : range(36, 44);
  if (category === 'ropa') return ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  return ['Ajustable', 'Talla única'];
}

/** Paleta de colores base: el filtro y el admin usan estos identificadores. */
export const COLORS: { id: string; label: string; hex: string }[] = [
  { id: 'negro', label: 'Negro', hex: '#1c1c1c' },
  { id: 'blanco', label: 'Blanco', hex: '#ecece6' },
  { id: 'gris', label: 'Gris', hex: '#8d8f94' },
  { id: 'rojo', label: 'Rojo', hex: '#d7322b' },
  { id: 'azul', label: 'Azul', hex: '#2a4fd6' },
  { id: 'verde', label: 'Verde', hex: '#2f5d3a' },
  { id: 'amarillo', label: 'Amarillo', hex: '#f2c230' },
  { id: 'naranja', label: 'Naranja', hex: '#f07a2a' },
  { id: 'rosa', label: 'Rosa', hex: '#f2a3c0' },
  { id: 'morado', label: 'Morado', hex: '#9b84d6' },
  { id: 'beige', label: 'Beige', hex: '#d9c7a3' },
  { id: 'cafe', label: 'Café', hex: '#6d4a32' },
];

export const colorLabel = (id: string) => COLORS.find((c) => c.id === id)?.label ?? id;

export interface Product {
  slug: string;
  name: string;
  /** Precio en COP. */
  price: number;
  /** En bajo pedido el precio se muestra como "Desde $X". */
  priceFrom?: boolean;
  mode: Mode;
  section: Section;
  category: Category;
  /** Tallas que se pueden pedir (subconjunto de `sizeScale`). */
  sizes: string[];
  /** Identificadores de `COLORS`. */
  colors: string[];
  /** Ruta pública de la foto (R2 vía /fotos/…, o un archivo estático en desarrollo). */
  image: string;
  /** Fecha ISO de carga: ordena por novedades. */
  addedAt: string;
}
