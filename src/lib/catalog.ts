/**
 * Lógica del catálogo: filtros <-> URL, filtrado y orden.
 * Pura (sin React). Filtros del Figma: categoría, talla (según el tipo) y disponibilidad; más búsqueda por nombre y orden.
 * No hay filtro por precio ni por color; las URLs antiguas con `?min=`, `?max=`, `?precio=` o `?color=` se ignoran.
 */
import { isCategory, type Category, type Mode, type Product } from '../data/types';

export type Sort = 'novedades' | 'precio-asc' | 'precio-desc';

export interface Filters {
  q: string;
  cat: Category | '';
  size: string[];
  /** Disponibilidad: vacío = todas; una o las dos modalidades. */
  mode: Mode[];
  sort: Sort;
}

export const EMPTY_FILTERS: Filters = { q: '', cat: '', size: [], mode: [], sort: 'novedades' };

const list = (v: string | null) => (v ? v.split(',').map((x) => x.trim()).filter(Boolean) : []);
export function parseFilters(params: URLSearchParams): Filters {
  const sort = params.get('orden');
  const cat = params.get('categoria');
  return {
    q: (params.get('q') ?? '').slice(0, 60),
    cat: isCategory(cat) ? cat : '',
    size: list(params.get('talla')),
    mode: list(params.get('modalidad')).filter((m): m is Mode => m === 'disponible' || m === 'pedido').filter((m, i, a) => a.indexOf(m) === i),
    sort: sort === 'precio-asc' || sort === 'precio-desc' ? sort : 'novedades',
  };
}

export function filtersToParams(f: Filters): URLSearchParams {
  const p = new URLSearchParams();
  if (f.q.trim()) p.set('q', f.q.trim());
  if (f.cat) p.set('categoria', f.cat);
  if (f.size.length) p.set('talla', f.size.join(','));
  if (f.mode.length) p.set('modalidad', f.mode.join(','));
  if (f.sort !== 'novedades') p.set('orden', f.sort);
  return p;
}

const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function applyFilters(products: Product[], f: Filters): Product[] {
  const terms = normalize(f.q).split(/\s+/).filter(Boolean);
  const out = products.filter((p) => {
    if (f.cat && p.category !== f.cat) return false;
    if (f.size.length && !f.size.some((s) => p.sizes.includes(s))) return false;
    if (f.mode.length && !f.mode.includes(p.mode)) return false;
    if (terms.length) {
      const hay = normalize(p.name);
      if (!terms.every((t) => hay.includes(t))) return false;
    }
    return true;
  });

  const byDate = (a: Product, b: Product) => b.addedAt.localeCompare(a.addedAt);
  if (f.sort === 'novedades') return out.sort(byDate);
  const dir = f.sort === 'precio-asc' ? 1 : -1;
  return out.sort((a, b) => (a.price - b.price) * dir || byDate(a, b));
}

export function activeFilterCount(f: Filters): number {
  return (f.q.trim() ? 1 : 0) + (f.cat ? 1 : 0) + f.size.length + f.mode.length;
}

export function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

/** Cuántos productos caben en el carrusel de la cabecera. */
export const CAROUSEL_MAX = 6;

/**
 * Productos del carrusel: los más nuevos de la categoría activa (zapatos si se ve «Todo»), con foto real
 * primero (la foto de relleno `placeholder.svg` solo entra si faltan). Si la categoría no tiene, usa toda la sección.
 */
export function carouselProducts(all: Product[], cat: Category | ''): Product[] {
  const pool = all.filter((p) => p.category === (cat || 'zapatos'));
  const base = pool.length ? pool : all;
  const real = (p: Product) => !p.image.endsWith('placeholder.svg');
  const byDate = (a: Product, b: Product) => b.addedAt.localeCompare(a.addedAt);
  return [...base.filter(real).sort(byDate), ...base.filter((p) => !real(p)).sort(byDate)].slice(0, CAROUSEL_MAX);
}
