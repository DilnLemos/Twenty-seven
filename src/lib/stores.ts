import { createLocalStore } from './store';
import type { OrderLine } from './whatsapp';

/** Lista de pedido (no es un carrito de pago). */
export const orderStore = createLocalStore<OrderLine[]>('t27:lista', []);

/** Cuenta el clic a WhatsApp en el servidor (sendBeacon no frena la apertura del chat). */
export function trackWhatsAppClick(slugs: string[]): void {
  try {
    const body = new Blob([JSON.stringify({ slugs: [...new Set(slugs)] })], { type: 'application/json' });
    navigator.sendBeacon('/api/clics', body);
  } catch {
    /* las estadísticas nunca deben romper el pedido */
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
