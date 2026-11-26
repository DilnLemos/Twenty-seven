/**
 * Lista de pedido: botón en el header + panel lateral.
 * No es un carrito de pago: genera UN mensaje de WhatsApp con todo el pedido.
 */
import { useEffect, useRef, useState } from 'react';
import { formatCOP, priceLabel } from '../lib/format';
import { useLocalStore } from '../lib/store';
import { orderStore, trackWhatsAppClick } from '../lib/stores';
import { useAllProducts } from '../lib/useProducts';
import { orderMessage, orderTotal, waLink } from '../lib/whatsapp';
import { useOrigin } from '../lib/useOrigin';
import Icon from './Icon';
import ProductArt from './ProductArt';

const DELIVERY = ['Recojo en tienda', 'Envío a domicilio', 'Contra entrega', 'Sistecrédito (en tienda)'];

export default function OrderList() {
  const lines = useLocalStore(orderStore);
  const all = useAllProducts();
  const dialog = useRef<HTMLDialogElement>(null);
  const badge = useRef<HTMLSpanElement>(null);
  const [contact, setContact] = useState({ name: '', city: '', delivery: DELIVERY[0] });
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const { total, hasUnpriced } = orderTotal(lines);

  useEffect(() => {
    const open = () => dialog.current?.showModal();
    const bump = () => {
      const el = badge.current;
      if (!el) return;
      el.classList.remove('bump');
      void el.offsetWidth;
      el.classList.add('bump');
    };
    window.addEventListener('t27:open-list', open);
    window.addEventListener('t27:order-added', bump);
    return () => {
      window.removeEventListener('t27:open-list', open);
      window.removeEventListener('t27:order-added', bump);
    };
  }, []);

  const setQty = (i: number, qty: number) =>
    orderStore.set((prev) => {
      if (qty < 1) return prev.filter((_, j) => j !== i);
      const next = [...prev];
      next[i] = { ...next[i], qty: Math.min(qty, 10) };
      return next;
    });

  const origin = useOrigin();
  const href = waLink(orderMessage(lines, contact, origin));

  return (
    <>
      <button
        id="order-list-btn"
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="relative inline-flex h-11 items-center gap-2 rounded-full bg-graphite-2 px-3 text-sm font-bold text-bone shadow-[inset_0_0_0_1px_var(--color-line)] transition-[box-shadow] duration-200 hover:shadow-[inset_0_0_0_1px_var(--color-lime)]"
        aria-label={`Abrir lista de pedido, ${count} ${count === 1 ? 'producto' : 'productos'}`}
      >
        <Icon name="bag" size={20} />
        <span className="hidden sm:inline">Lista</span>
        <span
          ref={badge}
          className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-black ${
            count ? 'bg-lime text-ink' : 'bg-line text-mute'
          }`}
        >
          {count}
        </span>
      </button>

      <dialog
        ref={dialog}
        className="sheet sheet--right"
        aria-labelledby="order-title"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <div className="flex h-full flex-col">
          <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <h2 id="order-title" className="font-display text-3xl">
                Tu lista de pedido
              </h2>
              <p className="text-xs text-mute">No es un pago: se la enviamos al WhatsApp de la tienda.</p>
            </div>
            <button
              type="button"
              className="tap grid place-items-center rounded-full bg-graphite-2"
              onClick={() => dialog.current?.close()}
              aria-label="Cerrar lista"
            >
              <Icon name="x" />
            </button>
          </header>

          {lines.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
              <p className="font-display text-4xl text-lime">Nada por aquí, parce</p>
              <p className="text-mute">Tu lista está más vacía que la nevera un 29. Agrega productos desde el catálogo.</p>
              <a href="/catalogo/" className="btn btn-lime">
                Ver catálogo <Icon name="arrow" size={18} />
              </a>
            </div>
          ) : (
            <>
              <ul className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
                {lines.map((l, i) => {
                  const p = all.find((x) => x.slug === l.slug);
                  const ci = p ? Math.max(0, p.colors.findIndex((c) => c.name === l.color)) : 0;
                  return (
                    <li key={`${l.slug}-${l.size}-${l.color}`} className="flex gap-3 rounded-2xl bg-graphite-2 p-3">
                      <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl">
                        {p && <ProductArt product={p} colorIndex={ci} className="h-full w-full" alt="" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold">{l.name}</p>
                        <p className="text-xs text-mute">
                          {l.brand} · Talla {l.size} · {l.color}
                        </p>
                        <p className="mt-1 text-sm font-bold text-lime">
                          {priceLabel({ price: l.price, priceFrom: l.priceFrom, mode: l.mode })}
                          <span className="ml-2 text-xs font-semibold text-mute">
                            {l.mode === 'disponible' ? 'Entrega inmediata' : 'Bajo pedido'}
                          </span>
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            className="tap grid place-items-center rounded-full bg-ink"
                            onClick={() => setQty(i, l.qty - 1)}
                            aria-label={`Quitar uno de ${l.name}`}
                          >
                            <Icon name={l.qty === 1 ? 'trash' : 'minus'} size={18} />
                          </button>
                          <span className="w-6 text-center font-bold" aria-live="polite">
                            {l.qty}
                          </span>
                          <button
                            type="button"
                            className="tap grid place-items-center rounded-full bg-ink"
                            onClick={() => setQty(i, l.qty + 1)}
                            aria-label={`Agregar uno de ${l.name}`}
                          >
                            <Icon name="plus" size={18} />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="space-y-3 border-t border-line px-5 py-4">
                <div className="grid grid-cols-2 gap-2">
                  <label className="sr-only" htmlFor="ol-name">
                    Tu nombre
                  </label>
                  <input
                    id="ol-name"
                    className="field"
                    placeholder="Tu nombre (opcional)"
                    autoComplete="given-name"
                    value={contact.name}
                    onChange={(e) => setContact({ ...contact, name: e.target.value })}
                  />
                  <label className="sr-only" htmlFor="ol-city">
                    Ciudad
                  </label>
                  <input
                    id="ol-city"
                    className="field"
                    placeholder="Ciudad (opcional)"
                    autoComplete="address-level2"
                    value={contact.city}
                    onChange={(e) => setContact({ ...contact, city: e.target.value })}
                  />
                </div>
                <label className="sr-only" htmlFor="ol-delivery">
                  Forma de entrega
                </label>
                <select
                  id="ol-delivery"
                  className="field"
                  value={contact.delivery}
                  onChange={(e) => setContact({ ...contact, delivery: e.target.value })}
                >
                  {DELIVERY.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-mute">Total estimado</span>
                  <span className="font-display text-3xl">{formatCOP(total)}</span>
                </div>
                {hasUnpriced && (
                  <p className="text-xs text-mute">Incluye productos bajo pedido: el precio final se confirma por WhatsApp.</p>
                )}
                <a
                  href={href}
                  target="_blank"
                  rel="noopener"
                  className="btn btn-lime pulse w-full"
                  onClick={() => trackWhatsAppClick(lines.map((l) => l.slug))}
                >
                  <Icon name="chat" /> Enviar pedido por WhatsApp
                </a>
                <button type="button" className="w-full py-2 text-sm text-mute underline" onClick={() => orderStore.set([])}>
                  Vaciar lista
                </button>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
