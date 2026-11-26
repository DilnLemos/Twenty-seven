/**
 * Ficha de producto. Recibe el producto (páginas estáticas) o lo busca por ?id=
 * (productos subidos desde el admin de demostración, guardados en localStorage).
 */
import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, SIZES } from '../data/products';
import type { Product } from '../data/types';
import { flyToList } from '../lib/fly';
import { priceLabel } from '../lib/format';
import { addToOrder, trackWhatsAppClick } from '../lib/stores';
import { useAllProducts } from '../lib/useProducts';
import { productMessage, productPath, waLink } from '../lib/whatsapp';
import { useOrigin } from '../lib/useOrigin';
import Icon from './Icon';
import ProductArt from './ProductArt';
import ProductCard, { ModeTag } from './ProductCard';

const VIEWS = [
  { id: 'studio', label: 'Vista principal' },
  { id: 'poster', label: 'Póster de campaña' },
  { id: 'detail', label: 'Detalles' },
] as const;

function familySizes(p: Product): string[] {
  if (p.category === 'calzado') return [...SIZES.calzado];
  if (p.category === 'ropa') return [...SIZES.ropa];
  return [...SIZES.unica];
}

export default function ProductDetail({ initial }: { initial?: Product }) {
  const all = useAllProducts();
  const [localId, setLocalId] = useState<string | null>(null);
  useEffect(() => {
    if (!initial) setLocalId(new URLSearchParams(window.location.search).get('id'));
  }, [initial]);
  const product = initial ?? all.find((p) => p.slug === localId);

  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="font-display text-5xl text-lime">{localId === null ? 'Cargando…' : 'Este producto ya no está'}</p>
        {localId !== null && (
          <p className="mt-3 text-mute">
            Puede que lo hayan borrado desde el admin de demostración.{' '}
            <a className="text-lime underline" href="/catalogo/">
              Volver al catálogo
            </a>
          </p>
        )}
      </div>
    );
  }
  return <Detail key={product.slug} p={product} all={all} />;
}

