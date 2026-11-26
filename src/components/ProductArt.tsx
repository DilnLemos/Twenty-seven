/**
 * Placeholder ilustrado del producto (SVG propio, sin fotos de terceros).
 * Variantes:
 *  - "studio": fondo grafito, sello circular, código de barras y papel rasgado.
 *  - "poster": fondo lima tipo póster de campaña (se revela en hover).
 *  - "detail": acercamiento con llamadas de línea fina ("Calidad", "Comodidad"...).
 * Si el producto tiene foto (subida desde /admin) se muestra la foto.
 */
import { useId, type ReactNode } from 'react';
import type { ArtKind, Product } from '../data/types';
import { hash, seeded, tornPath } from '../lib/seeded';

type Variant = 'studio' | 'poster' | 'detail';

interface Props {
  product: Pick<Product, 'slug' | 'name' | 'kind' | 'brand' | 'colors' | 'mode' | 'category' | 'image'>;
  variant?: Variant;
  colorIndex?: number;
  className?: string;
  /** Texto alternativo; por defecto describe el producto. */
  alt?: string;
}

const INK = '#0a0a0a';
const BONE = '#f2f2ec';
const LIME = '#f0fa32';

function mix(hex: string, target: string, amount: number): string {
  const a = parseInt(hex.slice(1), 16);
  const b = parseInt(target.slice(1), 16);
  const ch = (v: number, s: number) => (v >> s) & 255;
  const m = (s: number) => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * amount);
  return `#${((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1)}`;
}
const isLight = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150;
};

interface Paint {
  main: string;
  shade: string;
  deep: string;
  detail: string;
  sole: string;
}

