import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, Trash2, X } from 'lucide-react';
import { ToolShell } from '../../components/ToolShell';
import { FileDropzone } from '../../components/FileDropzone';
import { ResultBanner } from '../../components/ResultBanner';
import { usePdfThumbnails } from '../../components/usePdfThumbnails';
import { getToolById } from '../../data/tools';
import { organizePdfFile } from '../../utils/converters';
import { formatFileSize, reorderArray } from '../../utils/documentLogic';
import { isPdfFile, triggerBlobDownload } from '../../utils/fileHelpers';

interface PageEntry {
  originalIndex: number;
  pageNumber: number;
  dataUrl?: string;
  deleted: boolean;
}

const tool = getToolById('organize-pages')!;

export function OrganizePagesPage() {
  const [file, setFile] = useState<File | null>(null);
  const { thumbnails, pageCount, loading, error: thumbError } = usePdfThumbnails(file, 60);
  const [entries, setEntries] = useState<PageEntry[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [progress, setProgress] = useState<{ percent: number; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; filename: string; pageCount: number } | null>(null);

  useEffect(() => {
    if (pageCount > 0 && entries.length === 0) {
      setEntries(
        Array.from({ length: pageCount }, (_, i) => ({
          originalIndex: i,
          pageNumber: i + 1,
          deleted: false,
        }))
      );
    }
  }, [pageCount, entries.length]);

  useEffect(() => {
    if (thumbnails.length > 0) {
      const map = new Map(thumbnails.map((t) => [t.pageNumber, t.dataUrl]));
      setEntries((prev) =>
        prev.map((entry) => ({
          ...entry,
          dataUrl: map.get(entry.pageNumber) ?? entry.dataUrl,
        }))
      );
    }
  }, [thumbnails]);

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
    setEntries([]);
    setResult(null);
    setError(null);
  };

  const moveEntry = (from: number, to: number) => {
    setEntries((prev) => reorderArray(prev, from, to));
    setResult(null);
  };

  const toggleDelete = (originalIndex: number) => {
    setEntries((prev) =>
      prev.map((e) => (e.originalIndex === originalIndex ? { ...e, deleted: !e.deleted } : e))
    );
    setResult(null);
  };

  const handleSave = async () => {
    if (!file) return;
    const kept = entries.filter((e) => !e.deleted).map((e) => e.originalIndex);
    if (kept.length === 0) {
      setError('Keep at least one page before saving the PDF.');
      return;
    }
    setError(null);
    setResult(null);
    setProgress({ percent: 15, message: 'Saving organized PDF...' });
    try {
      const output = await organizePdfFile(file, kept, (percent, message) =>
        setProgress({ percent, message })
      );
      setResult(output);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save organized PDF.');
    } finally {
      setProgress(null);
    }
  };

  const handleReset = () => {
    setFile(null);
    setEntries([]);
    setResult(null);
    setError(null);
    setProgress(null);
  };

  const keptCount = entries.filter((e) => !e.deleted).length;
  const deletedCount = entries.length - keptCount;

  return (
    <ToolShell
      tool={tool}
      progress={progress}
      error={error}
      onDismissError={() => setError(null)}
    >
      {!file ? (
        <FileDropzone
          id="organize-pdf-input"
          accept="application/pdf,.pdf"
          label="Drop a PDF file to delete or reorder pages"
          hint="Drag page cards or tap arrow buttons to rearrange; delete unwanted sheets"
          buttonText="Select PDF"
          onFilesSelected={handleSelect}
        />
      ) : (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{file.name}</p>
              <p className="text-xs font-mono text-slate-500 tabular-nums">
                Keeping {keptCount} of {entries.length || '...'} pages
                {deletedCount > 0 ? ` · ${deletedCount} removed` : ''} · {formatFileSize(file.size)}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {deletedCount > 0 && (
                <button
                  type="button"
                  onClick={() => setEntries((prev) => prev.map((e) => ({ ...e, deleted: false })))}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Restore all
                </button>
              )}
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

          {loading && entries.length === 0 && (
            <p className="text-sm text-slate-600 py-6 text-center">Loading PDF pages...</p>
          )}

          {entries.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {entries.map((entry, idx) => (
                <div
                  key={entry.originalIndex}
                  draggable
                  onDragStart={(e) => {
                    setDragIndex(idx);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverIndex !== idx) setDragOverIndex(idx);
                  }}
                  onDragLeave={() => {
                    if (dragOverIndex === idx) setDragOverIndex(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragIndex !== null && dragIndex !== idx) moveEntry(dragIndex, idx);
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  onDragEnd={() => {
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  className={`rounded-xl border bg-white p-2.5 flex flex-col gap-2 transition-all ${
                    entry.deleted
                      ? 'opacity-55 border-red-200 bg-red-50/30'
                      : dragOverIndex === idx
                        ? 'border-orange-600 ring-2 ring-orange-200'
                        : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                    <span className="font-medium text-slate-900">
                      Orig. p.{entry.pageNumber}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {entry.deleted ? 'Removed' : `#${idx + 1}`}
                    </span>
                  </div>
                  <div className="aspect-[3/4] rounded-lg bg-slate-100 overflow-hidden flex items-center justify-center p-1.5">
                    {entry.dataUrl ? (
                      <img
                        src={entry.dataUrl}
                        alt={`Original page ${entry.pageNumber}`}
                        className={`max-w-full max-h-full object-contain bg-white shadow-sm ${
                          entry.deleted ? 'grayscale' : ''
                        }`}
                      />
                    ) : (
                      <span className="text-xs font-mono text-slate-400">Page {entry.pageNumber}</span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1 pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveEntry(idx, idx - 1)}
                      aria-label={`Move original page ${entry.pageNumber} earlier`}
                      className="h-9 rounded-md flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === entries.length - 1}
                      onClick={() => moveEntry(idx, idx + 1)}
                      aria-label={`Move original page ${entry.pageNumber} later`}
                      className="h-9 rounded-md flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleDelete(entry.originalIndex)}
                      aria-label={
                        entry.deleted
                          ? `Restore original page ${entry.pageNumber}`
                          : `Delete original page ${entry.pageNumber}`
                      }
                      className={`h-9 rounded-md flex items-center justify-center text-xs font-medium cursor-pointer ${
                        entry.deleted
                          ? 'text-teal-800 bg-teal-50 hover:bg-teal-100'
                          : 'text-slate-600 hover:text-red-700 hover:bg-red-50'
                      }`}
                    >
                      {entry.deleted ? (
                        <RotateCcw className="w-4 h-4" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              disabled={progress !== null || keptCount === 0}
              onClick={handleSave}
              className="inline-flex items-center justify-center px-6 py-3 min-h-[48px] rounded-lg text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {progress ? 'Saving...' : 'Save organized PDF'}
            </button>
          </div>

          {result && (
            <ResultBanner
              title="Your organized PDF is ready"
              filename={result.filename}
              sizeBytes={result.blob.size}
              meta={`${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'}`}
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
