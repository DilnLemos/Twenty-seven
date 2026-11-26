import type { Product } from '../data/types';
import { createLocalStore } from './store';
import type { OrderLine } from './whatsapp';

/** Lista de pedido (no es un carrito de pago). */
export const orderStore = createLocalStore<OrderLine[]>('t27:lista', []);

/** Productos subidos desde el admin de demostración. */
export const adminProductsStore = createLocalStore<Product[]>('t27:admin-productos', []);

/** Clics a WhatsApp registrados en este navegador (para la tabla del admin). */
export const clicksStore = createLocalStore<Record<string, number>>('t27:clics', {});

export function trackWhatsAppClick(slugs: string[]): void {
  try {
    clicksStore.set((prev) => {
      const next = { ...prev };
      for (const s of slugs) next[s] = (next[s] ?? 0) + 1;
      return next;
    });
  } catch {
    /* sin almacenamiento disponible: no es crítico */
  }
}

export function addToOrder(line: OrderLine): void {
  orderStore.set((prev) => {
    const i = prev.findIndex((l) => l.slug === line.slug && l.size === line.size && l.color === line.color);
    if (i === -1) return [...prev, line];
    const next = [...prev];
    next[i] = { ...next[i], qty: Math.min(next[i].qty + line.qty, 10) };
    return next;
  });
  window.dispatchEvent(new CustomEvent('t27:order-added'));
}
