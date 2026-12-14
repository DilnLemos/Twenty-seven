/**
 * Carrusel de la cabecera del catálogo (Figma «Banner animado»): el producto activo va al centro,
 * nítido, a tamaño completo y por delante; a cada lado asoma UN solo producto, más chico, más atrás y
 * difuminado. Al pasar, los tres «slots» se deslizan interpolando posición, escala, opacidad y desenfoque,
 * así que durante todo el movimiento se mantiene ese estilo.
 *
 * Cómo funciona: cada diapositiva es un nodo con clave «virtual» (índice sin módulo); en cada render solo
 * existen los desplazamientos -2..2 respecto al activo. Al avanzar, los nodos se desplazan de un slot al
 * siguiente (transición CSS) y el que sale por -2 se desmonta ya invisible: no hay saltos ni cruces.
 * Los estilos del slot (--x, --s, --op, --bl, --sat) se calculan aquí y la transición vive en global.css.
 *
 * Accesibilidad: región con `aria-roledescription="carrusel"`, flechas/puntos de 44 px, teclado ←/→,
 * deslizar con el dedo (pointer events, `touch-action: pan-y`). Las diapositivas son enlaces reales
 * (rastreables) pero van `aria-hidden` + `tabindex=-1`: el enlace accesible es el del pie. Sin autoplay.
 */
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { photoAlt, type Product } from '../data/types';
import { priceLabel } from '../lib/format';
import { productPath } from '../lib/whatsapp';
import Icon from './Icon';
import { ModeTag } from './ProductCard';

const mod = (v: number, n: number) => ((v % n) + n) % n;

interface SlotStyle extends CSSProperties {
  '--x': number;
  '--s': number;
  '--op': number;
  '--bl': string;
  '--sat': number;
}

/** Aspecto de un slot según su distancia al centro (o) y si debe verse. */
function slotStyle(o: number, visible: boolean): SlotStyle {
  const far = Math.abs(o) >= 2;
  if (o === 0) return { '--x': 0, '--s': 1, '--op': 1, '--bl': '0px', '--sat': 1, zIndex: 3 };
  if (visible) return { '--x': o, '--s': 0.7, '--op': 0.62, '--bl': '3.5px', '--sat': 0.65, zIndex: 2 };
  // Fuera de escena: sigue el lado, más chico y transparente (nunca cruza el centro)
  return { '--x': far ? Math.sign(o) * 1.7 : o, '--s': 0.5, '--op': 0, '--bl': '6px', '--sat': 0.5, zIndex: 1 };
}

export default function ShoeCarousel({ products, label }: { products: Product[]; label: string }) {
  const n = products.length;
  const [index, setIndex] = useState(0);
  const [interacted, setInteracted] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  if (n === 0) return null;

  const go = (step: number) => {
    if (n < 2) return;
    setInteracted(true);
    setIndex((i) => i + step);
  };
  const goTo = (target: number) => {
    // Camino más corto hacia el producto elegido (con 3 o más se desliza varias posiciones de una vez)
    const diff = mod(target - index, n);
    go(diff <= n / 2 ? diff : diff - n);
  };

  const active = products[mod(index, n)];
  const offsets = n === 1 ? [0] : [-2, -1, 0, 1, 2];

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(-1);
    }
  };
  const onDown = (e: PointerEvent) => {
    start.current = { x: e.clientX, y: e.clientY };
    swiped.current = false;
  };
  const onUp = (e: PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y)) {
      swiped.current = true;
      go(dx < 0 ? 1 : -1);
    }
  };

  return (
    <section
      role="region"
      aria-roledescription="carrusel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKey}
      className="shoe-carousel relative rounded-3xl outline-offset-4"
    >
      <div
        className="shoe-stage"
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={() => (start.current = null)}
        // Tras deslizar con el dedo no se debe abrir la ficha
        onClickCapture={(e) => {
          if (swiped.current) {
            e.preventDefault();
            e.stopPropagation();
            swiped.current = false;
          }
        }}
      >
        <div className="shoe-track">
        {offsets.map((o) => {
          const v = index + o;
          const p = products[mod(v, n)];
          // Con 2 productos solo asoma uno (a la derecha); con 3 o más, uno a cada lado
          const visible = o === 0 || (Math.abs(o) === 1 && (n >= 3 || o === 1));
          const center = o === 0;
          return (
            <a
              key={v}
              href={productPath(p)}
              className="shoe-slot"
              data-pos={center ? 'center' : visible ? 'side' : 'off'}
              style={slotStyle(o, visible)}
              aria-hidden="true"
              tabIndex={-1}
              onClick={(e) => {
                // El lateral no navega: se trae al centro
                if (!center) {
                  e.preventDefault();
                  goTo(mod(v, n));
                }
              }}
            >
              <img
                src={p.image}
                alt={photoAlt(p)}
                width={800}
                height={800}
                loading={visible ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={center && index === 0 ? 'high' : undefined}
                draggable={false}
                className="h-full w-full object-cover"
              />
            </a>
          );
        })}
        </div>

        {n > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Producto anterior" className="shoe-arrow left-0">
              <Icon name="arrow" size={20} strokeWidth={2.6} className="rotate-180" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Producto siguiente" className="shoe-arrow right-0">
              <Icon name="arrow" size={20} strokeWidth={2.6} />
            </button>
          </>
        )}
      </div>

      {/* Producto central: nombre, modalidad y precio con enlace a su ficha */}
      <div className="mt-4 flex flex-col items-center gap-1.5 text-center" aria-live={interacted ? 'polite' : 'off'} aria-atomic="true">
        <ModeTag mode={active.mode} compact className="shoe-mode" />
        <p className="max-w-full px-2 text-base font-bold leading-snug text-white md:text-xl">
          <a href={productPath(active)} className="rounded-md hover:text-lime focus-visible:text-lime">
            {active.name}
          </a>
        </p>
        <p data-carousel-price className="text-base font-extrabold text-lime md:text-lg">
          {priceLabel(active)}
        </p>
        {n > 1 && (
          <p className="sr-only">
            Producto {mod(index, n) + 1} de {n}
          </p>
        )}
      </div>

      {n > 1 && (
        <div className="mx-auto mt-1 flex w-fit items-center" role="group" aria-label="Elegir producto">
          {products.map((p, i) => {
            const on = i === mod(index, n);
            return (
              <button
                key={p.slug}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Ver ${p.name}`}
                aria-current={on ? 'true' : undefined}
                className="shoe-dot"
              >
                <span data-on={on} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
