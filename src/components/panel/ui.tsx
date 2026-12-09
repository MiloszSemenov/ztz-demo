/**
 * Wspólne klocki panelu (Preact): ikona, okno potwierdzenia, komunikat „toast”, wywołania API.
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { icons, type IconName } from '../../lib/icons';

export function Icon({ name, class: className = 'size-5', strokeWidth = 2 }: { name: IconName; class?: string; strokeWidth?: number }) {
  return (
    <svg
      class={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width={strokeWidth}
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: icons[name] }}
    />
  );
}

// ── API ───────────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export async function postJson<T>(url: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      credentials: 'same-origin',
    });
  } catch {
    throw new ApiError('Brak internetu. Sprawdź połączenie i spróbuj ponownie.', 0);
  }
  const data = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) {
    if (response.status === 401) {
      throw new ApiError('Sesja wygasła. Zaloguj się ponownie (zmiany w tym oknie mogą przepaść).', 401);
    }
    throw new ApiError(data.error ?? 'Coś poszło nie tak. Spróbuj ponownie.', response.status);
  }
  return data as T;
}

// ── Okno potwierdzenia ────────────────────────────────────────────────

interface ConfirmProps {
  open: boolean;
  title: string;
  children?: ComponentChildren;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  /** Przycisk potwierdzenia nieaktywny (np. dopóki nie wpisano imienia). */
  confirmDisabled?: boolean;
  /** Bezpieczny wybór (Anuluj/Zostań) jako główny, wyraźny przycisk. */
  preferCancel?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel = 'Anuluj',
  danger = false,
  confirmDisabled = false,
  preferCancel = false,
  onConfirm,
  onCancel,
}: ConfirmProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onCancel();
      }}
      class="m-auto w-[min(28rem,calc(100%-2rem))] rounded-3xl bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/50"
    >
      <div class="p-6">
        <h2 class="text-2xl">{title}</h2>
        {children && <div class="mt-3 text-[1.05rem] leading-relaxed text-muted">{children}</div>}
        <div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          {preferCancel ? (
            <>
              <button
                type="button"
                disabled={confirmDisabled}
                class="btn w-full border-2 border-red-300 bg-white text-red-800 hover:bg-red-50 disabled:opacity-40 sm:w-auto"
                onClick={onConfirm}
              >
                {confirmLabel}
              </button>
              <button type="button" class="btn-primary w-full sm:w-auto" onClick={onCancel} autofocus>
                {cancelLabel}
              </button>
            </>
          ) : (
            <>
              <button type="button" class="btn-secondary w-full sm:w-auto" onClick={onCancel}>
                {cancelLabel}
              </button>
              <button
                type="button"
                disabled={confirmDisabled}
                class={`btn w-full text-white disabled:opacity-40 sm:w-auto ${danger ? 'bg-red-700 hover:bg-red-800' : 'bg-ember-700 hover:bg-ember-800'}`}
                onClick={onConfirm}
              >
                {confirmLabel}
              </button>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}

// ── Toast ─────────────────────────────────────────────────────────────

export interface ToastState {
  id: number;
  message: string;
  tone?: 'success' | 'error';
  action?: { label: string; onClick: () => void };
  /** Czas wyświetlania w ms (domyślnie 4 s, z akcją „Cofnij” 10 s). */
  duration?: number;
}

export function useToast() {
  const [toast, setToast] = useState<ToastState | null>(null);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.duration ?? (toast.action ? 10_000 : 4_000));
    return () => clearTimeout(timer);
  }, [toast]);
  const show = (t: Omit<ToastState, 'id'>) => setToast({ ...t, id: Date.now() });
  return { toast, show, hide: () => setToast(null) };
}

/** raised: nad paskiem „Zapisz”; 'high': nad przyciskiem „Dodaj kota” i dolnymi zakładkami. */
export function Toast({ toast, onClose, raised = false }: { toast: ToastState | null; onClose: () => void; raised?: boolean | 'high' }) {
  return (
    <div
      class={`pointer-events-none fixed inset-x-0 z-50 flex justify-center px-4 ${raised === 'high' ? 'bottom-[calc(9.75rem+env(safe-area-inset-bottom))] lg:bottom-8' : raised ? 'bottom-[calc(6.5rem+env(safe-area-inset-bottom))]' : 'bottom-[calc(5.5rem+env(safe-area-inset-bottom))] lg:bottom-8'}`}
      role="status"
      aria-live="polite"
    >
      {toast && (
        <div
          key={toast.id}
          class={`pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl px-4 py-3 text-white shadow-xl ${toast.tone === 'error' ? 'bg-red-800' : 'bg-ink'}`}
        >
          <Icon name={toast.tone === 'error' ? 'alert' : 'check'} class="size-6 shrink-0" />
          <p class="flex-1 font-semibold">{toast.message}</p>
          {toast.action ? (
            <button
              type="button"
              class="min-h-12 shrink-0 rounded-xl bg-white/15 px-4 font-bold hover:bg-white/25"
              onClick={() => {
                toast.action!.onClick();
                onClose();
              }}
            >
              {toast.action.label}
            </button>
          ) : (
            <button type="button" class="grid size-12 shrink-0 place-items-center rounded-xl hover:bg-white/15" onClick={onClose} aria-label="Zamknij">
              <Icon name="x" class="size-5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
