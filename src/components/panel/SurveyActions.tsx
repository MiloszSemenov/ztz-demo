/**
 * Otwarta ankieta w panelu: kontakt z osobą, decyzja i rezerwacja kota.
 * Wszystko da się cofnąć (toast „Cofnij”), więc bez okien potwierdzenia; tylko usuwanie (admin) pyta.
 */
import { useState } from 'preact/hooks';
import { statusLabel, type Sex, type Status } from '../../lib/cat-common';
import {
  formatDateTime,
  formatPhone,
  phoneHref,
  SURVEY_STATUS_LABEL,
  SURVEY_STATUS_STYLE,
  type SurveyStatus,
} from '../../lib/panel/survey-model';
import { ConfirmDialog, Icon, postJson, Toast, useToast } from './ui';

export interface ActionCat {
  id: string;
  name: string;
  sex: Sex;
  status: Status;
  thumb: string | null;
}

interface Props {
  survey: {
    id: string;
    fullName: string;
    phone: string;
    email: string | null;
    status: SurveyStatus;
    decidedAt: string | null;
    decidedByName: string | null;
  };
  /** Kot z ankiety (null: niewybrany albo już usunięty). */
  cat: ActionCat | null;
  /** Koty do wyboru, gdy w ankiecie nie ma kota. */
  catOptions: ActionCat[];
  isAdmin: boolean;
}

interface SurveyState {
  status: SurveyStatus;
  decided_at: string | null;
  decided_by_name: string | null;
}

const outline = 'flex min-h-14 w-full items-center justify-center gap-2 rounded-full border-2 px-4 text-lg font-bold transition-colors disabled:opacity-50';

