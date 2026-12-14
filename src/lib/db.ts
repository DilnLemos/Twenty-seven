/** Acceso a D1: única puerta de entrada al catálogo y a las estadísticas. */
import { env } from 'cloudflare:workers';
import type { ArtKind, Category, Mode, Product, ProductColor } from '../data/types';

interface ProductRow {
  slug: string;
  name: string;
  category: Category;
  kind: ArtKind;
  brand: string;
  price: number | null;
  price_from: number;
  mode: Mode;
  sizes: string;
  colors: string;
  description: string;
  highlights: string;
  featured: number;
  image_key: string | null;
  added_at: string;
}

function toProduct(r: ProductRow): Product {
  return {
    slug: r.slug,
    name: r.name,
    category: r.category,
    kind: r.kind,
    brand: r.brand,
    price: r.price,
    priceFrom: r.price_from === 1 || undefined,
    mode: r.mode,
    sizes: JSON.parse(r.sizes) as string[],
    colors: JSON.parse(r.colors) as ProductColor[],
    addedAt: r.added_at,
    description: r.description,
    highlights: JSON.parse(r.highlights) as string[],
    featured: r.featured === 1 || undefined,
    image: r.image_key ? `/fotos/${r.image_key}` : undefined,
  };
}

/** Productos activos, los más nuevos primero. */
export async function getProducts(): Promise<Product[]> {
  const { results } = await env.DB.prepare(
    'SELECT * FROM products WHERE active = 1 ORDER BY added_at DESC, slug',
  ).all<ProductRow>();
  return results.map(toProduct);
}

export async function getProduct(slug: string): Promise<Product | null> {
  const row = await env.DB.prepare('SELECT * FROM products WHERE slug = ? AND active = 1')
    .bind(slug)
    .first<ProductRow>();
  return row ? toProduct(row) : null;
}
