/** Crear o editar un producto: foto, nombre, precio, modalidad, sección, categoría, tallas y colores. */
import { useMemo, useState } from 'react';
import { CATEGORIES, COLORS, SECTIONS, sizeScale, type Category, type Mode, type Product, type Section } from '../data/types';
import { formatCOP } from '../lib/format';
import ProductCard from './ProductCard';

const MAX_SIDE = 1200;

/** Recorta al centro en cuadrado y comprime a WebP antes de subir. */
async function squareWebp(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const side = Math.min(bmp.width, bmp.height);
  const out = Math.min(side, MAX_SIDE);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = out;
  canvas.getContext('2d')!.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, out, out);
  bmp.close();
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No se pudo procesar la foto'))), 'image/webp', 0.82));
}

export default function ProductForm({ initial }: { initial?: Product }) {
  const [name, setName] = useState(initial?.name ?? '');
  const [price, setPrice] = useState(initial ? String(initial.price) : '');
  const [mode, setMode] = useState<Mode>(initial?.mode ?? 'disponible');
  const [priceFrom, setPriceFrom] = useState(!!initial?.priceFrom);
  const [section, setSection] = useState<Section | ''>(initial?.section ?? '');
  const [category, setCategory] = useState<Category | ''>(initial?.category ?? '');
  const [sizes, setSizes] = useState<string[]>(initial?.sizes ?? []);
  const [colors, setColors] = useState<string[]>(initial?.colors ?? []);
  const [image, setImage] = useState(initial?.image ?? '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const scale = useMemo(() => (category && section ? sizeScale(category, section) : []), [category, section]);
  const priceNum = Number(price.replace(/\D/g, ''));

  const changeScale = (nextCat: Category | '', nextSec: Section | '') => {
    const next = nextCat && nextSec ? sizeScale(nextCat, nextSec) : [];
    setSizes((prev) => prev.filter((s) => next.includes(s)));
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const blob = await squareWebp(file);
      const form = new FormData();
      form.append('foto', blob, 'foto.webp');
      const res = await fetch('/api/admin/fotos', { method: 'POST', body: form });
      const data = (await res.json()) as { path?: string; error?: string };
      if (!res.ok || !data.path) throw new Error(data.error ?? 'No se pudo subir la foto');
      setImage(data.path);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo subir la foto');
    } finally {
      setUploading(false);
    }
  };

  const save = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await fetch(initial ? `/api/admin/productos/${initial.slug}` : '/api/admin/productos', {
        method: initial ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, price: priceNum, priceFrom, mode, section, category, sizes, colors, image }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) throw new Error(data?.error ?? 'No se pudo guardar');
      window.location.assign('/admin/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar');
      setSaving(false);
    }
  };

  const preview: Product | null =
    name.trim() && priceNum > 0 && section && category && image
      ? { slug: initial?.slug ?? 'vista-previa', name, price: priceNum, priceFrom: mode === 'pedido' && priceFrom, mode, section, category, sizes, colors, image, addedAt: '' }
      : null;

  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  return (
    <form onSubmit={save} className="mt-8 grid gap-8 md:grid-cols-[1fr_280px]" noValidate>
      <div className="space-y-6">
        <div>
          <label className="label" htmlFor="pf-foto">
            Foto *
          </label>
          <input id="pf-foto" type="file" accept="image/jpeg,image/png,image/webp" className="field" onChange={(e) => upload(e.target.files?.[0])} />
          <p className="hint">Se recorta en cuadrado y se comprime sola. {uploading ? 'Subiendo…' : image ? 'Foto lista.' : ''}</p>
        </div>

        <div>
          <label className="label" htmlFor="pf-nombre">
            Nombre *
          </label>
          <input id="pf-nombre" className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Ej: Tenis urbano blanco" />
        </div>

        <div>
          <label className="label" htmlFor="pf-precio">
            Precio (COP) *
          </label>
          <input id="pf-precio" className="field" inputMode="numeric" value={priceNum ? formatCOP(priceNum) : ''} onChange={(e) => setPrice(e.target.value)} placeholder="$0" />
        </div>

        <fieldset>
          <legend className="label">Modalidad *</legend>
          <div className="flex flex-wrap gap-2" role="radiogroup">
            {(['disponible', 'pedido'] as const).map((m) => (
              <button key={m} type="button" role="radio" aria-checked={mode === m} className="chip" onClick={() => setMode(m)}>
                {m === 'disponible' ? 'Disponible' : 'Bajo pedido'}
              </button>
            ))}
          </div>
          {mode === 'pedido' && (
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={priceFrom} onChange={(e) => setPriceFrom(e.target.checked)} /> Mostrar el precio como «Desde»
            </label>
          )}
        </fieldset>

        <fieldset>
          <legend className="label">Sección *</legend>
          <div className="flex flex-wrap gap-2" role="radiogroup">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={section === s.id}
                className="chip"
                onClick={() => {
                  setSection(s.id);
                  changeScale(category, s.id);
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">Categoría *</legend>
          <div className="flex flex-wrap gap-2" role="radiogroup">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={category === c.id}
                className="chip"
                onClick={() => {
                  setCategory(c.id);
                  changeScale(c.id, section);
                }}
              >
                {c.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">Tallas (opcional)</legend>
          {scale.length === 0 ? (
            <p className="hint">Elige primero la sección y la categoría.</p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {scale.map((s) => (
                  <button key={s} type="button" className="chip min-h-11 min-w-11 justify-center px-3" aria-pressed={sizes.includes(s)} onClick={() => setSizes(toggle(sizes, s))}>
                    {s}
                  </button>
                ))}
              </div>
              <button type="button" className="mt-2 text-sm font-bold text-lime underline underline-offset-4" onClick={() => setSizes(sizes.length === scale.length ? [] : scale)}>
                {sizes.length === scale.length ? 'Quitar todas' : 'Marcar todas'}
              </button>
            </>
          )}
        </fieldset>

        <fieldset>
          <legend className="label">Colores (opcional)</legend>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button key={c.id} type="button" className="chip" aria-pressed={colors.includes(c.id)} onClick={() => setColors(toggle(colors, c.id))}>
                <span className="h-3.5 w-3.5 rounded-full border border-white/20" style={{ background: c.hex }} aria-hidden="true" />
                {c.label}
              </button>
            ))}
          </div>
        </fieldset>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn-lime" disabled={saving || uploading}>
          {saving ? 'Guardando…' : initial ? 'Guardar cambios' : 'Publicar producto'}
        </button>
      </div>

      <aside aria-label="Vista previa de la tarjeta">
        <p className="label">Así quedará</p>
        {preview ? <ProductCard product={preview} /> : <p className="hint">Completa foto, nombre, precio, sección y categoría para ver la tarjeta.</p>}
      </aside>
    </form>
  );
}
