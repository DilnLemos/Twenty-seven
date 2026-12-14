/**
 * Sección «Gift Card» del Inicio (Figma, paso 6).
 * Isla React: el valor elegido cambia la tarjeta negra y el enlace de WhatsApp.
 * El contenedor (fondo, brillo, rasgado) vive en src/pages/index.astro.
 */
import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { site } from '../config/site';
import { formatCOP } from '../lib/format';
import { waLink } from '../lib/whatsapp';

type Valor = number | 'otro';

const OPCIONES: Valor[] = [...site.giftCards.showcase, 'otro'];
const POR_DEFECTO: Valor = site.giftCards.showcase[1];

const BENEFICIOS = ['Tú eliges el valor', 'Válida para calzado, ropa y gorras', 'Ideal para cumpleaños, grados y fechas especiales'];

/** Anchos de las 18 barras del código decorativo (se reparten a lo largo de 120 px). */
const BARRAS = [3, 1.6, 4.8, 2, 1.6, 3.6, 2.4, 1.6, 4.8, 2, 3, 1.6, 4, 2.4, 1.6, 3.6, 2, 4.8];

function CodigoBarras({ color }: { color: string }) {
  const hueco = (120 - BARRAS.reduce((a, b) => a + b, 0)) / (BARRAS.length - 1);
  let x = 0;
  return (
    <svg width="120" height="44" viewBox="0 0 120 44" fill={color} className="absolute left-[292px] top-[208px]" aria-hidden="true">
      {BARRAS.map((w, i) => {
        const rect = <rect key={i} x={x} y="0" width={w} height="44" />;
        x += w + hueco;
        return rect;
      })}
    </svg>
  );
}

/** Tarjeta de regalo de 440×276, decorativa. */
function Tarjeta({ tema, valor, className }: { tema: 'lima' | 'negra'; valor: string; className: string }) {
  const lima = tema === 'lima';
  const tinta = lima ? '#0b0b0b' : '#ffffff';
  return (
    <div className={`absolute grid place-items-center ${className}`}>
      <div
        className={`relative h-[276px] w-[440px] shrink-0 overflow-hidden rounded-[26px] shadow-[0_30px_50px_-10px_rgb(0_0_0/0.28)] ${
          lima ? 'rotate-[-8deg] bg-lime' : 'rotate-[6deg] bg-ink'
        }`}
        style={{ color: tinta }}
      >
        <img src={lima ? '/gift-card/puntos-oscuros.svg' : '/gift-card/puntos-lima.svg'} alt="" width="160" height="100" className="absolute left-[300px] top-[-20px] max-w-none" />
        <span className="absolute left-7 top-6 whitespace-nowrap text-[36px] leading-[1.2]" style={{ fontFamily: "'Kaushan Script', cursive", color: lima ? '#0b0b0b' : '#f7fc56' }}>
          TwentySeven
        </span>
        <span className="absolute left-[30px] top-[82px] text-[13px] font-black uppercase tracking-[0.24em] opacity-70">Gift Card</span>
        <span className="absolute left-7 top-[150px] whitespace-nowrap text-[46px] font-extrabold leading-[1.2] tracking-[-0.02em]">{valor}</span>
        <CodigoBarras color={tinta} />
        <span className="absolute left-[30px] top-[226px] whitespace-nowrap text-[11px] font-medium opacity-60">Válida en tienda y por WhatsApp</span>
      </div>
    </div>
  );
}

