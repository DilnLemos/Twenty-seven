/**
 * Formulario de encargo (originales o calzado AAA). Valida, arma el mensaje estructurado
 * y abre WhatsApp. La foto no viaja por el enlace: se pide enviarla en el chat.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { formatCOP } from '../lib/format';
import { site } from '../config/site';
import { encargoMessage, waLink, type EncargoKind } from '../lib/whatsapp';
import Icon from './Icon';

const SHOE = Array.from({ length: 13 }, (_, i) => String(34 + i));
const CLOTH = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const NO_SE = 'No sé mi talla';

interface Values {
  name: string;
  brand: string;
  model: string;
  reference: string;
  size: string;
  color: string;
  city: string;
  budget: string;
}
type Errors = Partial<Record<keyof Values, string>>;

const EMPTY: Values = { name: '', brand: '', model: '', reference: '', size: '', color: '', city: '', budget: '' };

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = 'Escribe tu nombre para saber a quién responderle.';
  if (v.brand.trim().length < 2) e.brand = '¿De qué marca es?';
  if (v.model.trim().length < 2) e.model = 'Escribe el nombre del modelo o la referencia.';
  if (v.reference.trim() && !/^https?:\/\/\S+\.\S+/.test(v.reference.trim()))
    e.reference = 'El enlace debe empezar por http:// o https://';
  if (!v.size) e.size = 'Elige una talla o marca "No sé mi talla".';
  if (v.color.trim().length < 2) e.color = '¿De qué color lo quieres?';
  if (v.city.trim().length < 3) e.city = '¿A qué ciudad lo enviamos?';
  const b = Number(v.budget.replace(/\D/g, ''));
  if (v.budget && (!b || b < 30000)) e.budget = 'Si pones presupuesto, que sea de al menos $30.000.';
  return e;
}

export default function EncargoForm() {
  const [v, setV] = useState<Values>(EMPTY);
  const [kind, setKind] = useState<EncargoKind>('original');
  const [errors, setErrors] = useState<Errors>({});
  const [photo, setPhoto] = useState<{ url: string; name: string } | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  // Prellenar desde ?modelo= (desde el catálogo vacío o una ficha)
  useEffect(() => {
    const m = new URLSearchParams(window.location.search).get('modelo');
    if (m) setV((prev) => ({ ...prev, model: m.slice(0, 80) }));
  }, []);

  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo.url);
  }, [photo]);

  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const value = k === 'budget' ? e.target.value.replace(/\D/g, '') : e.target.value;
    setV((prev) => ({ ...prev, [k]: value }));
    if (errors[k]) setErrors((prev) => ({ ...prev, [k]: undefined }));
  };

  const submit = (e: { preventDefault(): void }) => {
    e.preventDefault();
    const found = validate(v);
    setErrors(found);
    const keys = Object.keys(found) as (keyof Values)[];
    if (keys.length) {
      summaryRef.current?.focus();
      return;
    }
    const msg = encargoMessage({
      kind,
      brand: v.brand.trim(),
      name: v.name.trim(),
      model: v.model.trim(),
      reference: v.reference.trim() || undefined,
      hasPhoto: !!photo,
      size: v.size === NO_SE ? 'Por verificar' : v.size,
      sizeHelp: v.size === NO_SE || !!photo,
      color: v.color.trim(),
      city: v.city.trim(),
      budget: v.budget ? Number(v.budget) : null,
    });
    const href = waLink(msg);
    setSent(href);
    window.open(href, '_blank', 'noopener');
  };

  if (sent) {
    return (
      <div className="rounded-3xl bg-graphite p-6 text-center md:p-10" role="status">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-lime text-ink">
          <Icon name="check" size={32} strokeWidth={3} />
        </div>
        <p className="font-display mt-5 text-5xl">¡Encargo listo!</p>
        <p className="mx-auto mt-3 max-w-md text-mute">
          Se abrió WhatsApp con tu solicitud. Si no se abrió, toca el botón. {photo && 'No olvides adjuntar la foto de referencia en el chat.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href={sent} target="_blank" rel="noopener" className="btn btn-lime pulse">
            <Icon name="chat" /> Abrir WhatsApp
          </a>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setSent(null);
              setV(EMPTY);
              setKind('original');
              setPhoto(null);
            }}
          >
            Hacer otro encargo
          </button>
        </div>
      </div>
    );
  }

  const errorList = Object.entries(errors).filter(([, m]) => m);

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="rounded-3xl bg-graphite p-5 md:p-8">
      <div
        ref={summaryRef}
        tabIndex={-1}
        aria-live="assertive"
        className={errorList.length ? 'mb-6 rounded-2xl border border-danger/50 bg-danger/10 p-4 outline-none' : 'sr-only'}
      >
        {errorList.length > 0 && (
          <>
            <p className="font-bold text-danger">Revisa {errorList.length === 1 ? 'este campo' : `estos ${errorList.length} campos`}:</p>
            <ul className="mt-1 list-inside list-disc text-sm">
              {errorList.map(([k, m]) => (
                <li key={k}>
                  <a href={`#enc-${k}`} className="underline">
                    {m}
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <fieldset className="md:col-span-2">
          <legend className="label">¿Qué buscas? *</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {(['original', 'aaa'] as const).map((k) => (
              <label
                key={k}
                className="flex cursor-pointer items-start gap-3 rounded-2xl border-[1.5px] border-line bg-ink p-4 transition-colors duration-200 hover:border-lime has-[:checked]:border-lime has-[:checked]:bg-lime/10 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-lime"
              >
                <input type="radio" name="enc-kind" value={k} checked={kind === k} onChange={() => setKind(k)} className="mt-1 accent-lime" />
                <span>
                  <strong className="block">{site.encargo[k].name}</strong>
                  <span className="text-sm text-mute">Entrega en {site.encargo[k].label}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <Field id="brand" label="Marca *" error={errors.brand}>
          {(p) => <input {...p} className="field" value={v.brand} onChange={set('brand')} placeholder="¿De qué marca es?" autoComplete="off" />}
        </Field>

        <Field id="model" label="Modelo *" error={errors.model} hint="Nombre del modelo o referencia. Entre más detalle, más rápido te respondemos.">
          {(p) => <input {...p} className="field" value={v.model} onChange={set('model')} placeholder="Ej: retro caña alta, blanco con rojo" autoComplete="off" />}
        </Field>

        <Field id="reference" label="Enlace de referencia (opcional)" error={errors.reference} hint="Pega el link de Instagram, TikTok o la tienda donde lo viste.">
          {(p) => <input {...p} className="field" type="url" inputMode="url" value={v.reference} onChange={set('reference')} placeholder="https://…" />}
        </Field>

        <div>
          <span className="label">Foto de referencia (opcional)</span>
          <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-[10px] border-[1.5px] border-dashed border-line bg-ink px-3 py-2 transition-colors duration-200 hover:border-lime focus-within:border-lime">
            {photo ? (
              <img src={photo.url} alt="Vista previa de tu foto de referencia" className="h-12 w-12 rounded-lg object-cover" />
            ) : (
              <Icon name="camera" className="text-lime" />
            )}
            <span className="min-w-0 flex-1 truncate text-sm">{photo ? photo.name : 'Subir una foto o captura'}</span>
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setPhoto({ url: URL.createObjectURL(f), name: f.name });
              }}
            />
          </label>
          <p className="hint">La adjuntas en el chat de WhatsApp; aquí solo la ves.</p>
        </div>

        <Field id="size" label="Talla *" error={errors.size}>
          {(p) => (
            <select {...p} className="field" value={v.size} onChange={set('size')}>
              <option value="">Elige una talla</option>
              <optgroup label="Calzado (EUR)">
                {SHOE.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </optgroup>
              <optgroup label="Ropa">
                {CLOTH.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </optgroup>
              <option>Talla única</option>
              <option>{NO_SE}</option>
            </select>
          )}
        </Field>

        <Field id="color" label="Color *" error={errors.color}>
          {(p) => <input {...p} className="field" value={v.color} onChange={set('color')} placeholder="Ej: blanco con rojo" />}
        </Field>

        <Field id="city" label="Ciudad de entrega *" error={errors.city}>
          {(p) => <input {...p} className="field" value={v.city} onChange={set('city')} placeholder="Ej: Roldanillo, Tuluá, Cali…" autoComplete="address-level2" />}
        </Field>

        <Field id="budget" label="Presupuesto aproximado (opcional)" error={errors.budget}>
          {(p) => (
            <input {...p} className="field" inputMode="numeric" value={v.budget ? formatCOP(Number(v.budget)) : ''} onChange={set('budget')} placeholder="$" />
          )}
        </Field>

        <Field id="name" label="Tu nombre *" error={errors.name}>
          {(p) => <input {...p} className="field" value={v.name} onChange={set('name')} placeholder="¿Cómo te llamas?" autoComplete="name" />}
        </Field>
      </div>

      {v.size === NO_SE && (
        <p className="mt-5 flex gap-3 rounded-2xl bg-lime/10 p-4 text-sm">
          <Icon name="ruler" className="shrink-0 text-lime" />
          <span>
            Tranqui: te pediremos la foto de la etiqueta de un zapato que te quede bien.{' '}
            <a href="#ayuda-talla" className="font-bold text-lime underline">
              Mira cómo tomarla
            </a>
            .
          </span>
        </p>
      )}

      <div className="mt-6 flex gap-3 rounded-2xl border border-line p-4 text-sm">
        <Icon name="info" className="shrink-0 text-lime" />
        <p>
          <strong>Qué pasa después:</strong> confirmamos disponibilidad y precio con el proveedor. Entrega aproximada:{' '}
          <strong>{site.encargo[kind].label.replace('~', '')}</strong> ({site.encargo[kind].name.toLowerCase()}). <span className="text-mute">Si se requiere anticipo te lo diremos antes de confirmar (por definir con el dueño).</span>
        </p>
      </div>

      <button type="submit" className="btn btn-lime mt-6 w-full md:w-auto">
        <Icon name="chat" /> Enviar encargo por WhatsApp
      </button>
    </form>
  );
}

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: (p: { id: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string }) => ReactNode;
}

function Field({ id, label, error, hint, className = '', children }: FieldProps) {
  const uid = useId();
  const fid = `enc-${id}`;
  const errId = `${uid}-err`;
  const hintId = `${uid}-hint`;
  const describedBy = [error ? errId : '', hint && !error ? hintId : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div className={className}>
      <label htmlFor={fid} className="label">
        {label}
      </label>
      {children({ id: fid, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })}
      {error && (
        <p id={errId} className="error">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={hintId} className="hint">
          {hint}
        </p>
      )}
    </div>
  );
}
