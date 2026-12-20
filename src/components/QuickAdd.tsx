import { useEffect, useRef, useState } from 'react';
import { COLORS, colorLabel, photoAlt, SECTIONS, CATEGORIES, type Product } from '../data/types';
import { priceLabel } from '../lib/format';
import { flyToList } from '../lib/fly';
import { productPath } from '../lib/whatsapp';
import { addToOrder } from '../lib/stores';
import Icon from './Icon';

/** Selector rápido del botón «+» de la tarjeta: talla y color, y a la lista sin salir de la página. */
export default function QuickAdd({ product: p, onClose }: { product: Product; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const thumb = useRef<HTMLImageElement>(null);
  const [size, setSize] = useState(p.sizes.length === 1 ? p.sizes[0] : '');
  const [color, setColor] = useState(p.colors.length === 1 ? p.colors[0] : '');
  const [error, setError] = useState<'size' | 'color' | null>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  const add = () => {
    const missing = p.colors.length && !color ? 'color' : p.sizes.length && !size ? 'size' : null;
    setError(missing);
    if (missing) return;
    const section = SECTIONS.find((s) => s.id === p.section);
    const category = CATEGORIES.find((c) => c.id === p.category);
    addToOrder({
      slug: p.slug,
      name: p.name,
      image: p.image,
      group: `${section?.label} · ${category?.label}`,
      size,
      color: color ? colorLabel(color) : '',
      qty: 1,
      price: p.price,
      priceFrom: p.priceFrom,
      mode: p.mode,
    });
    flyToList(thumb.current);
    const status = document.getElementById('t27-status');
    if (status) status.textContent = `${p.name}${size ? `, talla ${size}` : ''}, agregado a tu lista`;
    dialog.current?.close();
  };

  return (
    <dialog
      ref={dialog}
      className="sheet sheet--pick"
      aria-labelledby={`qa-${p.slug}`}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
    >
      <div className="p-5">
        <div className="flex items-start gap-3">
          <img ref={thumb} src={p.image} alt={photoAlt(p)} width={64} height={64} className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
          <div className="min-w-0 flex-1">
            <h2 id={`qa-${p.slug}`} className="line-clamp-2 text-base font-bold leading-snug">
              {p.name}
            </h2>
            <p className="mt-0.5 text-lg font-extrabold">{priceLabel(p)}</p>
          </div>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Cerrar" className="tap -mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center rounded-full">
            <Icon name="x" size={20} />
          </button>
        </div>

        {p.colors.length > 0 && (
        <fieldset className="mt-5">
          <legend className="label">
            Color: <span className="font-semibold text-mute">{color ? colorLabel(color) : ''}</span>
          </legend>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Color">
            {p.colors.map((id) => {
              const c = COLORS.find((x) => x.id === id);
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={color === id}
                  aria-label={c?.label ?? id}
                  onClick={() => {
                    setColor(id);
                    setError(null);
                  }}
                  className={`tap rounded-full p-1 transition-[box-shadow] duration-200 ${color === id ? 'shadow-[0_0_0_2px_var(--color-lime)]' : 'shadow-[0_0_0_1px_var(--color-line)]'}`}
                >
                  <span className="block h-9 w-9 rounded-full border border-white/15" style={{ background: c?.hex }} />
                </button>
              );
            })}
          </div>
          {error === 'color' && (
            <p className="error" role="alert">
              Elige un color primero.
            </p>
          )}
        </fieldset>
        )}

        {p.sizes.length > 0 ? (
        <fieldset className="mt-4">
          <legend className="label">
            Talla {size && <span className="font-semibold text-mute">: {size}</span>}
          </legend>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Talla">
            {p.sizes.map((x) => (
              <button
                key={x}
                type="button"
                role="radio"
                aria-checked={size === x}
                onClick={() => {
                  setSize(x);
                  setError(null);
                }}
                className="chip min-h-12 min-w-12 justify-center px-3"
              >
                {x}
              </button>
            ))}
          </div>
          {error === 'size' && (
            <p className="error" role="alert">
              Elige tu talla primero, parce.
            </p>
          )}
        </fieldset>
        ) : (
          <p className="mt-4 text-sm text-mute">Talla: la confirmas por WhatsApp</p>
        )}

        <button type="button" onClick={add} className="btn btn-lime mt-6 w-full">
          <Icon name="plus" size={18} strokeWidth={2.6} /> Agregar a la lista
        </button>
        <a href={productPath(p)} className="mt-3 block text-center text-sm font-bold text-lime underline underline-offset-4">
          Ver el producto completo
        </a>
      </div>
    </dialog>
  );
}
