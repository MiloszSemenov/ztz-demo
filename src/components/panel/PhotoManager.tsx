/**
 * Zdjęcia kota w formularzu.
 * Wybrane zdjęcie jest od razu zmniejszane i wysyłane (pasek postępu), ale do kota
 * dopisuje się dopiero po „Zapisz”. Usunięcie też działa dopiero po zapisie,
 * więc wyjście bez zapisywania niczego nie psuje.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { FormPhoto } from '../../lib/panel/cat-model';
import { processPhoto, uploadBlob, PhotoError } from '../../lib/panel/image';
import { publicUrl, variantsOf } from '../../lib/photos';
import { ConfirmDialog, Icon, postJson } from './ui';

interface Props {
  catId: string;
  photos: FormPhoto[];
  onChange: (photos: FormPhoto[]) => void;
  publicBase: string;
  onBusyChange: (busy: boolean) => void;
  error?: string;
}

interface Pending {
  key: string;
  file: File;
  previewUrl: string;
  status: 'processing' | 'uploading' | 'error';
  progress: number;
  error?: string;
}

interface UploadUrlResponse {
  photoId: string;
  storage_path: string;
  uploads: Record<'full' | 'sm' | 'og', string>;
}

interface Drag {
  id: string;
  src: string;
  /** Pozycja i rozmiar kafelka w chwili chwycenia oraz miejsce chwycenia: zdjęcie jedzie pod palcem. */
  left: number;
  top: number;
  size: number;
  grabX: number;
  grabY: number;
}

const MAX_PHOTOS = 20;
// Duży obszar dotyku (48 px), mały znak na zdjęciu.
const hitArea = 'group/btn absolute grid size-12 place-items-center text-white';
const badge = 'grid size-8 place-items-center rounded-full bg-black/45 transition-colors group-hover/btn:bg-black/65';