export default function SurveyActions({ survey, cat: initialCat, catOptions, isAdmin }: Props) {
  const [state, setState] = useState<SurveyState>({
    status: survey.status,
    decided_at: survey.decidedAt,
    decided_by_name: survey.decidedByName,
  });
  const [changing, setChanging] = useState(false);
  const [cat, setCat] = useState(initialCat);
  const [pickedCat, setPickedCat] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { toast, show, hide } = useToast();

  async function call<T>(url: string, body: unknown): Promise<T | null> {
    setBusy(true);
    try {
      return await postJson<T>(url, body);
    } catch (error) {
      show({ message: (error as Error).message, tone: 'error' });
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function decide(status: SurveyStatus, undo = false) {
    const previous = state.status;
    const result = await call<SurveyState>(`/api/panel/surveys/${survey.id}`, { action: 'decide', status });
    if (!result) return;
    setState({ status: result.status, decided_at: result.decided_at, decided_by_name: result.decided_by_name });
    setChanging(false);
    if (undo) return show({ message: 'Cofnięto.' });
    show({
      message: status === 'pozytywna' ? 'Oznaczono: rozpatrzona pozytywnie.' : status === 'odrzucona' ? 'Oznaczono: odrzucona.' : 'Ankieta wróciła do rozpatrzenia.',
      action: { label: 'Cofnij', onClick: () => decide(previous, true) },
    });
  }

  async function setCatStatus(target: Status, undo = false) {
    if (!cat) return;
    const previous = cat.status;
    const result = await call<{ status: Status }>(`/api/panel/cats/${cat.id}`, { action: 'status', status: target });
    if (!result) return;
    setCat({ ...cat, status: result.status });
    if (undo) return show({ message: `${cat.name}: ${statusLabel(result.status, cat.sex).toLowerCase()}.` });
    show({
      message: `${cat.name}: ${statusLabel(result.status, cat.sex).toLowerCase()} ✓`,
      action: { label: 'Cofnij', onClick: () => setCatStatus(previous, true) },
    });
  }

  async function assignCat() {
    const chosen = catOptions.find((c) => c.id === pickedCat);
    if (!chosen) return;
    const result = await call(`/api/panel/surveys/${survey.id}`, { action: 'cat', catId: chosen.id });
    if (!result) return;
    setCat(chosen);
    show({ message: `Przypisano kota: ${chosen.name}.` });
  }

  async function remove() {
    setConfirmDelete(false);
    const result = await call(`/api/panel/surveys/${survey.id}`, { action: 'delete' });
    if (result) location.href = '/panel/ankiety?usunieto=1';
  }

  const decided = state.status !== 'nowa';
  const style = SURVEY_STATUS_STYLE[state.status];

  return (
    <div>
      {/* Kontakt */}
      <a href={phoneHref(survey.phone, 'tel')} class="btn-primary w-full !min-h-14 text-lg">
        <Icon name="phone" class="size-6" />
        Zadzwoń · <span class="tabular-nums">{formatPhone(survey.phone)}</span>
      </a>
      <div class="mt-3 grid grid-cols-2 gap-3">
        <a href={phoneHref(survey.phone, 'sms')} class="btn-secondary w-full !min-h-14 text-lg">
          <Icon name="message" class="size-5" />
          SMS
        </a>
        {survey.email ? (
          <a href={`mailto:${survey.email}?subject=${encodeURIComponent('Ankieta adopcyjna')}`} class="btn-secondary w-full !min-h-14 text-lg">
            <Icon name="mail" class="size-5" />
            E-mail
          </a>
        ) : (
          <span class="flex min-h-14 items-center justify-center rounded-full border-2 border-dashed border-line px-3 text-center text-base font-semibold text-muted">
            Bez e-maila
          </span>
        )}
      </div>
      {survey.email && <p class="mt-2 truncate text-base text-muted">{survey.email}</p>}

      {/* Decyzja */}
      <section class="mt-6 border-t border-line pt-5" aria-labelledby="decyzja">
        <h2 id="decyzja" class="text-xl">
          Decyzja
        </h2>
        {decided && !changing ? (
          <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span class={`inline-flex items-center gap-2 rounded-full px-3 py-1 font-bold ${style.chip}`}>
                <span class={`size-2.5 rounded-full ${style.dot}`} aria-hidden="true" />
                {SURVEY_STATUS_LABEL[state.status]}
              </span>
              {state.decided_at && (
                <p class="mt-1 text-base text-muted">
                  {formatDateTime(state.decided_at)}
                  {state.decided_by_name && ` · ${state.decided_by_name}`}
                </p>
              )}
            </div>
            <button type="button" onClick={() => setChanging(true)} class="min-h-12 rounded-full px-3 font-semibold text-ember-800 underline underline-offset-4 hover:bg-ember-50">
              Zmień decyzję
            </button>
          </div>
        ) : (
          <>
            <div class="mt-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => decide('pozytywna')}
                aria-pressed={state.status === 'pozytywna'}
                class={`${outline} border-emerald-600 text-emerald-900 hover:bg-emerald-50 aria-pressed:bg-emerald-50`}
              >
                <Icon name="check" class="size-6" strokeWidth={2.5} />
                Pozytywnie
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => decide('odrzucona')}
                aria-pressed={state.status === 'odrzucona'}
                class={`${outline} border-stone-400 text-stone-800 hover:bg-stone-100 aria-pressed:bg-stone-100`}
              >
                <Icon name="x" class="size-6" strokeWidth={2.5} />
                Odrzucona
              </button>
            </div>
            {changing && (
              <div class="mt-2 flex flex-wrap justify-between gap-2">
                <button type="button" disabled={busy} onClick={() => decide('nowa')} class="min-h-12 rounded-full px-3 font-semibold text-muted underline underline-offset-4 hover:bg-ember-50">
                  Wróć do „do rozpatrzenia”
                </button>
                <button type="button" onClick={() => setChanging(false)} class="min-h-12 rounded-full px-3 font-semibold text-ember-800 hover:bg-ember-50">
                  Anuluj
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Rezerwacja kota po pozytywnej decyzji */}
      {state.status === 'pozytywna' && (
        <section class="mt-6 border-t border-line pt-5" aria-labelledby="rezerwacja">
          <h2 id="rezerwacja" class="text-xl">
            Zarezerwować kota?
          </h2>
          {cat ? (
            <>
              <div class="mt-3 flex items-center gap-3">
                {cat.thumb ? (
                  <img src={cat.thumb} alt="" class="size-14 shrink-0 rounded-xl bg-ember-50 object-cover" />
                ) : (
                  <span class="grid size-14 shrink-0 place-items-center rounded-xl bg-ember-100 text-ember-700">
                    <Icon name="cat" class="size-6" />
                  </span>
                )}
                <span>
                  <span class="block text-lg font-extrabold">{cat.name}</span>
                  <span class="text-base text-muted">{statusLabel(cat.status, cat.sex)}</span>
                </span>
              </div>
              {cat.status === 'do_adopcji' && (
                <>
                  <button type="button" disabled={busy} onClick={() => setCatStatus('zarezerwowany')} class="btn-primary mt-4 w-full !min-h-14 text-lg !whitespace-normal disabled:opacity-50">
                    {cat.sex === 'kotka' ? 'Oznacz jako zarezerwowaną' : 'Oznacz jako zarezerwowanego'}
                  </button>
                  <p class="mt-2 text-base text-muted">Na stronie kot dostanie znaczek „{statusLabel('zarezerwowany', cat.sex)}”. Można to cofnąć w zakładce Koty.</p>
                </>
              )}
              {cat.status === 'zarezerwowany' && (
                <p class="mt-3 flex items-center gap-2 font-semibold text-sky-900">
                  <Icon name="check" class="size-5" strokeWidth={3} />
                  {cat.sex === 'kotka' ? 'Kotka jest zarezerwowana.' : 'Kot jest zarezerwowany.'}
                </p>
              )}
              {cat.status === 'adoptowany' && <p class="mt-3 text-muted">Ten kot jest już adoptowany.</p>}
            </>
          ) : catOptions.length > 0 ? (
            <div class="mt-3">
              <label for="wybierz-kota" class="field-label">
                W ankiecie nie wybrano kota. Wybierz kota:
              </label>
              <select id="wybierz-kota" class="field" value={pickedCat} onChange={(e) => setPickedCat(e.currentTarget.value)}>
                <option value="">Wybierz z listy</option>
                {catOptions.map((c) => (
                  <option value={c.id}>
                    {c.name} ({statusLabel(c.status, c.sex).toLowerCase()})
                  </option>
                ))}
              </select>
              <button type="button" disabled={busy || !pickedCat} onClick={assignCat} class="btn-secondary mt-3 w-full disabled:opacity-50">
                Przypisz kota do ankiety
              </button>
            </div>
          ) : (
            <p class="mt-3 text-muted">Nie ma teraz kotów do adopcji.</p>
          )}
        </section>
      )}

      {isAdmin && (
        <div class="mt-8 border-t border-line pt-4">
          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirmDelete(true)}
            class="flex min-h-12 items-center gap-2 rounded-full px-3 font-semibold text-red-800 hover:bg-red-50 disabled:opacity-50"
          >
            <Icon name="trash" class="size-5" />
            Usuń ankietę
          </button>
        </div>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Usunąć tę ankietę na zawsze?"
        confirmLabel="Usuń na zawsze"
        danger
        preferCancel
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      >
        <p>Ankieta ({survey.fullName}) zniknie bezpowrotnie. Tego nie da się cofnąć.</p>
      </ConfirmDialog>

      <Toast toast={toast} onClose={hide} />
    </div>
  );
}
