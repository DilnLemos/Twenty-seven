export type Category = 'calzado' | 'gorras' | 'ropa' | 'accesorios';
export type Mode = 'disponible' | 'pedido';

/** Silueta que dibuja el placeholder SVG del producto. */
export type ArtKind =
  | 'tenis'
  | 'tenis-alto'
  | 'running'
  | 'guayo'
  | 'chancla'
  | 'gorra'
  | 'bucket'
  | 'camiseta'
  | 'buzo'
  | 'jogger'
  | 'gafas'
  | 'morral'
  | 'medias'
  | 'canguro';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  slug: string;
  name: string;
  category: Category;
  kind: ArtKind;
  brand: string;
  /** Precio en COP. `null` = "A consultar". */
  price: number | null;
  /** En bajo pedido el precio se muestra como "Desde $X". */
  priceFrom?: boolean;
  mode: Mode;
  sizes: string[];
  colors: ProductColor[];
  /** Fecha ISO para ordenar por novedades. */
  addedAt: string;
  description: string;
  highlights: string[];
  featured?: boolean;
  /** Foto real (data URL) — solo productos subidos desde /admin. */
  image?: string;
  /** true si viene del admin de demostración (localStorage). */
  local?: boolean;
}
