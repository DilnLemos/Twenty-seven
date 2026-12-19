/**
 * Catálogo de una sección, según el Figma «Móvil — Catálogo» (63:545) y «Filtros abiertos» (64:545):
 * cabecera con ruta, título, carrusel de zapatos y pestañas por tipo; debajo, barra con contador,
 * «Filtros» (hoja inferior clara en móvil, panel lateral oscuro en escritorio) y ordenar, filtros activos,
 * rejilla de tarjetas y «Cargar más». Los filtros viven en la URL (compartible):
 * /catalogo/hombre/?categoria=zapatos&talla=42&modalidad=disponible&orden=precio-asc
 * Ya no hay filtro por precio ni por color; esos parámetros en una URL vieja se ignoran.
 * Escritorio (≥1024px): Figma «Catálogo — Hombre / Mujer / Niños» (28:208, 29:307, 30:406): título centrado en dos
 * líneas, carrusel debajo, panel de filtros a la izquierda y rejilla de 3 columnas. Los filtros del panel son los
 * mismos que ya existían (categoría, talla y disponibilidad): el Figma dibuja además precio y color, que no son
 * reglas de este catálogo y por eso no se pintan.
 */
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CATEGORIES, SECTIONS, sizeScale, type Category, type Mode, type Product, type Section } from '../data/types';
import { activeFilterCount, applyFilters, carouselProducts, EMPTY_FILTERS, filtersToParams, parseFilters, toggle, type Filters, type Sort } from '../lib/catalog';
import Icon from './Icon';
import ProductCard from './ProductCard';
import ShoeCarousel from './ShoeCarousel';

gsap.registerPlugin(Flip);

const SORTS: { id: Sort; label: string }[] = [
  { id: 'novedades', label: 'Más nuevos' },
  { id: 'precio-asc', label: 'Precio: menor a mayor' },
  { id: 'precio-desc', label: 'Precio: mayor a menor' },
];

const MODES: { id: Mode; label: string }[] = [
  { id: 'disponible', label: 'Entrega inmediata' },
  { id: 'pedido', label: 'Bajo pedido' },
];

const PAGE = 9;

/**
 * Tema por sección (los mismos tres de la portada del Inicio): Hombre oscuro, Mujer claro, Niños amarillo.
 * Los colores viven en variables CSS `--cat-*` (global.css, bloque «Catálogo»); aquí solo se elige el tema y
 * el rasgado de papel con el color de la zona de productos de cada uno.
 */
type Torn = { src: string; w: number; h: number };
/** Rasgado «cruzado» (móvil): la cinta (WebP con transparencia y sombra) cabalga el límite cabecera → productos; `anchor`
 *  es el % de su altura donde está el centro de la cinta, que se alinea con el borde inferior de la cabecera. */
type Cross = { sm: Torn; anchor: number };
/** Brillos de la cabecera en escritorio (SVG del Figma): `x`/`y` son la esquina superior izquierda en el lienzo de 1440 px. */
type Glow = { src: string; x: number; y: number; s: number };
const THEMES: Record<Section, { theme: 'dark' | 'light' | 'yellow'; tornSm?: string; cross?: Cross; glows: Glow[] }> = {
  hombre: {
    theme: 'dark',
    tornSm: '/catalogo/rasgado-movil.svg',
    glows: [
      { src: '/catalogo/lg-brillo-hombre-1.svg', x: -420, y: 0, s: 840 },
      { src: '/catalogo/lg-brillo-hombre-2.svg', x: 640, y: -340, s: 920 },
    ],
  },
  mujer: {
    theme: 'light',
    cross: { sm: { src: '/catalogo/rasgado-mujer-movil.webp', w: 800, h: 96 }, anchor: 43.1 },
    glows: [
      { src: '/catalogo/lg-brillo-mujer-1.svg', x: -380, y: 40, s: 760 },
      { src: '/catalogo/lg-brillo-mujer-2.svg', x: 690, y: -360, s: 920 },
    ],
  },
  // Niños no lleva rasgado: cabecera y productos son el mismo amarillo (el del Figma era provisional)
  ninos: {
    theme: 'yellow',
    glows: [
      { src: '/catalogo/lg-brillo-ninos-1.svg', x: -380, y: 40, s: 760 },
      { src: '/catalogo/lg-brillo-ninos-2.svg', x: 730, y: -330, s: 840 },
    ],
  },
};
// Brillo del Hombre (Mujer y Niños pintan sus destellos con degradés CSS en el fondo de la cabecera)
const GLOW = '/catalogo/brillo-movil.svg';

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const maskIcon = (file: string) => ({ maskImage: `url(/catalogo/${file})`, WebkitMaskImage: `url(/catalogo/${file})` });

