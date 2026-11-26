/** Tarjeta de regalo visual (estilo neón) que se inclina con el mouse o el giroscopio. */
import { useEffect, useId, useRef } from 'react';
import { occasions, type Occasion } from '../data/giftcards';
import { formatCOP } from '../lib/format';
import { hash, tornPath } from '../lib/seeded';

interface Props {
  value: number | null;
  occasion?: Occasion;
  to?: string;
  message?: string;
  from?: string;
  /** Inclinación interactiva */
  tilt?: boolean;
  className?: string;
}

export function exampleCode(seed: string): string {
  const h = hash(seed || 'twentyseven').toString(36).toUpperCase().padStart(8, '7');
  return `TS27-${h.slice(0, 4)}-${h.slice(4, 8)}`;
}

export default function GiftCardVisual({ value, occasion = occasions[0], to, message, from, tilt = true, className = '' }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const pid = `gd${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  useEffect(() => {
    const el = ref.current;
    if (!el || !tilt) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const apply = (rx: number, ry: number, gx: number, gy: number) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        el.style.setProperty('--gx', `${gx}%`);
        el.style.setProperty('--gy', `${gy}%`);
      });
    };
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      apply((0.5 - y) * 14, (x - 0.5) * 18, x * 100, y * 100);
    };
    const leave = () => apply(0, 0, 50, 30);
    const orient = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      const rx = Math.max(-10, Math.min(10, (e.beta - 45) / 3));
      const ry = Math.max(-12, Math.min(12, e.gamma / 3));
      apply(-rx, ry, 50 + ry * 3, 30 - rx * 3);
    };
    if (fine) {
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
    } else {
      window.addEventListener('deviceorientation', orient);
    }
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      window.removeEventListener('deviceorientation', orient);
    };
  }, [tilt]);

  const o = occasion;
  const code = exampleCode(`${value}${to}${from}${o.id}`);
  const label = `Gift Card TwentySeven ${value ? formatCOP(value) : 'valor libre'}, ocasión ${o.label}${to ? `, para ${to}` : ''}`;

  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      className={`gift-card relative aspect-[1.586] w-full overflow-hidden rounded-[22px] ${className}`}
      style={{
        background: o.bg,
        color: o.ink,
        boxShadow: `0 0 0 1.5px ${o.accent}, 0 0 28px ${o.accent}55, 0 24px 50px rgb(0 0 0 / 0.55)`,
      }}
    >
      <svg viewBox="0 0 500 315" className="absolute inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="none">
        <defs>
          <pattern id={pid} width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.4" fill={o.accent} />
          </pattern>
        </defs>
        <rect x="380" y="18" width="100" height="60" fill={`url(#${pid})`} opacity="0.55" />
        <path d={tornPath({ width: 500, height: 315, y: 258, amp: 7, step: 16, seed: hash(o.id) })} fill={o.accent} />
        <text x="250" y="225" textAnchor="middle" fontSize="220" fill={o.accent} opacity="0.07" style={{ fontFamily: 'var(--font-display)' }}>
          27
        </text>
      </svg>
      <div className="gift-glare pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative flex h-full flex-col p-[5.5%]">
        <div className="flex items-start justify-between">
          <span className="text-[clamp(1rem,4.6cqw,1.5rem)] leading-none" style={{ fontFamily: 'var(--font-script)', textShadow: `0 0 10px ${o.accent}88` }}>
            TwentySeven
          </span>
          <span className="font-display text-[clamp(0.7rem,2.6cqw,0.95rem)] tracking-[0.2em]" style={{ color: o.accent }}>
            GIFT CARD
          </span>
        </div>
        <div className="mt-auto">
          <p className="text-[clamp(0.7rem,2.8cqw,0.9rem)] font-bold opacity-80">
            {o.emoji} {o.greeting}
          </p>
          <p className="font-display text-[clamp(2.2rem,11cqw,3.6rem)] leading-[0.95]" style={{ color: o.accent, textShadow: `0 0 18px ${o.accent}66` }}>
            {value ? formatCOP(value) : '$ — —'}
          </p>
          {(to || message) && (
            <p className="mt-1 line-clamp-2 max-w-[85%] text-[clamp(0.7rem,2.7cqw,0.9rem)] leading-snug">
              {to && <strong>Para {to}. </strong>}
              {message && <span className="opacity-85">“{message}”</span>}
              {from && <span className="opacity-70"> — {from}</span>}
            </p>
          )}
        </div>
        <div className="mt-[3%] flex items-center justify-between text-[clamp(0.6rem,2.3cqw,0.78rem)] font-black tracking-wider" style={{ color: o.bg }}>
          <span>{code}</span>
          <span className="flex h-4 items-end gap-[2px]" aria-hidden="true">
            {Array.from({ length: 16 }, (_, i) => (
              <span key={i} className="block h-full" style={{ width: i % 3 ? 1.5 : 3, background: o.bg }} />
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}
