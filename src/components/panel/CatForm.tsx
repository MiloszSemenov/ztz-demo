/**
 * Formularz kota (dodawanie i edycja).
 * Kolejność: Zdjęcia → Imię → Kotka/Kocur → Wiek → Krótki opis → Status → Zdrowie → Charakter → Więcej informacji.
 * „Zapisz” przyklejony do dołu ekranu. Ostrzeżenie przy wyjściu bez zapisu.
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import {
  g,
  HOME_SUGGESTIONS,
  MONTH_FORMS,
  payloadFromForm,
  pluralPl,
  retagTraits,
  STATUS_STYLE,
  STATUSES,
  statusLabel,
  TEST_LABEL,
  TEST_RESULTS,
  todayIso,
  TRAIT_SUGGESTIONS,
  validateForm,
  YEAR_FORMS,
  YES_NO,
  YES_NO_LABEL,
  type CatForm as Form,
  type Sex,
  type TestResult,
  type YesNo,
} from '../../lib/panel/cat-model';
import PhotoManager from './PhotoManager';
import { ConfirmDialog, Icon, postJson, Toast, useToast } from './ui';

interface Props {
  initial: Form;
  isNew: boolean;
  slug: string | null;
  publicBase: string;
}

type FieldErrors = ReturnType<typeof validateForm>;

// ── Małe klocki ───────────────────────────────────────────────────────

function Section({ title, children, id, aside }: { title: string; children: ComponentChildren; id?: string; aside?: ComponentChildren }) {
  return (
    <section id={id} class="scroll-mt-36 border-t border-line py-6 first:border-t-0 first:pt-1">
      <div class="mb-3 flex items-baseline justify-between gap-3">
        <h2 class="text-xl">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      class="flex min-h-14 w-full items-center gap-4 border-b border-line py-1.5 text-left last:border-0"
    >
      <span class="flex-1">
        <span class="block text-lg font-semibold">{label}</span>
        {hint && <span class="block text-base leading-snug text-muted">{hint}</span>}
      </span>
      <span class={`text-base font-bold ${checked ? 'text-emerald-800' : 'text-muted'}`} aria-hidden="true">
        {checked ? 'Tak' : 'Nie'}
      </span>
      <span
        aria-hidden="true"
        class={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors ${checked ? 'bg-emerald-600' : 'bg-stone-300'}`}
      >
        <span class={`absolute size-6 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-7' : 'translate-x-1'}`} />
      </span>
    </button>
  );
}

/** Przełącznik segmentowy: jedna kontrolka, kilka opcji obok siebie. */
function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  labels,
  size = 'md',
  invalid = false,
}: {
  options: readonly T[];
  value: T | null;
  onChange: (v: T) => void;
  label: string;
  labels: Record<T, string>;
  size?: 'md' | 'lg';
  invalid?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      class={`grid gap-1 rounded-xl border-2 bg-white p-1 ${invalid ? 'border-red-600' : 'border-field'}`}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => (
        <button
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          class={`rounded-lg px-1 font-bold whitespace-nowrap text-ink transition-colors hover:bg-ember-50 aria-pressed:bg-ink aria-pressed:text-white ${
            size === 'lg' ? 'min-h-13 text-xl' : 'min-h-11 text-[0.95rem]'
          }`}
        >
          {labels[option]}
        </button>
      ))}
    </div>
  );
}

function Chips({
  label,
  value,
  suggestions,
  onChange,
  placeholder,
}: {
  label: string;
  value: string[];
  suggestions: string[];
  onChange: (v: string[]) => void;
  placeholder: string;
}) {
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (adding) inputRef.current?.focus();
  }, [adding]);
  const custom = value.filter((v) => !suggestions.includes(v));
  const toggle = (item: string) => onChange(value.includes(item) ? value.filter((v) => v !== item) : [...value, item]);
  const add = () => {
    const item = text.trim().toLocaleLowerCase('pl');
    if (item && !value.includes(item) && value.length < 12) onChange([...value, item]);
    setText('');
    setAdding(false);
  };
  const chip = 'inline-flex min-h-12 items-center gap-1.5 rounded-full border-2 px-4 text-base font-semibold';

  return (
    <div>
      <p class="field-label">{label}</p>
      <div class="flex flex-wrap gap-2">
        {[...suggestions, ...custom].map((item) => {
          const on = value.includes(item);
          return (
            <button
              type="button"
              aria-pressed={on}
              onClick={() => toggle(item)}
              class={`${chip} ${on ? 'border-ink bg-ink text-white' : 'border-field bg-white text-ink'}`}
            >
              {on && <Icon name="check" class="size-4" strokeWidth={3} />}
              {item}
            </button>
          );
        })}
        {!adding && (
          <button type="button" onClick={() => setAdding(true)} class={`${chip} border-dashed border-ember-600 text-ember-900`}>
            <Icon name="plus" class="size-4" strokeWidth={3} />
            Własne
          </button>
        )}
      </div>
      {adding && (
        <div class="mt-3 flex gap-2">
          <input
            class="field"
            value={text}
            placeholder={placeholder}
            maxLength={40}
            onInput={(e) => setText(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                add();
              }
            }}
            ref={inputRef}
          />
          <button type="button" onClick={add} class="btn-primary shrink-0 !px-5">
            Dodaj
          </button>
        </div>
      )}
    </div>
  );
}