export default function PhotoManager({ catId, photos, onChange, publicBase, onBusyChange, error }: Props) {
  const [pending, setPending] = useState<Pending[]>([]);
  const [toDelete, setToDelete] = useState<FormPhoto | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const tileRefs = useRef(new Map<string, HTMLLIElement>());
  const handleRefs = useRef(new Map<string, HTMLButtonElement>());
  const focusAfterMove = useRef<string | null>(null);
  // Aktualna lista zdjęć dla asynchronicznych wysyłek (kilka naraz).
  const photosRef = useRef(photos);
  photosRef.current = photos;

  const busy = pending.some((p) => p.status !== 'error');
  useEffect(() => onBusyChange(busy), [busy]);
  useEffect(() => () => pending.forEach((p) => URL.revokeObjectURL(p.previewUrl)), []);

  const update = (key: string, changes: Partial<Pending>) =>
    setPending((list) => list.map((p) => (p.key === key ? { ...p, ...changes } : p)));

  async function upload(item: Pending) {
    update(item.key, { status: 'processing', progress: 0, error: undefined });
    try {
      const processed = await processPhoto(item.file);
      update(item.key, { status: 'uploading' });
      const target = await postJson<UploadUrlResponse>('/api/panel/photos/upload-url', { catId, ext: processed.ext });
      const blobs = [
        [target.uploads.full, processed.full],
        [target.uploads.sm, processed.sm],
        [target.uploads.og, processed.og],
      ] as const;
      const total = blobs.reduce((sum, [, blob]) => sum + blob.size, 0);
      const loaded = [0, 0, 0];
      await Promise.all(
        blobs.map(([url, blob], i) =>
          uploadBlob(url, blob, (bytes) => {
            loaded[i] = bytes;
            update(item.key, { progress: loaded.reduce((a, b) => a + b, 0) / total });
          }),
        ),
      );
      URL.revokeObjectURL(item.previewUrl);
      setPending((list) => list.filter((p) => p.key !== item.key));
      onChange([...photosRef.current, { id: target.photoId, storage_path: target.storage_path, width: processed.width, height: processed.height }]);
    } catch (err) {
      const message = err instanceof PhotoError || err instanceof Error ? err.message : 'Nie udało się wysłać zdjęcia.';
      update(item.key, { status: 'error', error: message });
    }
  }

  function onFiles(files: FileList | null) {
    if (!files?.length) return;
    const room = MAX_PHOTOS - photos.length - pending.length;
    const chosen = Array.from(files).slice(0, Math.max(room, 0));
    const items: Pending[] = chosen.map((file) => ({
      key: `${Date.now()}-${Math.random()}`,
      file,
      previewUrl: URL.createObjectURL(file),
      status: 'processing',
      progress: 0,
    }));
    setPending((list) => [...list, ...items]);
    // Po kolei: telefon nie dławi się kilkoma dużymi zdjęciami naraz.
    (async () => {
      for (const item of items) await upload(item);
    })();
    if (galleryRef.current) galleryRef.current.value = '';
  }

  function move(from: number, to: number) {
    const list = photosRef.current;
    if (to < 0 || to >= list.length || from === to) return;
    const next = [...list];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    prevRects.current = measure();
    photosRef.current = next;
    onChange(next);
  }

  // Klawiatura na uchwycie: strzałki przesuwają zdjęcie, fokus zostaje na uchwycie.
  useEffect(() => {
    const id = focusAfterMove.current;
    if (id) handleRefs.current.get(id)?.focus();
    focusAfterMove.current = null;
  }, [photos]);

  // ── Płynne rozsuwanie: kafelki przejeżdżają na nowe miejsca zamiast skakać ──
  const listRef = useRef<HTMLUListElement>(null);
  const prevRects = useRef<Map<string, DOMRect> | null>(null);
  const measure = () => {
    const rects = new Map<string, DOMRect>();
    tileRefs.current.forEach((el, id) => rects.set(id, el.getBoundingClientRect()));
    return rects;
  };
  useLayoutEffect(() => {
    const before = prevRects.current;
    prevRects.current = null;
    if (!before) return;
    tileRefs.current.forEach((el, id) => {
      const old = before.get(id);
      if (!old) return;
      const now = el.getBoundingClientRect();
      const dx = old.left - now.left;
      const dy = old.top - now.top;
      if (!dx && !dy) return;
      el.style.transition = 'none';
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      el.getBoundingClientRect();
      el.style.transition = 'transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1)';
      el.style.transform = '';
    });
  }, [photos]);

  // ── Przeciąganie za uchwyt (palec i mysz, te same zdarzenia) ──
  const dragRef = useRef<Drag | null>(null);
  dragRef.current = drag;
  const ghostRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const dropping = useRef(false);

  /** Miejsce kafelka w siatce bez trwających animacji (offset* nie widzi transform). */
  function slotRect(el: HTMLElement) {
    const list = listRef.current!.getBoundingClientRect();
    return { left: list.left + el.offsetLeft, top: list.top + el.offsetTop, width: el.offsetWidth, height: el.offsetHeight };
  }

  function placeGhost() {
    const d = dragRef.current;
    const ghost = ghostRef.current;
    if (!d || !ghost || dropping.current) return;
    ghost.style.transform = `translate3d(${pointer.current.x - d.grabX - d.left}px, ${pointer.current.y - d.grabY - d.top}px, 0) scale(1.06)`;
  }

  function reorderUnder(x: number, y: number) {
    const current = dragRef.current;
    if (!current || !listRef.current) return;
    const list = photosRef.current;
    const from = list.findIndex((p) => p.id === current.id);
    for (let i = 0; i < list.length; i++) {
      if (i === from) continue;
      const el = tileRefs.current.get(list[i].id);
      if (!el) continue;
      const r = slotRect(el);
      if (x >= r.left && x <= r.left + r.width && y >= r.top && y <= r.top + r.height) {
        move(from, i);
        return;
      }
    }
  }

  function startDrag(event: PointerEvent, photo: FormPhoto) {
    if (event.button !== 0 || dragRef.current) return;
    const tile = tileRefs.current.get(photo.id);
    if (!tile) return;
    event.preventDefault();
    const rect = tile.getBoundingClientRect();
    pointer.current = { x: event.clientX, y: event.clientY };
    dropping.current = false;
    setDrag({
      id: photo.id,
      src: publicUrl(publicBase, variantsOf(photo.storage_path).sm),
      left: rect.left,
      top: rect.top,
      size: rect.width,
      grabX: event.clientX - rect.left,
      grabY: event.clientY - rect.top,
    });
    navigator.vibrate?.(15);
  }

  // Zdjęcie pod palcem od pierwszej klatki.
  useLayoutEffect(placeGhost, [drag?.id]);

  useEffect(() => {
    if (!drag) return;
    let frame = 0;
    // Przewijanie strony, gdy palec dojedzie do górnej lub dolnej krawędzi ekranu.
    const tick = () => {
      const { x, y } = pointer.current;
      const edge = 110;
      const bottomEdge = window.innerHeight - 150; // nad paskiem „Zapisz”
      const speed = y < edge ? -(edge - y) / 6 : y > bottomEdge ? (y - bottomEdge) / 6 : 0;
      if (speed && !dropping.current) {
        window.scrollBy(0, speed);
        reorderUnder(x, y);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const onMove = (event: PointerEvent) => {
      if (dropping.current) return;
      event.preventDefault();
      pointer.current = { x: event.clientX, y: event.clientY };
      placeGhost();
      reorderUnder(event.clientX, event.clientY);
    };
    // Puszczenie: zdjęcie „wpada” na swoje nowe miejsce.
    const onEnd = () => {
      const d = dragRef.current;
      const ghost = ghostRef.current;
      const slot = d && tileRefs.current.get(d.id);
      if (!d || !ghost || !slot || dropping.current) return setDrag(null);
      dropping.current = true;
      const target = slotRect(slot);
      ghost.style.transition = 'transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 180ms';
      ghost.style.transform = `translate3d(${target.left - d.left}px, ${target.top - d.top}px, 0) scale(1)`;
      ghost.style.boxShadow = 'none';
      window.setTimeout(() => {
        dropping.current = false;
        setDrag(null);
      }, 190);
    };
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
    };
  }, [drag?.id]);

  const removePending = (key: string) =>
    setPending((list) => {
      const item = list.find((p) => p.key === key);
      if (item) URL.revokeObjectURL(item.previewUrl);
      return list.filter((p) => p.key !== key);
    });

  const full = photos.length + pending.length >= MAX_PHOTOS;

  return (
    <div>
      {/* Bez atrybutu capture: telefon sam pyta „Zrób zdjęcie” czy „Wybierz z galerii”. */}
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        multiple
        class="sr-only"
        id={`photos-${catId}`}
        onChange={(e) => onFiles(e.currentTarget.files)}
        disabled={full}
      />
      <label
        for={`photos-${catId}`}
        class={`flex min-h-16 items-center gap-4 rounded-2xl border-2 border-dashed px-4 py-3 ${
          full ? 'cursor-not-allowed border-line text-muted' : 'cursor-pointer border-ember-400 bg-ember-50 text-ember-900 hover:bg-ember-100'
        } ${error ? '!border-red-600' : ''}`}
      >
        <span class="grid size-11 shrink-0 place-items-center rounded-full bg-white text-ember-700">
          <Icon name="camera" class="size-6" />
        </span>
        <span class="min-w-0">
          <span class="block text-lg font-bold">{full ? `Najwyżej ${MAX_PHOTOS} zdjęć` : 'Dodaj zdjęcia'}</span>
          {!full && <span class="block text-base text-ember-800/80">Zrób nowe albo wybierz z galerii</span>}
        </span>
      </label>
      {error && <p class="mt-2 font-semibold text-red-800">{error}</p>}

      {(photos.length > 0 || pending.length > 0) && (
        <ul ref={listRef} class="relative mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
          {photos.map((photo, index) => {
            const main = index === 0;
            const dragging = drag?.id === photo.id;
            return (
              <li
                key={photo.id}
                ref={(el) => {
                  if (el) tileRefs.current.set(photo.id, el);
                  else tileRefs.current.delete(photo.id);
                }}
                class={`relative aspect-square overflow-hidden rounded-2xl ${
                  dragging ? 'border-2 border-dashed border-ember-400 bg-ember-100' : `bg-ember-50 ${main ? 'ring-3 ring-amber-400' : 'ring-1 ring-line'}`
                }`}
              >
                {!dragging && (
                  <>
                    <img
                      src={publicUrl(publicBase, variantsOf(photo.storage_path).sm)}
                      alt={main ? 'Zdjęcie główne' : `Zdjęcie ${index + 1}`}
                      class="size-full object-cover select-none"
                      loading="lazy"
                      draggable={false}
                    />
                    <div class="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/30 to-transparent" />
                    <button
                      type="button"
                      aria-pressed={main}
                      aria-label={main ? 'To jest zdjęcie główne' : 'Ustaw jako zdjęcie główne'}
                      title={main ? 'Zdjęcie główne' : 'Ustaw jako zdjęcie główne'}
                      onClick={() => move(index, 0)}
                      class={`${hitArea} top-0 left-0`}
                    >
                      <span class={badge}>
                        <Icon name="star" class={`size-[1.15rem] ${main ? 'fill-amber-400 text-amber-400' : ''}`} strokeWidth={2} />
                      </span>
                    </button>
                    {photos.length > 1 && (
                      <button
                        type="button"
                        ref={(el) => {
                          if (el) handleRefs.current.set(photo.id, el);
                          else handleRefs.current.delete(photo.id);
                        }}
                        aria-label={`Przesuń zdjęcie ${index + 1} z ${photos.length}. Przytrzymaj i przeciągnij albo użyj strzałek.`}
                        title="Przytrzymaj i przeciągnij"
                        onPointerDown={(e) => startDrag(e, photo)}
                        onContextMenu={(e) => e.preventDefault()}
                        onKeyDown={(e) => {
                          const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : 0;
                          if (!step) return;
                          e.preventDefault();
                          focusAfterMove.current = photo.id;
                          move(index, index + step);
                        }}
                        class={`${hitArea} top-0 right-0 cursor-grab touch-none select-none active:cursor-grabbing`}
                        style={{ WebkitTouchCallout: 'none' }}
                      >
                        <Icon name="grip" class="size-5 drop-shadow-[0_1px_1.5px_rgb(0_0_0/0.7)]" strokeWidth={2.5} />
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label="Usuń zdjęcie"
                      title="Usuń zdjęcie"
                      onClick={() => setToDelete(photo)}
                      class={`${hitArea} bottom-0 left-0`}
                    >
                      <span class={`${badge} group-hover/btn:!bg-red-700`}>
                        <Icon name="trash" class="size-4" strokeWidth={2} />
                      </span>
                    </button>
                  </>
                )}
              </li>
            );
          })}

          {pending.map((item) => (
            <li key={item.key} class="overflow-hidden rounded-2xl bg-white ring-1 ring-line">
              <div class="relative aspect-square bg-ember-50">
                <img src={item.previewUrl} alt="" class={`size-full object-cover ${item.status === 'error' ? 'opacity-40' : 'opacity-70'}`} />
                {item.status !== 'error' && (
                  <div class="absolute inset-x-3 bottom-3">
                    <p class="mb-1.5 rounded-lg bg-white/90 px-2 py-1 text-center text-sm font-bold">
                      {item.status === 'processing' ? 'Przygotowuję…' : `Wysyłam ${Math.round(item.progress * 100)}%`}
                    </p>
                    <div
                      class="h-3 overflow-hidden rounded-full bg-white/90"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(item.progress * 100)}
                      aria-label="Postęp wysyłania"
                    >
                      <div class="h-full rounded-full bg-ember-600 transition-[width]" style={{ width: `${Math.max(item.progress * 100, 4)}%` }} />
                    </div>
                  </div>
                )}
              </div>
              {item.status === 'error' && (
                <div class="p-2">
                  <p class="px-1 text-sm font-semibold text-red-800">{item.error}</p>
                  <div class="mt-2 flex gap-2">
                    <button type="button" onClick={() => upload(item)} class="btn-primary !min-h-12 flex-1 !px-2 text-sm">
                      <Icon name="refresh" class="size-4" />
                      Ponów
                    </button>
                    <button
                      type="button"
                      onClick={() => removePending(item.key)}
                      class="grid size-12 place-items-center rounded-xl border-2 border-line"
                      aria-label="Pomiń to zdjęcie"
                    >
                      <Icon name="x" class="size-5" />
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {photos.length > 1 && (
        <p class="mt-3 text-base text-muted">
          Złota gwiazdka to zdjęcie główne (widać je na liście kotów i na Facebooku). Żeby zmienić kolejność, przytrzymaj{' '}
          <Icon name="grip" class="inline size-5 align-text-bottom" strokeWidth={3} /> i przesuń zdjęcie.
        </p>
      )}

      {drag && (
        <div
          ref={ghostRef}
          aria-hidden="true"
          class="pointer-events-none fixed z-50 overflow-hidden rounded-2xl shadow-[0_18px_40px_-8px_rgb(31_26_23/0.45)] ring-2 ring-white will-change-transform"
          style={{ left: `${drag.left}px`, top: `${drag.top}px`, width: `${drag.size}px`, height: `${drag.size}px` }}
        >
          <img src={drag.src} alt="" class="size-full object-cover" />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Usunąć to zdjęcie?"
        confirmLabel="Usuń zdjęcie"
        danger
        onConfirm={() => {
          if (toDelete) onChange(photos.filter((p) => p.id !== toDelete.id));
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      >
        {toDelete && (
          <img src={publicUrl(publicBase, variantsOf(toDelete.storage_path).sm)} alt="" class="mb-3 max-h-48 rounded-xl object-cover" />
        )}
        <p>Zdjęcie zniknie po kliknięciu „Zapisz”.</p>
      </ConfirmDialog>
    </div>
  );
}
