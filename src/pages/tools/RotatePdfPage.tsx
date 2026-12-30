import { useEffect, useState } from 'react';
import { RotateCcw, RotateCw, X } from 'lucide-react';
import { ToolShell } from '../../components/ToolShell';
import { FileDropzone } from '../../components/FileDropzone';
import { ResultBanner } from '../../components/ResultBanner';
import { usePdfThumbnails } from '../../components/usePdfThumbnails';
import { getToolById } from '../../data/tools';
import { rotatePdfFile } from '../../utils/converters';
import { formatFileSize, normalizeRotation } from '../../utils/documentLogic';
import { isPdfFile, triggerBlobDownload } from '../../utils/fileHelpers';

const tool = getToolById('rotate-pdf')!;

export function RotatePdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const { thumbnails, pageCount, loading, error: thumbError } = usePdfThumbnails(file, 48);
  const [rotations, setRotations] = useState<number[]>([]);
  const [progress, setProgress] = useState<{ percent: number; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; filename: string; pageCount: number } | null>(null);

  useEffect(() => {
    if (pageCount > 0) {
      setRotations(new Array(pageCount).fill(0));
    }
  }, [pageCount]);

  useEffect(() => {
    if (thumbError) setError(thumbError);
  }, [thumbError]);

  const handleSelect = (files: File[]) => {
    const picked = files[0];
    if (!isPdfFile(picked)) {
      setError('Please select a valid .pdf file.');
      return;
    }
    setFile(picked);
    setRotations([]);
    setResult(null);
    setError(null);
  };

  const rotatePage = (idx: number, delta: number) => {
    setRotations((prev) =>
      prev.map((angle, i) => (i === idx ? normalizeRotation(angle + delta) : angle))
    );
    setResult(null);
  };

  const rotateAll = (delta: number) => {
    setRotations((prev) => prev.map((angle) => normalizeRotation(angle + delta)));
    setResult(null);
  };

  const handleSave = async () => {
    if (!file) return;
    setError(null);
    setResult(null);
    setProgress({ percent: 15, message: 'Rotating pages...' });
    try {
      const output = await rotatePdfFile(file, rotations, (percent, message) =>
        setProgress({ percent, message })
      );
      setResult(output);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to rotate PDF.');
    } finally {
      setProgress(null);
    }
  };

  const handleReset = () => {
    setFile(null);
    setRotations([]);
    setResult(null);
    setError(null);
    setProgress(null);
  };

  return (
    <ToolShell
      tool={tool}
      progress={progress}
      error={error}
      onDismissError={() => setError(null)}
    >
      {!file ? (
        <FileDropzone
          id="rotate-pdf-input"
          accept="application/pdf,.pdf"
          label="Drop a PDF file to rotate pages"
          hint="Fix sideways or upside-down scans individually or all at once"
          buttonText="Select PDF"
          onFilesSelected={handleSelect}
        />
      ) : (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{file.name}</p>
              <p className="text-xs font-mono text-slate-500 tabular-nums">
                {pageCount > 0 ? `${pageCount} pages` : 'Loading pages...'} · {formatFileSize(file.size)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => rotateAll(-90)}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                All left
              </button>
              <button
                type="button"
                onClick={() => rotateAll(90)}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCw className="w-4 h-4" aria-hidden="true" />
                All right
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                Remove
              </button>
            </div>
          </div>

          {loading && thumbnails.length === 0 && (
            <p className="text-sm text-slate-600 py-6 text-center">Generating page previews...</p>
          )}

          {thumbnails.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {thumbnails.map((thumb, idx) => {
                const angle = rotations[idx] ?? 0;
                return (
                  <div
                    key={thumb.pageNumber}
                    className="rounded-xl border border-slate-200 bg-white p-2.5 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                      <span className="font-medium text-slate-900">Page {thumb.pageNumber}</span>
                      <span className="font-mono">{angle === 0 ? '0°' : `+${angle}°`}</span>
                    </div>
                    <div className="aspect-[3/4] rounded-lg bg-slate-100 overflow-hidden flex items-center justify-center p-2">
                      <img
                        src={thumb.dataUrl}
                        alt={`Page ${thumb.pageNumber} preview`}
                        className="max-w-full max-h-full object-contain transition-transform duration-200 shadow-sm bg-white"
                        style={{ transform: `rotate(${angle}deg)` }}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-1 pt-1 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => rotatePage(idx, -90)}
                        aria-label={`Rotate page ${thumb.pageNumber} left 90 degrees`}
                        className="h-9 rounded-md flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => rotatePage(idx, 180)}
                        aria-label={`Flip page ${thumb.pageNumber} 180 degrees`}
                        className="h-9 rounded-md flex items-center justify-center text-xs font-mono font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        180°
                      </button>
                      <button
                        type="button"
                        onClick={() => rotatePage(idx, 90)}
                        aria-label={`Rotate page ${thumb.pageNumber} right 90 degrees`}
                        className="h-9 rounded-md flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <RotateCw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {pageCount > thumbnails.length && !loading && (
            <p className="text-xs text-slate-500">
              Showing previews for the first {thumbnails.length} of {pageCount} pages. The Rotate all buttons apply to all {pageCount} pages.
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              disabled={progress !== null || pageCount === 0}
              onClick={handleSave}
              className="inline-flex items-center justify-center px-6 py-3 min-h-[48px] rounded-lg text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {progress ? 'Saving...' : 'Save rotated PDF'}
            </button>
          </div>

          {result && (
            <ResultBanner
              title="Your rotated PDF is ready"
              filename={result.filename}
              sizeBytes={result.blob.size}
              meta={`${result.pageCount} pages`}
              downloadLabel="Download PDF"
              onDownload={() => triggerBlobDownload(result.blob, result.filename)}
              onReset={handleReset}
            />
          )}
        </div>
      )}
    </ToolShell>
  );
}
