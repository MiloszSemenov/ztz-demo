/**
 * Zbiórka na stronie „Jak pomóc” (panel → Strona → Zbiórka).
 * Trwa zbiórka: formularz z „Zapisz” i „Zakończ zbiórkę” (z potwierdzeniem).
 * Nic nie trwa: krótka informacja i „Nowa zbiórka”.
 */
import { useEffect, useState } from 'preact/hooks';
import {
  DESCRIPTION_MAX,
  EMPTY_FORM,
  formFromRow,
  payloadFromForm,
  TITLE_MAX,
  validateForm,
  type FormErrors,
  type FundraiserForm as Form,
  type FundraiserRow,
} from '../../lib/panel/fundraiser-model';
import { ConfirmDialog, Icon, postJson, Toast, useToast } from './ui';
import { shelter } from '../../config/shelter';

/** Podpowiedź o tytule przelewu według wzoru z src/config/shelter.ts. */
const TRANSFER_TITLE_HINT =
  shelter.fundraiserTransferTitle.value === '{zbiórka}'
    ? 'tytułem przelewu będzie tytuł zbiórki'
    : `tytułem przelewu będzie „${shelter.fundraiserTransferTitle.value.replace('{zbiórka}', 'tytuł zbiórki')}”`;

export interface FundraiserCatOption {
  id: string;
  name: string;
}

interface Props {
  /** Trwająca zbiórka albo null. */
  initial: FundraiserRow | null;
  cats: FundraiserCatOption[];
}

const dayLabel = (iso: string) =>
  new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Warsaw' }).format(new Date(iso));

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: preact.ComponentChildren }) {
  return (
    <div>
      <label for={id} class="field-label">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} class="mt-2 font-semibold text-red-800">
          {error}
        </p>
      ) : (
        hint && <p class="mt-2 text-base text-muted">{hint}</p>
      )}
    </div>
  );
}

