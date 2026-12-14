/**
 * Przyciski „Kopiuj” (CopyValue na stronie głównej, CopyField na podstronach).
 * Bez JS przycisk zostaje ukryty, a wartość da się zaznaczyć ręcznie. Gdy przeglądarka
 * nie pozwala na zapis do schowka, przycisk zaznacza wartość (`[data-copy-value]`).
 * Każde pole podpinamy raz, nawet gdy skrypt dołączą dwa komponenty.
 */
export function initCopy(): void {
  if (!navigator.clipboard) return;
  for (const box of document.querySelectorAll<HTMLElement>('[data-copy]:not([data-copy-ready])')) {
    const button = box.querySelector<HTMLButtonElement>('[data-copy-button]');
    if (!button) continue;
    box.dataset.copyReady = '';
    const label = box.querySelector<HTMLElement>('[data-copy-label]');
    const status = box.querySelector<HTMLElement>('[data-copy-status]');
    const text = box.dataset.copy ?? '';
    let timer: ReturnType<typeof setTimeout> | undefined;
    button.classList.remove('invisible');
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(text);
        if (label) label.textContent = 'Skopiowano';
        if (status) status.textContent = `Skopiowano: ${text}`;
        clearTimeout(timer);
        timer = setTimeout(() => label && (label.textContent = 'Kopiuj'), 2000);
      } catch {
        // Schowek zablokowany: zaznaczamy wartość, żeby dało się ją skopiować ręcznie.
        const value = box.querySelector<HTMLElement>('[data-copy-value]');
        if (value) window.getSelection()?.selectAllChildren(value);
        if (label) label.textContent = 'Zaznaczono';
        if (status) status.textContent = 'Nie udało się skopiować. Wartość jest zaznaczona, skopiuj ją ręcznie.';
        clearTimeout(timer);
        timer = setTimeout(() => label && (label.textContent = 'Kopiuj'), 4000);
      }
    });
  }
}
