/**
 * Ankieta przedadopcyjna na /adopcja: 5 kroków z paskiem postępu.
 * Pytania i walidacja z src/lib/survey/questions.ts (te same sprawdza serwer).
 * Wersja robocza w localStorage, żeby nic nie przepadło po zamknięciu strony.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon } from '../panel/ui';
import { DRAFT_KEY, HONEYPOT_FIELD, RETENTION_LABEL, SURVEY_LEGAL, SURVEY_REPLY_TEXT } from '../../lib/survey/config';
import {
  COMMENT_KEY,
  EMPTY_CONTACT,
  STEP_TITLES,
  STEPS,
  TEXT_MAX,
  SHORT_MAX,
  isVisible,
  moreField,
  moreKey,
  optionsOf,
  validateContact,
  validateStep,
  type Answers,
  type Contact,
  type Errors,
  type Question,
} from '../../lib/survey/questions';

export interface SurveyCat {
  slug: string;
  name: string;
  /** „Kocur · ok. 2 lata” */
  meta: string;
  thumb: string | null;
  reserved: boolean;
  isKitten: boolean | null;
}

interface Props {
  cats: SurveyCat[];
  /** Kot z adresu (?kot=slug), jeśli można go adoptować. */
  initialCat: string;
  /** Numer do komunikatu o błędzie wysyłki. */
  phone: string | null;
}

interface Draft {
  contact: Contact;
  answers: Answers;
  step: number;
}

const TOTAL = STEP_TITLES.length;
const errorClass = '!border-red-700';

/** Miejsce na dane, których jeszcze nie mamy od stowarzyszenia (src/lib/survey/config.ts). */
function Legal({ value, label }: { value: string | null; label: string }) {
  return value ? <>{value}</> : <span class="rounded bg-amber-100 px-1 font-bold text-amber-900">[do uzupełnienia: {label}]</span>;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={`${id}-error`} class="mt-2 flex items-center gap-1.5 font-bold text-red-800">
      <Icon name="alert" class="size-5 shrink-0" />
      {message}
    </p>
  );
}

