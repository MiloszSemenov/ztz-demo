/**
 * Kopiowanie jednym kliknięciem.
 * - Wiersz (CopyField, CopyValue): cały `[data-copy]` działa jak przycisk: klik, Enter albo spacja.
 *   Po skopiowaniu wiersz się podświetla, a przy etykiecie (`[data-copy-label]`) pojawia się „skopiowano ✓”.
 * - Osobny przycisk (`[data-copy-button]`, np. obok „Napisz e-mail” na /kontakt): kopiuje tylko on,
 *   a jego napis zmienia się na „Skopiowano”.
 * Bez JS albo bez schowka nic się nie zmienia: wartość jest zwykłym tekstem do zaznaczenia.
 * Gdy przeglądarka nie pozwala na zapis do schowka, wartość zostaje zaznaczona.
 * Każdy blok podpinamy raz, nawet gdy skrypt dołączy kilka komponentów.
 */
export function initCopy(): void {
  if (!navigator.clipboard) return;
  for (const hint of document.querySelectorAll<HTMLElement>('[data-copy-hint]')) hint.hidden = false;

  for (const box of document.querySelectorAll<HTMLElement>('[data-copy]:not([data-copy-ready])')) {
    const text = box.dataset.copy;
    if (!text) continue;
    box.dataset.copyReady = '';
    const button = box.querySelector<HTMLButtonElement>('[data-copy-button]');
    const label = box.querySelector<HTMLElement>('[data-copy-label]');
    const status = box.querySelector<HTMLElement>('[data-copy-status]');
    const value = box.querySelector<HTMLElement>('[data-copy-value]');
    const rowMode = !button;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const show = (ok: boolean) => {
      if (label) label.textContent = rowMode ? (ok ? ' · skopiowano ✓' : ' · zaznaczono, skopiuj ręcznie') : ok ? 'Skopiowano' : 'Zaznaczono';
      if (status)
        status.textContent = ok ? `Skopiowano: ${text}` : 'Nie udało się skopiować. Wartość jest zaznaczona, skopiuj ją ręcznie.';
      box.classList.add('is-copied');
      clearTimeout(timer);
      timer = setTimeout(
        () => {
          if (label) label.textContent = rowMode ? '' : 'Kopiuj';
          box.classList.remove('is-copied');
        },
        ok ? 2500 : 5000,
      );
    };

    const copy = async () => {
      try {
        await navigator.clipboard.writeText(text);
        show(true);
      } catch {
        if (value) window.getSelection()?.selectAllChildren(value);
        show(false);
      }
    };

    if (button) {
      button.classList.remove('invisible');
      button.addEventListener('click', () => void copy());
      continue;
    }

    box.querySelector('[data-copy-icon]')?.classList.remove('invisible');
    // Klik ma kopiować, a nie zaznaczać: zaznaczanie całości zostaje tylko bez JS.
    value?.classList.remove('select-all');
    box.classList.add('is-copyable');
    box.setAttribute('role', 'button');
    box.tabIndex = 0;
    const shown = value?.textContent?.replace(/\s+/g, ' ').trim() || text;
    box.setAttribute('aria-label', `Kopiuj ${box.dataset.copyName ?? ''}: ${shown}`);

    box.addEventListener('click', () => {
      // Ktoś zaznacza tekst myszą: nie przeszkadzamy.
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed && box.contains(selection.anchorNode)) return;
      void copy();
    });
    box.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      void copy();
    });
  }
}
