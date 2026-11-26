import type { Product } from '../data/types';

const cop = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

/** 149900 → "$149.900" (sin espacio, como se escribe en Colombia). */
export function formatCOP(value: number): string {
  return cop.format(value).replace(/\s/g, '');
}

/** Precio visible según la modalidad del producto. */
export function priceLabel(p: Pick<Product, 'price' | 'priceFrom' | 'mode'>): string {
  if (p.price == null) return 'A consultar';
  if (p.mode === 'pedido' && p.priceFrom) return `Desde ${formatCOP(p.price)}`;
  return formatCOP(p.price);
}

export function modeLabel(mode: Product['mode']): string {
  return mode === 'disponible' ? 'Entrega inmediata' : 'Bajo pedido · ~3 días';
}