export default function FundraiserForm({ initial, cats }: Props) {
  const [row, setRow] = useState<FundraiserRow | null>(initial);
  const [editing, setEditing] = useState(Boolean(initial));
  const [form, setForm] = useState<Form>(initial ? formFromRow(initial) : EMPTY_FORM);
  const [saved, setSaved] = useState<Form>(form);
  const [errors, setErrors] = useState<FormErrors>({});
  const [busy, setBusy] = useState(false);
  const [askEnd, setAskEnd] = useState(false);
  const { toast, show, hide } = useToast();

  const dirty = editing && JSON.stringify(form) !== JSON.stringify(saved);
  const set = (key: keyof Form, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  // Niezapisane zmiany: przeglądarka pyta przed zamknięciem albo przejściem dalej.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [dirty]);

  async function save() {
    const found = validateForm(form);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    setBusy(true);
    try {
      const result = await postJson<FundraiserRow>('/api/panel/fundraiser', { action: 'save', id: row?.id ?? null, ...payloadFromForm(form) });
      const next = formFromRow(result);
      setRow(result);
      setForm(next);
      setSaved(next);
      show({ message: row ? 'Zapisano. Zmiany widać na stronie.' : 'Zapisano. Zbiórka jest na stronie.' });
    } catch (error) {
      show({ message: (error as Error).message, tone: 'error' });
    } finally {
      setBusy(false);
    }
  }

  async function end() {
    if (!row) return;
    setAskEnd(false);
    setBusy(true);
    try {
      await postJson<FundraiserRow>('/api/panel/fundraiser', { action: 'end', id: row.id });
      setRow(null);
      setEditing(false);
      setForm(EMPTY_FORM);
      setSaved(EMPTY_FORM);
      show({ message: 'Zbiórka zakończona. Nie ma jej już na stronie.' });
    } catch (error) {
      show({ message: (error as Error).message, tone: 'error' });
    } finally {
      setBusy(false);
    }
  }

  if (!editing) {
    return (
      <div class="mt-4 max-w-2xl">
        <p class="text-lg">Teraz na stronie nie ma zbiórki.</p>
        <button
          type="button"
          class="btn-primary mt-5 w-full !min-h-14 text-lg sm:w-auto"
          onClick={() => {
            setForm(EMPTY_FORM);
            setSaved(EMPTY_FORM);
            setEditing(true);
          }}
        >
          <Icon name="plus" class="size-6" />
          Nowa zbiórka
        </button>
        <Toast toast={toast} onClose={hide} />
      </div>
    );
  }

  const invalid = (key: keyof Form) => (errors[key] ? { 'aria-invalid': true, 'aria-describedby': `f-${key}-error` } : {});

  return (
    <div class="mt-4 max-w-2xl">
      <p class="text-lg">
        {row ? (
          <>
            Ta zbiórka jest teraz na stronie{' '}
            <a href="/jak-pomoc" class="link" target="_blank" rel="noopener">
              „Jak pomóc”
            </a>
            .
          </>
        ) : (
          'Nowa zbiórka pojawi się na stronie „Jak pomóc” od razu po zapisaniu.'
        )}
      </p>

      <form
        class="mt-6 space-y-6"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <Field id="f-title" label="Tytuł" error={errors.title}>
          <input
            id="f-title"
            class="field bg-white"
            maxLength={TITLE_MAX}
            value={form.title}
            placeholder="np. Zbieramy na operację łapy"
            onInput={(e) => set('title', e.currentTarget.value)}
            {...invalid('title')}
          />
        </Field>

        <Field id="f-description" label="Opis" hint="Nie trzeba wypełniać." error={errors.description}>
          <textarea
            id="f-description"
            class="field min-h-32 resize-y bg-white leading-relaxed"
            rows={4}
            maxLength={DESCRIPTION_MAX}
            value={form.description}
            placeholder="Na co zbieracie i dlaczego."
            onInput={(e) => set('description', e.currentTarget.value)}
            {...invalid('description')}
          />
        </Field>

        <Field id="f-catId" label="Kot" hint="Zdjęcie kota pokaże się przy zbiórce.">
          <select id="f-catId" class="field bg-white" value={form.catId} onChange={(e) => set('catId', e.currentTarget.value)}>
            <option value="">Bez kota</option>
            {cats.map((cat) => (
              <option value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </Field>

        <Field id="f-pomagamUrl" label="Link do zbiórki na pomagam.pl" hint={`Bez linku przy zbiórce pokażemy numer konta, a ${TRANSFER_TITLE_HINT}.`} error={errors.pomagamUrl}>
          <input
            id="f-pomagamUrl"
            type="url"
            inputMode="url"
            class="field bg-white"
            value={form.pomagamUrl}
            placeholder="https://pomagam.pl/…"
            onInput={(e) => set('pomagamUrl', e.currentTarget.value)}
            {...invalid('pomagamUrl')}
          />
        </Field>

        <div class="grid gap-6 sm:grid-cols-2">
          <Field id="f-goal" label="Cel (zł)" hint="Nie trzeba wypełniać." error={errors.goal}>
            <input
              id="f-goal"
              inputMode="decimal"
              class="field bg-white"
              value={form.goal}
              placeholder="np. 10000"
              onInput={(e) => set('goal', e.currentTarget.value)}
              {...invalid('goal')}
            />
          </Field>
          <Field
            id="f-raised"
            label="Zebrano do tej pory (zł)"
            hint={row?.raised_updated_at ? `Ostatnio wpisano ${dayLabel(row.raised_updated_at)}.` : 'Nie trzeba wypełniać.'}
            error={errors.raised}
          >
            <input
              id="f-raised"
              inputMode="decimal"
              class="field bg-white"
              value={form.raised}
              placeholder="np. 2500"
              onInput={(e) => set('raised', e.currentTarget.value)}
              {...invalid('raised')}
            />
          </Field>
        </div>

        <Field id="f-endsAt" label="Ostatni dzień zbiórki" hint="Następnego dnia zbiórka sama zniknie ze strony. Nie trzeba wypełniać." error={errors.endsAt}>
          <input
            id="f-endsAt"
            type="date"
            class="field bg-white"
            value={form.endsAt}
            onInput={(e) => set('endsAt', e.currentTarget.value)}
            {...invalid('endsAt')}
          />
        </Field>

        <div class="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center">
          <button type="submit" disabled={busy} class="btn-primary w-full !min-h-14 text-lg disabled:opacity-60 sm:w-auto sm:!px-10">
            <Icon name="save" class="size-6" />
            {busy ? 'Zapisuję…' : 'Zapisz'}
          </button>
          {row ? (
            <button type="button" disabled={busy} class="btn-secondary w-full sm:ml-auto sm:w-auto" onClick={() => setAskEnd(true)}>
              Zakończ zbiórkę
            </button>
          ) : (
            <button type="button" disabled={busy} class="btn-secondary w-full sm:ml-auto sm:w-auto" onClick={() => setEditing(false)}>
              Anuluj
            </button>
          )}
        </div>
      </form>

      <ConfirmDialog open={askEnd} title="Zakończyć zbiórkę?" confirmLabel="Zakończ zbiórkę" onConfirm={end} onCancel={() => setAskEnd(false)}>
        Zbiórka zniknie ze strony „Jak pomóc”. Potem możesz dodać nową.
        {dirty && <strong class="mt-2 block text-ink">Niezapisane zmiany w formularzu przepadną.</strong>}
      </ConfirmDialog>

      <Toast toast={toast} onClose={hide} />
    </div>
  );
}
