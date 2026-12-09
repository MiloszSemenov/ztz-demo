/**
 * Zdjęcia w przeglądarce, przed wysłaniem:
 * - odczyt (z obrotem według EXIF), zdjęcia HEIC z iPhone'a: natywnie albo przez heic2any,
 * - trzy wersje: duża (1600 px), miniatura (800 px), podgląd na Facebooka (JPEG, szerokość 1200 px),
 * - WebP, a gdy przeglądarka go nie zapisze (Safari): JPEG,
 * - ponowne zapisanie usuwa EXIF, w tym położenie GPS z telefonu.
 */
import type { PhotoExt } from '../photos';

export class PhotoError extends Error {}

const FULL_MAX = 1600;
const SMALL_MAX = 800;
const OG_WIDTH = 1200;
const QUALITY = 0.82;
const OG_QUALITY = 0.85;

export interface ProcessedPhoto {
  ext: PhotoExt;
  full: Blob;
  sm: Blob;
  og: Blob;
  width: number;
  height: number;
}

type Source = ImageBitmap | HTMLImageElement | HTMLCanvasElement;
const sizeOf = (s: Source) =>
  s instanceof HTMLImageElement ? { w: s.naturalWidth, h: s.naturalHeight } : { w: s.width, h: s.height };

const isHeic = (file: File) => /image\/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);

const HEIC_HELP =
  'Tego zdjęcia nie da się otworzyć. W iPhonie: Ustawienia → Aparat → Formaty → „Najbardziej zgodne”, i zrób zdjęcie jeszcze raz.';

function loadViaImg(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('img'));
    };
    img.src = url;
  });
}

async function decode(file: File): Promise<Source> {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    /* próbujemy dalej */
  }
  if (isHeic(file)) {
    try {
      const { default: heic2any } = await import('heic2any');
      const converted = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.9 });
      const jpeg = Array.isArray(converted) ? converted[0] : converted;
      return await createImageBitmap(jpeg);
    } catch {
      throw new PhotoError(HEIC_HELP);
    }
  }
  try {
    return await loadViaImg(file);
  } catch {
    throw new PhotoError('Tego pliku nie da się otworzyć jako zdjęcia. Wybierz inne zdjęcie.');
  }
}

/** Zmniejszanie w kilku krokach (o połowę), żeby zdjęcie nie było „poszarpane”. */
function resize(source: Source, targetW: number, targetH: number): HTMLCanvasElement {
  let current: Source = source;
  let { w, h } = sizeOf(source);
  while (w / 2 >= targetW && h / 2 >= targetH) {
    w = Math.round(w / 2);
    h = Math.round(h / 2);
    current = draw(current, w, h);
  }
  return draw(current, targetW, targetH);
}

function draw(source: Source, w: number, h: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new PhotoError('Telefon nie ma pamięci na to zdjęcie. Zamknij inne karty i spróbuj ponownie.');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#fff'; // przezroczyste PNG → białe tło w JPEG
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(source, 0, 0, w, h);
  return canvas;
}

function fit(w: number, h: number, maxLong: number) {
  const scale = Math.min(1, maxLong / Math.max(w, h));
  return { w: Math.round(w * scale), h: Math.round(h * scale) };
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new PhotoError('Nie udało się przygotować zdjęcia.'))), type, quality);
  });
}

let webpSupport: Promise<boolean> | undefined;
/** Czy przeglądarka umie ZAPISAĆ WebP (Safari umie wyświetlić, ale nie zapisać). */
function canEncodeWebp(): Promise<boolean> {
  webpSupport ??= (async () => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 2;
    try {
      const blob = await toBlob(canvas, 'image/webp', 0.8);
      return blob.type === 'image/webp';
    } catch {
      return false;
    }
  })();
  return webpSupport;
}

export async function processPhoto(file: File): Promise<ProcessedPhoto> {
  if (file.size > 60 * 1024 * 1024) throw new PhotoError('To zdjęcie jest za duże (ponad 60 MB). Wybierz inne.');
  const source = await decode(file);
  const { w, h } = sizeOf(source);
  if (!w || !h) throw new PhotoError('Tego pliku nie da się otworzyć jako zdjęcia. Wybierz inne zdjęcie.');

  const webp = await canEncodeWebp();
  const ext: PhotoExt = webp ? 'webp' : 'jpg';
  const type = webp ? 'image/webp' : 'image/jpeg';

  const fullSize = fit(w, h, FULL_MAX);
  const fullCanvas = resize(source, fullSize.w, fullSize.h);
  const smSize = fit(fullSize.w, fullSize.h, SMALL_MAX);
  const smCanvas = resize(fullCanvas, smSize.w, smSize.h);
  const ogScale = Math.min(1, OG_WIDTH / w);
  const ogCanvas = resize(source, Math.round(w * ogScale), Math.round(h * ogScale));

  const [full, sm, og] = await Promise.all([
    toBlob(fullCanvas, type, QUALITY),
    toBlob(smCanvas, type, QUALITY),
    toBlob(ogCanvas, 'image/jpeg', OG_QUALITY),
  ]);
  if ('close' in source) source.close();

  return { ext, full, sm, og, width: fullSize.w, height: fullSize.h };
}

/** Wysyłka pliku na jednorazowy adres z Supabase, z postępem (0–1). */
export function uploadBlob(url: string, blob: Blob, onProgress: (loaded: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    xhr.setRequestHeader('content-type', blob.type);
    xhr.setRequestHeader('x-upsert', 'false');
    xhr.setRequestHeader('cache-control', 'max-age=31536000');
    xhr.upload.onprogress = (event) => onProgress(event.loaded);
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(blob.size);
        resolve();
      } else {
        reject(new PhotoError('Wysyłanie się nie udało. Spróbuj ponownie.'));
      }
    };
    xhr.onerror = () => reject(new PhotoError('Brak internetu albo przerwane połączenie. Spróbuj ponownie.'));
    xhr.ontimeout = xhr.onerror;
    xhr.timeout = 120_000;
    xhr.send(blob);
  });
}
