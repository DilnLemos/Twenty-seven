/**
 * Admin de DEMOSTRACIÓN (sin backend). Guarda en localStorage de este navegador.
 * 1) Subir producto en menos de un minuto (aparece en el catálogo).
 * 2) Clics a WhatsApp por producto (datos de prueba + clics locales).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { demoClicks } from '../data/admin-demo';
import { brands, CATEGORIES, COLORS, products, SIZES } from '../data/products';
import type { ArtKind, Category, Mode, Product } from '../data/types';
import { formatCOP } from '../lib/format';
import { useLocalStore } from '../lib/store';
import { adminProductsStore, clicksStore } from '../lib/stores';
import { productPath } from '../lib/whatsapp';
import Icon from './Icon';
import ProductArt from './ProductArt';

const KINDS: Record<Category, { id: ArtKind; label: string }[]> = {
  calzado: [
    { id: 'tenis', label: 'Tenis bajo' },
    { id: 'tenis-alto', label: 'Tenis alto / botín' },
    { id: 'running', label: 'Running' },
    { id: 'guayo', label: 'Guayos' },
    { id: 'chancla', label: 'Chancla' },
  ],
  gorras: [
    { id: 'gorra', label: 'Gorra' },
    { id: 'bucket', label: 'Bucket' },
  ],
  ropa: [
    { id: 'camiseta', label: 'Camiseta' },
    { id: 'buzo', label: 'Buzo' },
    { id: 'jogger', label: 'Jogger' },
  ],
  accesorios: [
    { id: 'gafas', label: 'Gafas' },
    { id: 'morral', label: 'Morral' },
    { id: 'medias', label: 'Medias' },
    { id: 'canguro', label: 'Canguro' },
  ],
};

const familySizes = (c: Category): string[] => (c === 'calzado' ? [...SIZES.calzado] : c === 'ropa' ? [...SIZES.ropa] : [...SIZES.unica]);

/** Reduce la foto para que quepa en localStorage (máx. 720 px, JPEG). */
function resizeImage(file: File, max = 720): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * k);
      canvas.height = Math.round(img.height * k);
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('No se pudo leer la imagen'));
    };
    img.src = url;
  });
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const fmtTime = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

interface Form {
  name: string;
  category: Category;
  kind: ArtKind;
  brand: string;
  newBrand: string;
  price: string;
  ask: boolean;
  sizes: string[];
  mode: Mode;
  color: keyof typeof COLORS;
}

const INITIAL: Form = {
  name: '',
  category: 'calzado',
  kind: 'tenis',
  brand: brands[0],
  newBrand: '',
  price: '',
  ask: false,
  sizes: [...SIZES.calzado],
  mode: 'disponible',
  color: 'negro',
};

