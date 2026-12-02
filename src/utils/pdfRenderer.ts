import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const firstPageCache = new Map<string, Promise<string>>();
const allPagesCache = new Map<string, Promise<string[]>>();

export function isPdfSource(src: string | undefined | null): boolean {
  if (!src) return false;
  const lower = src.trim().toLowerCase();
  return lower.startsWith('data:application/pdf') || /\.pdf($|[?#])/i.test(lower);
}

export function isPdfFile(file: File | undefined | null): boolean {
  if (!file) return false;
  return (
    file.type.toLowerCase() === 'application/pdf' ||
    file.name.toLowerCase().endsWith('.pdf')
  );
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const commaIdx = dataUrl.indexOf(',');
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function loadPdfDocument(src: string) {
  if (src.startsWith('data:')) {
    const bytes = dataUrlToUint8Array(src);
    return pdfjsLib.getDocument({ data: bytes }).promise;
  }

  const res = await fetch(src);
  if (!res.ok) {
    throw new Error(`Failed to fetch PDF (${res.status})`);
  }
  const buffer = await res.arrayBuffer();
  return pdfjsLib.getDocument({ data: new Uint8Array(buffer) }).promise;
}

async function renderPageToDataUrl(
  pdfDoc: Awaited<ReturnType<typeof loadPdfDocument>>,
  pageNumber: number,
  scale: number
): Promise<string> {
  const page = await pdfDoc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable.');
  }

  // Paint white paper background so transparent PDFs remain readable over dark themes
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({
    canvas,
    canvasContext: ctx,
    viewport,
  }).promise;

  return canvas.toDataURL('image/png');
}

export function renderPdfFirstPageToDataUrl(src: string, scale = 1.5): Promise<string> {
  const cacheKey = `${src}::${scale}`;
  const existing = firstPageCache.get(cacheKey);
  if (existing) return existing;

  const task = (async () => {
    const pdfDoc = await loadPdfDocument(src);
    try {
      return await renderPageToDataUrl(pdfDoc, 1, scale);
    } finally {
      await pdfDoc.destroy().catch(() => undefined);
    }
  })().catch((err) => {
    firstPageCache.delete(cacheKey);
    throw err;
  });

  firstPageCache.set(cacheKey, task);
  return task;
}

export function renderPdfAllPagesToDataUrls(src: string, scale = 1.8): Promise<string[]> {
  const cacheKey = `${src}::all::${scale}`;
  const existing = allPagesCache.get(cacheKey);
  if (existing) return existing;

  const task = (async () => {
    const pdfDoc = await loadPdfDocument(src);
    try {
      const total = Math.min(pdfDoc.numPages, 20);
      const pages: string[] = [];
      for (let i = 1; i <= total; i += 1) {
        pages.push(await renderPageToDataUrl(pdfDoc, i, scale));
      }
      return pages;
    } finally {
      await pdfDoc.destroy().catch(() => undefined);
    }
  })().catch((err) => {
    allPagesCache.delete(cacheKey);
    throw err;
  });

  allPagesCache.set(cacheKey, task);
  return task;
}