function Detail({ p, all }: { p: Product; all: Product[] }) {
  const [view, setView] = useState(0);
  const [color, setColor] = useState(0);
  const [size, setSize] = useState<string>(p.sizes.length === 1 ? p.sizes[0] : '');
  const [sizeError, setSizeError] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const media = useRef<HTMLDivElement>(null);
  const sizeGroup = useRef<HTMLDivElement>(null);
  const cta = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  const pedido = p.mode === 'pedido';
  const category = CATEGORIES.find((c) => c.id === p.category);
  const sizes = familySizes(p);
  const related = all.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 8);
  const colorName = p.colors[color]?.name ?? '';
  const origin = useOrigin();

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Barra inferior fija en móvil cuando el botón principal sale de la pantalla
  useEffect(() => {
    const el = cta.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const requireSize = (): boolean => {
    if (size) return true;
    setSizeError(true);
    sizeGroup.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    sizeGroup.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true });
    return false;
  };

  const add = () => {
    if (!requireSize()) return;
    addToOrder({ slug: p.slug, name: p.name, brand: p.brand, size, color: colorName, qty: 1, price: p.price, priceFrom: p.priceFrom, mode: p.mode });
    flyToList(media.current);
    setToast('Agregado a tu lista');
  };

  const order = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!requireSize()) {
      e.preventDefault();
      return;
    }
    trackWhatsAppClick([p.slug]);
  };

  const share = async () => {
    const url = window.location.origin + productPath(p);
    try {
      if (navigator.share) {
        await navigator.share({ title: p.name, text: `${p.name} en TwentySeven`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setToast('Enlace copiado');
    } catch {
      /* el usuario canceló */
    }
  };

  const waHref = waLink(productMessage(p, size || '(por definir)', colorName, origin));
  const mainLabel = pedido ? 'Solicitar encargo' : 'Pedir ahora';

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-6 md:px-6 md:pt-10">
        <nav aria-label="Migas de pan" className="text-sm text-mute">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <a href="/catalogo/" className="hover:text-lime">
                Catálogo
              </a>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <a href={`/catalogo/?categoria=${p.category}`} className="hover:text-lime">
                {category?.label}
              </a>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="truncate text-bone">
              {p.name}
            </li>
          </ol>
        </nav>

        <div className="mt-5 grid gap-8 md:grid-cols-2 lg:gap-14">
          {/* Galería */}
          <div>
            <div ref={media} className="img-glitch relative aspect-[4/5] overflow-hidden rounded-3xl bg-graphite">
              {p.image ? (
                <ProductArt product={p} className="absolute inset-0 h-full w-full" />
              ) : (
                VIEWS.map((v, i) => (
                  <div
                    key={v.id}
                    className="absolute inset-0 transition-opacity duration-300"
                    style={{ opacity: view === i ? 1 : 0 }}
                    aria-hidden={view !== i}
                  >
                    <ProductArt product={p} variant={v.id} colorIndex={color} className="h-full w-full" />
                  </div>
                ))
              )}
              <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-mute">
                Imagen ilustrativa
              </span>
            </div>
            {!p.image && (
              <div className="mt-3 flex gap-2" role="group" aria-label="Imágenes del producto">
                {VIEWS.map((v, i) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setView(i)}
                    aria-pressed={view === i}
                    className={`h-20 w-16 overflow-hidden rounded-xl transition-[box-shadow,opacity] duration-200 ${
                      view === i ? 'opacity-100 shadow-[0_0_0_2px_var(--color-lime)]' : 'opacity-60 hover:opacity-100'
                    }`}
                  >
                    <ProductArt product={p} variant={v.id} colorIndex={color} className="h-full w-full" alt="" />
                    <span className="sr-only">{v.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Información */}
          <div className="md:sticky md:top-[calc(var(--header-h)+24px)] md:self-start">
            <ModeTag mode={p.mode} />
            <p className="mt-4 text-xs font-black uppercase tracking-[0.18em] text-mute">{p.brand}</p>
            <h1 className="font-display mt-1 text-5xl md:text-6xl">{p.name}</h1>
            <p className={`font-display mt-3 text-5xl ${pedido || p.price == null ? 'text-bone' : 'text-lime'}`}>{priceLabel(p)}</p>
            {pedido && (
              <p className="mt-2 flex items-start gap-2 text-sm text-mute">
                <Icon name="clock" size={18} className="mt-0.5 shrink-0" />
                Confirmamos disponibilidad y precio con el proveedor. Entrega aproximada: 3 días hábiles.
              </p>
            )}

            {/* Color */}
            <fieldset className="mt-6">
              <legend className="label">
                Color: <span className="font-semibold text-mute">{colorName}</span>
              </legend>
              <div className="flex gap-2" role="radiogroup" aria-label="Color">
                {p.colors.map((c, i) => (
                  <button
                    key={c.name}
                    type="button"
                    role="radio"
                    aria-checked={color === i}
                    aria-label={c.name}
                    onClick={() => setColor(i)}
                    className={`tap rounded-full p-1 transition-[box-shadow] duration-200 ${
                      color === i ? 'shadow-[0_0_0_2px_var(--color-lime)]' : 'shadow-[0_0_0_1px_var(--color-line)]'
                    }`}
                  >
                    <span className="block h-9 w-9 rounded-full border border-white/15" style={{ background: c.hex }} />
                  </button>
                ))}
              </div>
            </fieldset>

            {/* Talla */}
            <fieldset className="mt-5">
              <legend className="label flex w-full items-center justify-between">
                <span>Talla {size && <span className="font-semibold text-mute">: {size}</span>}</span>
                {p.category === 'calzado' && (
                  <a href="/encargos/#ayuda-talla" className="text-xs font-bold text-lime underline underline-offset-4">
                    ¿No sabes tu talla?
                  </a>
                )}
              </legend>
              <div ref={sizeGroup} className="flex flex-wrap gap-2" role="radiogroup" aria-label="Talla" aria-describedby={sizeError ? 'size-error' : undefined}>
                {sizes.map((s) => {
                  const available = p.sizes.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      role="radio"
                      aria-checked={size === s}
                      disabled={!available}
                      onClick={() => {
                        setSize(s);
                        setSizeError(false);
                      }}
                      className={`chip min-h-12 min-w-12 justify-center px-3 ${!available ? 'line-through opacity-40' : ''}`}
                      aria-label={available ? `Talla ${s}` : `Talla ${s}, agotada en tienda`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
              {sizeError && (
                <p id="size-error" className="error" role="alert">
                  Elige tu talla primero, parce.
                </p>
              )}
              {!pedido && p.sizes.length < sizes.length && (
                <p className="hint">
                  ¿No está tu talla?{' '}
                  <a className="text-lime underline" href={`/encargos/?modelo=${encodeURIComponent(p.name)}`}>
                    Pídela bajo encargo
                  </a>
                  .
                </p>
              )}
              {pedido && <p className="hint">Bajo pedido conseguimos cualquier talla. Te ayudamos a verificarla con la foto de la etiqueta.</p>}
            </fieldset>

            {/* Acciones */}
            <div ref={cta} className="mt-6 grid gap-3 sm:grid-cols-2">
              <a href={waHref} target="_blank" rel="noopener" onClick={order} className="btn btn-lime pulse">
                <Icon name="chat" /> {mainLabel}
              </a>
              <button type="button" onClick={add} className="btn btn-ghost">
                <Icon name="bag" /> Agregar a la lista
              </button>
            </div>
            <p className="mt-2 text-xs text-mute">Se abre WhatsApp con el mensaje ya escrito. No se cobra nada en la página.</p>

            <ul className="mt-7 grid grid-cols-3 gap-2">
              {p.highlights.map((h) => (
                <li key={h} className="rounded-2xl bg-graphite-2 p-3 text-center text-xs font-bold">
                  <Icon name="check" className="mx-auto mb-1 text-lime" />
                  {h}
                </li>
              ))}
            </ul>
            <p className="mt-5 leading-relaxed text-bone/90">{p.description}</p>

            <ul className="mt-6 space-y-2 border-t border-line pt-5 text-sm">
              <li className="flex items-center gap-3">
                <Icon name="truck" className="text-lime" /> Envíos a todo el país · contra entrega disponible
              </li>
              <li className="flex items-center gap-3">
                <Icon name="credit" className="text-lime" /> Paga con Sistecrédito en tienda
              </li>
              <li className="flex items-center gap-3">
                <Icon name="ruler" className="text-lime" /> Verificamos tu talla con foto de la etiqueta
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button type="button" onClick={share} className="btn btn-dark min-h-11 text-xs">
                <Icon name="share" size={18} /> Compartir
              </button>
              <button
                type="button"
                className="btn btn-dark min-h-11 text-xs"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(window.location.origin + productPath(p));
                    setToast('Enlace copiado');
                  } catch {
                    setToast('No se pudo copiar el enlace');
                  }
                }}
              >
                <Icon name="link" size={18} /> Copiar enlace
              </button>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-20" aria-labelledby="rel-title">
            <div className="flex items-end justify-between gap-4">
              <h2 id="rel-title" className="font-display text-4xl md:text-5xl">
                También te puede <span className="text-lime">gustar</span>
              </h2>
              <a href={`/catalogo/?categoria=${p.category}`} className="hidden shrink-0 text-sm font-bold text-lime underline underline-offset-4 sm:block">
                Ver más {category?.label.toLowerCase()}
              </a>
            </div>
            <ul className="snap-row -mx-4 mt-6 auto-cols-[46%] gap-3 px-4 pb-2 sm:auto-cols-[31%] md:mx-0 md:px-0 lg:auto-cols-[23.5%] lg:gap-5">
              {related.map((r) => (
                <li key={r.slug}>
                  <ProductCard product={r} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* Barra fija móvil: precio + acción siempre a mano */}
      <div
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink/95 px-4 pb-[calc(10px+env(safe-area-inset-bottom))] pt-2.5 backdrop-blur transition-transform duration-300 md:hidden ${
          showBar ? 'translate-y-0' : 'translate-y-full'
        }`}
        aria-hidden={!showBar}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-mute">{p.name}</p>
            <p className="font-display text-2xl">{priceLabel(p)}</p>
          </div>
          <a href={waHref} target="_blank" rel="noopener" onClick={order} className="btn btn-lime" tabIndex={showBar ? 0 : -1}>
            {mainLabel}
          </a>
        </div>
      </div>

      <div className="toast" data-hidden={!toast} role="status" aria-live="polite">
        {toast && (
          <div className="flex items-center gap-3 rounded-full bg-bone py-2 pl-4 pr-2 text-sm font-bold text-ink shadow-2xl">
            <Icon name="check" size={18} /> {toast}
            {toast === 'Agregado a tu lista' && (
              <button type="button" className="rounded-full bg-ink px-3 py-2 text-xs text-lime" onClick={() => window.dispatchEvent(new Event('t27:open-list'))}>
                Ver lista
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
