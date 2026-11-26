/**
 * Lógica del catálogo: filtros <-> URL, filtrado y orden.
 * Pura (sin React) para poder probarla y reutilizarla.
 */
import type { Category, Mode, Product } from '../data/types';

export type Sort = 'novedades' | 'precio-asc' | 'precio-desc';

export interface Filters {
  q: string;
  cat: Category[];
  brand: string[];
  size: string[];
  mode: Mode | '';
  min: number | null;
  max: number | null;
  sort: Sort;
}

export const EMPTY_FILTERS: Filters = {
  q: '',
  cat: [],
  brand: [],
  size: [],
  mode: '',
  min: null,
  max: null,
  sort: 'novedades',
};

export const PRICE_PRESETS: { label: string; min: number | null; max: number | null }[] = [
  { label: 'Hasta $70.000', min: null, max: 70000 },
  { label: '$70.000 – $150.000', min: 70000, max: 150000 },
  { label: '$150.000 – $220.000', min: 150000, max: 220000 },
  { label: 'Más de $220.000', min: 220000, max: null },
];

const CATS: Category[] = ['calzado', 'gorras', 'ropa', 'accesorios'];
const list = (v: string | null) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : []);
const num = (v: string | null) => {
  if (!v) return null;
  const n = Number(v.replace(/\D/g, ''));
  return Number.isFinite(n) && n > 0 ? n : null;
};

export function parseFilters(params: URLSearchParams): Filters {
  const sort = params.get('orden');
  const mode = params.get('modalidad');
  return {
    q: (params.get('q') ?? '').slice(0, 60),
    cat: list(params.get('categoria')).filter((c): c is Category => CATS.includes(c as Category)),
    brand: list(params.get('marca')),
    size: list(params.get('talla')),
    mode: mode === 'disponible' || mode === 'pedido' ? mode : '',
    min: num(params.get('min')),
    max: num(params.get('max')),
    sort: sort === 'precio-asc' || sort === 'precio-desc' ? sort : 'novedades',
  };
}

export function filtersToParams(f: Filters): URLSearchParams {
  const p = new URLSearchParams();
  if (f.q.trim()) p.set('q', f.q.trim());
  if (f.cat.length) p.set('categoria', f.cat.join(','));
  if (f.brand.length) p.set('marca', f.brand.join(','));
  if (f.size.length) p.set('talla', f.size.join(','));
  if (f.mode) p.set('modalidad', f.mode);
  if (f.min != null) p.set('min', String(f.min));
  if (f.max != null) p.set('max', String(f.max));
  if (f.sort !== 'novedades') p.set('orden', f.sort);
  return p;
}

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

export function applyFilters(products: Product[], f: Filters): Product[] {
  const terms = normalize(f.q).split(/\s+/).filter(Boolean);
  const out = products.filter((p) => {
    if (f.cat.length && !f.cat.includes(p.category)) return false;
    if (f.brand.length && !f.brand.includes(p.brand)) return false;
    if (f.mode && p.mode !== f.mode) return false;
    // Bajo pedido lista todas las tallas de su familia (se consigue cualquier talla)
    if (f.size.length && !f.size.some((s) => p.sizes.includes(s))) return false;
    if (f.min != null || f.max != null) {
      if (p.price == null) return false;
      if (f.min != null && p.price < f.min) return false;
      if (f.max != null && p.price > f.max) return false;
    }
    if (terms.length) {
      const hay = normalize(`${p.name} ${p.brand} ${p.category} ${p.colors.map((c) => c.name).join(' ')}`);
      if (!terms.every((t) => hay.includes(t))) return false;
    }
    return true;
  });

  const byDate = (a: Product, b: Product) => b.addedAt.localeCompare(a.addedAt);
  if (f.sort === 'novedades') return out.sort(byDate);
  const dir = f.sort === 'precio-asc' ? 1 : -1;
  return out.sort((a, b) => {
    if (a.price == null && b.price == null) return byDate(a, b);
    if (a.price == null) return 1; // "A consultar" siempre al final
    if (b.price == null) return -1;
    return (a.price - b.price) * dir || byDate(a, b);
  });
}

export function activeFilterCount(f: Filters): number {
  return (
    (f.q.trim() ? 1 : 0) +
    f.cat.length +
    f.brand.length +
    f.size.length +
    (f.mode ? 1 : 0) +
    (f.min != null || f.max != null ? 1 : 0)
  );
}

export function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}
