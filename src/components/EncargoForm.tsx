/**
 * Formulario de encargo (originales o calzado AAA), con el diseño de la tarjeta de la home y del Figma
 * «Móvil — Encargos». Valida, arma el mensaje estructurado y abre WhatsApp. La foto no viaja por el
 * enlace: se pide enviarla en el chat.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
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
}
type Errors = Partial<Record<keyof Values, string>>;

const EMPTY: Values = { name: '', brand: '', model: '', reference: '', size: '', color: '', city: '' };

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
  return e;
}

/* Estilos del formulario (tarjeta blanca de la home: campos #f5f5f1 con borde #e2e2dc). */
const FIELD =
  'block h-12 w-full min-w-0 rounded-xl border border-[#d6d6ce] bg-[#f5f5f1] px-3.5 text-base text-ink transition-colors duration-150 placeholder:text-[#767676] hover:border-ink/50 focus-visible:border-ink aria-[invalid=true]:border-[#b42318] motion-reduce:transition-none';
const LABEL = 'mb-1.5 block text-[13px] font-semibold text-ink';
const HINT = 'mt-1.5 text-[12px] leading-snug text-[#5c5c5c]';
const ERROR = 'mt-1.5 text-[13px] font-semibold leading-snug text-[#b42318]';

const BTN =
  'inline-flex h-[54px] items-center justify-center gap-2.5 rounded-full px-4 text-[11px] min-[360px]:text-[12px] font-extrabold min-[420px]:px-6 min-[420px]:text-[13px] transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 sm:text-[15px]';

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
    const value = e.target.value;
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
    });
    const href = waLink(msg);
    setSent(href);
    window.open(href, '_blank', 'noopener');
  };

  if (sent) {
    return (
      <div className="rounded-[28px] bg-white p-6 text-center shadow-[0_30px_60px_rgb(10_10_10/0.22)] md:p-10" role="status">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-ink text-lime">
          <Icon name="check" size={32} strokeWidth={3} />
        </div>
        <p className="mt-5 text-[32px] font-black leading-tight tracking-[-0.02em] text-ink">¡Encargo listo!</p>
        <p className="mx-auto mt-3 max-w-md text-[#3a3a3a]">
          Se abrió WhatsApp con tu solicitud. Si no se abrió, toca el botón. {photo && 'No olvides adjuntar la foto de referencia en el chat.'}
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <a href={sent} target="_blank" rel="noopener" className={`${BTN} bg-ink text-lime hover:bg-[#232323]`}>
            <Icon name="chat" size={18} /> Abrir WhatsApp
          </a>
          <button
            type="button"
            className={`${BTN} border-[1.5px] border-ink text-ink hover:bg-ink hover:text-lime`}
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
    <form
      ref={formRef}
      onSubmit={submit}
      noValidate
      aria-labelledby="encargo-form-title"
      className="rounded-[28px] bg-white px-5 pb-6 pt-8 shadow-[0_30px_60px_rgb(10_10_10/0.22)] md:px-9 md:pb-9 md:pt-10"
    >
      <div>
        <h2 id="encargo-form-title" className="text-[22px] font-bold leading-tight tracking-[-0.01em] text-ink md:text-[28px] md:font-black md:tracking-[-0.02em]">
          Haz tu encargo
        </h2>
        <p className="mt-1 text-[13px] text-[#5c5c5c] md:text-sm">Los campos con * son obligatorios.</p>
      </div>

      <div
        ref={summaryRef}
        tabIndex={-1}
        aria-live="assertive"
        className={errorList.length ? 'mt-5 rounded-2xl border border-[#b42318]/50 bg-[#b42318]/10 p-4 text-ink outline-none' : 'sr-only'}
      >
        {errorList.length > 0 && (
          <>
            <p className="font-bold text-[#b42318]">Revisa {errorList.length === 1 ? 'este campo' : `estos ${errorList.length} campos`}:</p>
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

      <div className="mt-5 grid gap-x-4 gap-y-5 md:grid-cols-2">
        <Field id="brand" label="Marca" required error={errors.brand}>
          {(p) => <input {...p} className={FIELD} value={v.brand} onChange={set('brand')} placeholder="Ej: Nike, Jordan, Adidas" autoComplete="off" />}
        </Field>

        <Field id="model" label="Modelo" required error={errors.model} hint="Entre más detalles nos des, más rápido te respondemos.">
          {(p) => <input {...p} className={FIELD} value={v.model} onChange={set('model')} placeholder="Ej: Jordan 4 retro" autoComplete="off" />}
        </Field>

        <fieldset className="min-w-0 md:col-span-2">
          <legend className={LABEL}>
            ¿Qué buscas? <span className="text-[#6b6b00]" aria-hidden="true">*</span>
          </legend>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {(['aaa', 'original'] as const).map((k) => (
              <label
                key={k}
                className="group relative flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 border-[#d6d6ce] bg-[#f5f5f1] p-3 transition-colors duration-150 hover:border-ink/50 has-[:checked]:border-ink has-[:checked]:bg-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink motion-reduce:transition-none"
              >
                <input type="radio" name="enc-kind" value={k} checked={kind === k} onChange={() => setKind(k)} className="absolute inset-0 m-0 size-full cursor-pointer opacity-0" />
                <span
                  aria-hidden="true"
                  className="grid size-[18px] shrink-0 place-items-center rounded-full border-2 border-[#8a8a82] group-has-[:checked]:border-lime"
                >
                  <span className="size-2 scale-0 rounded-full bg-lime transition-transform duration-150 group-has-[:checked]:scale-100 motion-reduce:transition-none" />
                </span>
                <span className="min-w-0">
                  <strong className="block text-[13px] font-bold leading-tight text-ink group-has-[:checked]:text-lime">{k === 'aaa' ? site.encargo.aaa.name : 'Original'}</strong>
                  <span className="mt-0.5 block text-[11px] font-medium text-[#555] group-has-[:checked]:text-[#e6ea7a]">{site.encargo[k].label}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <Field id="reference" label="Enlace de referencia" error={errors.reference} hint="Pega el link de Instagram, TikTok o la tienda donde lo viste.">
          {(p) => (
            <div className="relative">
              <Icon name="link" size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#555]" />
              <input {...p} className={`${FIELD} pl-10`} type="url" inputMode="url" value={v.reference} onChange={set('reference')} placeholder="https://…" />
            </div>
          )}
        </Field>

        <div className="min-w-0">
          <span className={LABEL}>Foto de referencia</span>
          <label className="flex h-12 min-w-0 cursor-pointer items-center gap-2.5 rounded-xl border-[1.5px] border-dashed border-[#a9a9a0] bg-[#f5f5f1] px-3.5 text-base text-ink transition-colors duration-150 hover:border-ink focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-ink motion-reduce:transition-none">
            {photo ? (
              <img src={photo.url} alt="Vista previa de tu foto de referencia" className="size-8 shrink-0 rounded-md object-cover" />
            ) : (
              <Icon name="camera" size={16} className="shrink-0 text-ink" />
            )}
            <span className="min-w-0 flex-1 truncate">{photo ? photo.name : 'Subir foto o captura'}</span>
            <input
              type="file"
              accept="image/*"
              aria-describedby="enc-photo-hint"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setPhoto({ url: URL.createObjectURL(f), name: f.name });
              }}
            />
          </label>
          <p id="enc-photo-hint" className={HINT}>
            La adjuntas en el chat de WhatsApp.
          </p>
        </div>

        <Field id="size" label="Talla" required error={errors.size}>
          {(p) => (
            <div className="relative">
              <select {...p} className={`${FIELD} appearance-none pr-10`} value={v.size} onChange={set('size')}>
                <option value="">Elige</option>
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
              <Icon name="chevron" size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink" />
            </div>
          )}
        </Field>

        <Field id="color" label="Color" required error={errors.color}>
          {(p) => <input {...p} className={FIELD} value={v.color} onChange={set('color')} placeholder="Ej: blanco" />}
        </Field>

        <Field id="city" label="Ciudad de entrega" required error={errors.city}>
          {(p) => <input {...p} className={FIELD} value={v.city} onChange={set('city')} placeholder="Ej: Roldanillo, Tuluá, Cali…" autoComplete="address-level2" />}
        </Field>

        <Field id="name" label="Tu nombre" required error={errors.name}>
          {(p) => <input {...p} className={FIELD} value={v.name} onChange={set('name')} placeholder="¿Cómo te llamas?" autoComplete="name" />}
        </Field>
      </div>

      {v.size === NO_SE && (
        <p className="mt-5 flex gap-3 rounded-xl bg-lime/40 p-3.5 text-[13px] text-ink">
          <Icon name="ruler" size={18} className="shrink-0" />
          <span>
            Tranqui: te pediremos la foto de la etiqueta de un zapato que te quede bien.{' '}
            <a href="#ayuda-talla" className="font-bold underline">
              Mira cómo tomarla
            </a>
            .
          </span>
        </p>
      )}

      <div className="mt-5 flex gap-2.5 rounded-xl border border-[#e2e2dc] bg-[#f5f5f1] p-3 text-[12px] leading-[1.5] text-[#3a3a3a]">
        <Icon name="info" size={16} className="mt-0.5 shrink-0 text-ink" />
        <p>
          <strong className="text-ink">Qué pasa después:</strong> confirmamos disponibilidad y precio antes de que pagues. Entrega aproximada:{' '}
          <strong className="text-ink">{site.encargo[kind].label.replace('~', '')}</strong> ({site.encargo[kind].name.toLowerCase()}).
        </p>
      </div>

      <button type="submit" className={`${BTN} mt-5 w-full bg-ink text-lime hover:bg-[#232323] md:h-14`}>
        <Icon name="send" size={18} /> <span className="whitespace-nowrap uppercase tracking-[0.01em] min-[420px]:tracking-[0.04em]">Enviar encargo por WhatsApp</span>
      </button>
    </form>
  );
}

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: (p: { id: string; 'aria-invalid'?: boolean; 'aria-required'?: boolean; 'aria-describedby'?: string }) => ReactNode;
}

function Field({ id, label, error, hint, required, className = '', children }: FieldProps) {
  const uid = useId();
  const fid = `enc-${id}`;
  const errId = `${uid}-err`;
  const hintId = `${uid}-hint`;
  const describedBy = [error ? errId : '', hint && !error ? hintId : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={fid} className={LABEL}>
        {label}
        {required && (
          <>
            {' '}
            <span className="text-[#6b6b00]" aria-hidden="true">
              *
            </span>
          </>
        )}
      </label>
      {children({ id: fid, 'aria-invalid': error ? true : undefined, 'aria-required': required ? true : undefined, 'aria-describedby': describedBy })}
      {error && (
        <p id={errId} className={ERROR}>
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={hintId} className={HINT}>
          {hint}
        </p>
      )}
    </div>
  );
}
