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

/** La foto se guarda con su ruta canónica y se publica con el nombre del producto: /fotos/p/<id>/<slug>.webp */
const publicPhoto = (image: string, slug: string) => image.replace(/^(\/fotos\/p\/[0-9a-f-]{36})(\.\w+)$/, `$1/${slug}$2`);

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
  image: publicPhoto(r.image, r.slug),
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

/** Lo que necesita el sitemap: una fila por producto activo. */
export async function getSitemapEntries(): Promise<{ slug: string; updatedAt: string; image: string; name: string }[]> {
  const { results } = await env.DB.prepare('SELECT slug, name, image, updated_at FROM products WHERE active = 1 ORDER BY added_at DESC, slug').all<{
    slug: string;
    name: string;
    image: string;
    updated_at: string;
  }>();
  return results.map((r) => ({ slug: r.slug, name: r.name, updatedAt: r.updated_at, image: publicPhoto(r.image, r.slug) }));
}
