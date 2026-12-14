/**
 * Mensajes de WhatsApp ya escritos. El número sale de src/config/site.ts.
 * WhatsApp interpreta *negrita* y _cursiva_.
 */
import { site } from '../config/site';
import type { Product } from '../data/types';
import { formatCOP, priceLabel } from './format';

export function waLink(text: string): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}

const FOOTER = '\n— Enviado desde el catálogo web de TwentySeven';

export interface OrderLine {
  slug: string;
  name: string;
  image: string;
  /** "Hombre · Zapatos" */
  group: string;
  size: string;
  /** Etiqueta del color elegido. */
  color: string;
  qty: number;
  price: number;
  priceFrom?: boolean;
  mode: Product['mode'];
}

export interface OrderContact {
  name?: string;
  city?: string;
  delivery?: string;
  notes?: string;
}

export function orderTotal(lines: OrderLine[]): { total: number; hasUnpriced: boolean } {
  let total = 0;
  let hasUnpriced = false;
  for (const l of lines) {
    if (l.mode === 'pedido') hasUnpriced = true;
    total += l.price * l.qty;
  }
  return { total, hasUnpriced };
}

export function orderMessage(lines: OrderLine[], contact: OrderContact = {}, origin: string = site.url): string {
  const out: string[] = ['¡Hola TwentySeven! 👋 Quiero hacer este pedido:', ''];
  lines.forEach((l, i) => {
    out.push(`${i + 1}. *${l.name}*`);
    out.push(`   Talla: ${l.size} · Color: ${l.color} · Cant: ${l.qty}`);
    out.push(
      `   ${priceLabel({ price: l.price, priceFrom: l.priceFrom, mode: l.mode })} · ${
        l.mode === 'disponible' ? 'Entrega inmediata' : 'Bajo pedido'
      }`,
    );
    out.push(`   ${origin}${productPath(l)}`);
  });
  const { total, hasUnpriced } = orderTotal(lines);
  out.push('');
  out.push(`*Total estimado:* ${formatCOP(total)}${hasUnpriced ? ' (+ productos por confirmar)' : ''}`);
  if (contact.name || contact.city || contact.delivery || contact.notes) {
    out.push('');
    if (contact.name) out.push(`Nombre: ${contact.name}`);
    if (contact.city) out.push(`Ciudad: ${contact.city}`);
    if (contact.delivery) out.push(`Entrega: ${contact.delivery}`);
    if (contact.notes) out.push(`Notas: ${contact.notes}`);
  }
  out.push('');
  out.push('¿Me confirman disponibilidad? 🙌');
  out.push(FOOTER);
  return out.join('\n');
}

export function productMessage(p: Product, size: string, color: string, origin: string = site.url): string {
  const encargo = p.mode === 'pedido';
  return [
    encargo ? '¡Hola TwentySeven! Quiero *solicitar este encargo*:' : '¡Hola TwentySeven! Quiero *pedir este producto*:',
    '',
    `*${p.name}*`,
    `Talla: ${size} · Color: ${color}`,
    `Precio: ${priceLabel(p)}`,
    `Modalidad: ${encargo ? 'Bajo pedido (~3 días hábiles)' : 'Entrega inmediata'}`,
    `${origin}${productPath(p)}`,
    '',
    encargo ? '¿Me confirman disponibilidad y precio final con el proveedor?' : '¿Está disponible para hoy?',
    FOOTER,
  ].join('\n');
}

export function productPath(p: Pick<Product, 'slug'>): string {
  return `/producto/${p.slug}/`;
}

export type EncargoKind = 'original' | 'aaa';

export interface EncargoData {
  kind: EncargoKind;
  name: string;
  brand: string;
  model: string;
  reference?: string;
  hasPhoto?: boolean;
  size: string;
  sizeHelp?: boolean;
  color: string;
  city: string;
  budget?: number | null;
}

export function encargoMessage(d: EncargoData): string {
  const out = [
    `¡Hola TwentySeven! 👋 Quiero *encargar ${d.kind === 'aaa' ? 'calzado AAA' : 'un original'}*:`,
    '',
    `*Tipo:* ${site.encargo[d.kind].name} (${site.encargo[d.kind].label})`,
    `*Marca:* ${d.brand}`,
    `*Modelo:* ${d.model}`,
    `*Talla:* ${d.size}${d.sizeHelp ? ' (te envío foto de la etiqueta para verificarla)' : ''}`,
    `*Color:* ${d.color}`,
    `*Ciudad de entrega:* ${d.city}`,
  ];
  if (d.budget) out.push(`*Presupuesto aprox.:* ${formatCOP(d.budget)}`);
  if (d.reference) out.push(`*Referencia:* ${d.reference}`);
  if (d.hasPhoto) out.push('*Foto de referencia:* te la envío aquí en el chat 📸');
  out.push(`*Nombre:* ${d.name}`);
  out.push('');
  out.push(`Entiendo que confirman disponibilidad y precio con el proveedor y que la entrega es aprox. en ${site.encargo[d.kind].label.replace('~', '')}.`);
  out.push(FOOTER);
  return out.join('\n');
}

export interface GiftData {
  value: number;
  occasion: string;
  to: string;
  message: string;
  from: string;
  phone: string;
  delivery: string;
}

export function giftMessage(d: GiftData): string {
  return [
    '¡Hola TwentySeven! 🎁 Quiero una *Gift Card*:',
    '',
    `*Valor:* ${formatCOP(d.value)}`,
    `*Ocasión:* ${d.occasion}`,
    `*Para:* ${d.to}`,
    `*Mensaje:* "${d.message}"`,
    `*De parte de:* ${d.from}`,
    `*Mi celular:* ${d.phone}`,
    `*Pago:* ${d.delivery}`,
    '',
    'Quedo atento(a) a los datos de pago. Entiendo que la tarjeta me llega por WhatsApp como imagen con código único.',
    FOOTER,
  ].join('\n');
}

export function companyGiftMessage(d: { company: string; contact: string; qty: string; value: string; date?: string }): string {
  return [
    '¡Hola TwentySeven! 🏢 Me interesan *Gift Cards para empresa*:',
    '',
    `*Empresa:* ${d.company}`,
    `*Contacto:* ${d.contact}`,
    `*Cantidad aprox.:* ${d.qty}`,
    `*Valor por tarjeta:* ${d.value}`,
    d.date ? `*Fecha de entrega deseada:* ${d.date}` : '',
    '',
    '¿Me envían una propuesta?',
    FOOTER,
  ]
    .filter((l) => l !== '')
    .join('\n');
}

export function generalMessage(): string {
  return '¡Hola TwentySeven! 👋 Vengo de la página web y tengo una pregunta:';
}