// ── Formularz ─────────────────────────────────────────────────────────

export default function CatForm({ initial, isNew: initiallyNew, slug: initialSlug, publicBase }: Props) {
  const [form, setForm] = useState<Form>(initial);
  const [snapshot, setSnapshot] = useState(() => JSON.stringify(initial));
  const [isNew, setIsNew] = useState(initiallyNew);
  const [slug, setSlug] = useState(initialSlug);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [askNoPhoto, setAskNoPhoto] = useState(false);
  const [askArchive, setAskArchive] = useState(false);
  const [leaveTo, setLeaveTo] = useState<string | null>(null);
  const { toast, show, hide } = useToast();
  const allowLeave = useRef(false);

  const dirty = JSON.stringify(form) !== snapshot;
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty || uploading;

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setJustSaved(false);
    if (key in errors) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  // Ostrzeżenie przy zamknięciu karty / odświeżeniu…
  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirtyRef.current || allowLeave.current) return;
      event.preventDefault();
    };
    // …i przy kliknięciu linku w panelu (własne, czytelne okno).
    const onClick = (event: MouseEvent) => {
      if (!dirtyRef.current || allowLeave.current || event.defaultPrevented) return;
      const link = (event.target as Element).closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
      event.preventDefault();
      setLeaveTo(link.href);
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('click', onClick, true);
    };
  }, []);

  function setSex(sex: Sex) {
    setForm((f) => ({ ...f, sex, traits: retagTraits(f.traits, sex) }));
    setJustSaved(false);
    setErrors((e) => ({ ...e, sex: undefined }));
  }

  function trySave() {
    const found = validateForm(form);
    setErrors(found);
    const first = (['name', 'sex', 'age'] as const).find((key) => found[key]);
    if (first) {
      document.getElementById(`pole-${first}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      show({ message: found[first]!, tone: 'error' });
      return;
    }
    if (form.status === 'do_adopcji' && form.photos.length === 0) {
      setAskNoPhoto(true);
      return;
    }
    save();
  }

  async function save() {
    setAskNoPhoto(false);
    setSaving(true);
    try {
      const result = await postJson<{ id: string; slug: string }>('/api/panel/cats', payloadFromForm(form));
      setSnapshot(JSON.stringify(form));
      setSlug(result.slug);
      setJustSaved(true);
      if (isNew) {
        setIsNew(false);
        history.replaceState(null, '', `/panel/koty/${result.id}`);
      }
    } catch (error) {
      show({ message: (error as Error).message, tone: 'error' });
    } finally {
      setSaving(false);
    }
  }

  async function archive() {
    setAskArchive(false);
    try {
      await postJson(`/api/panel/cats/${form.id}`, { action: 'archive' });
      allowLeave.current = true;
      location.href = `/panel?zarchiwizowano=${form.id}`;
    } catch (error) {
      show({ message: (error as Error).message, tone: 'error' });
    }
  }

  const approxNumber = Number.parseInt(form.approxValue, 10) || 0;
  const unitLabel = (unit: 'm' | 'y') => pluralPl(approxNumber || 5, unit === 'm' ? MONTH_FORMS : YEAR_FORMS);
  const descLength = form.description_short.length;
  const male = (m: string, f: string) => g(form.sex, m, f);
  const traitSuggestions = TRAIT_SUGGESTIONS.map(([m, f]) => (form.sex === 'kotka' ? f : m));

  const linkBtn = 'mt-2 inline-flex min-h-12 items-center font-semibold text-ember-800 underline underline-offset-4 hover:text-ember-900';

  return (
    <div class="pb-32">
      <h1 class="text-3xl lg:text-4xl">{isNew ? 'Nowy kot' : form.name || 'Edycja kota'}</h1>

      <div class="mt-5 lg:mt-8 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-14">
        {/* ── Kolumna 1: najważniejsze ── */}
        <div>
          <Section title="Zdjęcia">
            <PhotoManager
              catId={form.id}
              photos={form.photos}
              onChange={(photos) => set('photos', photos)}
              publicBase={publicBase}
              onBusyChange={setUploading}
            />
          </Section>

          <Section title="Imię" id="pole-name">
            <label for="cat-name" class="sr-only">
              Imię kota
            </label>
            <input
              id="cat-name"
              class={`field bg-white text-xl font-semibold ${errors.name ? '!border-red-600' : ''}`}
              value={form.name}
              maxLength={60}
              autocomplete="off"
              autocapitalize="words"
              placeholder="np. Mruczek"
              aria-invalid={Boolean(errors.name)}
              onInput={(e) => set('name', e.currentTarget.value)}
            />
            {errors.name && <p class="mt-2 font-semibold text-red-800">{errors.name}</p>}
            <div id="pole-sex" class="mt-3 scroll-mt-36">
              <Segmented<Sex>
                options={['kotka', 'kocur']}
                value={form.sex}
                onChange={setSex}
                label="Płeć"
                labels={{ kotka: 'Kotka', kocur: 'Kocur' }}
                size="lg"
                invalid={Boolean(errors.sex)}
              />
              {errors.sex && <p class="mt-2 font-semibold text-red-800">{errors.sex}</p>}
            </div>
          </Section>

          <Section title="Wiek" id="pole-age">
            {form.ageMode === 'approx' ? (
              <>
                <div class="flex items-center gap-3">
                  <label class="text-lg font-semibold" for="age-value">
                    ok.
                  </label>
                  <input
                    id="age-value"
                    class="field !w-20 shrink-0 bg-white text-center text-xl font-semibold"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={2}
                    value={form.approxValue}
                    placeholder="?"
                    onInput={(e) => set('approxValue', e.currentTarget.value.replace(/\D/g, '').slice(0, 2))}
                  />
                  <div class="min-w-0 flex-1">
                    <Segmented<'m' | 'y'>
                      options={['m', 'y']}
                      value={form.approxUnit}
                      onChange={(unit) => set('approxUnit', unit)}
                      label="Jednostka"
                      labels={{ m: unitLabel('m'), y: unitLabel('y') }}
                    />
                  </div>
                </div>
                <button type="button" onClick={() => set('ageMode', 'date')} class={linkBtn}>
                  Znam dokładną datę urodzenia
                </button>
              </>
            ) : (
              <>
                <label for="birth-date" class="sr-only">
                  Data urodzenia
                </label>
                <input
                  id="birth-date"
                  type="date"
                  class={`field bg-white ${errors.age ? '!border-red-600' : ''}`}
                  value={form.birthDate}
                  max={todayIso()}
                  onInput={(e) => set('birthDate', e.currentTarget.value)}
                />
                <button type="button" onClick={() => set('ageMode', 'approx')} class={linkBtn}>
                  Podam wiek w przybliżeniu
                </button>
              </>
            )}
            {errors.age ? (
              <p class="mt-1 font-semibold text-red-800">{errors.age}</p>
            ) : (
              <p class="text-base text-muted">Nie wiesz? Zostaw puste. Wiek na stronie sam się aktualizuje.</p>
            )}
          </Section>

          <Section
            title="Krótki opis"
            aside={<span class={`text-base tabular-nums ${descLength > 180 ? 'font-bold text-ember-800' : 'text-muted'}`}>{descLength} / 200</span>}
          >
            <label for="short" class="sr-only">
              Krótki opis
            </label>
            <textarea
              id="short"
              class="field min-h-28 resize-y bg-white leading-snug"
              rows={3}
              maxLength={200}
              value={form.description_short}
              placeholder="1–2 zdania, które zachęcą do poznania kota. Widać je na karcie kota."
              onInput={(e) => set('description_short', e.currentTarget.value)}
            />
          </Section>

          <Section title="Status">
            <div role="radiogroup" aria-label="Status">
              {STATUSES.map((status) => {
                const on = form.status === status;
                return (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => set('status', status)}
                    class="flex min-h-13 w-full items-center gap-3 text-left text-lg"
                  >
                    <span
                      aria-hidden="true"
                      class={`grid size-7 shrink-0 place-items-center rounded-full border-2 ${on ? 'border-transparent ' + STATUS_STYLE[status].dot : 'border-stone-300 bg-white'}`}
                    >
                      {on && <span class="size-2.5 rounded-full bg-white" />}
                    </span>
                    <span class={on ? 'font-extrabold' : 'font-semibold text-muted'}>{statusLabel(status, form.sex)}</span>
                  </button>
                );
              })}
            </div>
          </Section>
        </div>

        {/* ── Kolumna 2: zdrowie, charakter, więcej ── */}
        <div class="border-t border-line lg:border-0">
          <Section title="Zdrowie">
            <Toggle label={male('Zaszczepiony', 'Zaszczepiona')} checked={form.vaccinated} onChange={(v) => set('vaccinated', v)} />
            <Toggle label={male('Zaczipowany', 'Zaczipowana')} checked={form.chipped} onChange={(v) => set('chipped', v)} />
            <Toggle label={male('Odrobaczony', 'Odrobaczona')} checked={form.dewormed} onChange={(v) => set('dewormed', v)} />
            <Toggle
              label={male('Wykastrowany', 'Wykastrowana')}
              checked={form.neutered}
              onChange={(v) => set('neutered', v)}
              hint="Młode kocięta zwykle jeszcze nie"
            />
          </Section>

          <Section title="Dogaduje się z…">
            <div class="space-y-2.5">
              {(
                [
                  ['good_with_kids', 'dziećmi'],
                  ['good_with_dogs', 'psami'],
                  ['good_with_cats', 'kotami'],
                ] as const
              ).map(([key, label]) => (
                <div class="grid grid-cols-[4.25rem_1fr] items-center gap-2.5">
                  <span class="text-base font-semibold">{label}</span>
                  <Segmented<YesNo>
                    options={YES_NO}
                    value={form[key]}
                    onChange={(v) => set(key, v)}
                    label={`Dogaduje się z ${label}`}
                    labels={YES_NO_LABEL}
                  />
                </div>
              ))}
            </div>
          </Section>

          <details class="group border-t border-line">
            <summary class="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 py-4 [&::-webkit-details-marker]:hidden">
              <span>
                <span class="block text-xl font-extrabold tracking-[-0.02em]">Więcej informacji</span>
                <span class="block text-base text-muted group-open:hidden">Opis, umaszczenie, testy, cechy… Nie trzeba wypełniać.</span>
              </span>
              <Icon name="chevron-down" class="size-6 shrink-0 transition-transform group-open:rotate-180" />
            </summary>
            <div class="space-y-6 pb-6">
              <div>
                <label for="desc" class="field-label">
                  Pełny opis
                </label>
                <textarea
                  id="desc"
                  class="field min-h-40 resize-y bg-white leading-relaxed"
                  rows={6}
                  maxLength={5000}
                  value={form.description}
                  placeholder="Historia kota, jaki jest na co dzień, czego potrzebuje. Pusta linia = nowy akapit."
                  onInput={(e) => set('description', e.currentTarget.value)}
                />
              </div>

              <div>
                <label for="color" class="field-label">
                  Umaszczenie
                </label>
                <input
                  id="color"
                  class="field bg-white"
                  maxLength={80}
                  value={form.color}
                  placeholder="np. bury pręgowany, czarno-biały"
                  onInput={(e) => set('color', e.currentTarget.value)}
                />
              </div>

              <Chips
                label="Cechy charakteru"
                value={form.traits}
                suggestions={traitSuggestions}
                onChange={(v) => set('traits', v)}
                placeholder="np. lubi wędki"
              />

              <Chips
                label="Jakiego domu szuka"
                value={form.preferred_home}
                suggestions={HOME_SUGGESTIONS}
                onChange={(v) => set('preferred_home', v)}
                placeholder="np. dom z balkonem z siatką"
              />

              <div class="space-y-2.5">
                <p class="field-label !mb-0">Testy</p>
                {(
                  [
                    ['fiv', 'FIV'],
                    ['felv', 'FeLV'],
                  ] as const
                ).map(([key, label]) => (
                  <div class="grid grid-cols-[4.25rem_1fr] items-center gap-2.5">
                    <span class="text-base font-semibold">{label}</span>
                    <Segmented<TestResult>
                      options={TEST_RESULTS}
                      value={form[key]}
                      onChange={(v) => set(key, v)}
                      label={`Test ${label}`}
                      labels={TEST_LABEL}
                    />
                  </div>
                ))}
              </div>

              <div>
                <label for="special" class="field-label">
                  Specjalne potrzeby
                </label>
                <textarea
                  id="special"
                  class="field min-h-24 resize-y bg-white"
                  rows={3}
                  maxLength={2000}
                  value={form.special_needs}
                  placeholder="np. karma nerkowa, leki, kontrola u weterynarza co pół roku"
                  onInput={(e) => set('special_needs', e.currentTarget.value)}
                />
              </div>

              <div>
                <label for="intake" class="field-label">
                  Data przyjęcia pod opiekę
                </label>
                <input
                  id="intake"
                  type="date"
                  class="field bg-white"
                  value={form.intake_date}
                  max={todayIso()}
                  onInput={(e) => set('intake_date', e.currentTarget.value || todayIso())}
                />
                <p class="mt-2 text-base text-muted">Po pół roku na stronie pojawi się znaczek „Długo czeka na dom”.</p>
              </div>

              <Toggle
                label="Wyróżnij na stronie głównej"
                hint="Duże zdjęcie na górze strony głównej"
                checked={form.featured}
                onChange={(v) => set('featured', v)}
              />
            </div>
          </details>

          {!isNew && (
            <div class="border-t border-line pt-6">
              <button type="button" onClick={() => setAskArchive(true)} class="btn-secondary w-full sm:w-auto">
                <Icon name="archive" class="size-5" />
                Przenieś do archiwum
              </button>
              <p class="mt-2 text-base text-muted">Kot zniknie ze strony. Można go potem przywrócić.</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Przyklejony pasek zapisu ── */}
      <div class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-12px_rgb(31_26_23/0.25)] backdrop-blur">
        <div class="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 lg:px-8">
          {justSaved && !dirty ? (
            <>
              <p class="flex flex-1 items-center gap-2 text-lg font-extrabold text-emerald-800" role="status">
                <Icon name="check" class="size-7" strokeWidth={3} />
                Zapisano
              </p>
              {slug && (
                <a href={`/koty/${slug}?v=${Date.now()}`} class="btn-secondary !px-4">
                  <Icon name="external" class="size-5" />
                  Zobacz na stronie
                </a>
              )}
              <a href="/panel" class="btn-primary hidden !px-5 sm:inline-flex">
                Wróć do listy
              </a>
            </>
          ) : (
            <>
              <p class="hidden flex-1 text-base text-muted sm:block" aria-live="polite">
                {uploading ? 'Czekam, aż zdjęcia się wyślą…' : dirty ? 'Masz niezapisane zmiany.' : isNew ? '' : 'Bez zmian.'}
              </p>
              <button
                type="button"
                onClick={trySave}
                disabled={saving || uploading}
                class="btn-primary w-full !min-h-14 text-lg disabled:opacity-60 sm:w-auto sm:!px-10"
              >
                <Icon name="save" class="size-6" />
                {saving ? 'Zapisuję…' : uploading ? 'Czekam na zdjęcia…' : 'Zapisz'}
              </button>
            </>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={askNoPhoto}
        title="Kot bez zdjęcia"
        confirmLabel="Zapisz mimo to"
        cancelLabel="Dodam zdjęcie"
        onConfirm={save}
        onCancel={() => setAskNoPhoto(false)}
      >
        Kot bez zdjęcia nie pojawi się na stronie głównej, a na liście kotów będzie na końcu. Zapisać mimo to?
      </ConfirmDialog>

      <ConfirmDialog
        open={askArchive}
        title={`Przenieść „${form.name}” do archiwum?`}
        confirmLabel="Przenieś do archiwum"
        onConfirm={archive}
        onCancel={() => setAskArchive(false)}
      >
        Kot zniknie ze strony. W każdej chwili przywrócisz go w zakładce „Archiwum”.
        {dirty && <strong class="mt-2 block text-ink">Niezapisane zmiany w formularzu przepadną.</strong>}
      </ConfirmDialog>

      <ConfirmDialog
        open={Boolean(leaveTo)}
        title="Masz niezapisane zmiany"
        confirmLabel="Wyjdź bez zapisywania"
        cancelLabel="Zostań"
        preferCancel
        onConfirm={() => {
          allowLeave.current = true;
          location.href = leaveTo!;
        }}
        onCancel={() => setLeaveTo(null)}
      >
        Jeśli wyjdziesz teraz, zmiany przepadną. Żeby je zachować, kliknij „Zostań”, a potem „Zapisz”.
      </ConfirmDialog>

      <Toast toast={toast} onClose={hide} raised />
    </div>
  );
}