export default function AdminPanel() {
  const local = useLocalStore(adminProductsStore);
  const localClicks = useLocalStore(clicksStore);
  const [f, setF] = useState<Form>(INITIAL);
  const [photo, setPhoto] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [done, setDone] = useState<{ product: Product; ms: number } | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!startedAt) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [startedAt]);

  const touch = () => {
    if (!startedAt) {
      setStartedAt(Date.now());
      setNow(Date.now());
    }
    setDone(null);
  };
  const upd = (patch: Partial<Form>) => {
    touch();
    setF((prev) => ({ ...prev, ...patch }));
  };

  const setCategory = (c: Category) => upd({ category: c, kind: KINDS[c][0].id, sizes: familySizes(c) });

  const save = (e: { preventDefault(): void }) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.name.trim().length < 3) er.name = 'Ponle un nombre (mín. 3 letras).';
    const brand = f.brand === '__otra' ? f.newBrand.trim() : f.brand;
    if (!brand) er.brand = 'Escribe la marca.';
    const price = Number(f.price);
    if (!f.ask && (!price || price < 1000)) er.price = 'Escribe el precio o marca "A consultar".';
    if (!f.sizes.length) er.sizes = 'Elige al menos una talla.';
    setErrors(er);
    if (Object.keys(er).length) return;

    const product: Product = {
      slug: `local-${slugify(f.name)}-${Date.now().toString(36)}`,
      name: f.name.trim(),
      category: f.category,
      kind: f.kind,
      brand,
      price: f.ask ? null : price,
      priceFrom: f.mode === 'pedido',
      mode: f.mode,
      sizes: f.mode === 'pedido' ? familySizes(f.category) : f.sizes,
      colors: [COLORS[f.color]],
      addedAt: new Date().toISOString().slice(0, 10),
      description: 'Producto subido desde el admin de demostración.',
      highlights: ['Nuevo', 'Calidad', 'Comodidad'],
      image: photo ?? undefined,
      local: true,
    };
    try {
      adminProductsStore.set((prev) => [product, ...prev]);
      setSaveError(null);
    } catch {
      setSaveError('El navegador no tiene más espacio. Borra productos de prueba o usa una foto más liviana.');
      return;
    }
    setDone({ product, ms: startedAt ? Date.now() - startedAt : 0 });
    setStartedAt(null);
    setF({ ...INITIAL, brand: f.brand === '__otra' ? brands[0] : f.brand });
    setPhoto(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const all = useMemo(() => [...local, ...products], [local]);
  const rows = useMemo(() => {
    const map = new Map<string, { clicks: number; requests: number }>();
    for (const d of demoClicks) map.set(d.slug, { clicks: d.clicks, requests: d.requests });
    for (const [slug, n] of Object.entries(localClicks)) {
      const r = map.get(slug) ?? { clicks: 0, requests: 0 };
      map.set(slug, { ...r, clicks: r.clicks + n });
    }
    return [...map.entries()]
      .map(([slug, r]) => ({ slug, ...r, product: all.find((p) => p.slug === slug) }))
      .filter((r) => r.product)
      .sort((a, b) => b.clicks - a.clicks);
  }, [localClicks, all]);
  const maxClicks = Math.max(1, ...rows.map((r) => r.clicks));
  const totalClicks = rows.reduce((n, r) => n + r.clicks, 0);
  const totalReq = rows.reduce((n, r) => n + r.requests, 0);
  const localTotal = Object.values(localClicks).reduce((n, v) => n + v, 0);
  const elapsed = startedAt ? now - startedAt : 0;

  return (
    <div className="space-y-12">
      {/* ---------- SUBIR PRODUCTO ---------- */}
      <section aria-labelledby="up-title" className="rounded-3xl bg-graphite p-5 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="up-title" className="font-display text-4xl md:text-5xl">
              Sube un producto en <span className="text-lime">menos de un minuto</span>
            </h2>
            <p className="mt-1 text-sm text-mute">Desde el celular, en la tienda. Lo que guardes aparece de una en el catálogo (solo en este navegador).</p>
          </div>
          <div
            className={`font-display rounded-2xl px-4 py-2 text-3xl tabular-nums ${elapsed > 60000 ? 'bg-danger/20 text-danger' : 'bg-ink text-lime'}`}
            aria-live="off"
            title="Cronómetro desde que empiezas a llenar"
          >
            <span className="sr-only">Tiempo: </span>
            {fmtTime(elapsed)}
          </div>
        </div>

        {done && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-lime p-4 text-ink" role="status">
            <p className="font-bold">
              ¡Listo en {fmtTime(done.ms)}! “{done.product.name}” ya está en el catálogo.
            </p>
            <div className="flex gap-2">
              <a href={productPath(done.product)} className="btn btn-dark min-h-11 text-xs">
                Ver ficha
              </a>
              <a href="/catalogo/" className="btn min-h-11 bg-ink/10 text-xs">
                Ver catálogo
              </a>
            </div>
          </div>
        )}
        {saveError && (
          <p className="error mt-4" role="alert">
            {saveError}
          </p>
        )}

        <form onSubmit={save} noValidate className="mt-6 grid gap-5 md:grid-cols-[220px_1fr]">
          {/* Foto */}
          <div>
            <span className="label">Foto</span>
            <label className="relative flex aspect-[4/5] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed border-line bg-ink text-center text-sm text-mute transition-colors duration-200 hover:border-lime focus-within:border-lime">
              {photo ? (
                <img src={photo} alt="Vista previa de la foto del producto" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <>
                  <ProductArt
                    product={{ slug: 'preview', name: f.name || 'Producto', kind: f.kind, brand: f.brand === '__otra' ? f.newBrand || 'Marca' : f.brand, colors: [COLORS[f.color]], mode: f.mode, category: f.category }}
                    className="absolute inset-0 h-full w-full opacity-40"
                    alt=""
                  />
                  <span className="relative flex flex-col items-center gap-1 rounded-xl bg-ink/80 px-3 py-2 font-bold text-bone">
                    <Icon name="upload" /> Tomar o subir foto
                  </span>
                </>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                onChange={async (e) => {
                  touch();
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    setPhoto(await resizeImage(file));
                  } catch {
                    setErrors((p) => ({ ...p, photo: 'No se pudo leer esa imagen.' }));
                  }
                }}
              />
            </label>
            <p className="hint">{photo ? 'Toca para cambiarla.' : 'Opcional: sin foto se usa la ilustración.'}</p>
            {errors.photo && <p className="error">{errors.photo}</p>}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="ad-name" className="label">
                Nombre *
              </label>
              <input
                id="ad-name"
                className="field"
                value={f.name}
                placeholder="Ej: Tenis Retro Blanco"
                aria-invalid={errors.name ? true : undefined}
                onChange={(e) => upd({ name: e.target.value })}
              />
              {errors.name && <p className="error">{errors.name}</p>}
            </div>

            <fieldset className="sm:col-span-2">
              <legend className="label">Categoría *</legend>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Categoría">
                {CATEGORIES.map((c) => (
                  <button key={c.id} type="button" role="radio" aria-checked={f.category === c.id} className="chip" onClick={() => setCategory(c.id)}>
                    {c.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="ad-kind" className="label">
                Tipo
              </label>
              <select id="ad-kind" className="field" value={f.kind} onChange={(e) => upd({ kind: e.target.value as ArtKind })}>
                {KINDS[f.category].map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ad-brand" className="label">
                Marca *
              </label>
              <select id="ad-brand" className="field" value={f.brand} onChange={(e) => upd({ brand: e.target.value })}>
                {brands.map((b) => (
                  <option key={b}>{b}</option>
                ))}
                <option value="__otra">Otra…</option>
              </select>
              {f.brand === '__otra' && (
                <>
                  <label htmlFor="ad-newbrand" className="sr-only">
                    Nombre de la nueva marca
                  </label>
                  <input
                    id="ad-newbrand"
                    className="field mt-2"
                    placeholder="Nombre de la marca"
                    value={f.newBrand}
                    aria-invalid={errors.brand ? true : undefined}
                    onChange={(e) => upd({ newBrand: e.target.value })}
                  />
                </>
              )}
              {errors.brand && <p className="error">{errors.brand}</p>}
            </div>

            <div>
              <label htmlFor="ad-price" className="label">
                Precio *
              </label>
              <input
                id="ad-price"
                className="field"
                inputMode="numeric"
                placeholder="$"
                disabled={f.ask}
                value={f.price && !f.ask ? formatCOP(Number(f.price)) : ''}
                aria-invalid={errors.price ? true : undefined}
                onChange={(e) => upd({ price: e.target.value.replace(/\D/g, '').slice(0, 8) })}
              />
              <label className="mt-2 flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" className="h-5 w-5 accent-[var(--color-lime)]" checked={f.ask} onChange={(e) => upd({ ask: e.target.checked })} />
                A consultar
              </label>
              {errors.price && <p className="error">{errors.price}</p>}
            </div>

            <div>
              <label htmlFor="ad-color" className="label">
                Color
              </label>
              <div className="flex items-center gap-2">
                <span className="h-12 w-12 shrink-0 rounded-[10px] border border-line" style={{ background: COLORS[f.color].hex }} aria-hidden="true" />
                <select id="ad-color" className="field" value={f.color} onChange={(e) => upd({ color: e.target.value as keyof typeof COLORS })}>
                  {Object.entries(COLORS).map(([k, c]) => (
                    <option key={k} value={k}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <fieldset className="sm:col-span-2">
              <legend className="label">Modalidad *</legend>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Modalidad">
                <button type="button" role="radio" aria-checked={f.mode === 'disponible'} className="chip" onClick={() => upd({ mode: 'disponible' })}>
                  <Icon name="zap" size={14} /> Disponible
                </button>
                <button type="button" role="radio" aria-checked={f.mode === 'pedido'} className="chip" onClick={() => upd({ mode: 'pedido' })}>
                  <Icon name="clock" size={14} /> Bajo pedido
                </button>
              </div>
            </fieldset>

            {f.mode === 'disponible' && (
              <fieldset className="sm:col-span-2">
                <legend className="label flex w-full items-center justify-between">
                  Tallas en tienda *
                  <button type="button" className="text-xs font-bold text-lime underline" onClick={() => upd({ sizes: familySizes(f.category) })}>
                    Todas
                  </button>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {familySizes(f.category).map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={f.sizes.includes(s)}
                      className="chip min-h-11 min-w-11 justify-center px-3"
                      onClick={() => upd({ sizes: f.sizes.includes(s) ? f.sizes.filter((x) => x !== s) : [...f.sizes, s] })}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                {errors.sizes && <p className="error">{errors.sizes}</p>}
              </fieldset>
            )}

            <button type="submit" className="btn btn-lime sm:col-span-2">
              <Icon name="upload" /> Publicar en el catálogo
            </button>
          </div>
        </form>

        {local.length > 0 && (
          <div className="mt-8 border-t border-line pt-6">
            <h3 className="font-bold">Subidos desde este navegador ({local.length})</h3>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {local.map((p) => (
                <li key={p.slug} className="flex items-center gap-3 rounded-2xl bg-ink p-3">
                  <div className="h-16 w-14 shrink-0 overflow-hidden rounded-lg">
                    <ProductArt product={p} className="h-full w-full" alt="" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <a href={productPath(p)} className="block truncate font-bold hover:text-lime">
                      {p.name}
                    </a>
                    <p className="text-xs text-mute">
                      {p.brand} · {p.price ? formatCOP(p.price) : 'A consultar'}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="tap grid place-items-center rounded-full bg-graphite-2 text-mute hover:text-danger"
                    aria-label={`Borrar ${p.name}`}
                    onClick={() => adminProductsStore.set((prev) => prev.filter((x) => x.slug !== p.slug))}
                  >
                    <Icon name="trash" size={18} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* ---------- MÉTRICAS ---------- */}
      <section aria-labelledby="clk-title">
        <h2 id="clk-title" className="font-display text-4xl md:text-5xl">
          Clics a WhatsApp <span className="text-lime">por producto</span>
        </h2>
        <p className="mt-1 text-sm text-mute">Así sabrás qué se mueve y qué conviene comprar o promover. Datos de prueba {localTotal > 0 && `+ ${localTotal} clic(s) reales en este navegador`}.</p>
        <dl className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-graphite p-4">
            <dt className="text-xs text-mute">Clics (30 días)</dt>
            <dd className="font-display text-4xl text-lime">{totalClicks}</dd>
          </div>
          <div className="rounded-2xl bg-graphite p-4">
            <dt className="text-xs text-mute">Pedidos confirmados</dt>
            <dd className="font-display text-4xl">{totalReq}</dd>
          </div>
          <div className="rounded-2xl bg-graphite p-4">
            <dt className="text-xs text-mute">Más pedido</dt>
            <dd className="mt-1 truncate font-bold">{rows[0]?.product?.name ?? '—'}</dd>
          </div>
        </dl>
        <div className="mt-4 overflow-x-auto rounded-2xl bg-graphite">
          <table className="w-full min-w-[520px] text-sm">
            <caption className="sr-only">Clics a WhatsApp y pedidos por producto (datos de prueba)</caption>
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wider text-mute">
                <th scope="col" className="px-4 py-3 font-bold">
                  Producto
                </th>
                <th scope="col" className="w-[40%] px-4 py-3 font-bold">
                  Clics
                </th>
                <th scope="col" className="px-4 py-3 text-right font-bold">
                  Pedidos
                </th>
                <th scope="col" className="px-4 py-3 text-right font-bold">
                  Conv.
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.slug} className="border-b border-line/60 last:border-0">
                  <td className="px-4 py-3">
                    <a href={productPath(r.product!)} className="font-semibold hover:text-lime">
                      {r.product!.name}
                    </a>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink">
                        <div className="h-full origin-left rounded-full bg-lime" style={{ transform: `scaleX(${r.clicks / maxClicks})` }} />
                      </div>
                      <span className="w-10 text-right font-bold tabular-nums">{r.clicks}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{r.requests}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-mute">{r.clicks ? Math.round((r.requests / r.clicks) * 100) : 0}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          type="button"
          className="mt-3 text-xs text-mute underline"
          onClick={() => {
            clicksStore.set({});
            adminProductsStore.set([]);
          }}
        >
          Reiniciar demo (borra productos subidos y clics locales)
        </button>
      </section>
    </div>
  );
}
