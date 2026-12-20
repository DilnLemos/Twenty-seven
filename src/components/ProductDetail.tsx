/** Ficha de producto: foto, nombre, precio, modalidad y botón de WhatsApp. */
import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, colorLabel, COLORS, photoAlt, SECTIONS, type Product } from '../data/types';
import { flyToList } from '../lib/fly';
import { priceLabel } from '../lib/format';
import { addToOrder, trackWhatsAppClick } from '../lib/stores';
import { productMessage, productPath, waLink } from '../lib/whatsapp';
import { useOrigin } from '../lib/useOrigin';
import Icon from './Icon';
import ProductCard, { ModeTag } from './ProductCard';

export default function ProductDetail({ product: p, related }: { product: Product; related: Product[] }) {
  const [toast, setToast] = useState<string | null>(null);
  const [size, setSize] = useState<string>(p.sizes.length === 1 ? p.sizes[0] : '');
  const [color, setColor] = useState<string>(p.colors.length === 1 ? p.colors[0] : '');
  const [error, setError] = useState<'size' | 'color' | null>(null);
  const picker = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const cta = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  const pedido = p.mode === 'pedido';
  const section = SECTIONS.find((s) => s.id === p.section);
  const category = CATEGORIES.find((c) => c.id === p.category);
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

  /** La talla y el color son obligatorios antes de agregar o pedir. */
  const requireChoice = (): boolean => {
    const missing = p.sizes.length && !size ? 'size' : p.colors.length && !color ? 'color' : null;
    setError(missing);
    if (missing) picker.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return !missing;
  };

  const add = () => {
    if (!requireChoice()) return;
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
    flyToList(media.current);
    setToast('Agregado a tu lista');
  };

  const order = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!requireChoice()) {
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

  const waHref = waLink(productMessage(p, size || (p.sizes.length ? '(por definir)' : ''), color ? colorLabel(color) : p.colors.length ? '(por definir)' : '', origin));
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
              <a href={`/catalogo/${p.section}/`} className="hover:text-lime">
                {section?.label}
              </a>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="truncate text-bone">
              {p.name}
            </li>
          </ol>
        </nav>

        <div className="mt-5 grid gap-8 md:grid-cols-2 lg:gap-14">
          <div ref={media} className="img-glitch relative aspect-[4/5] overflow-hidden rounded-3xl bg-graphite">
            <img src={p.image} alt={photoAlt(p)} width={800} height={1000} className="absolute inset-0 h-full w-full object-cover" />
          </div>

          <div className="md:sticky md:top-[calc(var(--header-h)+24px)] md:self-start">
            <ModeTag mode={p.mode} />
            <h1 className="font-display mt-4 text-5xl md:text-6xl">{p.name}</h1>
            <p className={`font-display mt-3 text-5xl ${pedido ? 'text-bone' : 'text-lime'}`}>{priceLabel(p)}</p>
            {pedido && (
              <p className="mt-2 flex items-start gap-2 text-sm text-mute">
                <Icon name="clock" size={18} className="mt-0.5 shrink-0" />
                Confirmamos disponibilidad y precio con el proveedor. Entrega aproximada: 3 días hábiles.
              </p>
            )}
            <div ref={picker}>
              {p.colors.length > 0 && (
              <fieldset className="mt-6">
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
              <fieldset className="mt-5">
                <legend className="label flex w-full items-center justify-between">
                  <span>Talla {size && <span className="font-semibold text-mute">: {size}</span>}</span>
                  {p.category === 'zapatos' && (
                    <a href="/encargos/#ayuda-talla" className="text-xs font-bold text-lime underline underline-offset-4">
                      ¿No sabes tu talla?
                    </a>
                  )}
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
                <p className="mt-5 text-sm text-mute">Talla: la confirmas por WhatsApp</p>
              )}
            </div>

            <div ref={cta} className="mt-6 grid gap-3 sm:grid-cols-2">
              <a href={waHref} target="_blank" rel="noopener" onClick={order} className="btn btn-lime pulse">
                <Icon name="chat" /> {mainLabel}
              </a>
              <button type="button" onClick={add} className="btn btn-ghost">
                <Icon name="bag" /> Agregar a la lista
              </button>
            </div>
            <p className="mt-2 text-xs text-mute">Se abre WhatsApp con el mensaje ya escrito. No se cobra nada en la página.</p>

            <ul className="mt-6 space-y-2 border-t border-line pt-5 text-sm">
              <li className="flex items-center gap-3">
                <Icon name="truck" className="text-lime" /> Envíos a todo el país · contra entrega disponible
              </li>
              <li className="flex items-center gap-3">
                <Icon name="credit" className="text-lime" /> Paga con Sistecrédito en tienda
              </li>
              <li className="flex items-center gap-3">
                <Icon name="ruler" className="text-lime" /> Verificamos tu talla con la foto de la etiqueta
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
              <a href={`/catalogo/${p.section}/`} className="hidden shrink-0 text-sm font-bold text-lime underline underline-offset-4 sm:block">
                Ver más de {section?.label}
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
