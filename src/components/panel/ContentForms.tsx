/**
 * Teksty strony w panelu (panel → Strona): wolontariat oraz dane kontaktowe i do przelewu.
 * Płasko, od telefonu: duże pola, jeden „Zapisz” na dole, komunikat „Zapisano”.
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import {
  hasErrors,
  PHONES_MAX,
  RECIPIENT_MAX,
  TRANSFER_TITLE_MAX,
  validateContact,
  VOLUNTEERING_MAX,
  type ContactErrors,
  type ContactFormValue,
} from '../../lib/panel/content-model';
import { Icon, postJson, Toast, useToast } from './ui';

function useLeaveWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [dirty]);
}

function Section({ title, children }: { title: string; children: ComponentChildren }) {
  return (
    <section class="border-t border-line py-6 first:border-t-0 first:pt-1">
      <h2 class="mb-4 text-xl">{title}</h2>
      <div class="space-y-6">{children}</div>
    </section>
  );
}

function SaveRow({ busy, dirty, viewHref }: { busy: boolean; dirty: boolean; viewHref: string }) {
  return (
    <div class="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center">
      <button type="submit" disabled={busy} class="btn-primary w-full !min-h-14 text-lg disabled:opacity-60 sm:w-auto sm:!px-10">
        <Icon name="save" class="size-6" />
        {busy ? 'Zapisuję…' : 'Zapisz'}
      </button>
      {dirty ? (
        <p class="text-base text-muted sm:ml-2" aria-live="polite">
          Masz niezapisane zmiany.
        </p>
      ) : (
        <a href={viewHref} target="_blank" rel="noopener" class="btn-secondary w-full sm:ml-auto sm:w-auto">
          <Icon name="external" class="size-5" />
          Zobacz na stronie
        </a>
      )}
    </div>
  );
}

const errorText = (id: string, message?: string) =>
  message ? (
    <p id={id} class="mt-2 font-semibold text-red-800">
      {message}
    </p>
  ) : null;

// ── Wolontariat ───────────────────────────────────────────────────────

export function VolunteeringForm({ initialText }: { initialText: string }) {
  const [text, setText] = useState(initialText);
  const [saved, setSaved] = useState(initialText);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { toast, show, hide } = useToast();
  const dirty = text !== saved;
  useLeaveWarning(dirty);

  async function save() {
    if (!text.trim()) {
      setError('Wpisz tekst o wolontariacie.');
      document.getElementById('v-text')?.focus();
      return;
    }
    setBusy(true);
    try {
      await postJson('/api/panel/content', { section: 'volunteering', text });
      setSaved(text);
      show({ message: 'Zapisano. Zmiany widać na stronie.' });
    } catch (e) {
      show({ message: (e as Error).message, tone: 'error' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      class="mt-4 max-w-2xl"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <label for="v-text" class="field-label">
        Tekst na stronie „Jak pomóc”
      </label>
      <textarea
        id="v-text"
        class="field min-h-72 resize-y bg-white leading-relaxed"
        rows={10}
        maxLength={VOLUNTEERING_MAX}
        value={text}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'v-text-error' : 'v-text-hint'}
        onInput={(e) => {
          setText(e.currentTarget.value);
          setError('');
        }}
      />
      {errorText('v-text-error', error) ?? (
        <p id="v-text-hint" class="mt-2 text-base text-muted">
          Pusta linia zaczyna nowy akapit. Linia zaczynająca się od „- ” to punkt na liście.
        </p>
      )}
      <div class="mt-6">
        <SaveRow busy={busy} dirty={dirty} viewHref="/jak-pomoc#wolontariat" />
      </div>
      <Toast toast={toast} onClose={hide} />
    </form>
  );
}

// ── Dane kontaktowe i do przelewu ─────────────────────────────────────

export function ContactForm({ initial }: { initial: ContactFormValue }) {
  const [form, setForm] = useState<ContactFormValue>(initial);
  const [saved, setSaved] = useState<ContactFormValue>(initial);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [busy, setBusy] = useState(false);
  const { toast, show, hide } = useToast();
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);
  useLeaveWarning(dirty);

  const set = <K extends keyof ContactFormValue>(key: K, value: ContactFormValue[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const setPhone = (index: number, patch: Partial<ContactFormValue['phones'][number]>) => {
    set(
      'phones',
      form.phones.map((p, i) => (i === index ? { ...p, ...patch } : p)),
    );
  };

  async function save() {
    const found = validateContact(form);
    setErrors(found);
    if (hasErrors(found)) {
      const firstPhone = found.phones ? Object.keys(found.phones)[0] : undefined;
      const firstId = firstPhone !== undefined ? `c-phone-${firstPhone}` : `c-${Object.keys(found).find((k) => k !== 'phones')}`;
      document.getElementById(firstId)?.focus();
      return;
    }
    setBusy(true);
    try {
      await postJson('/api/panel/content', { section: 'contact', ...form });
      setSaved(form);
      show({ message: 'Zapisano. Zmiany widać na stronie.' });
    } catch (e) {
      show({ message: (e as Error).message, tone: 'error' });
    } finally {
      setBusy(false);
    }
  }

  const invalid = (id: string, message?: string) => (message ? { 'aria-invalid': true, 'aria-describedby': `${id}-error` } : {});

  return (
    <form
      class="mt-4 max-w-2xl"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <Section title="Telefony">
        {form.phones.length === 0 && <p class="text-muted">Na stronie nie ma teraz żadnego telefonu.</p>}
        {form.phones.map((phone, i) => {
          const message = errors.phones?.[i];
          return (
            <fieldset class="border-0 p-0">
              <legend class="field-label">Telefon {form.phones.length > 1 ? i + 1 : ''}</legend>
              <div class="grid gap-3 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto]">
                <input
                  id={`c-phone-${i}`}
                  type="tel"
                  inputMode="tel"
                  class="field bg-white"
                  aria-label="Numer"
                  placeholder="Numer, np. 668 251 139"
                  value={phone.number}
                  onInput={(e) => setPhone(i, { number: e.currentTarget.value })}
                  {...invalid(`c-phone-${i}`, message)}
                />
                <input
                  class="field bg-white"
                  aria-label="Kto odbiera"
                  placeholder="Kto odbiera, np. Ania"
                  maxLength={40}
                  value={phone.person}
                  onInput={(e) => setPhone(i, { person: e.currentTarget.value })}
                />
                <button
                  type="button"
                  class="btn-secondary !px-4"
                  onClick={() => set('phones', form.phones.filter((_, j) => j !== i))}
                >
                  <Icon name="x" class="size-5" />
                  Usuń
                </button>
              </div>
              {errorText(`c-phone-${i}-error`, message)}
            </fieldset>
          );
        })}
        {form.phones.length < PHONES_MAX && (
          <button
            type="button"
            class="btn-secondary w-full sm:w-auto"
            onClick={() => set('phones', [...form.phones, { number: '', person: '' }])}
          >
            <Icon name="plus" class="size-5" />
            Dodaj telefon
          </button>
        )}
      </Section>

      <Section title="E-mail">
        <div>
          <label for="c-email" class="field-label">
            Adres e-mail
          </label>
          <input
            id="c-email"
            type="email"
            inputMode="email"
            class="field bg-white"
            value={form.email}
            onInput={(e) => set('email', e.currentTarget.value)}
            {...invalid('c-email', errors.email)}
          />
          {errorText('c-email-error', errors.email)}
        </div>
      </Section>

      <Section title="Przelew">
        <div>
          <label for="c-bankAccount" class="field-label">
            Numer konta
          </label>
          <input
            id="c-bankAccount"
            inputMode="numeric"
            class="field bg-white tabular-nums"
            value={form.bankAccount}
            onInput={(e) => set('bankAccount', e.currentTarget.value)}
            {...invalid('c-bankAccount', errors.bankAccount)}
          />
          {errorText('c-bankAccount-error', errors.bankAccount)}
        </div>
        <div>
          <label for="c-recipient" class="field-label">
            Odbiorca przelewu
          </label>
          <input
            id="c-recipient"
            class="field bg-white"
            maxLength={RECIPIENT_MAX}
            placeholder="Pełna nazwa stowarzyszenia, jak w banku"
            value={form.recipient}
            onInput={(e) => set('recipient', e.currentTarget.value)}
            {...invalid('c-recipient', errors.recipient)}
          />
          {errorText('c-recipient-error', errors.recipient)}
        </div>
        <div>
          <label for="c-transferTitle" class="field-label">
            Tytuł przelewu
          </label>
          <input
            id="c-transferTitle"
            class="field bg-white"
            maxLength={TRANSFER_TITLE_MAX}
            value={form.transferTitle}
            onInput={(e) => set('transferTitle', e.currentTarget.value)}
            {...invalid('c-transferTitle', errors.transferTitle)}
          />
          {errorText('c-transferTitle-error', errors.transferTitle)}
        </div>
      </Section>

      <SaveRow busy={busy} dirty={dirty} viewHref="/kontakt" />
      <Toast toast={toast} onClose={hide} />
    </form>
  );
}
