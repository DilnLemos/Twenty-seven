/** Acceso a D1: única puerta de entrada al catálogo y a las estadísticas. */
import { env } from 'cloudflare:workers';
import type { Category, Mode, Product, Section } from '../data/types';

interface ProductRow {
  slug: string;
  name: string;
  price: number;
  price_from: number;
  mode: Mode;
  section: Section;
  category: Category;
  sizes: string;
  colors: string;
  image: string;
  added_at: string;
}

const toProduct = (r: ProductRow): Product => ({
  slug: r.slug,
  name: r.name,
  price: r.price,
  priceFrom: r.price_from === 1 || undefined,
  mode: r.mode,
  section: r.section,
  category: r.category,
  sizes: JSON.parse(r.sizes) as string[],
  colors: JSON.parse(r.colors) as string[],
  image: r.image,
  addedAt: r.added_at,
});

/** Productos activos, los más nuevos primero. Sin `section` devuelve ambas secciones. */
export async function getProducts(opts: { section?: Section; limit?: number } = {}): Promise<Product[]> {
  const { results } = await env.DB.prepare(
    `SELECT * FROM products WHERE active = 1 AND (?1 IS NULL OR section = ?1)
     ORDER BY added_at DESC, slug LIMIT ?2`,
  )
    .bind(opts.section ?? null, opts.limit ?? 500)
    .all<ProductRow>();
  return results.map(toProduct);
}

export async function getProduct(slug: string): Promise<Product | null> {
  const row = await env.DB.prepare('SELECT * FROM products WHERE slug = ? AND active = 1').bind(slug).first<ProductRow>();
  return row ? toProduct(row) : null;
}
