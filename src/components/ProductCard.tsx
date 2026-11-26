import type { Product } from '../data/types';
import { priceLabel } from '../lib/format';
import { productPath } from '../lib/whatsapp';
import Icon from './Icon';
import ProductArt from './ProductArt';

export function sizesSummary(p: Pick<Product, 'sizes' | 'mode'>): string {
  if (p.sizes.length === 1) return `Talla ${p.sizes[0].toLowerCase()}`;
  if (p.mode === 'pedido') return 'Cualquier talla';
  const nums = p.sizes.every((s) => /^\d+$/.test(s));
  return nums ? `Tallas ${p.sizes[0]}–${p.sizes[p.sizes.length - 1]}` : `Tallas ${p.sizes.join(' · ')}`;
}

/** Etiqueta de modalidad. `compact` acorta el texto en pantallas pequeñas (tarjetas). */
export function ModeTag({ mode, compact = false, className = '' }: { mode: Product['mode']; compact?: boolean; className?: string }) {
  const base = 'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] uppercase tracking-wide';
  return mode === 'disponible' ? (
    <span className={`tag-ready font-black ${base} ${className}`}>
      <Icon name="zap" size={12} strokeWidth={2.6} />
      {compact ? (
        <>
          <span className="sm:hidden">Inmediata</span>
          <span className="hidden sm:inline">Entrega inmediata</span>
        </>
      ) : (
        'Entrega inmediata'
      )}
    </span>
  ) : (
    <span className={`tag-order font-bold ${base} ${className}`}>
      <Icon name="clock" size={12} strokeWidth={2.6} />
      {compact ? (
        <>
          <span className="sm:hidden">Bajo pedido</span>
          <span className="hidden sm:inline">Bajo pedido · ~3 días</span>
        </>
      ) : (
        'Bajo pedido · ~3 días'
      )}
    </span>
  );
}

export default function ProductCard({ product: p }: { product: Product }) {
  return (
    <article className="product-card group relative">
      <a href={productPath(p)} className="block rounded-[var(--radius-card)] focus-visible:outline-offset-4">
        <div className="card-media relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] bg-graphite">
          <ProductArt product={p} className="absolute inset-0 h-full w-full" />
          {!p.image && (
            <div className="card-alt absolute inset-0" aria-hidden="true">
              <ProductArt product={p} variant="poster" className="h-full w-full" alt="" />
            </div>
          )}
          <div className="card-tag absolute left-2.5 top-2.5">
            <ModeTag mode={p.mode} compact />
          </div>
          <span className="card-cta absolute inset-x-2.5 bottom-2.5 hidden items-center justify-center gap-1 rounded-full bg-ink/90 py-2 text-xs font-bold uppercase tracking-wide text-lime md:flex">
            Ver producto <Icon name="arrow" size={14} />
          </span>
        </div>
        <div className="px-0.5 pt-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-mute">{p.brand}</p>
          <h3 className="mt-0.5 line-clamp-2 text-[15px] font-bold leading-snug text-bone">{p.name}</h3>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
            <span className={`font-display text-2xl ${p.mode === 'disponible' && p.price != null ? 'text-lime' : 'text-bone'}`}>
              {priceLabel(p)}
            </span>
            <span className="text-xs text-mute">{sizesSummary(p)}</span>
          </p>
        </div>
      </a>
    </article>
  );
}