export default function GiftCardSection() {
  const [valor, setValor] = useState<Valor>(POR_DEFECTO);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const etiqueta = (v: Valor) => (v === 'otro' ? 'Otro valor' : formatCOP(v));
  const mensaje =
    valor === 'otro'
      ? '¡Hola TwentySeven! 🎁 Quiero adquirir una *Gift Card*. Quiero elegir otro valor.'
      : `¡Hola TwentySeven! 🎁 Quiero adquirir una *Gift Card* de ${formatCOP(valor)}.`;

  /** Flechas: mueven la selección dentro del grupo (patrón radiogroup). */
  const alTeclear = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const paso = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!paso) return;
    e.preventDefault();
    const j = (i + paso + OPCIONES.length) % OPCIONES.length;
    setValor(OPCIONES[j]);
    refs.current[j]?.focus();
  };

  const transicion = 'transition-[background-color,color,transform] duration-150 ease-out motion-reduce:transition-none active:scale-[0.97] motion-reduce:active:scale-100';

  return (
    <div className="flex flex-col lg:flex-row lg:items-center lg:gap-10 min-[85rem]:gap-20">
      <div className="contents lg:flex lg:min-w-0 lg:flex-1 lg:flex-col lg:gap-10">
        {/* Etiqueta, título y párrafo */}
        <div className="order-1 flex flex-col items-start gap-4 lg:gap-[22px]">
          <p className="flex items-center gap-2 rounded-full bg-ink px-3.5 py-2 text-xs font-black uppercase tracking-[0.14em] text-lime">
            <img src="/gift-card/icono-regalo.svg" alt="" width="14" height="14" />
            Gift Cards
          </p>
          <h2 id="gift-title" className="font-display text-[34px] uppercase leading-[1.08] text-ink sm:text-5xl min-[85rem]:text-[72px]">
            <span className="block">Regala una</span>
            <span className="mt-1 inline-block rotate-[1.5deg] bg-ink px-4 py-0.5 text-lime lg:mt-0">Gift Card</span>
          </h2>
          <p className="max-w-xl text-base leading-[1.6] text-[#4a4a4a] lg:max-w-none lg:text-lg">
            <span className="lg:hidden">¿No sabes su talla o su estilo? Tú eliges el valor y esa persona escoge sus tenis, ropa o gorras.</span>
            <span className="hidden lg:inline">¿No sabes qué talla o qué estilo le gusta? Tú eliges el valor y la persona escoge sus tenis, ropa o gorras en TwentySeven.</span>
          </p>
        </div>

        {/* Beneficios */}
        <ul className="order-3 mt-6 flex flex-col gap-3 lg:mt-0">
          {BENEFICIOS.map((b) => (
            <li key={b} className="flex items-center gap-3 text-[15px] font-semibold text-ink lg:text-base">
              <span className="grid size-[26px] shrink-0 place-items-center rounded-full bg-lime">
                <img src="/gift-card/check.svg" alt="" width="14" height="14" />
              </span>
              {b}
            </li>
          ))}
        </ul>

        {/* Valor */}
        <div className="order-4 mt-7 flex flex-col gap-3 lg:mt-0">
          <p className="text-sm font-bold text-[#666]">Elige un valor</p>
          <div role="radiogroup" aria-label="Valor de la Gift Card" className="flex flex-wrap gap-2.5">
            {OPCIONES.map((v, i) => {
              const activa = v === valor;
              return (
                <button
                  key={String(v)}
                  ref={(el) => {
                    refs.current[i] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={activa}
                  tabIndex={activa ? 0 : -1}
                  onClick={() => setValor(v)}
                  onKeyDown={(e) => alTeclear(e, i)}
                  className={`min-h-11 rounded-full border px-4 py-3 lg:px-5 text-[15px] font-bold ${transicion} ${
                    activa ? 'border-ink bg-ink text-lime' : 'border-[#8f8f8a] bg-white text-ink hover:border-ink'
                  }`}
                >
                  {etiqueta(v)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Acción */}
        <div className="order-5 mt-6 flex flex-col gap-3.5 lg:mt-0 lg:items-start">
          <a
            href={waLink(mensaje)}
            target="_blank"
            rel="noopener"
            aria-label={valor === 'otro' ? 'Adquirir Gift Card por WhatsApp' : `Adquirir Gift Card de ${formatCOP(valor)} por WhatsApp`}
            className={`flex h-[52px] items-center justify-center gap-3 rounded-full bg-ink px-[30px] text-[15px] font-extrabold uppercase tracking-[0.04em] text-lime shadow-[0_14px_30px_-8px_rgb(0_0_0/0.18)] hover:bg-[#1a1a1a] lg:h-auto lg:py-5 ${transicion}`}
          >
            <img src="/gift-card/icono-whatsapp.svg" alt="" width="20" height="20" />
            Adquirir Gift Card
          </a>
          <p className="text-center text-sm text-[#666] lg:text-left">Te atendemos por WhatsApp y te la dejamos lista para regalar.</p>
        </div>
      </div>

      {/* Tarjetas (decorativas). En móvil se escalan; la escala --s define el tamaño del cuadro. */}
      <div
        className="relative order-2 mx-auto mt-6 h-[calc(461px*var(--s))] w-[calc(563px*var(--s))] shrink-0 [--s:0.49] min-[380px]:[--s:0.62] lg:order-none lg:mx-0 lg:mt-0 lg:h-[calc(520px*var(--s))] lg:w-[calc(520px*var(--s))] lg:[--s:0.72] min-[85rem]:[--s:1]"
        aria-hidden="true"
      >
        <div className="absolute left-0 top-0 h-[520px] w-[520px] origin-top-left [transform:translate(calc(79px*var(--s)),calc(21px*var(--s)))_scale(var(--s))] lg:[transform:scale(var(--s))]">
          <Tarjeta tema="lima" valor={formatCOP(site.giftCards.showcase[0])} className="left-[10px] top-[-21px] h-[335px] w-[474px]" />
          <Tarjeta tema="negra" valor={valor === 'otro' ? 'Tú eliges' : formatCOP(valor)} className="left-[-79px] top-[120px] h-[320px] w-[466px] lg:top-[190px]" />
        </div>
      </div>
    </div>
  );
}
