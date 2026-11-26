/**
 * Gift Cards: vitrina de valores + flujo de solicitud en pasos + bloque para empresas.
 * Sin pasarela de pago: todo termina en un mensaje de WhatsApp.
 */
import { useRef, useState } from 'react';
import { site } from '../config/site';
import { occasions, type OccasionId } from '../data/giftcards';
import { formatCOP } from '../lib/format';
import { companyGiftMessage, giftMessage, waLink } from '../lib/whatsapp';
import GiftCardVisual from './GiftCardVisual';
import Icon from './Icon';

const STEPS = ['Valor', 'Para quién', 'Tus datos', 'Resumen'] as const;
const MSG_MAX = 120;
const PAY = ['Transferencia', 'En la tienda'];

export default function GiftCards() {
  const [step, setStep] = useState(0);
  const [value, setValue] = useState<number | null>(null);
  const [custom, setCustom] = useState('');
  const [occ, setOcc] = useState<OccasionId>('cumple');
  const [to, setTo] = useState('');
  const [message, setMessage] = useState('');
  const [from, setFrom] = useState('');
  const [phone, setPhone] = useState('');
  const [pay, setPay] = useState(PAY[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const flowRef = useRef<HTMLDivElement>(null);
  const occasion = occasions.find((o) => o.id === occ) ?? occasions[0];

  const pick = (v: number | null) => {
    setValue(v);
    if (v != null) setCustom('');
    setErrors({});
    setStep(0);
    flowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const validateStep = (s: number): boolean => {
    const e: Record<string, string> = {};
    if (s === 0) {
      const v = value ?? Number(custom);
      if (!v) e.value = 'Elige un valor o escribe uno.';
      else if (v < site.giftCards.min) e.value = `El valor mínimo es ${formatCOP(site.giftCards.min)}.`;
      else if (v > site.giftCards.max) e.value = `Para más de ${formatCOP(site.giftCards.max)} escríbenos directo.`;
    }
    if (s === 1 && to.trim().length < 2) e.to = '¿Para quién es? Con el nombre basta.';
    if (s === 2) {
      if (from.trim().length < 2) e.from = 'Escribe tu nombre.';
      if (!/^3\d{9}$/.test(phone.replace(/\D/g, ''))) e.phone = 'Escribe un celular colombiano de 10 dígitos (empieza por 3).';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (!validateStep(step)) return;
    if (step === 0 && value == null) setValue(Number(custom));
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const finalValue = value ?? (Number(custom) || null);
  const href =
    finalValue != null
      ? waLink(
          giftMessage({
            value: finalValue,
            occasion: occasion.label,
            to: to.trim(),
            message: message.trim() || occasion.greeting,
            from: from.trim(),
            phone: phone.replace(/\D/g, ''),
            delivery: pay,
          }),
        )
      : '#';

  return (
    <>
      {/* Vitrina de valores */}
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Valores de Gift Card">
        {[...site.giftCards.values, null].map((v, i) => (
          <li key={v ?? 'libre'} className="group relative">
            <GiftCardVisual value={v} occasion={occasions[i % occasions.length]} />
            <div className="mt-3 flex items-center justify-between px-1">
              <span className="font-bold">
                {v ? formatCOP(v) : 'Valor libre'}
                {v && (site.giftCards.featured as readonly number[]).includes(v) && <span className="ml-2 text-xs text-lime">Clásica</span>}
                {!v && <span className="ml-2 text-xs text-mute">desde {formatCOP(site.giftCards.min)}</span>}
              </span>
              {/* El botón cubre toda la tarjeta (after:inset-0) para que todo sea clicable */}
              <button
                type="button"
                onClick={() => pick(v)}
                className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-lime after:absolute after:inset-0 after:rounded-[24px] after:content-['']"
                aria-label={v ? `Elegir Gift Card de ${formatCOP(v)}` : 'Elegir valor libre'}
              >
                Elegir <Icon name="arrow" size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </li>
        ))}
      </ul>

      {/* Flujo */}
      <div ref={flowRef} className="mt-20 scroll-mt-28" id="pedir">
        <h2 className="font-display text-5xl md:text-7xl">
          Pide tu Gift Card en <span className="text-lime">4 pasos</span>
        </h2>
        <ol className="mt-6 grid grid-cols-4 gap-2" aria-label="Progreso">
          {STEPS.map((s, i) => (
            <li key={s}>
              <span className={`block h-1.5 rounded-full transition-colors duration-300 ${i <= step ? 'bg-lime' : 'bg-line'}`} />
              <span className={`mt-2 block text-xs font-bold ${i === step ? 'text-bone' : 'text-mute'}`} aria-current={i === step ? 'step' : undefined}>
                {i + 1}. {s}
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.05fr]">
          {/* Vista previa en vivo */}
          <div className="lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:self-start">
            <GiftCardVisual value={finalValue} occasion={occasion} to={to.trim()} message={message.trim()} from={from.trim()} />
            <p className="mt-3 text-center text-xs text-mute">
              Vista previa. El código es de ejemplo: el real se genera al confirmar el pago.
            </p>
          </div>

          <div className="rounded-3xl bg-graphite p-5 md:p-8">
            {step === 0 && (
              <fieldset>
                <legend className="font-display text-3xl">¿De cuánto?</legend>
                <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Valor">
                  {site.giftCards.values.map((v) => (
                    <button
                      key={v}
                      type="button"
                      role="radio"
                      aria-checked={value === v}
                      className="chip"
                      onClick={() => {
                        setValue(v);
                        setCustom('');
                        setErrors({});
                      }}
                    >
                      {formatCOP(v)}
                    </button>
                  ))}
                </div>
                <label htmlFor="gc-custom" className="label mt-5">
                  O escribe otro valor (mínimo {formatCOP(site.giftCards.min)})
                </label>
                <input
                  id="gc-custom"
                  className="field"
                  inputMode="numeric"
                  placeholder="$"
                  value={custom ? formatCOP(Number(custom)) : ''}
                  aria-invalid={errors.value ? true : undefined}
                  aria-describedby={errors.value ? 'gc-value-err' : undefined}
                  onChange={(e) => {
                    const d = e.target.value.replace(/\D/g, '').slice(0, 8);
                    setCustom(d);
                    setValue(null);
                    setErrors({});
                  }}
                />
                {errors.value && (
                  <p id="gc-value-err" className="error" role="alert">
                    {errors.value}
                  </p>
                )}
              </fieldset>
            )}

            {step === 1 && (
              <div className="space-y-5">
                <fieldset>
                  <legend className="font-display text-3xl">¿Cuál es la ocasión?</legend>
                  <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Ocasión">
                    {occasions.map((o) => (
                      <button key={o.id} type="button" role="radio" aria-checked={occ === o.id} className="chip" onClick={() => setOcc(o.id)}>
                        <span aria-hidden="true">{o.emoji}</span> {o.label}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor="gc-to" className="label">
                    ¿Para quién es? *
                  </label>
                  <input
                    id="gc-to"
                    className="field"
                    value={to}
                    maxLength={30}
                    placeholder="Ej: Valen"
                    aria-invalid={errors.to ? true : undefined}
                    aria-describedby={errors.to ? 'gc-to-err' : undefined}
                    onChange={(e) => setTo(e.target.value)}
                  />
                  {errors.to && (
                    <p id="gc-to-err" className="error" role="alert">
                      {errors.to}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="gc-msg" className="label">
                    Mensaje personalizado
                  </label>
                  <textarea
                    id="gc-msg"
                    className="field min-h-28 resize-y"
                    value={message}
                    maxLength={MSG_MAX}
                    placeholder={occasion.greeting}
                    aria-describedby="gc-msg-count"
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  <p id="gc-msg-count" className="hint text-right">
                    {message.length}/{MSG_MAX}
                  </p>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <p className="font-display text-3xl">Tus datos</p>
                <div>
                  <label htmlFor="gc-from" className="label">
                    Tu nombre (quien regala) *
                  </label>
                  <input
                    id="gc-from"
                    className="field"
                    value={from}
                    autoComplete="name"
                    aria-invalid={errors.from ? true : undefined}
                    aria-describedby={errors.from ? 'gc-from-err' : undefined}
                    onChange={(e) => setFrom(e.target.value)}
                  />
                  {errors.from && (
                    <p id="gc-from-err" className="error" role="alert">
                      {errors.from}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="gc-phone" className="label">
                    Tu celular *
                  </label>
                  <input
                    id="gc-phone"
                    className="field"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder="300 000 0000"
                    value={phone}
                    aria-invalid={errors.phone ? true : undefined}
                    aria-describedby={errors.phone ? 'gc-phone-err' : 'gc-phone-hint'}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                  {errors.phone ? (
                    <p id="gc-phone-err" className="error" role="alert">
                      {errors.phone}
                    </p>
                  ) : (
                    <p id="gc-phone-hint" className="hint">
                      A este número te llega la tarjeta como imagen con código único.
                    </p>
                  )}
                </div>
                <fieldset>
                  <legend className="label">¿Cómo vas a pagar?</legend>
                  <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Forma de pago">
                    {PAY.map((p) => (
                      <button key={p} type="button" role="radio" aria-checked={pay === p} className="chip" onClick={() => setPay(p)}>
                        {p}
                      </button>
                    ))}
                  </div>
                  <p className="hint">No hay pagos en la página. Te enviamos los datos oficiales por WhatsApp.</p>
                </fieldset>
              </div>
            )}

            {step === 3 && (
              <div>
                <p className="font-display text-3xl">Resumen</p>
                <div className="mt-4 lg:hidden">
                  <GiftCardVisual value={finalValue} occasion={occasion} to={to.trim()} message={message.trim()} from={from.trim()} tilt={false} />
                </div>
                <dl className="mt-4 divide-y divide-line text-sm">
                  {[
                    ['Valor', finalValue ? formatCOP(finalValue) : '—'],
                    ['Ocasión', `${occasion.emoji} ${occasion.label}`],
                    ['Para', to],
                    ['Mensaje', message || occasion.greeting],
                    ['De parte de', from],
                    ['Celular', phone],
                    ['Pago', pay],
                  ].map(([k, val]) => (
                    <div key={k} className="flex justify-between gap-4 py-2.5">
                      <dt className="text-mute">{k}</dt>
                      <dd className="text-right font-semibold">{val}</dd>
                    </div>
                  ))}
                </dl>
                <ol className="mt-5 space-y-2 rounded-2xl bg-graphite-2 p-4 text-sm">
                  <li>
                    <strong className="text-lime">1.</strong> Envías la solicitud por WhatsApp.
                  </li>
                  <li>
                    <strong className="text-lime">2.</strong> Pagas por transferencia o en la tienda.
                  </li>
                  <li>
                    <strong className="text-lime">3.</strong> Te llega la Gift Card por WhatsApp como imagen con código único.
                  </li>
                </ol>
                <a href={href} target="_blank" rel="noopener" className="btn btn-lime pulse mt-6 w-full">
                  <Icon name="chat" /> Generar mensaje de WhatsApp
                </a>
              </div>
            )}

            <div className="mt-8 flex justify-between gap-3">
              <button type="button" className="btn btn-ghost" onClick={() => (setErrors({}), setStep((s) => Math.max(0, s - 1)))} disabled={step === 0}>
                Atrás
              </button>
              {step < STEPS.length - 1 && (
                <button type="button" className="btn btn-lime" onClick={next}>
                  Siguiente <Icon name="arrow" size={18} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

const QTY = ['5 a 10', '11 a 25', '26 a 50', 'Más de 50'];
const VAL = ['$60.000', '$80.000', '$100.000', '$150.000', 'Otro'];

export function CompanyGiftForm() {
  const [f, setF] = useState({ company: '', contact: '', qty: QTY[0], value: VAL[2], date: '' });
  const [error, setError] = useState<string | null>(null);
  const [href, setHref] = useState<string | null>(null);
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (f.company.trim().length < 2 || f.contact.trim().length < 2) {
          setError('Escribe el nombre de la empresa y de la persona de contacto.');
          return;
        }
        setError(null);
        const link = waLink(companyGiftMessage(f));
        setHref(link);
        window.open(link, '_blank', 'noopener');
      }}
      className="grid gap-4 sm:grid-cols-2"
    >
      <div>
        <label htmlFor="co-name" className="label">
          Empresa *
        </label>
        <input id="co-name" className="field" value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} autoComplete="organization" />
      </div>
      <div>
        <label htmlFor="co-contact" className="label">
          Persona de contacto *
        </label>
        <input id="co-contact" className="field" value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} autoComplete="name" />
      </div>
      <div>
        <label htmlFor="co-qty" className="label">
          Cantidad aproximada
        </label>
        <select id="co-qty" className="field" value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value })}>
          {QTY.map((q) => (
            <option key={q}>{q}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="co-val" className="label">
          Valor por tarjeta
        </label>
        <select id="co-val" className="field" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })}>
          {VAL.map((q) => (
            <option key={q}>{q}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="co-date" className="label">
          ¿Para cuándo las necesitas? (opcional)
        </label>
        <input id="co-date" className="field" value={f.date} placeholder="Ej: antes del 15 de diciembre" onChange={(e) => setF({ ...f, date: e.target.value })} />
      </div>
      {error && (
        <p className="error sm:col-span-2" role="alert">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="submit" className="btn btn-lime">
          <Icon name="building" /> Quiero una propuesta
        </button>
        {href && (
          <a href={href} target="_blank" rel="noopener" className="text-sm font-bold text-lime underline">
            ¿No se abrió WhatsApp? Toca aquí
          </a>
        )}
      </div>
    </form>
  );
}