const OUT = { stroke: INK, strokeWidth: 3.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

function Silhouette({ kind, c }: { kind: ArtKind; c: Paint }): ReactNode {
  switch (kind) {
    case 'tenis':
    case 'guayo':
      return (
        <g {...OUT}>
          {kind === 'guayo' &&
            [78, 122, 168, 236, 282, 326].map((x) => (
              <path key={x} d={`M${x} 318 l4 18 h12 l4 -18 z`} fill={c.deep} />
            ))}
          <path d="M48 296 Q46 322 70 324 L338 324 Q362 322 360 296 Z" fill={c.deep} />
          {kind === 'tenis' && <path d="M44 274 L364 280 Q370 300 356 304 L56 304 Q40 300 44 274 Z" fill={c.sole} />}
          <path
            d="M50 280 C46 240 56 204 84 196 C104 190 120 196 140 190 C160 184 170 166 176 150 L208 146 C222 170 246 186 278 196 C318 208 352 226 364 262 L366 284 Z"
            fill={c.main}
          />
          <path d="M300 214 C330 222 356 238 364 262 L366 284 L318 282 C316 254 310 232 300 214 Z" fill={c.shade} />
          <path d="M50 280 C46 244 54 214 76 200 L98 200 C92 230 94 258 104 282 Z" fill={c.shade} />
          <path d="M118 262 C170 252 222 238 272 212 L282 226 C232 254 180 270 124 276 Z" fill={c.detail} />
          <path d="M176 150 C180 136 196 130 212 134 L208 148 Z" fill={c.shade} />
          <path d="M84 196 C112 206 152 198 176 150" fill="none" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <circle cx={190 + i * 19} cy={166 + i * 10} r={3.2} fill={BONE} strokeWidth={2} />
              <path d={`M${186 + i * 19} ${172 + i * 10} l22 -8`} stroke={BONE} strokeWidth={4} />
            </g>
          ))}
          <rect x={58} y={214} width={24} height={30} rx={4} fill={LIME} strokeWidth={2.5} />
          <text x={70} y={236} textAnchor="middle" fontSize={15} fill={INK} stroke="none" style={{ fontFamily: 'var(--font-display)' }}>
            27
          </text>
        </g>
      );
    case 'tenis-alto':
      return (
        <g {...OUT}>
          <path d="M52 298 Q50 324 72 326 L338 326 Q362 324 360 298 Z" fill={c.deep} />
          <path d="M48 276 L364 282 Q370 302 356 306 L60 306 Q44 302 48 276 Z" fill={c.sole} />
          <path
            d="M58 282 C52 230 56 160 66 108 L134 102 C138 128 148 146 172 158 C202 174 240 186 278 196 C318 208 352 226 364 262 L366 286 Z"
            fill={c.main}
          />
          <path d="M300 214 C330 222 356 238 364 262 L366 286 L318 284 C316 256 310 232 300 214 Z" fill={c.shade} />
          <path d="M58 282 C52 236 54 200 62 168 L100 172 C96 214 100 252 112 284 Z" fill={c.shade} />
          <path d="M66 108 C88 98 114 96 134 102 L132 118 C112 112 88 114 68 122 Z" fill={c.deep} />
          <path d="M150 250 C200 240 246 222 286 204 L294 218 C252 240 204 258 156 266 Z" fill={c.detail} />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <circle cx={142 + i * 22} cy={128 + i * 15} r={3.2} fill={BONE} strokeWidth={2} />
              <path d={`M${137 + i * 22} ${134 + i * 15} l26 -10`} stroke={BONE} strokeWidth={4} />
            </g>
          ))}
          <circle cx={92} cy={196} r={18} fill={LIME} strokeWidth={2.5} />
          <text x={92} y={204} textAnchor="middle" fontSize={20} fill={INK} stroke="none" style={{ fontFamily: 'var(--font-display)' }}>
            27
          </text>
        </g>
      );
    case 'running':
      return (
        <g {...OUT}>
          <path d="M44 268 C120 262 260 262 366 276 Q374 302 352 310 L64 312 Q36 306 44 268 Z" fill={c.sole} />
          <path d="M60 296 C110 286 150 302 200 292 C250 282 300 298 352 290" fill="none" stroke={c.shade} strokeWidth={6} />
          <path
            d="M52 272 C48 236 66 210 96 204 C130 198 160 180 180 160 L214 158 C236 180 270 196 304 206 C334 216 356 236 364 270 Z"
            fill={c.main}
          />
          <path d="M52 272 C48 240 60 218 82 208 L110 210 C104 234 106 254 116 272 Z" fill={c.shade} />
          <path d="M140 248 C190 230 240 214 300 214 L304 228 C250 230 196 248 146 262 Z" fill={c.detail} />
          <path d="M180 160 C186 148 200 144 214 146 L214 158 Z" fill={c.deep} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${196 + i * 22} ${172 + i * 10} l20 -8`} stroke={BONE} strokeWidth={4} />
          ))}
          <g fill={c.deep} stroke="none" opacity={0.35}>
            {Array.from({ length: 18 }, (_, i) => (
              <circle key={i} cx={232 + (i % 6) * 14} cy={214 + Math.floor(i / 6) * 12} r={2.4} />
            ))}
          </g>
        </g>
      );
    case 'chancla':
      return (
        <g {...OUT}>
          <path d="M40 300 C40 284 62 278 120 278 L330 280 C360 282 368 294 366 306 C362 320 340 322 300 322 L80 322 C52 322 40 314 40 300 Z" fill={c.shade} />
          <path d="M52 296 C60 288 90 286 120 286 L328 288 C350 290 356 296 354 302" fill="none" stroke={c.deep} strokeWidth={3} />
          <path d="M140 284 C150 216 206 190 268 194 C306 196 326 220 330 288 Z" fill={c.main} />
          <path d="M150 262 C190 250 290 250 326 262" fill="none" stroke={c.detail} strokeWidth={5} />
          <text x={238} y={244} textAnchor="middle" fontSize={44} fill={c.detail} stroke="none" style={{ fontFamily: 'var(--font-display)' }}>
            27
          </text>
        </g>
      );
    case 'gorra':
      return (
        <g {...OUT}>
          <path d="M120 262 C80 262 38 274 34 294 C32 308 70 312 122 302 C172 292 232 286 296 284 C254 268 184 260 120 262 Z" fill={c.shade} />
          <path d="M112 272 C104 190 156 138 228 136 C300 134 344 186 344 266 C296 254 168 254 112 272 Z" fill={c.main} />
          <path d="M228 138 C200 170 180 220 178 262 M228 138 C262 170 284 214 290 258" fill="none" strokeWidth={2.5} />
          <path d="M300 200 C320 210 336 232 340 262" fill="none" stroke={c.deep} strokeWidth={3} strokeDasharray="5 6" />
          <circle cx={228} cy={137} r={7} fill={c.deep} />
          <circle cx={168} cy={208} r={28} fill={c.detail} strokeWidth={2.5} />
          <text x={168} y={220} textAnchor="middle" fontSize={32} fill={isLight(c.detail) ? INK : LIME} stroke="none" style={{ fontFamily: 'var(--font-display)' }}>
            27
          </text>
        </g>
      );
    case 'bucket':
      return (
        <g {...OUT}>
          <path d="M116 250 C78 256 50 272 46 294 C88 310 312 310 354 294 C350 272 322 256 284 250 Z" fill={c.shade} />
          <path d="M60 292 C110 302 290 302 340 292" fill="none" stroke={c.deep} strokeWidth={2.5} strokeDasharray="6 6" />
          <path d="M132 158 C132 144 152 136 200 136 C248 136 268 144 268 158 L284 252 L116 252 Z" fill={c.main} />
          <path d="M120 230 L280 230 L284 254 L116 254 Z" fill={c.detail} />
          <path d="M150 140 L140 230 M250 140 L260 230" fill="none" strokeWidth={2} stroke={c.deep} />
        </g>
      );
    case 'camiseta':
      return (
        <g {...OUT}>
          <path
            d="M128 120 L170 104 C182 120 218 120 230 104 L272 120 L338 168 L312 214 L282 196 L282 372 L118 372 L118 196 L88 214 L62 168 Z"
            fill={c.main}
          />
          <path d="M168 104 C178 132 222 132 232 104 L222 101 C212 120 188 120 178 101 Z" fill={c.shade} />
          <path d="M88 214 L62 168 L74 160 L100 206 Z M312 214 L338 168 L326 160 L300 206 Z" fill={c.shade} />
          <text x={200} y={262} textAnchor="middle" fontSize={78} fill={c.detail} stroke="none" style={{ fontFamily: 'var(--font-display)' }}>
            27
          </text>
          <g fill={c.detail} stroke="none">
            {[0, 3, 5, 8, 10, 11, 14, 17, 19, 20, 23, 26].map((x, i) => (
              <rect key={i} x={170 + x * 2.2} y={276} width={i % 3 === 0 ? 3 : 1.6} height={16} />
            ))}
          </g>
        </g>
      );
    case 'buzo':
      return (
        <g {...OUT}>
          <path d="M150 124 C138 66 262 66 250 124 Z" fill={c.shade} />
          <path
            d="M126 128 L166 112 L234 112 L274 128 L330 190 L348 332 L314 338 L294 212 L290 372 L110 372 L106 212 L86 338 L52 332 L70 190 Z"
            fill={c.main}
          />
          <path d="M166 112 C176 146 224 146 234 112 C222 126 178 126 166 112 Z" fill={c.deep} />
          <path d="M184 132 L180 190 M216 132 L220 190" stroke={c.detail} strokeWidth={4} />
          <path d="M142 296 L258 296 L276 346 L124 346 Z" fill={c.shade} />
          <path d="M110 352 L290 352 L290 374 L110 374 Z M52 332 L86 338 L84 356 L50 350 Z M314 338 L348 332 L350 350 L316 356 Z" fill={c.shade} />
        </g>
      );
    case 'jogger':
      return (
        <g {...OUT}>
          <path
            d="M130 110 L270 110 L278 140 L292 330 C294 352 290 370 282 380 L228 380 C226 360 222 320 214 220 L200 172 L186 220 C178 320 174 360 172 380 L118 380 C110 370 106 352 108 330 L122 140 Z"
            fill={c.main}
          />
          <path d="M128 108 L272 108 L276 140 L124 140 Z" fill={c.shade} />
          <path d="M194 140 C190 156 186 166 178 172 M206 140 C210 156 214 166 222 172" fill="none" stroke={c.detail} strokeWidth={3.5} />
          <path d="M116 360 L174 360 L172 386 L114 386 Z M226 360 L284 360 L286 386 L228 386 Z" fill={c.shade} />
          <path d="M114 226 L150 226 L148 292 L110 292 Z M286 226 L250 226 L252 292 L290 292 Z" fill={c.shade} />
          <path d="M114 238 L150 238 M286 238 L250 238" fill="none" strokeWidth={2} />
        </g>
      );
    case 'gafas':
      return (
        <g {...OUT}>
          <path d="M72 190 L36 178 M328 190 L364 178" fill="none" stroke={c.main} strokeWidth={9} />
          <path d="M72 190 L36 178 M328 190 L364 178" fill="none" strokeWidth={2} />
          {[1, -1].map((s) => (
            <g key={s} transform={s === -1 ? 'translate(400 0) scale(-1 1)' : undefined}>
              <path
                d="M70 200 C70 182 84 176 102 176 L172 178 C188 178 194 190 192 206 C188 240 168 256 138 256 C98 256 74 238 70 200 Z"
                fill={c.main}
              />
              <path
                d="M82 202 C82 190 92 186 106 186 L168 188 C178 188 182 196 180 206 C176 232 162 244 138 244 C104 244 84 230 82 202 Z"
                fill={c.deep}
              />
              <path d="M96 198 L120 192 M98 214 L138 200" stroke={BONE} strokeWidth={4} opacity={0.6} />
            </g>
          ))}
          <path d="M190 198 C196 188 204 188 210 198" fill="none" stroke={c.main} strokeWidth={8} />
        </g>
      );
    case 'morral':
      return (
        <g {...OUT}>
          <path d="M176 102 C176 76 224 76 224 102" fill="none" stroke={c.deep} strokeWidth={10} />
          <path d="M120 152 C120 118 150 100 200 100 C250 100 280 118 280 152 L290 360 C290 376 278 386 262 386 L138 386 C122 386 110 376 110 360 Z" fill={c.main} />
          <path d="M134 150 C150 130 250 130 266 150" fill="none" stroke={c.deep} strokeWidth={3} strokeDasharray="7 6" />
          <path d="M140 256 L260 256 C270 256 274 262 274 272 L274 350 C274 362 268 368 256 368 L144 368 C132 368 126 362 126 350 L126 272 C126 262 130 256 140 256 Z" fill={c.shade} />
          <path d="M134 280 L266 280" fill="none" strokeWidth={2.5} />
          <rect x={246} y={274} width={10} height={18} rx={3} fill={BONE} strokeWidth={2} />
          <rect x={176} y={300} width={48} height={30} rx={4} fill={LIME} strokeWidth={2.5} />
          <text x={200} y={323} textAnchor="middle" fontSize={22} fill={INK} stroke="none" style={{ fontFamily: 'var(--font-display)' }}>
            27
          </text>
        </g>
      );
    case 'medias':
      return (
        <g {...OUT}>
          <g transform="translate(-58 14)">
            <path d="M150 100 L210 100 L212 260 C212 270 220 280 236 290 L290 318 C312 330 314 360 292 372 C278 380 262 378 246 370 L174 330 C156 320 148 304 148 284 Z" fill={c.shade} />
          </g>
          <path d="M150 100 L210 100 L212 260 C212 270 220 280 236 290 L290 318 C312 330 314 360 292 372 C278 380 262 378 246 370 L174 330 C156 320 148 304 148 284 Z" fill={c.main} />
          <path d="M150 100 L210 100 L210 138 L150 138 Z" fill={c.shade} />
          {[160, 172, 184, 196].map((x) => (
            <path key={x} d={`M${x} 104 L${x} 134`} stroke={c.deep} strokeWidth={2} />
          ))}
          <path d="M150 168 L210 168 M150 180 L210 180" stroke={c.detail} strokeWidth={6} />
          <path d="M290 318 C312 330 314 360 292 372 C282 378 270 378 258 372 C278 360 284 338 272 310 Z" fill={c.shade} />
        </g>
      );
    case 'canguro':
      return (
        <g {...OUT}>
          <path d="M98 238 C58 180 92 118 200 108 C308 118 342 180 302 238" fill="none" stroke={INK} strokeWidth={20} />
          <path d="M98 238 C58 180 92 118 200 108 C308 118 342 180 302 238" fill="none" stroke={c.deep} strokeWidth={13} />
          <rect x={182} y={100} width={36} height={18} rx={4} fill={BONE} strokeWidth={2.5} />
          <path d="M90 250 C90 222 112 206 150 204 L250 204 C288 206 310 222 310 250 C310 290 284 312 240 314 L160 314 C116 312 90 290 90 250 Z" fill={c.main} />
          <path d="M106 238 C150 226 250 226 294 238" fill="none" strokeWidth={3} />
          <path d="M276 236 l6 26" stroke={BONE} strokeWidth={5} />
          <path d="M150 270 L250 270 L246 300 L154 300 Z" fill={c.shade} />
          <path d="M160 286 L240 286" stroke={c.detail} strokeWidth={4} />
        </g>
      );
  }
}

export default function ProductArt({ product, variant = 'studio', colorIndex = 0, className = '', alt }: Props) {
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const color = product.colors[colorIndex] ?? product.colors[0] ?? { name: 'Negro', hex: '#1c1c1c' };
  const label = alt ?? `${product.name} — ${color.name} (imagen ilustrativa)`;
  // alt="" → decorativa: oculta para lectores de pantalla
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true as const };

  if (product.image) {
    return (
      <div className={`relative overflow-hidden bg-graphite ${className}`}>
        <img src={product.image} alt={label} className="h-full w-full object-cover" loading="lazy" decoding="async" />
        <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-lime">
          Foto subida
        </span>
      </div>
    );
  }

  const seed = hash(product.slug + variant);
  const rnd = seeded(seed);
  const main = color.hex;
  const light = isLight(main);
  const paint: Paint = {
    main,
    shade: mix(main, light ? '#000000' : '#ffffff', light ? 0.16 : 0.14),
    deep: mix(main, '#000000', 0.45),
    detail: light ? mix(product.colors[1]?.hex ?? INK, '#000000', 0.1) : BONE,
    sole: light ? '#ffffff' : '#eeece4',
  };
  if (paint.detail === main) paint.detail = light ? INK : BONE;

  const tilt = Math.round((rnd() - 0.5) * 10);
  const ready = product.mode === 'disponible';
  const stamp = ready ? 'DISPONIBLE • TWENTYSEVEN • ' : 'BAJO PEDIDO • ORIGINALES • ';
  const brandUpper = product.brand.toUpperCase();
  const barcode = Array.from({ length: 22 }, () => (rnd() > 0.55 ? 3 : 1.4));
  const catWord = product.category.toUpperCase();

  const defs = (
    <defs>
      <filter id={`st${id}`} x="-20%" y="-20%" width="140%" height="140%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d" />
        <feFlood floodColor={BONE} />
        <feComposite in2="d" operator="in" result="outline" />
        <feOffset in="d" dx="5" dy="8" result="o" />
        <feFlood floodColor="#000" floodOpacity="0.45" />
        <feComposite in2="o" operator="in" result="shadow" />
        <feMerge>
          <feMergeNode in="shadow" />
          <feMergeNode in="outline" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <radialGradient id={`gl${id}`} cx="50%" cy="54%" r="55%">
        <stop offset="0%" stopColor={main} stopOpacity={light ? 0.18 : 0.42} />
        <stop offset="100%" stopColor={main} stopOpacity={0} />
      </radialGradient>
      <pattern id={`dt${id}`} width="10" height="10" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.6" fill={variant === 'poster' ? INK : LIME} />
      </pattern>
      <path id={`cp${id}`} d="M 0,-34 a 34,34 0 1,1 -0.1,0" />
    </defs>
  );

  const product3 = (
    <g filter={`url(#st${id})`}>
      <Silhouette kind={product.kind} c={paint} />
    </g>
  );

  if (variant === 'poster') {
    return (
      <svg viewBox="0 0 400 500" {...a11y} className={className} preserveAspectRatio="xMidYMid slice">
        {defs}
        <rect width="400" height="500" fill={LIME} />
        <rect x="292" y="30" width="80" height="120" fill={`url(#dt${id})`} opacity="0.9" />
        <path d={tornPath({ width: 400, height: 500, y: 330, amp: 12, seed: seed + 3 })} fill={INK} />
        <text
          x="0"
          y="0"
          fontSize="76"
          fill={INK}
          transform="translate(92 318) rotate(-90)"
          textLength="290"
          lengthAdjust="spacingAndGlyphs"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {catWord}
        </text>
        <text x="380" y="470" textAnchor="end" fontSize="26" fill={LIME} style={{ fontFamily: 'var(--font-display)' }}>
          {brandUpper}
        </text>
        <text x="380" y="444" textAnchor="end" fontSize="15" fill={BONE} style={{ fontFamily: 'var(--font-script)' }}>
          TwentySeven
        </text>
        <g transform={`translate(212 248) rotate(${tilt - 10}) scale(0.92) translate(-200 -245)`}>{product3}</g>
      </svg>
    );
  }

  if (variant === 'detail') {
    return (
      <svg viewBox="0 0 400 500" {...(label ? { role: 'img', 'aria-label': `${label}, detalle` } : { 'aria-hidden': true as const })} className={className} preserveAspectRatio="xMidYMid slice">
        {defs}
        <rect width="400" height="500" fill="#121212" />
        <rect width="400" height="500" fill={`url(#gl${id})`} />
        <g transform="translate(200 250) scale(1.55) translate(-230 -230)">{product3}</g>
        <g fill="none" stroke={LIME} strokeWidth="1.5">
          <path d="M70 92 L130 92 L170 150" />
          <path d="M330 400 L280 400 L240 340" />
          <path d="M330 120 L300 120 L270 190" />
        </g>
        <g fill={LIME} style={{ fontFamily: 'var(--font-display)' }} fontSize="20">
          <circle cx="170" cy="150" r="5" />
          <circle cx="240" cy="340" r="5" />
          <circle cx="270" cy="190" r="5" />
          <text x="24" y="98">CALIDAD</text>
          <text x="336" y="406">COMODIDAD</text>
          <text x="248" y="112">DISEÑO EXCLUSIVO</text>
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 500" {...a11y} className={className} preserveAspectRatio="xMidYMid slice">
      {defs}
      <rect width="400" height="500" fill="#151515" />
      <rect width="400" height="500" fill={`url(#gl${id})`} />
      <text x="200" y="350" textAnchor="middle" fontSize="300" fill="#1d1d1d" style={{ fontFamily: 'var(--font-display)' }}>
        27
      </text>
      <rect x="24" y="28" width="36" height="66" fill={`url(#dt${id})`} opacity="0.7" />
      <g transform="translate(360 40)" fill={BONE} opacity="0.75">
        {barcode.map((w, i) => (
          <rect key={i} x={0} y={i * 4.2} width={20} height={w} />
        ))}
      </g>
      <g transform={`translate(306 156) rotate(${Math.round(rnd() * 360)})`}>
        <circle r="44" fill="none" stroke={ready ? LIME : '#9a9a9a'} strokeWidth="1.2" opacity="0.8" />
        <text fontSize="11.5" fill={ready ? LIME : '#bdbdbd'} letterSpacing="1.6" style={{ fontFamily: 'var(--font-sans)', fontWeight: 700 }}>
          <textPath href={`#cp${id}`}>{stamp}</textPath>
        </text>
      </g>
      <ellipse cx="205" cy="352" rx="140" ry="14" fill="#000" opacity="0.55" />
      <g transform={`translate(200 240) rotate(${tilt}) translate(-200 -240)`}>{product3}</g>
      <path d={tornPath({ width: 400, height: 500, y: 438, amp: 9, seed })} fill={BONE} />
      <text x="200" y="486" textAnchor="middle" fontSize="24" fill={INK} letterSpacing="1" style={{ fontFamily: 'var(--font-display)' }}>
        {`${brandUpper} • ${brandUpper} • ${brandUpper}`}
      </text>
    </svg>
  );
}
