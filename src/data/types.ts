export type Mode = 'disponible' | 'pedido';
export type Section = 'hombres' | 'women-kids';

export const SECTIONS: { id: Section; label: string }[] = [
  { id: 'hombres', label: 'Hombres' },
  { id: 'women-kids', label: 'Women & Kids' },
];

export const isSection = (v: string | undefined): v is Section => SECTIONS.some((s) => s.id === v);

/** Plan C, carga básica: foto, nombre, precio, modalidad y sección. Nada más. */
export interface Product {
  slug: string;
  name: string;
  /** Precio en COP. */
  price: number;
  /** En bajo pedido el precio se muestra como "Desde $X". */
  priceFrom?: boolean;
  mode: Mode;
  section: Section;
  /** Ruta pública de la foto (R2 vía /fotos/…, o un archivo estático en desarrollo). */
  image: string;
  /** Fecha ISO de carga: ordena por novedades. */
  addedAt: string;
}
