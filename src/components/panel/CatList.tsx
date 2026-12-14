/**
 * Lista kotów w panelu.
 * Telefon: wyszukiwarka przyklejona u góry, koty w grupach według statusu (adoptowane zwinięte),
 * „Zmień” = arkusz statusu, dotknięcie kota = edycja, „Dodaj kota” na dole pod kciukiem.
 * Komputer: tabela z sortowaniem i filtrami.
 */
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { ageShort, STATUS_STYLE, STATUSES, statusLabel, type Sex, type Status } from '../../lib/panel/cat-model';

const GROUP: Record<Status, { label: string; text: string }> = {
  do_adopcji: { label: 'Do adopcji', text: 'text-ember-800' },
  zarezerwowany: { label: 'Zarezerwowane', text: 'text-sky-800' },
  adoptowany: { label: 'Adoptowane', text: 'text-emerald-800' },
};
import { ConfirmDialog, Icon, postJson, Toast, useToast } from './ui';

export interface ListCat {
  id: string;
  slug: string;
  name: string;
  sex: Sex;
  status: Status;
  archived_at: string | null;
  intake_date: string;
  updated_at: string;
  birth_date: string | null;
  birth_date_approx: boolean;
  thumb: string | null;
}

interface Props {
  cats: ListCat[];
  isAdmin: boolean;
  /** Kot właśnie przeniesiony do archiwum z formularza (toast „Cofnij”). */
  archivedId?: string | null;
}

type Filter = 'all' | Status;
type SortKey = 'name' | 'status' | 'intake_date' | 'updated_at';

const FILTER_LABEL: Record<Filter, string> = {
  all: 'Wszystkie',
  do_adopcji: 'Do adopcji',
  zarezerwowany: 'Zarezerwowane',
  adoptowany: 'Adoptowane',
};

const normalize = (s: string) =>
  s
    .toLocaleLowerCase('pl')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ł/g, 'l');

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'numeric', year: 'numeric' }).format(new Date(iso));

const collator = new Intl.Collator('pl');

