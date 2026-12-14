/** Lista del admin: buscar, filtrar por sección, cambiar la modalidad con un toque y dar de baja. */
import { useMemo, useState } from 'react';
import { CATEGORIES, SECTIONS, type Product, type Section } from '../data/types';
import { priceLabel } from '../lib/format';

const bodyOf = (p: Product, mode: Product['mode']) => ({
  name: p.name,
  price: p.price,
  priceFrom: mode === 'pedido' && !!p.priceFrom,
  mode,
  section: p.section,
  category: p.category,
  sizes: p.sizes,
  colors: p.colors,
  image: p.image,
});

export default function AdminList({ products }: { products: Product[] }) {
  const [query, setQuery] = useState('');
  const [section, setSection] = useState<Section | ''>('');
  const [confirming, setConfirming] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => (!section || p.section === section) && (!q || p.name.toLowerCase().includes(q)));
  }, [products, query, section]);

  const run = async (slug: string, req: () => Promise<Response>) => {
    setBusy(slug);
    setError('');
    try {
      const res = await req();
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error ?? 'No se pudo guardar. Inténtalo de nuevo.');
        return;
      }
      window.location.reload();
    } catch {
      setError('Sin conexión. Inténtalo de nuevo.');
    } finally {
      setBusy(null);
    }
  };

  const toggleMode = (p: Product) =>
    run(p.slug, () =>
      fetch(`/api/admin/productos/${p.slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyOf(p, p.mode === 'disponible' ? 'pedido' : 'disponible')),
      }),
    );

  const remove = (p: Product) => run(p.slug, () => fetch(`/api/admin/productos/${p.slug}`, { method: 'DELETE' }));

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-0 flex-[1_1_220px]">
          <label htmlFor="adm-search" className="sr-only">
            Buscar por nombre
          </label>
          <input id="adm-search" type="search" className="field" placeholder="Buscar por nombre" value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" />
        </div>
        <div role="group" aria-label="Sección" className="flex flex-wrap gap-2">
          <button type="button" className="chip" aria-pressed={!section} onClick={() => setSection('')}>
            Todas
          </button>
          {SECTIONS.map((s) => (
            <button key={s.id} type="button" className="chip" aria-pressed={section === s.id} onClick={() => setSection(section === s.id ? '' : s.id)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="error mt-3" role="alert">
          {error}
        </p>
      )}
      <p className="mt-4 text-sm text-mute" aria-live="polite">
        {shown.length} de {products.length} productos
      </p>

      <ul className="mt-3 space-y-2">
        {shown.map((p) => {
          const group = `${SECTIONS.find((s) => s.id === p.section)?.label} · ${CATEGORIES.find((c) => c.id === p.category)?.label}`;
          return (
            <li key={p.slug} className="flex flex-wrap items-center gap-3 rounded-2xl bg-graphite-2 p-3">
              <img src={p.image} alt="" width={56} height={56} className="h-14 w-14 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-[1_1_160px]">
                <p className="truncate font-bold">{p.name}</p>
                <p className="text-xs text-mute">
                  {group} · {priceLabel(p)}
                </p>
              </div>
              <button type="button" className="chip" disabled={busy === p.slug} onClick={() => toggleMode(p)} aria-label={`Cambiar modalidad de ${p.name}. Ahora: ${p.mode === 'disponible' ? 'Disponible' : 'Bajo pedido'}`}>
                {p.mode === 'disponible' ? 'Disponible' : 'Bajo pedido'}
              </button>
              <a href={`/admin/producto/${p.slug}/`} className="btn btn-ghost min-h-11 text-sm">
                Editar
              </a>
              {confirming === p.slug ? (
                <span className="flex items-center gap-2" role="group" aria-label={`Confirmar eliminar ${p.name}`}>
                  <button type="button" className="btn btn-lime min-h-11 text-sm" disabled={busy === p.slug} onClick={() => remove(p)}>
                    Sí, eliminar
                  </button>
                  <button type="button" className="btn btn-ghost min-h-11 text-sm" onClick={() => setConfirming(null)}>
                    No
                  </button>
                </span>
              ) : (
                <button type="button" className="btn btn-ghost min-h-11 text-sm" onClick={() => setConfirming(p.slug)}>
                  Eliminar
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
