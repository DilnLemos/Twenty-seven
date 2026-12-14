/** Validación en el servidor de lo que envía el admin. Nada del cliente se acepta sin pasar por aquí. */
import { COLORS, isCategory, isSection, sizeScale, type Category, type Mode, type Section } from '../data/types';

export interface ProductInput {
  name: string;
  price: number;
  priceFrom: boolean;
  mode: Mode;
  section: Section;
  category: Category;
  sizes: string[];
  colors: string[];
  image: string;
}

/** Ruta pública de una foto: canónica o con nombre descriptivo (/fotos/p/<id>/<nombre>.webp). */
const PHOTO_PATH = /^\/fotos\/p\/([0-9a-f-]{36})(?:\/[a-z0-9-]{1,80})?\.(webp|jpg|png)$/;

/** Devuelve la ruta canónica guardada en la base, o null si no es una foto nuestra. */
export function canonicalPhoto(path: string): string | null {
  const m = PHOTO_PATH.exec(path);
  return m ? `/fotos/p/${m[1]}.${m[2]}` : null;
}

export function parseProductInput(raw: unknown): { ok: true; value: ProductInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'Datos inválidos' };
  const b = raw as Record<string, unknown>;

  const name = typeof b.name === 'string' ? b.name.trim().replace(/\s+/g, ' ') : '';
  if (name.length < 2 || name.length > 80) return { ok: false, error: 'El nombre debe tener entre 2 y 80 caracteres' };

  const price = Number(b.price);
  if (!Number.isInteger(price) || price < 1000 || price > 99_999_999) return { ok: false, error: 'El precio debe ser un número entero en pesos (mínimo $1.000)' };

  if (b.mode !== 'disponible' && b.mode !== 'pedido') return { ok: false, error: 'Elige la modalidad' };
  if (typeof b.section !== 'string' || !isSection(b.section)) return { ok: false, error: 'Elige la sección' };
  if (typeof b.category !== 'string' || !isCategory(b.category)) return { ok: false, error: 'Elige la categoría' };

  const scale = sizeScale(b.category, b.section);
  const sizes = Array.isArray(b.sizes) ? [...new Set(b.sizes.filter((x): x is string => typeof x === 'string'))] : [];
  if (!sizes.length || sizes.some((s) => !scale.includes(s))) return { ok: false, error: 'Elige al menos una talla válida para este tipo de producto' };

  const palette = COLORS.map((c) => c.id);
  const colors = Array.isArray(b.colors) ? [...new Set(b.colors.filter((x): x is string => typeof x === 'string'))] : [];
  if (!colors.length || colors.some((c) => !palette.includes(c))) return { ok: false, error: 'Elige al menos un color' };

  const image = typeof b.image === 'string' ? canonicalPhoto(b.image) : null;
  if (!image) return { ok: false, error: 'Falta la foto del producto' };

  return {
    ok: true,
    value: { name, price, priceFrom: b.mode === 'pedido' && b.priceFrom === true, mode: b.mode, section: b.section, category: b.category, sizes: sizes.sort((a, c) => scale.indexOf(a) - scale.indexOf(c)), colors, image },
  };
}

export function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60)
      .replace(/-+$/g, '') || 'producto'
  );
}
