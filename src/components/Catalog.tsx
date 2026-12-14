/**
 * Catálogo de una sección con filtros. Los filtros viven en la URL (compartible):
 * /catalogo/hombre/?modalidad=disponible&min=70000&orden=precio-asc
 */
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CATEGORIES, COLORS, colorLabel, SECTIONS, sizeScale, type Category, type Mode, type Product, type Section } from '../data/types';
import {
  activeFilterCount,
  applyFilters,
  EMPTY_FILTERS,
  filtersToParams,
  parseFilters,
  toggle,
  PRICE_PRESETS,
  type Filters,
  type Sort,
} from '../lib/catalog';
import { formatCOP } from '../lib/format';
import Icon from './Icon';
import ProductCard from './ProductCard';

gsap.registerPlugin(Flip);

const SORTS: { id: Sort; label: string }[] = [
  { id: 'novedades', label: 'Novedades' },
  { id: 'precio-asc', label: 'Precio: menor a mayor' },
  { id: 'precio-desc', label: 'Precio: mayor a menor' },
];

const PAGE = 9;

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Catalog({ products: all, section }: { products: Product[]; section: Section }) {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [draft, setDraft] = useState<Filters>(EMPTY_FILTERS);
  const [query, setQuery] = useState('');
  const grid = useRef<HTMLUListElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const firstPaint = useRef(true);

  const results = useMemo(() => applyFilters(all, filters), [all, filters]);
  const [visible, setVisible] = useState(PAGE);
  const shown = results.slice(0, visible);
  const catCounts = useMemo(() => {
    const base = { ...filters, cat: '' as const, size: [] };
    const rest = applyFilters(all, base);
    return Object.fromEntries(CATEGORIES.map((c) => [c.id, rest.filter((p) => p.category === c.id).length])) as Record<Category, number>;
  }, [all, filters]);
  const draftCount = useMemo(() => applyFilters(all, draft).length, [all, draft]);
  const active = activeFilterCount(filters);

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
      if (!reduced()) gsap.from(items.slice(0, 12), { opacity: 0, y: 30, scale: 0.96, duration: 0.6, ease: 'expo.out', stagger: 0.04 });
      return;
    }
    const state = flipState.current;
    flipState.current = null;
    if (!state || reduced()) return;
    Flip.from(state, {
      targets: items,
      duration: 0.5,
      ease: 'power3.inOut',
      stagger: 0.012,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'expo.out' }),
    });
  }, [results]);

  const update = (next: Filters) => {
    if (grid.current && !reduced()) flipState.current = Flip.getState(grid.current.children);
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

  const chips: { label: string; remove: () => void }[] = [
    ...(filters.q ? [{ label: `“${filters.q}”`, remove: () => (setQuery(''), update({ ...filters, q: '' })) }] : []),
    ...(filters.cat ? [{ label: CATEGORIES.find((c) => c.id === filters.cat)?.label ?? filters.cat, remove: () => update({ ...filters, cat: '', size: [] }) }] : []),
    ...filters.size.map((x) => ({ label: `Talla ${x}`, remove: () => update({ ...filters, size: toggle(filters.size, x) }) })),
    ...filters.color.map((c) => ({ label: colorLabel(c), remove: () => update({ ...filters, color: toggle(filters.color, c) }) })),
    ...(filters.mode ? [{ label: filters.mode === 'disponible' ? 'Disponible' : 'Bajo pedido', remove: () => update({ ...filters, mode: '' }) }] : []),
    ...(filters.min != null || filters.max != null ? [{ label: priceRangeLabel(filters), remove: () => update({ ...filters, min: null, max: null }) }] : []),
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 md:px-6">
      {/* Secciones */}
      <nav className="flex flex-wrap gap-2" aria-label="Secciones del catálogo">
        {SECTIONS.map((x) => (
          <a key={x.id} href={`/catalogo/${x.id}/`} className="chip whitespace-nowrap" aria-current={x.id === section ? 'page' : undefined} aria-pressed={x.id === section}>
            {x.label}
          </a>
        ))}
      </nav>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Categorías">
        <button type="button" className="chip whitespace-nowrap" aria-pressed={!filters.cat} onClick={() => update({ ...filters, cat: '', size: [] })}>
          Todo <span className="text-mute">{Object.values(catCounts).reduce((a, b) => a + b, 0)}</span>
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            className="chip whitespace-nowrap"
            aria-pressed={filters.cat === c.id}
            onClick={() => update({ ...filters, cat: filters.cat === c.id ? '' : c.id, size: [] })}
          >
            {c.label} <span className="text-mute">{catCounts[c.id]}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Filtros escritorio */}
        <aside className="hidden lg:block" aria-label="Filtros">
          <div className="sticky top-[calc(var(--header-h)+20px)] max-h-[calc(100dvh-var(--header-h)-40px)] overflow-y-auto pb-6 pr-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-3xl">Filtros</h2>
              {active > 0 && (
                <button type="button" onClick={clearAll} className="text-sm font-bold text-lime underline underline-offset-4">
                  Limpiar filtros
                </button>
              )}
            </div>
            <FilterPanel f={filters} onChange={update} section={section} idPrefix="d" />
          </div>
        </aside>

        <div>
          {/* Barra de herramientas */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-0 flex-[1_1_220px]">
              <label htmlFor="cat-search" className="sr-only">
                Buscar productos
              </label>
              <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mute" />
              <input
                id="cat-search"
                type="search"
                className="field pl-11"
                placeholder="Busca por nombre"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoComplete="off"
                enterKeyHint="search"
              />
            </div>
            <button type="button" className="btn btn-ghost min-h-12 lg:hidden" onClick={openSheet} aria-haspopup="dialog">
              <Icon name="sliders" /> Filtros
              {active > 0 && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-lime px-1 text-xs text-ink">{active}</span>}
            </button>
            <label htmlFor="cat-sort" className="sr-only">
              Ordenar por
            </label>
            <select
              id="cat-sort"
              className="field w-auto flex-none"
              value={filters.sort}
              onChange={(e) => update({ ...filters, sort: e.target.value as Sort })}
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {/* Chips activos + contador */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <p className="mr-1 text-sm text-mute" aria-live="polite" aria-atomic="true">
              <strong className="text-bone">{shown.length}</strong> de {results.length} {results.length === 1 ? 'producto' : 'productos'}
            </p>
            {chips.map((c) => (
              <button key={c.label} type="button" onClick={c.remove} className="chip is-on min-h-9 py-1 text-xs" aria-label={`Quitar filtro ${c.label}`}>
                {c.label} <Icon name="x" size={14} strokeWidth={2.6} />
              </button>
            ))}
            {chips.length > 0 && (
              <button type="button" onClick={clearAll} className="tap px-2 text-sm font-bold text-lime underline underline-offset-4">
                Limpiar filtros
              </button>
            )}
          </div>

          {results.length === 0 ? (
            <EmptyState q={filters.q} onClear={clearAll} />
          ) : (
            <ul ref={grid} className="mt-5 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 xl:grid-cols-4 md:gap-x-5">
              {shown.map((p) => (
                <li key={p.slug} data-flip-id={p.slug}>
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          )}
          {results.length > visible && (
            <div className="mt-8 text-center">
              <button type="button" className="btn btn-ghost" onClick={() => setVisible((v) => v + PAGE)}>
                Cargar más productos
              </button>
            </div>
          )}

          <EncargoBanner />
        </div>
      </div>

      {/* Bottom sheet de filtros (móvil) */}
      <dialog
        ref={sheet}
        className="sheet sheet--bottom lg:hidden"
        aria-labelledby="sheet-title"
        onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}
      >
        <div className="flex max-h-[88dvh] flex-col">
          <div className="mx-auto mt-2.5 h-1.5 w-12 rounded-full bg-line" aria-hidden="true" />
          <div className="flex items-center justify-between px-5 pb-2 pt-3">
            <h2 id="sheet-title" className="font-display text-3xl">
              Filtros
            </h2>
            <button type="button" className="tap grid place-items-center rounded-full bg-graphite-2" onClick={() => sheet.current?.close()} aria-label="Cerrar filtros">
              <Icon name="x" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 pb-4">
            <FilterPanel f={draft} onChange={setDraft} section={section} idPrefix="m" />
          </div>
          <div className="grid grid-cols-[auto_1fr] gap-3 border-t border-line px-5 pb-[calc(14px+env(safe-area-inset-bottom))] pt-3">
            <button type="button" className="btn btn-ghost" onClick={() => setDraft({ ...EMPTY_FILTERS, sort: draft.sort, q: draft.q })}>
              Limpiar
            </button>
            <button
              type="button"
              className="btn btn-lime"
              onClick={() => {
                update(draft);
                sheet.current?.close();
              }}
            >
              Ver {draftCount} {draftCount === 1 ? 'resultado' : 'resultados'}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

function priceRangeLabel(f: Filters): string {
  if (f.min != null && f.max != null) return `${formatCOP(f.min)} – ${formatCOP(f.max)}`;
  if (f.min != null) return `Desde ${formatCOP(f.min)}`;
  return `Hasta ${formatCOP(f.max ?? 0)}`;
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-line py-4 first:border-t-0 first:pt-0">
      <legend className="float-left mb-3 w-full text-xs font-black uppercase tracking-[0.16em] text-mute">{title}</legend>
      <div className="clear-left flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function FilterPanel({ f, onChange, section, idPrefix }: { f: Filters; onChange: (f: Filters) => void; section: Section; idPrefix: string }) {
  const modes: { id: Mode | ''; label: string }[] = [
    { id: '', label: 'Todas' },
    { id: 'disponible', label: 'Disponible' },
    { id: 'pedido', label: 'Bajo pedido' },
  ];

  return (
    <div>
      {f.cat && (
        <Group title={f.cat === 'gorras' ? 'Talla de gorra' : f.cat === 'ropa' ? 'Talla de ropa' : 'Talla de zapatos'}>
          {sizeScale(f.cat, section).map((x) => (
            <button
              key={x}
              type="button"
              className="chip min-h-11 min-w-11 justify-center px-3"
              aria-pressed={f.size.includes(x)}
              onClick={() => onChange({ ...f, size: toggle(f.size, x) })}
            >
              {x}
            </button>
          ))}
        </Group>
      )}
      <Group title="Disponibilidad">
        {modes.map((m) => (
          <button key={m.label} type="button" className="chip" aria-pressed={f.mode === m.id} onClick={() => onChange({ ...f, mode: m.id })}>
            {m.id === 'pedido' && <Icon name="clock" size={14} />}
            {m.id === 'disponible' && <Icon name="zap" size={14} />}
            {m.label}
          </button>
        ))}
      </Group>
      <Group title="Precio">
        {PRICE_PRESETS.map((p) => {
          const on = f.min === p.min && f.max === p.max;
          return (
            <button key={p.label} type="button" className="chip" aria-pressed={on} onClick={() => onChange({ ...f, min: on ? null : p.min, max: on ? null : p.max })}>
              {p.label}
            </button>
          );
        })}
        <div className="mt-1 grid w-full grid-cols-2 gap-2">
          <div>
            <label className="label text-xs font-semibold text-mute" htmlFor={`${idPrefix}-min`}>
              Mínimo
            </label>
            <input
              id={`${idPrefix}-min`}
              className="field"
              inputMode="numeric"
              placeholder="$0"
              value={f.min != null ? formatCOP(f.min) : ''}
              onChange={(e) => {
                const n = Number(e.target.value.replace(/\D/g, ''));
                onChange({ ...f, min: n > 0 ? n : null });
              }}
            />
          </div>
          <div>
            <label className="label text-xs font-semibold text-mute" htmlFor={`${idPrefix}-max`}>
              Máximo
            </label>
            <input
              id={`${idPrefix}-max`}
              className="field"
              inputMode="numeric"
              placeholder="Sin tope"
              value={f.max != null ? formatCOP(f.max) : ''}
              onChange={(e) => {
                const n = Number(e.target.value.replace(/\D/g, ''));
                onChange({ ...f, max: n > 0 ? n : null });
              }}
            />
          </div>
        </div>
      </Group>
      <Group title="Color">
        {COLORS.map((c) => (
          <button key={c.id} type="button" className="chip" aria-pressed={f.color.includes(c.id)} onClick={() => onChange({ ...f, color: toggle(f.color, c.id) })}>
            <span className="h-3.5 w-3.5 rounded-full border border-white/20" style={{ background: c.hex }} aria-hidden="true" />
            {c.label}
          </button>
        ))}
      </Group>
    </div>
  );
}

function EmptyState({ q, onClear }: { q: string; onClear: () => void }) {
  const href = `/encargos/${q ? `?modelo=${encodeURIComponent(q)}` : ''}`;
  return (
    <div className="mt-8 rounded-3xl border border-dashed border-line px-6 py-14 text-center">
      <p className="font-display text-5xl text-lime md:text-6xl">Nada por aquí, parce…</p>
      <p className="mx-auto mt-3 max-w-md text-mute">
        No encontramos productos con esos filtros. ¿Buscas algo que no está? <strong className="text-bone">Te lo conseguimos.</strong>
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <a href={href} className="btn btn-lime">
          ¿Te lo conseguimos? <Icon name="arrow" size={18} />
        </a>
        <button type="button" className="btn btn-ghost" onClick={onClear}>
          Limpiar filtros
        </button>
      </div>
    </div>
  );
}

function EncargoBanner() {
  return (
    <a
      href="/encargos/"
      className="group mt-12 flex flex-col items-start gap-3 rounded-3xl bg-graphite-2 p-6 shadow-[inset_0_0_0_1px_var(--color-line)] transition-[box-shadow] duration-200 hover:shadow-[inset_0_0_0_2px_var(--color-lime)] md:flex-row md:items-center md:justify-between md:p-8"
    >
      <div>
        <p className="font-display text-4xl md:text-5xl">
          ¿No la encuentras? <span className="text-lime">Nosotros te la conseguimos</span>
        </p>
        <p className="mt-2 text-mute">Originales bajo pedido · entrega aproximada en 3 días hábiles.</p>
      </div>
      <span className="btn btn-lime shrink-0">
        Hacer un encargo <Icon name="arrow" size={18} />
      </span>
    </a>
  );
}

