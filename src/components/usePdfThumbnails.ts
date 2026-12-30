import { useEffect, useState } from 'react';
import { readFileAsArrayBuffer } from '../utils/fileHelpers';
import { loadPdfDocument, renderPdfPageToCanvas } from '../utils/pdfjs';

export interface RenderedThumbnail {
  pageNumber: number;
  dataUrl: string;
}

interface UsePdfThumbnailsResult {
  thumbnails: RenderedThumbnail[];
  pageCount: number;
  loading: boolean;
  error: string | null;
}

/**
 * Loads a PDF file in the browser and renders low-resolution preview thumbnails
 * for Rotate, Organize, and Split tools.
 */
export function usePdfThumbnails(file: File | null, maxThumbnails = 60): UsePdfThumbnailsResult {
  const [thumbnails, setThumbnails] = useState<RenderedThumbnail[]>([]);
  const [pageCount, setPageCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setThumbnails([]);
      setPageCount(0);
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setThumbnails([]);

    (async () => {
      try {
        const bytes = await readFileAsArrayBuffer(file);
        const handle = await loadPdfDocument(bytes);
        const { pdfDoc } = handle;
        if (cancelled) {
          await handle.destroy();
          return;
        }
        setPageCount(pdfDoc.numPages);
        const limit = Math.min(pdfDoc.numPages, maxThumbnails);
        const rendered: RenderedThumbnail[] = [];

        for (let pageNum = 1; pageNum <= limit; pageNum++) {
          if (cancelled) break;
          const page = await pdfDoc.getPage(pageNum);
          const base = page.getViewport({ scale: 1 });
          const targetWidth = 220;
          const scale = Math.min(1, targetWidth / Math.max(1, base.width));
          const canvas = await renderPdfPageToCanvas(pdfDoc, pageNum, scale, '#FFFFFF');
          rendered.push({
            pageNumber: pageNum,
            dataUrl: canvas.toDataURL('image/jpeg', 0.72),
          });
          if (!cancelled) {
            setThumbnails(rendered.slice());
          }
          page.cleanup();
        }

        await handle.destroy();
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Could not render PDF preview.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [file, maxThumbnails]);

  return { thumbnails, pageCount, loading, error };
}