export default function CatList({ cats: initialCats, isAdmin, archivedId }: Props) {
  const [cats, setCats] = useState(initialCats);
  const [tab, setTab] = useState<'active' | 'archive'>('active');
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'name', dir: 1 });
  const [statusFor, setStatusFor] = useState<ListCat | null>(null);
  const [deleteFor, setDeleteFor] = useState<ListCat | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [showAdopted, setShowAdopted] = useState(false);
  const { toast, show, hide } = useToast();
  const sheetRef = useRef<HTMLDialogElement>(null);

  const patch = (id: string, changes: Partial<ListCat>) =>
    setCats((list) => list.map((cat) => (cat.id === id ? { ...cat, ...changes } : cat)));

  async function runAction(cat: ListCat, body: Record<string, string>) {
    setBusyId(cat.id);
    try {
      return await postJson<{ status: Status; archived_at: string | null }>(`/api/panel/cats/${cat.id}`, body);
    } catch (error) {
      show({ message: (error as Error).message, tone: 'error' });
      return null;
    } finally {
      setBusyId(null);
    }
  }

  async function restore(cat: ListCat, fromUndo = false) {
    const result = await runAction(cat, { action: 'restore' });
    if (!result) return;
    patch(cat.id, { archived_at: null });
    show({ message: fromUndo ? `„${cat.name}” ${cat.sex === 'kotka' ? 'wróciła' : 'wrócił'} na listę.` : `Przywrócono „${cat.name}”.` });
  }

  // Toast „Cofnij” po archiwizacji z formularza.
  useEffect(() => {
    if (!archivedId) return;
    const cat = initialCats.find((c) => c.id === archivedId);
    const url = new URL(location.href);
    url.searchParams.delete('zarchiwizowano');
    history.replaceState(null, '', url.pathname + url.search);
    if (cat) {
      show({
        message: `Przeniesiono „${cat.name}” do archiwum.`,
        action: { label: 'Cofnij', onClick: () => restore(cat, true) },
      });
    }
  }, []);

  // Arkusz statusu (od dołu na telefonie).
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    if (statusFor && !sheet.open) sheet.showModal();
    if (!statusFor && sheet.open) sheet.close();
  }, [statusFor]);

  async function changeStatus(cat: ListCat, status: Status) {
    setStatusFor(null);
    if (status === cat.status) return;
    const previous = cat.status;
    patch(cat.id, { status });
    const result = await runAction(cat, { action: 'status', status });
    if (!result) {
      patch(cat.id, { status: previous });
      return;
    }
    show({ message: `${cat.name}: ${statusLabel(status, cat.sex).toLowerCase()} ✓` });
  }

  async function hardDelete(cat: ListCat) {
    setDeleteFor(null);
    setDeleteConfirmText('');
    const result = await runAction(cat, { action: 'delete' });
    if (!result) return;
    setCats((list) => list.filter((c) => c.id !== cat.id));
    show({ message: `Usunięto na zawsze: „${cat.name}”.` });
  }

  const active = cats.filter((cat) => !cat.archived_at);
  const archived = cats.filter((cat) => cat.archived_at);

  const visible = useMemo(() => {
    const q = normalize(query.trim());
    const base = tab === 'active' ? active : archived;
    const filtered = base.filter(
      (cat) => (tab === 'archive' || filter === 'all' || cat.status === filter) && (!q || normalize(cat.name).includes(q)),
    );
    const order = (cat: ListCat) => STATUSES.indexOf(cat.status);
    return filtered.sort((a, b) => {
      let diff = 0;
      if (sort.key === 'name') diff = collator.compare(a.name, b.name);
      else if (sort.key === 'status') diff = order(a) - order(b) || collator.compare(a.name, b.name);
      else diff = a[sort.key].localeCompare(b[sort.key]);
      return diff * sort.dir;
    });
  }, [cats, tab, filter, query, sort]);

  // Telefon: grupy według statusu, zawsze alfabetycznie, bez filtrów.
  const groups = useMemo(() => {
    const q = normalize(query.trim());
    const match = (cat: ListCat) => !q || normalize(cat.name).includes(q);
    const byName = (a: ListCat, b: ListCat) => collator.compare(a.name, b.name);
    return {
      active: STATUSES.map((status) => ({ status, cats: active.filter((c) => c.status === status && match(c)).sort(byName) })),
      archive: archived.filter(match).sort(byName),
    };
  }, [cats, query]);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: active.length, do_adopcji: 0, zarezerwowany: 0, adoptowany: 0 };
    for (const cat of active) c[cat.status] += 1;
    return c;
  }, [cats]);

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: key === 'updated_at' ? -1 : 1 }));

  const statusPill = (cat: ListCat, large = false) => (
    <button
      type="button"
      disabled={busyId === cat.id}
      onClick={() => setStatusFor(cat)}
      aria-label={`Status: ${statusLabel(cat.status, cat.sex)}. Zmień status`}
      class={`inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full px-4 font-bold ring-1 transition-opacity disabled:opacity-50 ${STATUS_STYLE[cat.status].pill} ${large ? 'text-base' : 'text-[0.95rem]'}`}
    >
      <span class={`size-2.5 rounded-full ${STATUS_STYLE[cat.status].dot}`} aria-hidden="true" />
      {statusLabel(cat.status, cat.sex)}
      <Icon name="chevron-down" class="size-4" />
    </button>
  );

  const thumb = (cat: ListCat, size: string) =>
    cat.thumb ? (
      <img src={cat.thumb} alt="" loading="lazy" decoding="async" class={`${size} shrink-0 rounded-xl bg-ember-50 object-cover`} />
    ) : (
      <span class={`${size} grid shrink-0 place-items-center rounded-xl bg-ember-50 text-ember-400`} title="Brak zdjęcia">
        <Icon name="camera" class="size-6" />
      </span>
    );

  const sortHeader = (label: string, k: SortKey) => (
    <th scope="col" class="p-0" aria-sort={sort.key === k ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
      <button type="button" onClick={() => toggleSort(k)} class="flex min-h-12 w-full items-center gap-1 px-4 text-left font-bold hover:text-ember-800">
        {label}
        <Icon
          name={sort.key === k && sort.dir === -1 ? 'chevron-down' : 'chevron-up'}
          class={`size-4 ${sort.key === k ? 'opacity-100' : 'opacity-25'}`}
        />
      </button>
    </th>
  );

  const mobileRow = (cat: ListCat) => (
    <li class="flex items-center gap-3 border-b border-line last:border-0">
      <a href={`/panel/koty/${cat.id}`} class="flex min-h-[4.5rem] min-w-0 flex-1 items-center gap-3 py-2">
        {thumb(cat, 'size-14')}
        <span class="min-w-0">
          <span class="block text-lg leading-tight font-extrabold break-words">{cat.name}</span>
          <span class="block text-base leading-snug text-muted">{cat.sex === 'kotka' ? 'Kotka' : 'Kocur'}</span>
          {ageShort(cat.birth_date, cat.birth_date_approx) && (
            <span class="block text-base leading-snug text-muted">{ageShort(cat.birth_date, cat.birth_date_approx)}</span>
          )}
        </span>
      </a>
      {tab === 'active' ? (
        <button
          type="button"
          disabled={busyId === cat.id}
          onClick={() => setStatusFor(cat)}
          aria-label={`${cat.name}: ${statusLabel(cat.status, cat.sex)}. Zmień status`}
          class="-mr-2 flex min-h-12 shrink-0 items-center gap-1 rounded-full px-3 text-base font-semibold text-muted hover:bg-ember-50 hover:text-ink disabled:opacity-50"
        >
          Zmień status
          <Icon name="chevron-down" class="size-4" />
        </button>
      ) : (
        <button
          type="button"
          disabled={busyId === cat.id}
          onClick={() => restore(cat)}
          class="-mr-2 flex min-h-12 shrink-0 items-center gap-1.5 rounded-full px-3 text-base font-semibold text-ember-800 hover:bg-ember-50 disabled:opacity-50"
        >
          <Icon name="undo" class="size-4" />
          Przywróć
        </button>
      )}
    </li>
  );

  const searching = query.trim().length > 0;
  const mobileEmpty = tab === 'active' ? groups.active.every((g) => g.cats.length === 0) : groups.archive.length === 0;

  return (
    <div>
      <div class="hidden flex-wrap items-center justify-between gap-4 lg:flex">
        <h1 class="text-4xl">Koty</h1>
        <a href="/panel/koty/nowy" class="btn-primary !min-h-14 text-lg">
          <Icon name="plus" class="size-6" strokeWidth={2.5} />
          Dodaj kota
        </a>
      </div>
      <h1 class="sr-only lg:hidden">{tab === 'archive' ? 'Archiwum kotów' : 'Koty'}</h1>

      {/* Komputer: zakładki koty / archiwum */}
      <div class="mt-6 hidden rounded-2xl bg-ember-50 p-1 lg:inline-grid lg:grid-cols-2" role="tablist" aria-label="Widok listy">
        {(['active', 'archive'] as const).map((t) => (
          <button
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            class="min-h-12 rounded-xl px-6 font-bold text-muted aria-selected:bg-white aria-selected:text-ink aria-selected:shadow-sm"
          >
            {t === 'active' ? `Koty (${active.length})` : `Archiwum (${archived.length})`}
          </button>
        ))}
      </div>

      {/* Szukanie: na telefonie przyklejone pod nagłówkiem */}
      <div class="sticky top-16 z-20 -mx-4 -mt-6 border-b border-line bg-cream/95 px-4 py-3 backdrop-blur lg:static lg:mx-0 lg:mt-4 lg:flex lg:items-center lg:gap-3 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
        {tab === 'archive' && (
          <button
            type="button"
            onClick={() => setTab('active')}
            class="-ml-2 mb-2 flex min-h-12 items-center gap-2 rounded-full px-2 pr-4 text-lg font-bold hover:bg-ember-50 lg:hidden"
          >
            <Icon name="arrow-left" class="size-6" />
            Archiwum
          </button>
        )}
        <label class="relative block lg:w-80">
          <span class="sr-only">Szukaj kota po imieniu</span>
          <Icon name="search" class="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onInput={(e) => setQuery(e.currentTarget.value)}
            placeholder={tab === 'archive' ? 'Szukaj w archiwum' : 'Szukaj kota po imieniu'}
            class="field bg-white pl-12"
            enterkeyhint="search"
            autocomplete="off"
          />
        </label>
        {tab === 'active' && (
          <div class="hidden flex-wrap gap-2 lg:flex" role="group" aria-label="Pokaż status">
            {(['all', ...STATUSES] as Filter[]).map((f) => (
              <button
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                class="min-h-12 shrink-0 rounded-full border-2 border-field bg-white px-4 font-semibold whitespace-nowrap aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
              >
                {FILTER_LABEL[f]} <span class="opacity-70">({counts[f]})</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Telefon: grupy */}
      <div class="pb-24 lg:hidden">
        {mobileEmpty && (
          <div class="py-10 text-center">
            <p class="text-xl font-bold">
              {searching
                ? 'Nie znaleziono kota o tym imieniu.'
                : tab === 'archive'
                  ? 'Archiwum jest puste.'
                  : 'Nie ma jeszcze żadnego kota.'}
            </p>
            {!searching && tab === 'active' && <p class="mt-2 text-muted">Kliknij „Dodaj kota” na dole ekranu.</p>}
          </div>
        )}

        {tab === 'active' &&
          groups.active.map(({ status, cats: list }) => {
            if (list.length === 0) return null;
            const collapsible = status === 'adoptowany' && !searching;
            const open = !collapsible || showAdopted;
            const heading = (
              <>
                <span class={`size-2.5 rounded-full ${STATUS_STYLE[status].dot}`} aria-hidden="true" />
                <span class="flex-1">
                  {GROUP[status].label} · {list.length}
                </span>
              </>
            );
            return (
              <section class="mt-5" aria-label={GROUP[status].label}>
                {collapsible ? (
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setShowAdopted((v) => !v)}
                    class={`flex min-h-12 w-full items-center gap-2 text-left text-base font-bold ${GROUP[status].text}`}
                  >
                    {heading}
                    <span class="flex items-center gap-1 font-semibold">
                      {open ? 'Ukryj' : 'Pokaż'}
                      <Icon name="chevron-down" class={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} />
                    </span>
                  </button>
                ) : (
                  <h2 class={`flex items-center gap-2 text-base font-bold tracking-normal ${GROUP[status].text}`}>{heading}</h2>
                )}
                {open && <ul class="mt-1">{list.map(mobileRow)}</ul>}
              </section>
            );
          })}

        {tab === 'archive' && groups.archive.length > 0 && <ul class="mt-3">{groups.archive.map(mobileRow)}</ul>}

        {tab === 'active' && archived.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setTab('archive');
              window.scrollTo({ top: 0 });
            }}
            class="mt-6 flex min-h-14 w-full items-center gap-3 border-t border-line text-left font-semibold text-muted"
          >
            <Icon name="archive" class="size-5" />
            <span class="flex-1">Archiwum · {archived.length}</span>
            <Icon name="chevron-right" class="size-5" />
          </button>
        )}
      </div>

      {/* Telefon: „Dodaj kota” pod kciukiem, nad dolnymi zakładkami */}
      {tab === 'active' && (
        <div class="fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-20 bg-gradient-to-t from-cream from-60% to-transparent px-4 pt-5 pb-3 lg:hidden">
          <a href="/panel/koty/nowy" class="btn-primary w-full !min-h-14 text-lg shadow-[0_6px_16px_-6px_rgb(132_69_18/0.5)]">
            <Icon name="plus" class="size-6" strokeWidth={2.5} />
            Dodaj kota
          </a>
        </div>
      )}

      {/* Komputer: pusto */}
      {visible.length === 0 && (
        <p class="mt-10 hidden text-center text-xl font-bold lg:block">
          {query
            ? 'Nie znaleziono kota o tym imieniu.'
            : tab === 'archive'
              ? 'Archiwum jest puste.'
              : active.length === 0
                ? 'Nie ma jeszcze żadnego kota. Kliknij „Dodaj kota”.'
                : 'Brak kotów z tym statusem.'}
        </p>
      )}

      {/* Komputer: tabela */}
      {visible.length > 0 && (
        <div class="mt-6 hidden overflow-hidden rounded-2xl bg-white ring-1 ring-line lg:block">
          <table class="w-full text-left">
            <thead class="border-b border-line bg-ember-50/60 text-base">
              <tr>
                <th scope="col" class="w-20 px-4">
                  <span class="sr-only">Zdjęcie</span>
                </th>
                {sortHeader("Imię", "name")}
                {tab === 'active' && sortHeader("Status", "status")}
                {sortHeader("Przyjęty", "intake_date")}
                {sortHeader("Ostatnia zmiana", "updated_at")}
                {tab === 'archive' && (
                  <th scope="col" class="px-4 text-right font-bold">
                    Akcje
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {visible.map((cat) => (
                <tr class="border-b border-line last:border-0 hover:bg-ember-50/40">
                  <td class="px-4 py-2">
                    {thumb(cat, "size-12")}
                  </td>
                  <td class="px-4 py-2">
                    <a href={`/panel/koty/${cat.id}`} class="text-lg font-extrabold hover:text-ember-800 hover:underline">
                      {cat.name}
                    </a>
                    <span class="block text-sm text-muted">
                      {cat.sex === 'kotka' ? 'Kotka' : 'Kocur'}
                      {ageShort(cat.birth_date, cat.birth_date_approx) && ` · ${ageShort(cat.birth_date, cat.birth_date_approx)}`}
                    </span>
                  </td>
                  {tab === 'active' && (
                    <td class="px-4 py-2">
                      {statusPill(cat)}
                    </td>
                  )}
                  <td class="px-4 py-2 tabular-nums text-muted">{formatDate(cat.intake_date)}</td>
                  <td class="px-4 py-2 tabular-nums text-muted">{formatDate(cat.updated_at)}</td>
                  {tab === 'archive' && (
                    <td class="px-4 py-2">
                      <div class="flex justify-end gap-2">
                        <button type="button" disabled={busyId === cat.id} onClick={() => restore(cat)} class="btn-secondary !min-h-11 !px-4 disabled:opacity-50">
                          <Icon name="undo" class="size-5" />
                          Przywróć
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            disabled={busyId === cat.id}
                            onClick={() => setDeleteFor(cat)}
                            class="btn !min-h-11 border-2 border-red-700 !px-4 text-red-800 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Icon name="trash" class="size-5" />
                            Usuń na zawsze
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Admin na telefonie: trwałe usuwanie pod listą archiwum */}
      {isAdmin && tab === 'archive' && archived.length > 0 && (
        <details class="mt-6 lg:hidden">
          <summary class="min-h-12 cursor-pointer py-3 font-semibold text-muted">Trwałe usuwanie (administrator)</summary>
          <ul class="mt-2 space-y-2">
            {archived.map((cat) => (
              <li class="flex items-center justify-between gap-3 border-b border-line py-2 last:border-0">
                <span class="truncate font-bold">{cat.name}</span>
                <button
                  type="button"
                  onClick={() => setDeleteFor(cat)}
                  class="btn shrink-0 border-2 border-red-700 !px-4 text-red-800 hover:bg-red-50"
                >
                  <Icon name="trash" class="size-5" />
                  Usuń na zawsze
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}

      {/* Arkusz zmiany statusu */}
      <dialog
        ref={sheetRef}
        onCancel={(e) => {
          e.preventDefault();
          setStatusFor(null);
        }}
        onClick={(e) => {
          if (e.target === sheetRef.current) setStatusFor(null);
        }}
        class="mx-auto mt-auto mb-0 w-full max-w-lg rounded-t-3xl bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/50 sm:m-auto sm:rounded-3xl"
      >
        {statusFor && (
          <div class="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
            <div class="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line sm:hidden" aria-hidden="true" />
            <h2 class="text-2xl">Status: {statusFor.name}</h2>
            <div class="mt-4 grid gap-3">
              {STATUSES.map((status) => (
                <button
                  type="button"
                  onClick={() => changeStatus(statusFor, status)}
                  aria-pressed={statusFor.status === status}
                  class={`flex min-h-16 items-center gap-3 rounded-2xl border-2 px-5 text-left text-xl font-bold ${
                    statusFor.status === status ? STATUS_STYLE[status].button : 'border-field bg-white'
                  }`}
                >
                  <span class={`size-4 rounded-full ${STATUS_STYLE[status].dot}`} aria-hidden="true" />
                  <span class="flex-1">{statusLabel(status, statusFor.sex)}</span>
                  {statusFor.status === status && <Icon name="check" class="size-6" strokeWidth={3} />}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setStatusFor(null)} class="btn-secondary mt-4 w-full">
              Anuluj
            </button>
          </div>
        )}
      </dialog>

      <ConfirmDialog
        open={Boolean(deleteFor)}
        title={`Usunąć „${deleteFor?.name ?? ''}” na zawsze?`}
        confirmLabel="Usuń na zawsze"
        danger
        confirmDisabled={normalize(deleteConfirmText.trim()) !== normalize(deleteFor?.name ?? '')}
        onConfirm={() => deleteFor && hardDelete(deleteFor)}
        onCancel={() => {
          setDeleteFor(null);
          setDeleteConfirmText('');
        }}
      >
        <p>Kot i wszystkie jego zdjęcia znikną bezpowrotnie. Tego nie da się cofnąć.</p>
        <label class="mt-4 block">
          <span class="field-label text-ink">Wpisz imię kota, żeby potwierdzić:</span>
          <input class="field" value={deleteConfirmText} onInput={(e) => setDeleteConfirmText(e.currentTarget.value)} autocomplete="off" />
        </label>
      </ConfirmDialog>

      <Toast toast={toast} onClose={hide} raised={tab === 'active' ? 'high' : false} />
    </div>
  );
}
