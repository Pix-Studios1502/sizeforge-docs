import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { friendlyPdfError } from './documentLogic';

let configured = false;

export function getPdfJs() {
  if (!configured) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
    configured = true;
  }
  return pdfjsLib;
}

export interface LoadedPdfHandle {
  pdfDoc: pdfjsLib.PDFDocumentProxy;
  destroy: () => Promise<void>;
}

/**
 * Loads a PDFDocumentProxy from an ArrayBuffer, cloning the buffer so pdf.js
 * never detaches the caller's original bytes. Throws friendly error messages.
 */
export async function loadPdfDocument(bytes: ArrayBuffer): Promise<LoadedPdfHandle> {
  const pdfjs = getPdfJs();
  try {
    const data = new Uint8Array(bytes.slice(0));
    const loadingTask = pdfjs.getDocument({
      data,
      useSystemFonts: true,
    });
    const pdfDoc = await loadingTask.promise;
    return {
      pdfDoc,
      destroy: async () => {
        try {
          await pdfDoc.cleanup();
        } finally {
          await loadingTask.destroy();
        }
      },
    };
  } catch (error) {
    throw new Error(friendlyPdfError(error));
  }
}

/**
 * Renders a single PDF page onto an HTMLCanvasElement at the requested scale.
 */
export async function renderPdfPageToCanvas(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  pageNumber: number,
  scale: number,
  background = '#FFFFFF'
): Promise<HTMLCanvasElement> {
  const page = await pdfDoc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize drawing context in your browser.');
  }
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  await page.render({
    canvas,
    canvasContext: ctx,
    viewport,
  }).promise;

  page.cleanup();
  return canvas;
}
