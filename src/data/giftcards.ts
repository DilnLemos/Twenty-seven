/**
 * Gift Cards: ocasiones, condiciones y textos.
 * Condiciones POR DEFINIR con el dueño.
 */
export type OccasionId = 'cumple' | 'amor' | 'madre' | 'padre' | 'grados' | 'navidad';

export interface Occasion {
  id: OccasionId;
  label: string;
  greeting: string;
  /** Colores de la tarjeta: fondo, acento y tinta. */
  bg: string;
  accent: string;
  ink: string;
  emoji: string;
}

export const occasions: Occasion[] = [
  { id: 'cumple', label: 'Cumpleaños', greeting: '¡Feliz cumple!', bg: '#121212', accent: '#f0fa32', ink: '#f2f2ec', emoji: '🎂' },
  { id: 'amor', label: 'Amor y Amistad', greeting: 'Con todo el parche', bg: '#1a0f14', accent: '#ff5c8a', ink: '#fbe9ef', emoji: '💘' },
  { id: 'madre', label: 'Día de la Madre', greeting: 'Para la reina de la casa', bg: '#14101c', accent: '#c7a6ff', ink: '#f4efff', emoji: '🌷' },
  { id: 'padre', label: 'Día del Padre', greeting: 'Para el patrón', bg: '#0e1418', accent: '#4fd1ff', ink: '#e9f8ff', emoji: '🧢' },
  { id: 'grados', label: 'Grados', greeting: '¡Lo logró, profe!', bg: '#101010', accent: '#ffd23f', ink: '#fff8e1', emoji: '🎓' },
  { id: 'navidad', label: 'Navidad / prima', greeting: 'Feliz Navidad y buena prima', bg: '#0d1610', accent: '#ff4d3d', ink: '#eefbe9', emoji: '🎄' },
];

export const giftConditions = [
  'Vigencia: 6 meses desde la fecha de entrega (por definir con el dueño).',
  'Uso único: se redime en una sola compra; si sobra saldo, queda a favor para otra compra (por definir).',
  'Se redime en tienda o por WhatsApp presentando el código único.',
  'No es reembolsable en dinero.',
  'Llega por WhatsApp como imagen con código único después de confirmar el pago.',
];