export default function SurveyForm({ cats, initialCat, phone }: Props) {
  const [step, setStep] = useState(0);
  const [contact, setContact] = useState<Contact>({ ...EMPTY_CONTACT, cat: initialCat });
  const [answers, setAnswers] = useState<Answers>({});
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [pickCat, setPickCat] = useState(!initialCat);
  const [restored, setRestored] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [sent, setSent] = useState(false);
  const startedAt = useRef(Date.now());
  const honeypot = useRef<HTMLInputElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const cat = cats.find((c) => c.slug === contact.cat);
  const ctx = { catIsKitten: cat ? cat.isKitten : null };

  // Wersja robocza: wczytanie po załadowaniu strony (kot z adresu ma pierwszeństwo).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw) as Draft;
        const hasData = Object.keys(draft.answers ?? {}).length > 0 || Boolean(draft.contact?.fullName);
        if (hasData) {
          const merged = { ...EMPTY_CONTACT, ...draft.contact };
          if (initialCat) merged.cat = initialCat;
          if (!cats.some((c) => c.slug === merged.cat)) merged.cat = '';
          setContact(merged);
          setAnswers(draft.answers ?? {});
          setStep(Math.min(Math.max(0, draft.step ?? 0), TOTAL - 1));
          setPickCat(!merged.cat);
          setRestored(true);
        }
      }
    } catch {
      // Uszkodzona wersja robocza: zaczynamy od nowa.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded || sent) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ contact, answers, step } satisfies Draft));
    } catch {
      // Tryb prywatny albo brak miejsca: formularz działa dalej, tylko bez zapisu.
    }
  }, [contact, answers, step, loaded, sent]);

  // Po zmianie kroku: początek formularza na ekranie, fokus na tytule kroku (czytnik ekranu go odczyta).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    top.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    heading.current?.focus({ preventScroll: true });
  }, [step, sent]);

  const setAnswer = (key: string, value: string) => {
    setAnswers((a) => ({ ...a, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const { [key]: _, ...rest } = e;
      return rest;
    });
  };

  const setContactField = (key: keyof Contact, value: string) => {
    setContact((c) => ({ ...c, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const { [key]: _, ...rest } = e;
      return rest;
    });
  };

  function stepErrors(index: number): Errors {
    if (index === 0) return validateContact(contact);
    const found = validateStep(index - 1, answers, ctx);
    if (index === TOTAL - 1 && !consent) found.consent = 'Zaznacz zgodę, żeby wysłać ankietę.';
    return found;
  }

  function showErrors(found: Errors) {
    setErrors(found);
    const first = Object.keys(found)[0];
    requestAnimationFrame(() => {
      const el = document.getElementById(`f-${first}`);
      el?.scrollIntoView({ behavior: 'auto', block: 'center' });
      el?.focus({ preventScroll: true });
    });
  }

  function next() {
    const found = stepErrors(step);
    if (Object.keys(found).length > 0) return showErrors(found);
    setErrors({});
    setStep((s) => Math.min(s + 1, TOTAL - 1));
  }

  function back() {
    setErrors({});
    setSendError('');
    setStep((s) => Math.max(s - 1, 0));
  }

  function startOver() {
    localStorage.removeItem(DRAFT_KEY);
    setContact({ ...EMPTY_CONTACT, cat: initialCat });
    setAnswers({});
    setConsent(false);
    setErrors({});
    setPickCat(!initialCat);
    setRestored(false);
    setStep(0);
  }

  async function submit() {
    const found = stepErrors(step);
    if (Object.keys(found).length > 0) return showErrors(found);
    setSending(true);
    setSendError('');
    try {
      const response = await fetch('/api/ankieta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact,
          answers,
          consent,
          startedAt: startedAt.current,
          [HONEYPOT_FIELD]: honeypot.current?.value ?? '',
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string; fields?: Errors };
      if (!response.ok) {
        if (data.fields && Object.keys(data.fields).length > 0) {
          // Błąd w innym kroku (np. po zmianie kota): wracamy do pierwszego kroku z błędem.
          const keys = Object.keys(data.fields);
          const target = [...Array(TOTAL).keys()].find((i) => keys.some((k) => k in stepErrors(i))) ?? step;
          setStep(target);
          showErrors(data.fields);
        }
        setSendError(data.error ?? 'Nie udało się wysłać ankiety. Spróbuj ponownie za chwilę.');
        return;
      }
      localStorage.removeItem(DRAFT_KEY);
      setSent(true);
    } catch {
      setSendError('Brak internetu. Sprawdź połączenie i spróbuj ponownie. Twoje odpowiedzi są zapisane na tym urządzeniu.');
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div ref={top} class="scroll-mt-6 py-6 text-center">
        <span class="mx-auto grid size-16 place-items-center rounded-full bg-[#e6eed3] text-[#3f6212]">
          <Icon name="check" class="size-8" strokeWidth={3} />
        </span>
        <h3 ref={heading} tabIndex={-1} class="mt-4 text-[1.75rem] outline-none">
          Ankieta wysłana
        </h3>
        <p class="mx-auto mt-3 max-w-md text-lg">Serdecznie dziękujemy za wypełnienie tak ważnej dla nas ankiety przedadopcyjnej!</p>
        <p class="mx-auto mt-2 max-w-md text-lg text-muted">{SURVEY_REPLY_TEXT}</p>
        <a href="/koty" class="btn-secondary mt-6">
          Zobacz koty do adopcji
        </a>
      </div>
    );
  }

  const describedBy = (key: string) => (errors[key] ? `f-${key}-error` : undefined);

  function textField(key: string, label: string, opts: { long?: boolean; hint?: string; max?: number; optional?: boolean } = {}) {
    const id = `f-${key}`;
    const common = {
      id,
      value: answers[key] ?? '',
      maxLength: opts.max ?? TEXT_MAX,
      'aria-invalid': errors[key] ? true : undefined,
      'aria-describedby': describedBy(key),
      class: `field ${errors[key] ? errorClass : ''}`,
      onInput: (e: Event) => setAnswer(key, (e.currentTarget as HTMLInputElement).value),
    };
    return (
      <div>
        <label for={id} class="field-label">
          {label}
          {opts.optional && <span class="font-normal text-muted"> (nieobowiązkowo)</span>}
        </label>
        {opts.hint && <p class="-mt-1 mb-2 text-muted">{opts.hint}</p>}
        {opts.long ? <textarea {...common} rows={3} class={`${common.class} resize-y`} /> : <input {...common} type="text" />}
        <FieldError id={id} message={errors[key]} />
      </div>
    );
  }

  function choiceField(question: Question) {
    const options = optionsOf(question);
    const value = answers[question.id];
    // Długie etykiety (np. „Kupię przed adopcją”) na telefonie jedna pod drugą.
    const long = options.some((o) => o.label.length > (options.length === 3 ? 10 : 14));
    const cols = options.length === 3 ? 'grid-cols-3' : 'grid-cols-2';
    const colsLong = options.length === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2';
    const more = moreField(question, answers);
    const error = errors[question.id];
    return (
      <div>
        <fieldset aria-describedby={describedBy(question.id)}>
          <legend class="field-label">{question.label}</legend>
          {question.hint && <p class="-mt-1 mb-2 text-muted">{question.hint}</p>}
          <div class={`grid gap-2 ${long ? colsLong : cols}`}>
            {options.map((option, i) => (
              <label class="relative block">
                <input
                  id={i === 0 ? `f-${question.id}` : undefined}
                  type="radio"
                  name={question.id}
                  value={option.value}
                  checked={value === option.value}
                  onChange={() => setAnswer(question.id, option.value)}
                  class="peer sr-only"
                />
                <span
                  class={`flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 bg-white px-3 py-2 text-center text-[1.05rem] font-bold transition-colors peer-checked:border-ember-700 peer-checked:bg-ember-100 peer-checked:text-ember-900 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ember-700 hover:border-ember-300 ${error ? 'border-red-700' : 'border-field'}`}
                >
                  {value === option.value && <Icon name="check" class="size-5 shrink-0" strokeWidth={3} />}
                  {option.label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <FieldError id={`f-${question.id}`} message={error} />
        {more && (
          <div class="mt-3 border-l-4 border-ember-200 pl-4">
            {textField(moreKey(question.id), more.label, { long: true, optional: !more.required })}
          </div>
        )}
      </div>
    );
  }

  function questionField(question: Question) {
    if (!isVisible(question, answers, ctx)) return null;
    if (question.type === 'text') return textField(question.id, question.label, { long: true, hint: question.hint });
    if (question.type === 'short') return textField(question.id, question.label, { hint: question.hint, max: SHORT_MAX });
    return choiceField(question);
  }

  function contactInput(key: keyof Contact, label: string, attrs: Record<string, unknown> = {}, optional = false) {
    const id = `f-${key}`;
    return (
      <div>
        <label for={id} class="field-label">
          {label}
          {optional && <span class="font-normal text-muted"> (nieobowiązkowo)</span>}
        </label>
        <input
          id={id}
          value={contact[key]}
          onInput={(e) => setContactField(key, e.currentTarget.value)}
          aria-invalid={errors[key] ? true : undefined}
          aria-describedby={describedBy(key)}
          class={`field ${errors[key] ? errorClass : ''}`}
          {...attrs}
        />
        <FieldError id={id} message={errors[key]} />
      </div>
    );
  }

  const isLast = step === TOTAL - 1;

  return (
    <div ref={top} class="scroll-mt-6">
      {restored && step === 0 && (
        <p class="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-ember-50 px-4 py-3 text-muted">
          <span>Wczytaliśmy odpowiedzi zapisane na tym urządzeniu.</span>
          <button type="button" onClick={startOver} class="link min-h-11">
            Zacznij od nowa
          </button>
        </p>
      )}

      <div class="flex flex-wrap items-baseline justify-between gap-x-4 font-bold">
        <span class="tabular-nums">
          Krok {step + 1} z {TOTAL}
        </span>
        <h3 ref={heading} tabIndex={-1} class="text-lg font-bold tracking-normal text-muted outline-none">
          {STEP_TITLES[step]}
        </h3>
      </div>
      <div class="mt-2 mb-6 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div class="h-full rounded-full bg-ember-700 transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${((step + 1) / TOTAL) * 100}%` }} />
      </div>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (isLast) void submit();
          else next();
        }}
      >
        {/* Pułapka na boty: człowiek tego pola nie widzi i nie wypełni. */}
        <div aria-hidden="true" class="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Strona internetowa
            <input ref={honeypot} type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {step === 0 && (
          <div class="grid gap-5">
            {cat && !pickCat ? (
              <div class="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-line">
                {cat.thumb ? (
                  <img src={cat.thumb} alt="" class="size-16 shrink-0 rounded-xl bg-ember-50 object-cover" />
                ) : (
                  <span class="grid size-16 shrink-0 place-items-center rounded-xl bg-ember-100 text-ember-700">
                    <Icon name="cat" class="size-7" />
                  </span>
                )}
                <span class="min-w-0 flex-1">
                  <span class="block text-muted">Ankieta o kocie</span>
                  <span class="block text-xl leading-tight font-extrabold">{cat.name}</span>
                  <span class="block text-muted">{cat.meta}</span>
                </span>
                <button type="button" onClick={() => setPickCat(true)} class="link min-h-11 shrink-0 px-1">
                  Zmień
                </button>
              </div>
            ) : (
              <div>
                <label for="f-cat" class="field-label">
                  Którego kota chcesz adoptować?
                </label>
                <select id="f-cat" value={contact.cat} onChange={(e) => setContactField('cat', e.currentTarget.value)} class="field">
                  <option value="">Jeszcze nie wybrałem/am</option>
                  {cats.map((c) => (
                    <option value={c.slug}>
                      {c.name}
                      {c.reserved ? ' (zarezerwowany)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div class="grid gap-5 sm:grid-cols-2">
              {contactInput('fullName', 'Imię i nazwisko', { autoComplete: 'name', maxLength: 120 })}
              {contactInput('phone', 'Telefon kontaktowy', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', maxLength: 20 })}
              {contactInput('email', 'E-mail', { type: 'email', autoComplete: 'email', maxLength: 200 }, true)}
              {contactInput('age', 'Wiek', { inputMode: 'numeric', maxLength: 3, class: `field max-w-32 ${errors.age ? errorClass : ''}` })}
            </div>
            <div>
              <label for="f-address" class="field-label">
                Adres
              </label>
              <textarea
                id="f-address"
                rows={2}
                value={contact.address}
                maxLength={300}
                autoComplete="street-address"
                onInput={(e) => setContactField('address', e.currentTarget.value)}
                aria-invalid={errors.address ? true : undefined}
                aria-describedby={describedBy('address')}
                class={`field resize-y ${errors.address ? errorClass : ''}`}
              />
              <FieldError id="f-address" message={errors.address} />
            </div>
          </div>
        )}

        {step > 0 && <div class="grid gap-7">{STEPS[step - 1].questions.map(questionField)}</div>}

        {isLast && (
          <div class="mt-7 grid gap-5">
            {textField(COMMENT_KEY, 'Chcesz nam coś jeszcze napisać?', { long: true, optional: true })}
            <div>
              <label class={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 bg-white p-4 ${errors.consent ? 'border-red-700' : consent ? 'border-ember-700' : 'border-field'}`}>
                <input
                  id="f-consent"
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.currentTarget.checked);
                    setErrors(({ consent: _, ...rest }) => rest);
                  }}
                  aria-describedby={errors.consent ? 'f-consent-error' : 'rodo'}
                  class="mt-0.5 size-6 shrink-0 accent-ember-700"
                />
                <span class="font-semibold">
                  Wyrażam zgodę na przetwarzanie moich danych osobowych podanych w ankiecie w celu przeprowadzenia adopcji kota.
                </span>
              </label>
              <FieldError id="f-consent" message={errors.consent} />
            </div>
            <p id="rodo" class="text-base leading-relaxed text-muted">
              Administratorem Twoich danych osobowych jest <Legal value={SURVEY_LEGAL.controllerName} label="pełna nazwa stowarzyszenia" />,{' '}
              <Legal value={SURVEY_LEGAL.controllerAddress} label="adres siedziby" />. Dane z ankiety przetwarzamy tylko po to, żeby ją
              ocenić, skontaktować się z Tobą i przeprowadzić adopcję (art. 6 ust. 1 lit. a i b RODO). Podanie danych jest dobrowolne, ale
              bez nich nie przeprowadzimy adopcji. Ankietę widzą tylko osoby ze stowarzyszenia, które prowadzą adopcje. Usuwamy ją
              automatycznie po {RETENTION_LABEL} od wysłania. Masz prawo dostępu do danych, ich poprawienia, usunięcia i ograniczenia
              przetwarzania, prawo wycofania zgody w każdej chwili (bez wpływu na to, co było wcześniej) oraz prawo skargi do Prezesa Urzędu
              Ochrony Danych Osobowych. W sprawie danych: <Legal value={SURVEY_LEGAL.dataContact} label="e-mail lub adres do spraw danych" />.
              Więcej w{' '}
              <a href="/polityka-prywatnosci" class="link">
                polityce prywatności
              </a>
              .
            </p>
          </div>
        )}

        {sendError && (
          <p role="alert" class="mt-6 flex gap-3 rounded-2xl bg-red-50 p-4 font-semibold text-red-900 ring-1 ring-red-200">
            <Icon name="alert" class="mt-0.5 size-6 shrink-0" />
            <span>
              {sendError}
              {phone && (
                <>
                  {' '}
                  Telefon: <span class="whitespace-nowrap tabular-nums">{phone}</span>.
                </>
              )}
            </span>
          </p>
        )}

        <div class="mt-8 flex gap-3">
          {step > 0 && (
            <button type="button" onClick={back} class="btn-secondary flex-1 sm:flex-none">
              <Icon name="arrow-left" class="size-5" />
              Wstecz
            </button>
          )}
          <button type="submit" disabled={sending} class="btn-primary flex-[2] disabled:opacity-60 sm:ml-auto sm:flex-none">
            {isLast ? (sending ? 'Wysyłanie…' : 'Wyślij ankietę') : 'Dalej'}
            {!isLast && <Icon name="arrow-right" class="size-5" />}
          </button>
        </div>
        {step === 0 && <p class="mt-4 text-muted">Odpowiedzi zapisują się na tym urządzeniu, więc możesz wrócić do ankiety później.</p>}
      </form>
    </div>
  );
}
