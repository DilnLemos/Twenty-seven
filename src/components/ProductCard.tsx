import { useState } from 'react';
import { photoAlt, type Product } from '../data/types';
import { priceLabel } from '../lib/format';
import { productPath } from '../lib/whatsapp';
import Icon from './Icon';
import QuickAdd from './QuickAdd';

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
  const [picking, setPicking] = useState(false);
  const ready = p.mode === 'disponible';
  return (
    <article className="product-card group relative flex h-full flex-col gap-2.5 rounded-3xl border border-[#232323] bg-[#141414] p-2.5 sm:gap-3 sm:p-3">
      <div className="card-media relative aspect-square overflow-hidden rounded-2xl bg-gradient-to-b from-[#2c2c2c] to-[#151515]">
        <img src={p.image} alt={photoAlt(p)} width={800} height={800} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        <span
          className={`absolute left-2.5 top-2.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[10px] font-extrabold uppercase leading-none tracking-[0.06em] sm:left-3 sm:top-3 sm:text-[11px] ${
            ready ? 'card-tag-ready bg-lime text-ink' : 'card-tag-order border border-lime bg-ink/70 text-white'
          }`}
        >
          {ready ? (
            <>
              <span className="sm:hidden">Inmediata</span>
              <span className="hidden sm:inline">Entrega inmediata</span>
            </>
          ) : (
            'Bajo pedido'
          )}
        </span>
      </div>
      <div className="flex flex-1 items-end justify-between gap-2 px-1 pb-1">
        <div className="min-w-0">
          <h3 className="line-clamp-3 text-[13px] font-bold leading-snug text-white sm:line-clamp-2 sm:text-[15px]">
            {/* Enlace extendido: toda la tarjeta lleva a la ficha; el «+» queda por encima */}
            <a href={productPath(p)} className="after:absolute after:inset-0 after:rounded-3xl focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-lime">
              {p.name}
            </a>
          </h3>
          <p data-price className="mt-0.5 text-[15px] font-extrabold text-white sm:text-lg">{priceLabel(p)}</p>
        </div>
        <button
          type="button"
          onClick={() => setPicking(true)}
          aria-label={`Agregar ${p.name} a la lista: elegir talla y color`}
          aria-haspopup="dialog"
          className="card-plus relative z-10 grid h-8 w-8 shrink-0 before:absolute before:-inset-1.5 before:content-[''] sm:before:hidden place-items-center rounded-[10px] bg-lime text-ink sm:h-11 sm:w-11 sm:rounded-[14px]"
        >
          <Icon name="plus" size={20} strokeWidth={2.6} />
        </button>
      </div>
      {picking && <QuickAdd product={p} onClose={() => setPicking(false)} />}
    </article>
  );
}
