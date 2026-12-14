/** Escrituras del admin. Cada alta, edición, cambio de precio o baja queda en `changes` (es lo que se cobra). */
import { env } from 'cloudflare:workers';
import { BILLING } from '../config/billing';
import type { ProductInput } from './validate';
import { slugify } from './validate';

type Action = 'alta' | 'edicion' | 'precio' | 'baja';

const logChange = (slug: string, action: Action, note?: string) =>
  env.DB.prepare('INSERT INTO changes (at, slug, action, note) VALUES (?, ?, ?, ?)').bind(new Date().toISOString(), slug, action, note ?? null);

const columns = (i: ProductInput) => [i.name, i.price, i.priceFrom ? 1 : 0, i.mode, i.section, i.category, JSON.stringify(i.sizes), JSON.stringify(i.colors), i.image];

async function uniqueSlug(name: string): Promise<string> {
  const base = slugify(name);
  const { results } = await env.DB.prepare('SELECT slug FROM products WHERE slug = ?1 OR slug LIKE ?1 || \'-%\'').bind(base).all<{ slug: string }>();
  const taken = new Set(results.map((r) => r.slug));
  if (!taken.has(base)) return base;
  for (let n = 2; ; n++) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
}

export async function createProduct(input: ProductInput): Promise<string> {
  const slug = await uniqueSlug(input.name);
  const now = new Date().toISOString();
  await env.DB.batch([
    env.DB.prepare(
      'INSERT INTO products (slug, name, price, price_from, mode, section, category, sizes, colors, image, added_at, active, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)',
    ).bind(slug, ...columns(input), now, now),
    logChange(slug, 'alta'),
  ]);
  return slug;
}

/** Devuelve false si el producto no existe o ya está dado de baja. */
export async function updateProduct(slug: string, input: ProductInput): Promise<boolean> {
  const current = await env.DB.prepare('SELECT price, name, price_from, mode, section, category, sizes, colors, image FROM products WHERE slug = ? AND active = 1')
    .bind(slug)
    .first<{ price: number; name: string; price_from: number; mode: string; section: string; category: string; sizes: string; colors: string; image: string }>();
  if (!current) return false;

  const [name, price, priceFrom, mode, section, category, sizes, colors, image] = columns(input);
  const onlyPrice =
    current.price !== price &&
    current.name === name && current.price_from === priceFrom && current.mode === mode && current.section === section &&
    current.category === category && current.sizes === sizes && current.colors === colors && current.image === image;

  const unchanged = !onlyPrice && current.price === price && current.name === name && current.price_from === priceFrom && current.mode === mode &&
    current.section === section && current.category === category && current.sizes === sizes && current.colors === colors && current.image === image;
  if (unchanged) return true; // nada cambió: no se registra ni se cobra

  await env.DB.batch([
    env.DB.prepare(
      'UPDATE products SET name = ?, price = ?, price_from = ?, mode = ?, section = ?, category = ?, sizes = ?, colors = ?, image = ?, updated_at = ? WHERE slug = ?',
    ).bind(...columns(input), new Date().toISOString(), slug),
    logChange(slug, onlyPrice ? 'precio' : 'edicion'),
  ]);
  return true;
}

export async function deactivateProduct(slug: string): Promise<boolean> {
  const res = await env.DB.prepare('UPDATE products SET active = 0, updated_at = ? WHERE slug = ? AND active = 1').bind(new Date().toISOString(), slug).run();
  if (!res.meta.changes) return false;
  await logChange(slug, 'baja').run();
  return true;
}

// ---- Lecturas para el admin ----

/** Mes calendario en hora de Colombia (UTC−5), como límites ISO en UTC. */
export function monthRange(ref = new Date()): { from: string; to: string; label: string } {
  const bogota = new Date(ref.getTime() - 5 * 3600_000);
  const y = bogota.getUTCFullYear();
  const m = bogota.getUTCMonth();
  const from = new Date(Date.UTC(y, m, 1, 5));
  const to = new Date(Date.UTC(y, m + 1, 1, 5));
  const label = new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m, 1)));
  return { from: from.toISOString(), to: to.toISOString(), label };
}

export function billingFor(changes: number): number {
  const included = Math.min(changes, BILLING.threshold);
  return included * BILLING.perChange + Math.max(changes - BILLING.threshold, 0) * BILLING.perChangeOver;
}

export async function monthChanges(): Promise<{ count: number; total: number; label: string }> {
  const { from, to, label } = monthRange();
  const row = await env.DB.prepare('SELECT count(*) AS n FROM changes WHERE at >= ? AND at < ?').bind(from, to).first<{ n: number }>();
  const count = row?.n ?? 0;
  return { count, total: billingFor(count), label };
}

export async function monthClicks(): Promise<{ slug: string; name: string | null; clicks: number }[]> {
  const { from, to } = monthRange();
  const day = (iso: string) => new Date(new Date(iso).getTime() - 5 * 3600_000).toISOString().slice(0, 10);
  const { results } = await env.DB.prepare(
    `SELECT c.slug AS slug, p.name AS name, sum(c.count) AS clicks
     FROM clicks c LEFT JOIN products p ON p.slug = c.slug
     WHERE c.day >= ? AND c.day < ? GROUP BY c.slug ORDER BY clicks DESC, c.slug LIMIT 50`,
  )
    .bind(day(from), day(to))
    .all<{ slug: string; name: string | null; clicks: number }>();
  return results;
}

/** Todos los productos activos con ceros de clics: sirve para el reporte ("qué no se mueve"). */
export async function activeProductCount(): Promise<number> {
  const row = await env.DB.prepare('SELECT count(*) AS n FROM products WHERE active = 1').first<{ n: number }>();
  return row?.n ?? 0;
}
