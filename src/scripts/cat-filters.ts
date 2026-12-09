import { pluralPl } from '../lib/format';

/**
 * Filtrowanie kart kotów po stronie klienta.
 * Karty: <li data-cat data-sex data-age data-children data-dogs data-cats data-status>.
 * Stan w URL: ?plec=kotka&wiek=kocie&z=dzieci,psy&adoptowane=1
 */
const GOOD_WITH_ATTR: Record<string, string> = { dzieci: 'children', psy: 'dogs', koty: 'cats' };

interface FilterState {
  plec: string;
  wiek: string;
  z: string[];
  adoptowane: boolean;
}

function init() {
  const form = document.querySelector<HTMLFormElement>('[data-filters]');
  const dialog = document.querySelector<HTMLDialogElement>('#filtry');
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-cat]'));
  const countEls = document.querySelectorAll<HTMLElement>('[data-results-count]');
  const activeBadge = document.querySelector<HTMLElement>('[data-active-count]');
  const applyButton = document.querySelector<HTMLElement>('[data-apply-label]');
  const emptyEl = document.querySelector<HTMLElement>('[data-empty]');
  if (!form || !items.length) return;

  // ── Panel od dołu na telefonie ────────────────────────────────
  document.querySelector('[data-filters-open]')?.addEventListener('click', () => dialog?.showModal());
  for (const button of document.querySelectorAll<HTMLElement>('[data-filters-close]')) {
    button.addEventListener('click', () => {
      // Przy 0 wynikach przycisk na dole panelu czyści filtry zamiast zamykać panel.
      if (button.dataset.mode === 'reset') {
        form!.reset();
        requestAnimationFrame(apply);
        return;
      }
      dialog?.close();
    });
  }
  // Kliknięcie w tło zamyka panel.
  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  // Po przejściu na desktop panel musi wrócić do układu w treści strony.
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => {
    if (e.matches && dialog?.open) dialog.close();
  });

  // ── Stan ──────────────────────────────────────────────────────
  const field = <T extends Element>(name: string) => form.elements.namedItem(name) as T | null;

  function readForm(): FilterState {
    const data = new FormData(form!);
    return {
      plec: String(data.get('plec') ?? ''),
      wiek: String(data.get('wiek') ?? ''),
      z: data.getAll('z').map(String),
      adoptowane: data.has('adoptowane'),
    };
  }

  function readStateFromUrl() {
    const params = new URLSearchParams(location.search);
    const plec = field<HTMLSelectElement>('plec');
    const wiek = field<HTMLSelectElement>('wiek');
    if (plec) plec.value = params.get('plec') ?? '';
    if (wiek) wiek.value = params.get('wiek') ?? '';
    const z = params.get('z')?.split(',') ?? [];
    for (const input of form!.querySelectorAll<HTMLInputElement>('input[name="z"]')) input.checked = z.includes(input.value);
    const adopted = field<HTMLInputElement>('adoptowane');
    if (adopted) adopted.checked = params.get('adoptowane') === '1';
  }

  function writeStateToUrl(state: FilterState) {
    const params = new URLSearchParams();
    if (state.plec) params.set('plec', state.plec);
    if (state.wiek) params.set('wiek', state.wiek);
    if (state.z.length) params.set('z', state.z.join(','));
    if (state.adoptowane) params.set('adoptowane', '1');
    const query = params.toString();
    history.replaceState(null, '', query ? `?${query}` : location.pathname);
  }

  function apply() {
    const state = readForm();
    let waiting = 0;
    let adopted = 0;

    for (const item of items) {
      const d = item.dataset;
      const isAdopted = d.status === 'adoptowany';
      const matches =
        (!state.plec || d.sex === state.plec) &&
        (!state.wiek || d.age === state.wiek) &&
        state.z.every((key) => d[GOOD_WITH_ATTR[key]] === 'tak') &&
        (!isAdopted || state.adoptowane);
      item.hidden = !matches;
      if (matches) isAdopted ? adopted++ : waiting++;
    }

    const visible = waiting + adopted;
    const adoptedText = `${adopted} ${pluralPl(adopted, ['adoptowany', 'adoptowane', 'adoptowanych'])}`;
    let text: string;
    if (visible === 0) text = 'Brak kotów dla tych filtrów';
    else if (waiting === 0) text = adoptedText;
    else {
      text = `${waiting} ${pluralPl(waiting, ['kot czeka', 'koty czekają', 'kotów czeka'])} na dom`;
      if (adopted > 0) text += ` · ${adoptedText}`;
    }
    for (const el of countEls) el.textContent = text;
    if (applyButton) {
      applyButton.textContent = visible === 0 ? 'Wyczyść filtry' : `Pokaż ${visible} ${pluralPl(visible, ['kota', 'koty', 'kotów'])}`;
      applyButton.dataset.mode = visible === 0 ? 'reset' : 'close';
    }
    if (emptyEl) emptyEl.hidden = visible > 0;

    const active = Number(!!state.plec) + Number(!!state.wiek) + state.z.length + Number(state.adoptowane);
    if (activeBadge) activeBadge.textContent = active ? ` (${active})` : '';
    writeStateToUrl(state);
  }

  readStateFromUrl();
  apply();
  form.addEventListener('change', apply);
  // 'reset' odpala się przed przywróceniem wartości — przelicz w następnej klatce.
  form.addEventListener('reset', () => requestAnimationFrame(apply));
  document.querySelector('[data-reset-filters]')?.addEventListener('click', () => {
    form.reset();
    requestAnimationFrame(apply);
  });
}

init();
