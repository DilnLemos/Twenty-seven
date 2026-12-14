import { useState } from 'react';
import type { Mode, Product, Section } from '../data/types';
import Icon from './Icon';
import ProductCard from './ProductCard';

const TABS: { id: Section; label: string }[] = [
  { id: 'hombre', label: 'Hombre' },
  { id: 'mujer', label: 'Mujer' },
  { id: 'ninos', label: 'Niños' },
];
const MODES: { id: Mode | 'todo'; label: string }[] = [
  { id: 'todo', label: 'Todo' },
  { id: 'disponible', label: 'Entrega inmediata' },
  { id: 'pedido', label: 'Bajo pedido' },
];

/** «Nuestros productos» del Inicio: pestañas por sección, filtro por modalidad y tarjetas con «+». */
export default function ProductShowcase({ products }: { products: Product[] }) {
  const firstWithStock = TABS.find((t) => products.some((p) => p.section === t.id))?.id ?? 'hombre';
  const [section, setSection] = useState<Section>(firstWithStock);
  const [mode, setMode] = useState<Mode | 'todo'>('todo');

  const inSection = products.filter((p) => p.section === section);
  const shown = inSection.filter((p) => mode === 'todo' || p.mode === mode).slice(0, 8);
  const sectionLabel = TABS.find((t) => t.id === section)?.label ?? '';

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 md:px-10 xl:px-[120px]">
      <header className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="mb-3 inline-flex rounded-full border border-lime/40 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-lime xl:hidden">Lo nuevo</p>
          <h2 id="productos-title" className="font-display text-[44px] uppercase sm:text-6xl lg:text-[72px]">
            <span className="block text-white">Nuestros</span>
            <span className="block text-lime">productos</span>
          </h2>
          <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-mute xl:hidden">Lo último que llegó a la tienda. Filtra por sección y por disponibilidad.</p>
        </div>

        <div className="-mx-5 flex flex-col gap-2.5 overflow-x-auto px-5 pb-1 md:-mx-10 md:px-10 xl:mx-0 xl:flex-row xl:items-center xl:overflow-visible xl:px-0 xl:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div role="group" aria-label="Sección" className="flex w-max shrink-0 gap-0.5 rounded-full border border-[#262626] bg-[#161616] p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={section === t.id}
                onClick={() => setSection(t.id)}
                className={`min-h-11 rounded-full px-5 text-sm transition-colors duration-200 ${section === t.id ? 'bg-white font-extrabold text-ink' : 'font-bold text-[#d4d4d4] hover:text-white'}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Disponibilidad" className="flex w-max shrink-0 gap-2.5">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={mode === m.id}
                onClick={() => setMode(m.id)}
                className={`min-h-11 whitespace-nowrap rounded-full border-[1.5px] px-[18px] text-sm font-semibold transition-colors duration-200 ${
                  mode === m.id ? 'border-lime text-lime' : 'border-[#333] text-[#d4d4d4] hover:border-lime/60'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="mt-10 lg:mt-14">
        <p role="status" className="sr-only">{shown.length} {shown.length === 1 ? 'producto' : 'productos'} en {sectionLabel}</p>
        {shown.length > 0 ? (
          <ul className="cards-grid" aria-label={`Productos de ${sectionLabel}`}>
            {shown.map((p) => (
              <li key={p.slug}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-3xl border border-[#232323] bg-[#141414] px-6 py-12 text-center text-mute">
            {inSection.length === 0 ? `Pronto llegan productos para ${sectionLabel.toLowerCase()}.` : 'No hay productos con esa disponibilidad ahora mismo.'}{' '}
            <a href={`/catalogo/${section}/`} className="font-bold text-lime underline underline-offset-4">
              Ver el catálogo de {sectionLabel.toLowerCase()}
            </a>
          </p>
        )}
      </div>

      <div className="mt-12 flex justify-center">
        <a href={`/catalogo/${section}/`} className="btn border-[1.5px] border-lime px-7 text-lime hover:bg-lime hover:text-ink">
          Ver todo el catálogo
          <Icon name="arrow" size={18} className="sm:hidden" />
        </a>
      </div>
    </div>
  );
}
