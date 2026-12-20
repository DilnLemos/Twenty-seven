/**
 * Lista de pedido: botón en el header + panel lateral (escritorio) u hoja inferior (móvil).
 * No es un carrito de pago: genera UN mensaje de WhatsApp con todo el pedido.
 */
import { useEffect, useRef, useState } from 'react';
import { formatCOP, priceLabel } from '../lib/format';
import { useLocalStore } from '../lib/store';
import { orderStore, trackWhatsAppClick } from '../lib/stores';
import { orderMessage, orderTotal, waLink } from '../lib/whatsapp';
import { useOrigin } from '../lib/useOrigin';
import Icon from './Icon';

const DELIVERY = ['Recojo en tienda', 'Envío a domicilio', 'Contra entrega', 'Sistecrédito (en tienda)'];

export default function OrderList() {
  const lines = useLocalStore(orderStore);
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

  const announce = (msg: string) => {
    const el = document.getElementById('t27-status');
    if (el) el.textContent = msg;
  };

  const setQty = (i: number, qty: number) => {
    const l = lines[i];
    if (l) announce(qty < 1 ? `${l.name} quitado de la lista` : `${l.name}: cantidad ${Math.min(qty, 10)}`);
    orderStore.set((prev) => {
      if (qty < 1) return prev.filter((_, j) => j !== i);
      const next = [...prev];
      next[i] = { ...next[i], qty: Math.min(qty, 10) };
      return next;
    });
  };

  const origin = useOrigin();
  const note = `${hasUnpriced ? 'Incluye productos bajo pedido: el precio final se confirma por WhatsApp. ' : ''}Confirmamos disponibilidad y precio antes de que pagues.`;
  const href = waLink(orderMessage(lines, contact, origin));

  return (
    <>
      <button
        id="order-list-btn"
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="relative grid h-12 w-12 place-items-center rounded-full bg-lime text-ink transition-transform duration-150 ease-out active:scale-95"
        aria-label={`Abrir lista de pedido, ${count} ${count === 1 ? 'producto' : 'productos'}`}
      >
        <Icon name="bag" size={22} />
        <span
          ref={badge}
          aria-hidden="true"
          className={`absolute -right-1.5 -top-1.5 grid h-[22px] min-w-[22px] place-items-center rounded-full border-2 border-lime bg-ink px-1 text-[11px] font-extrabold text-bone ${count ? '' : 'hidden'}`}
        >
          {count}
        </span>
      </button>

      <dialog
        ref={dialog}
        className="sheet sheet--cart"
        aria-labelledby="order-title"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <div className="mx-auto mt-2.5 h-[5px] w-11 shrink-0 rounded-full bg-[#d9d9d2] md:hidden" aria-hidden="true" />
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#ecece6] px-5 pb-4 pt-3 md:px-7 md:pb-5 md:pt-7">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h2 id="order-title" className="text-2xl font-bold uppercase tracking-[-0.02em] md:text-[26px]">
                Tu lista
              </h2>
              <span className="rounded-full bg-ink px-2.5 py-[3px] text-[13px] font-extrabold leading-none text-lime" aria-label={`${count} ${count === 1 ? 'producto' : 'productos'}`}>
                {count}
              </span>
            </div>
            <p className="mt-1 hidden text-[13px] text-[#6b6b6b] md:block">Revisa tallas y colores antes de pedir.</p>
          </div>
          <button
            type="button"
            className="cart-close grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#f3f3ee] text-ink transition-colors duration-150 hover:bg-[#e8e8e1]"
            onClick={() => dialog.current?.close()}
            aria-label="Cerrar lista"
          >
            <Icon name="x" size={18} />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 py-14 text-center">
            <p className="text-2xl font-bold uppercase tracking-[-0.02em]">Tu lista está vacía</p>
            <p className="max-w-[28ch] text-sm text-[#6b6b6b]">Agrega productos desde el catálogo y aquí verás tu pedido.</p>
            <a href="/catalogo/" className="btn btn-dark">
              Ver catálogo <Icon name="arrow" size={18} />
            </a>
          </div>
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 md:px-7">
              <ul>
                {lines.map((l, i) => (
                  <li key={`${l.slug}-${l.size}-${l.color}`} className="flex gap-4 border-b border-[#ecece6] py-4 md:py-[18px]">
                    <img
                      src={l.image}
                      alt=""
                      width={88}
                      height={88}
                      className="h-20 w-20 shrink-0 rounded-2xl bg-ink object-cover md:h-[88px] md:w-[88px]"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex items-start gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-black uppercase tracking-[0.12em] text-[#767670]">{l.group}</p>
                          <p className="mt-[3px] text-sm font-bold leading-tight md:text-[15px]">{l.name}</p>
                        </div>
                        <button
                          type="button"
                          className="cart-hit -mr-2 -mt-2 grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#767670] transition-colors duration-150 hover:text-ink"
                          onClick={() => setQty(i, 0)}
                          aria-label={`Quitar ${l.name} de la lista`}
                        >
                          <Icon name="trash" size={18} />
                        </button>
                      </div>
                      <p className="text-xs text-[#6b6b6b]">
                        {[`Talla ${l.size || 'por confirmar'}`, l.color].filter(Boolean).join(' · ')}
                      </p>
                      <p
                        className={`mt-0.5 inline-flex w-fit items-center gap-[5px] rounded-full px-2 py-1 text-[9px] font-black uppercase tracking-[0.08em] ${
                          l.mode === 'disponible' ? 'bg-ink text-lime' : 'border border-ink bg-white text-ink'
                        }`}
                      >
                        {l.mode === 'disponible' && <Icon name="zap" size={11} />}
                        {l.mode === 'disponible' ? 'Entrega inmediata' : 'Bajo pedido'}
                      </p>
                      <div className="flex items-center justify-between gap-2 pt-1.5">
                        <div className="flex items-center gap-0.5 rounded-full border border-[#e0e0da] p-[3px]">
                          <button
                            type="button"
                            className="cart-hit grid h-8 w-8 place-items-center rounded-full bg-[#f3f3ee] text-ink transition-colors duration-150 hover:bg-[#e8e8e1] md:h-7 md:w-7"
                            onClick={() => setQty(i, l.qty - 1)}
                            aria-label={l.qty === 1 ? `Quitar ${l.name} de la lista` : `Quitar uno de ${l.name}`}
                          >
                            <Icon name="minus" size={14} strokeWidth={2.5} />
                          </button>
                          <span className="w-6 text-center text-sm font-bold" aria-label={`Cantidad: ${l.qty}`}>
                            {l.qty}
                          </span>
                          <button
                            type="button"
                            className="cart-hit grid h-8 w-8 place-items-center rounded-full bg-[#f3f3ee] text-ink transition-colors duration-150 hover:bg-[#e8e8e1] disabled:opacity-40 md:h-7 md:w-7"
                            onClick={() => setQty(i, l.qty + 1)}
                            disabled={l.qty >= 10}
                            aria-label={`Agregar uno de ${l.name}`}
                          >
                            <Icon name="plus" size={14} strokeWidth={2.5} />
                          </button>
                        </div>
                        <p className="text-base font-extrabold tracking-[-0.01em] md:text-[17px]">
                          {priceLabel({ price: l.price * l.qty, priceFrom: l.priceFrom, mode: l.mode })}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <fieldset className="py-5">
                <legend className="mb-2 text-[11px] font-black uppercase tracking-[0.12em] text-[#767670]">Tus datos (opcional)</legend>
                <div className="grid grid-cols-2 gap-2">
                  <label className="sr-only" htmlFor="ol-name">
                    Tu nombre
                  </label>
                  <input
                    id="ol-name"
                    className="cart-field"
                    placeholder="Tu nombre"
                    autoComplete="given-name"
                    value={contact.name}
                    onChange={(e) => setContact({ ...contact, name: e.target.value })}
                  />
                  <label className="sr-only" htmlFor="ol-city">
                    Ciudad
                  </label>
                  <input
                    id="ol-city"
                    className="cart-field"
                    placeholder="Tu ciudad"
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
                  className="cart-field mt-2"
                  value={contact.delivery}
                  onChange={(e) => setContact({ ...contact, delivery: e.target.value })}
                >
                  {DELIVERY.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </fieldset>
              <p className="pb-5 text-xs leading-snug text-[#6b6b6b] md:hidden">{note}</p>
            </div>

            <div className="shrink-0 bg-ink px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 text-bone md:px-7 md:pb-7 md:pt-6">
              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-[#bdbdbd]">Productos ({count})</dt>
                  <dd className="font-bold">{formatCOP(total)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#bdbdbd]">Envío</dt>
                  <dd className="font-bold text-lime">Por confirmar</dd>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <dt className="text-base font-bold">Total estimado</dt>
                  <dd className="text-[26px] font-extrabold leading-none tracking-[-0.02em] text-lime md:text-[28px]">{formatCOP(total)}</dd>
                </div>
              </dl>
              <p className="mt-3 hidden text-xs leading-snug text-[#bdbdbd] md:block">{note}</p>
              <a
                href={href}
                target="_blank"
                rel="noopener"
                className="btn btn-lime mt-4 w-full px-4 text-sm uppercase tracking-[0.04em] max-[360px]:text-[13px] max-[360px]:tracking-normal"
                onClick={() => trackWhatsAppClick(lines.map((l) => l.slug))}
              >
                <Icon name="chat" size={20} /> Pedir por WhatsApp
              </a>
              <button
                type="button"
                className="mx-auto mt-1 flex min-h-11 items-center px-3 text-sm font-semibold text-bone underline underline-offset-2"
                onClick={() => {
                  orderStore.set([]);
                  announce('Lista vaciada');
                }}
              >
                Vaciar lista
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