export default function Catalog({ products: all, section, children }: { products: Product[]; section: Section; children?: ReactNode }) {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [draft, setDraft] = useState<Filters>(EMPTY_FILTERS);
  const [query, setQuery] = useState('');
  const grid = useRef<HTMLUListElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const firstPaint = useRef(true);

  const th = THEMES[section];
  const sectionLabel = SECTIONS.find((s) => s.id === section)?.label ?? '';
  const results = useMemo(() => applyFilters(all, filters), [all, filters]);
  const [visible, setVisible] = useState(PAGE);
  const shown = results.slice(0, visible);
  const catCounts = useMemo(() => {
    const base = { ...filters, cat: '' as const, size: [] };
    const rest = applyFilters(all, base);
    return Object.fromEntries(CATEGORIES.map((c) => [c.id, rest.filter((p) => p.category === c.id).length])) as Record<Category, number>;
  }, [all, filters]);
  const draftCount = useMemo(() => applyFilters(all, draft).length, [all, draft]);
  const draftCatCounts = useMemo(() => {
    const rest = applyFilters(all, { ...draft, cat: '', size: [] });
    return Object.fromEntries(CATEGORIES.map((c) => [c.id, rest.filter((p) => p.category === c.id).length])) as Record<Category, number>;
  }, [all, draft]);
  const active = activeFilterCount(filters);
  const slides = useMemo(() => carouselProducts(all, filters.cat), [all, filters.cat]);
  const slidesCat = filters.cat || 'zapatos';
  const slidesLabel = `${CATEGORIES.find((c) => c.id === slidesCat)?.label ?? 'Productos'} de ${sectionLabel}`;

  // URL -> estado (al cargar y con atrás/adelante)
  useEffect(() => {
    const read = () => {
      const f = parseFilters(new URLSearchParams(window.location.search));
      setFilters(f);
      setQuery(f.q);
    };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);

  // Animación de reordenamiento al filtrar (GSAP Flip) y entrada inicial
  useLayoutEffect(() => {
    const items = grid.current ? Array.from(grid.current.children) : [];
    if (firstPaint.current) {
      firstPaint.current = false;
      if (items.length && !reduced()) gsap.from(items.slice(0, 12), { opacity: 0, y: 30, scale: 0.96, duration: 0.6, ease: 'expo.out', stagger: 0.04 });
      return;
    }
    const state = flipState.current;
    flipState.current = null;
    if (!state || !items.length || reduced()) return;
    Flip.from(state, {
      targets: items,
      duration: 0.5,
      ease: 'power3.inOut',
      stagger: 0.012,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'expo.out' }),
    });
  }, [results]);

  const update = (next: Filters) => {
    if (grid.current && grid.current.children.length && !reduced()) flipState.current = Flip.getState(grid.current.children);
    setFilters(next);
    setVisible(PAGE);
    const qs = filtersToParams(next).toString();
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
  };

  // Búsqueda con pequeña espera para no reordenar en cada tecla
  useEffect(() => {
    if (query === filters.q) return;
    const t = setTimeout(() => update({ ...filters, q: query }), 260);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const openSheet = () => {
    setDraft(filters);
    sheet.current?.showModal();
  };

  const clearAll = () => {
    setQuery('');
    update({ ...EMPTY_FILTERS, sort: filters.sort });
  };

  const pickCat = (id: Category | '') => update({ ...filters, cat: filters.cat === id ? '' : id, size: [] });

  const chips: { label: string; remove: () => void }[] = [
    ...(filters.q ? [{ label: `“${filters.q}”`, remove: () => (setQuery(''), update({ ...filters, q: '' })) }] : []),
    ...(filters.cat ? [{ label: CATEGORIES.find((c) => c.id === filters.cat)?.label ?? filters.cat, remove: () => update({ ...filters, cat: '', size: [] }) }] : []),
    ...filters.size.map((x) => ({ label: `Talla ${x}`, remove: () => update({ ...filters, size: toggle(filters.size, x) }) })),
    ...filters.mode.map((m) => ({ label: MODES.find((x) => x.id === m)?.label ?? m, remove: () => update({ ...filters, mode: toggle(filters.mode, m) }) })),
  ];

  const total = Object.values(catCounts).reduce((a, b) => a + b, 0);
  // Pestañas por tipo, bajo el carrusel
  const tabs = (
    <div role="group" aria-label="Tipo de producto" className="flex w-max gap-2 pr-10">
      <Tab label="Todo" count={total} on={!filters.cat} onClick={() => update({ ...filters, cat: '', size: [] })} />
      {CATEGORIES.map((c) => (
        <Tab key={c.id} label={c.label} count={catCounts[c.id]} icon={`icono-${c.id}.svg`} on={filters.cat === c.id} onClick={() => pickCat(c.id)} />
      ))}
    </div>
  );

  return (
    <div className="catalog" data-theme={th.theme}>
      {/* Cabecera: ruta + título (desde la página), carrusel y pestañas por tipo */}
      <section
        className={`cat-head relative z-10 overflow-x-clip pt-[22px] ${th.theme === 'yellow' ? 'pb-6 lg:pb-12 lg:pt-[84px]' : `lg:pb-[150px] lg:pt-12 ${th.cross ? 'pb-12' : 'pb-[70px]'}`}`}
        aria-label={`Catálogo de ${sectionLabel}`}
      >
        {th.theme === 'dark' && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden lg:hidden" aria-hidden="true">
            <img src={GLOW} alt="" width="460" height="460" className="absolute left-[10px] top-[120px] max-w-none" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block" aria-hidden="true">
          {th.glows.map((g) => (
            <img key={g.src} src={g.src} alt="" width={g.s} height={g.s} className="absolute max-w-none" style={{ left: `calc(50% + ${g.x - 720}px)`, top: g.y, width: g.s, height: g.s }} />
          ))}
        </div>
        <div className="relative mx-auto flex w-full max-w-[1440px] flex-col gap-[22px] px-4 md:px-6 lg:gap-8 lg:px-0">
          <div className="flex min-w-0 flex-col gap-[22px]">{children}</div>

          <div className="mx-auto w-full max-w-[760px] min-w-0 lg:max-w-[1200px]">
            <ShoeCarousel key={slidesCat} products={slides} label={`${slidesLabel}, carrusel`} />
          </div>

          {/* Pestañas por tipo solo en móvil y tablet; en escritorio la categoría se elige en el panel lateral */}
          <div className="-mx-4 snap-x snap-proximity scroll-px-4 overflow-x-auto px-4 pb-1 [mask-image:linear-gradient(90deg,#000_88%,transparent)] [scrollbar-width:none] md:-mx-6 md:scroll-px-6 md:px-6 lg:hidden [&::-webkit-scrollbar]:hidden">
            {tabs}
          </div>
        </div>
        {/* Rasgado de papel */}
        {th.cross ? (
          <img src={th.cross.sm.src} alt="" aria-hidden="true" width={th.cross.sm.w} height={th.cross.sm.h} decoding="async" className="cat-torn pointer-events-none absolute left-[-1%] top-full h-auto w-[102%] max-w-none lg:hidden" style={{ transform: `translateY(-${th.cross.anchor}%)` }} />
        ) : (
          th.tornSm && <img src={th.tornSm} alt="" aria-hidden="true" width="390" height="38" className="pointer-events-none absolute bottom-0 left-[-1%] h-auto w-[102%] max-w-none lg:hidden" />
        )}
      </section>

      <div className="cat-body relative overflow-x-clip">
      <div className="mx-auto w-full max-w-[1440px] px-4 pb-14 pt-8 md:px-6 lg:max-w-[1264px] lg:px-8 lg:pb-[140px] lg:pt-6">
        <div className="grid gap-8 lg:grid-cols-[264px_minmax(0,1fr)] lg:items-start lg:gap-10">
          {/* Filtros escritorio (Figma 28:307 / 29:413 / 30:507) */}
          <aside className="hidden lg:block" aria-label="Filtros">
            <div className="cat-panel sticky top-[calc(var(--header-h)+20px)] max-h-[calc(100dvh-var(--header-h)-40px)] overflow-y-auto rounded-3xl border px-[22px] py-6">
              <div className="flex items-center justify-between pb-[18px]">
                <h2 className="text-xl font-bold">Filtros</h2>
                <button type="button" onClick={clearAll} className="cat-clear tap text-[13px] font-semibold">
                  Limpiar
                </button>
              </div>
              <DeskFilters f={filters} onChange={update} section={section} counts={catCounts} theme={th.theme} />
            </div>
          </aside>

          <div className="min-w-0">
            {/* Barra: contador, filtros activos, búsqueda, «Filtros» (móvil) y ordenar. En móvil los activos y la búsqueda caen debajo */}
            <div data-fab-avoid className="flex flex-wrap items-center gap-x-2 gap-y-3">
              <p className="cat-count order-1 mr-auto text-base font-bold lg:mr-0 lg:text-[15px]" aria-live="polite" aria-atomic="true">
                {results.length} {results.length === 1 ? 'producto' : 'productos'}
              </p>

              {/* Filtros activos */}
              {chips.length > 0 && (
                <div className="order-5 flex w-full flex-wrap items-center gap-2 lg:order-2 lg:w-auto lg:min-w-0 lg:flex-1">
                  {chips.map((c) => (
                    <button
                      key={c.label}
                      type="button"
                      onClick={c.remove}
                      className="cat-chip relative inline-flex items-center gap-1.5 rounded-full border px-3 py-[7px] text-xs font-semibold before:absolute before:-inset-y-1.5 before:inset-x-0 before:content-[''] lg:pr-2.5"
                      aria-label={`Quitar filtro ${c.label}`}
                    >
                      {c.label} <Icon name="x" size={12} strokeWidth={2.8} />
                    </button>
                  ))}
                  <button type="button" onClick={clearAll} className="cat-clear tap px-2 text-sm font-semibold underline underline-offset-4 lg:hidden">
                    Limpiar filtros
                  </button>
                </div>
              )}

              {/* Búsqueda por nombre (el Figma no la trae; se conserva) */}
              <div className="relative order-4 w-full max-w-md lg:order-3 lg:ml-auto lg:w-[220px] lg:max-w-none">
                <label htmlFor="cat-search" className="sr-only">
                  Buscar productos
                </label>
                <Icon name="search" size={18} className="cat-field-ico pointer-events-none absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  id="cat-search"
                  type="search"
                  className="field cat-field rounded-full pl-11 text-[15px] lg:min-h-[42px] lg:py-0 lg:pl-10 lg:text-[13px]"
                  placeholder="Busca por nombre"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoComplete="off"
                  enterKeyHint="search"
                />
              </div>

              <div className="order-2 flex items-center gap-2 lg:order-4">
                <button type="button" className="cat-btn inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-bold lg:hidden" onClick={openSheet} aria-haspopup="dialog">
                  <Icon name="sliders" size={16} strokeWidth={2.4} /> Filtros
                  {active > 0 && <span className="cat-btn-badge rounded-full px-1.5 py-px text-[10px] font-extrabold">{active}</span>}
                </button>
                <div className="relative text-[color:var(--cat-sort-fg)]">
                  <label htmlFor="cat-sort" className="sr-only">
                    Ordenar por
                  </label>
                  <select id="cat-sort" className="sort-select" value={filters.sort} onChange={(e) => update({ ...filters, sort: e.target.value as Sort })}>
                    {SORTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <span className="sort-ico" style={maskIcon('icono-ordenar.svg')} aria-hidden="true" />
                  <span className="pointer-events-none absolute left-4 top-1/2 hidden -translate-y-1/2 text-[13px] font-semibold lg:block" aria-hidden="true">
                    Ordenar:
                  </span>
                  <Icon name="chevron" size={14} strokeWidth={2.6} className="pointer-events-none absolute right-3.5 top-1/2 hidden -translate-y-1/2 lg:block" />
                </div>
              </div>
            </div>

            {results.length === 0 ? (
              <EmptyState q={filters.q} onClear={clearAll} />
            ) : (
              <ul ref={grid} className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:mt-6">
                {shown.map((p) => (
                  <li key={p.slug} data-flip-id={p.slug}>
                    <ProductCard product={p} />
                  </li>
                ))}
              </ul>
            )}
            {results.length > 0 && (
              <div className="mt-6 flex flex-col items-center gap-4 lg:gap-3 lg:pt-4">
                <p className="cat-muted text-xs lg:text-[13px] lg:font-medium">
                  Mostrando {shown.length} de {results.length} {results.length === 1 ? 'producto' : 'productos'}
                </p>
                {results.length > visible && (
                  <button
                    type="button"
                    className="cat-cta min-h-[52px] w-full rounded-full px-10 text-[13px] font-extrabold uppercase tracking-[0.04em] transition-[transform] duration-150 active:scale-[0.98] sm:w-auto lg:px-6 lg:text-sm lg:font-bold lg:normal-case lg:tracking-normal"
                    onClick={() => setVisible((v) => v + PAGE)}
                  >
                    Cargar más productos
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      </div>

      {/* Hoja de filtros (móvil, clara como en el Figma) */}
      <dialog
        ref={sheet}
        className="sheet sheet--bottom filters-sheet lg:hidden"
        aria-labelledby="sheet-title"
        onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}
      >
        <div className="flex max-h-[88dvh] flex-col">
          <div className="mx-auto mt-2.5 h-1.5 w-12 shrink-0 rounded-full bg-[#d8d8d2]" aria-hidden="true" />
          <div className="flex shrink-0 items-center justify-between border-b border-[#ecece6] px-5 pb-4 pt-3">
            <h2 id="sheet-title" className="text-2xl font-bold">
              Filtros
            </h2>
            <div className="flex items-center gap-3">
              <button type="button" className="tap px-1 text-sm font-semibold text-[#555] underline underline-offset-4" onClick={() => setDraft({ ...EMPTY_FILTERS, sort: draft.sort, q: draft.q })}>
                Limpiar
              </button>
              <button type="button" className="tap grid place-items-center rounded-full bg-[#f5f5f1] text-ink" onClick={() => sheet.current?.close()} aria-label="Cerrar filtros">
                <Icon name="x" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5">
            <FilterPanel f={draft} onChange={setDraft} section={section} counts={draftCatCounts} tone="light" idPrefix="m" />
          </div>
          <div className="shrink-0 border-t border-[#ecece6] px-5 pb-[calc(26px+env(safe-area-inset-bottom))] pt-3.5">
            <button
              type="button"
              className="min-h-[54px] w-full rounded-full bg-ink text-[13px] font-extrabold uppercase tracking-[0.04em] text-lime"
              onClick={() => {
                update(draft);
                sheet.current?.close();
              }}
            >
              Ver {draftCount} {draftCount === 1 ? 'producto' : 'productos'}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

/** Pestaña del tipo de producto (Zapatos / Ropa / Gorras) con su cantidad. */
function Tab({ label, count, icon, on, onClick }: { label: string; count: number; icon?: string; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex min-h-11 items-center gap-1.5 snap-start rounded-[14px] border px-3 text-[13px] font-bold transition-colors duration-200 ${
        on ? 'cat-tab cat-tab-on' : 'cat-tab'
      }`}
    >
      {icon && <span className="cat-ico" style={maskIcon(icon)} aria-hidden="true" />}
      {label}
      <span className="cat-tab-count rounded-full px-1.5 py-0.5 text-[10px]">{count}</span>
    </button>
  );
}

const TONES = {
  light: {
    title: 'text-[15px] font-bold text-ink',
    chip: 'border-[#e2e2dc] bg-[#f5f5f1] text-ink',
    chipOn: 'border-ink bg-ink text-lime',
    box: 'border-2 border-[#c8c8c0] bg-white',
    boxOn: 'bg-ink text-lime',
    label: 'text-ink',
    sep: '',
  },
} as const;

/** Colores del panel de filtros de escritorio por tema (Figma 28:307 Hombre, 29:413 Mujer, 30:507 Niños). */
const DESK = {
  dark: {
    sep: 'border-[#262626]',
    title: 'text-white',
    chip: 'border-[#262626] bg-[#1e1e1e] text-[#e5e5e5] hover:border-lime/60',
    chipOn: 'border-lime bg-lime text-ink',
    ring: 'border-[#262626]',
    ringOn: 'border-lime',
    dot: 'bg-lime',
    box: 'border-2 border-[#262626]',
    boxOn: 'bg-lime text-ink',
    strong: 'text-white',
    muted: 'text-[#a3a3a3]',
  },
  yellow: {
    sep: 'border-[#2a2a2a]',
    title: 'text-white',
    chip: 'border-[#2a2a2a] bg-[#1a1a1a] text-white hover:border-lime/60',
    chipOn: 'border-lime bg-lime text-ink',
    ring: 'border-[#2a2a2a]',
    ringOn: 'border-lime',
    dot: 'bg-lime',
    box: 'border-2 border-[#2a2a2a]',
    boxOn: 'bg-lime text-ink',
    strong: 'text-white',
    muted: 'text-[#a3a3a3]',
  },
  light: {
    sep: 'border-[#e4e4de]',
    title: 'text-ink',
    chip: 'border-[#e4e4de] bg-[#f3f3ef] text-ink hover:border-ink',
    chipOn: 'border-ink bg-ink text-lime',
    ring: 'border-[#e4e4de]',
    ringOn: 'border-ink',
    dot: 'bg-ink',
    box: 'border-2 border-[#e4e4de]',
    boxOn: 'bg-ink text-lime',
    strong: 'text-ink',
    muted: 'text-[#6b6b6b]',
  },
} as const;

/** Mismos filtros que la hoja móvil (categoría, talla, disponibilidad) con el diseño de escritorio del Figma. */
function DeskFilters({ f, onChange, section, counts, theme }: { f: Filters; onChange: (f: Filters) => void; section: Section; counts: Record<Category, number>; theme: keyof typeof DESK }) {
  const t = DESK[theme];
  const sizeTitle = f.cat === 'gorras' ? 'Talla de gorra' : f.cat === 'ropa' ? 'Talla de ropa' : section === 'ninos' ? 'Talla de zapatos (niños)' : 'Talla de zapatos (EU)';
  const group = (title: string, body: ReactNode) => (
    <details open className={`filter-group group border-t py-5 ${t.sep}`}>
      <summary className={`flex min-h-6 cursor-pointer list-none items-center justify-between text-sm font-bold ${t.title}`}>
        {title}
        <Icon name="chevron" size={14} strokeWidth={2.6} className="transition-transform duration-200 group-open:rotate-0 -rotate-90" />
      </summary>
      <div className="flex flex-col gap-3.5 pt-3.5">{body}</div>
    </details>
  );

  return (
    <div>
      {group(
        'Categoría',
        <div role="radiogroup" aria-label="Categoría" className="flex flex-col gap-3.5">
          {CATEGORIES.map((c) => {
            const on = f.cat === c.id;
            return (
              <button key={c.id} type="button" role="radio" aria-checked={on} className="flex min-h-6 w-full items-center gap-2.5 text-left" onClick={() => onChange({ ...f, cat: on ? '' : c.id, size: [] })}>
                <span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${on ? t.ringOn : t.ring}`} aria-hidden="true">
                  {on && <span className={`size-2 rounded-full ${t.dot}`} />}
                </span>
                <span className={`flex-1 text-sm ${on ? `font-bold ${t.strong}` : `font-medium ${t.muted}`}`}>{c.label}</span>
                <span className={`text-[13px] font-medium ${t.muted}`}>{counts[c.id]}</span>
              </button>
            );
          })}
        </div>,
      )}

      {f.cat &&
        group(
          sizeTitle,
          <div className="flex flex-wrap gap-2">
            {sizeScale(f.cat, section).map((x) => (
              <button
                key={x}
                type="button"
                aria-pressed={f.size.includes(x)}
                className={`h-[42px] min-w-12 rounded-xl border px-3 text-[13px] font-bold transition-colors duration-150 ${f.size.includes(x) ? t.chipOn : t.chip}`}
                onClick={() => onChange({ ...f, size: toggle(f.size, x) })}
              >
                {x}
              </button>
            ))}
          </div>,
        )}

      {group(
        'Disponibilidad',
        <div className="flex flex-col gap-3.5">
          {MODES.map((m) => {
            const on = f.mode.includes(m.id);
            return (
              <button key={m.id} type="button" role="checkbox" aria-checked={on} className="flex min-h-6 items-center gap-2.5 text-left" onClick={() => onChange({ ...f, mode: toggle(f.mode, m.id) })}>
                <span className={`grid size-5 shrink-0 place-items-center rounded-md transition-colors duration-150 ${on ? t.boxOn : t.box}`} aria-hidden="true">
                  {on && <Icon name="check" size={14} strokeWidth={3.2} />}
                </span>
                <span className={`text-sm ${on ? `font-bold ${t.strong}` : `font-medium ${t.muted}`}`}>{m.label}</span>
              </button>
            );
          })}
        </div>,
      )}
    </div>
  );
}

function Group({ title, tone, children }: { title: string; tone: keyof typeof TONES; children: ReactNode }) {
  const t = TONES[tone];
  return (
    <details open className={`filter-group group ${t.sep} first:border-t-0 first:pt-0`}>
      <summary className={`flex min-h-11 cursor-pointer list-none items-center justify-between ${t.title}`}>
        {title}
        <Icon name="chevron" size={16} strokeWidth={2.4} className="-rotate-90 transition-transform duration-200 group-open:rotate-0" />
      </summary>
      <div className="pb-1 pt-1.5">{children}</div>
    </details>
  );
}

function FilterPanel({
  f,
  onChange,
  section,
  counts,
  tone,
  idPrefix,
}: {
  f: Filters;
  onChange: (f: Filters) => void;
  section: Section;
  counts: Record<Category, number>;
  tone: keyof typeof TONES;
  idPrefix: string;
}) {
  const t = TONES[tone];
  const sizeTitle = f.cat === 'gorras' ? 'Talla de gorra' : f.cat === 'ropa' ? 'Talla de ropa' : 'Talla de zapatos (EU)';

  return (
    <div className="flex flex-col gap-5" id={`${idPrefix}-filters`}>
      <Group title="Categoría" tone={tone}>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={f.cat === c.id}
              className={`min-h-11 rounded-[14px] border px-4 text-[13px] font-bold transition-colors duration-150 ${f.cat === c.id ? t.chipOn : t.chip}`}
              onClick={() => onChange({ ...f, cat: f.cat === c.id ? '' : c.id, size: [] })}
            >
              {c.label} · {counts[c.id]}
            </button>
          ))}
        </div>
      </Group>

      {f.cat && (
        <Group title={sizeTitle} tone={tone}>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(56px,1fr))] gap-2">
            {sizeScale(f.cat, section).map((x) => (
              <button
                key={x}
                type="button"
                aria-pressed={f.size.includes(x)}
                className={`min-h-11 rounded-xl border px-2 text-[13px] font-bold transition-colors duration-150 ${f.size.includes(x) ? t.chipOn : t.chip}`}
                onClick={() => onChange({ ...f, size: toggle(f.size, x) })}
              >
                {x}
              </button>
            ))}
          </div>
        </Group>
      )}

      <Group title="Disponibilidad" tone={tone}>
        <div className="flex flex-col">
          {MODES.map((m) => {
            const on = f.mode.includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                role="checkbox"
                aria-checked={on}
                className="flex min-h-11 items-center gap-3 text-left"
                onClick={() => onChange({ ...f, mode: toggle(f.mode, m.id) })}
              >
                <span className={`grid size-[22px] shrink-0 place-items-center rounded-md transition-colors duration-150 ${on ? t.boxOn : t.box}`} aria-hidden="true">
                  {on && <Icon name="check" size={14} strokeWidth={3.2} />}
                </span>
                <span className={`text-sm ${on ? 'font-bold' : 'font-normal'} ${t.label}`}>{m.label}</span>
              </button>
            );
          })}
        </div>
      </Group>
    </div>
  );
}

function EmptyState({ q, onClear }: { q: string; onClear: () => void }) {
  const href = `/encargos/${q ? `?modelo=${encodeURIComponent(q)}` : ''}`;
  return (
    <div className="mt-6 cat-empty rounded-3xl border border-dashed px-6 py-14 text-center">
      <p className="cat-empty-title font-display text-5xl md:text-6xl">Nada por aquí, parce…</p>
      <p className="cat-muted mx-auto mt-3 max-w-md">
        No encontramos productos con esos filtros. ¿Buscas algo que no está? <strong className="cat-strong">Te lo conseguimos.</strong>
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <a href={href} className="btn cat-btn-main">
          ¿Te lo conseguimos? <Icon name="arrow" size={18} />
        </a>
        <button type="button" className="btn cat-btn-ghost" onClick={onClear}>
          Limpiar filtros
        </button>
      </div>
    </div>
  );
}
