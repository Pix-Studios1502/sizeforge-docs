import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  FilePlus2,
  FileText,
  GripVertical,
  Trash2,
} from 'lucide-react';
import { ToolShell } from '../../components/ToolShell';
import { FileDropzone } from '../../components/FileDropzone';
import { ResultBanner } from '../../components/ResultBanner';
import { getToolById } from '../../data/tools';
import { loadPdfPageCount, mergePdfFiles } from '../../utils/converters';
import { formatFileSize, reorderArray } from '../../utils/documentLogic';
import { isPdfFile, triggerBlobDownload } from '../../utils/fileHelpers';

interface QueuedPdf {
  id: string;
  file: File;
  pageCount: number | null;
}

const tool = getToolById('merge-pdf')!;

export function MergePdfPage() {
  const [items, setItems] = useState<QueuedPdf[]>([]);
  const [outputName, setOutputName] = useState('merged-document');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [progress, setProgress] = useState<{ percent: number; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; filename: string; pageCount: number } | null>(null);
  const addMoreRef = useRef<HTMLInputElement>(null);

  const addFiles = async (files: File[]) => {
    const valid = files.filter(isPdfFile);
    const skipped = files.filter((f) => !isPdfFile(f)).map((f) => f.name);
    if (skipped.length > 0) {
      setError(`Skipped non-PDF file(s): ${skipped.join(', ')}.`);
    } else {
      setError(null);
    }
    if (valid.length === 0) return;

    const loaded: QueuedPdf[] = [];
    for (const file of valid) {
      try {
        const count = await loadPdfPageCount(file);
        loaded.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          pageCount: count,
        });
      } catch (err) {
        setError(
          `Could not add "${file.name}". ${err instanceof Error ? err.message : 'Invalid or encrypted PDF.'}`
        );
      }
    }

    if (loaded.length > 0) {
      setItems((prev) => [...prev, ...loaded]);
      setResult(null);
    }
  };

  const moveItem = (from: number, to: number) => {
    setItems((prev) => reorderArray(prev, from, to));
    setResult(null);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setResult(null);
  };

  const handleMerge = async () => {
    if (items.length < 2) {
      setError('Add at least two PDF files to merge them together.');
      return;
    }
    setError(null);
    setResult(null);
    setProgress({ percent: 5, message: 'Starting PDF merge...' });
    try {
      const output = await mergePdfFiles(
        items.map((i) => i.file),
        outputName,
        (percent, message) => setProgress({ percent, message })
      );
      setResult(output);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to merge PDF files.');
    } finally {
      setProgress(null);
    }
  };

  const handleReset = () => {
    setItems([]);
    setResult(null);
    setError(null);
    setProgress(null);
  };

  const totalPages = items.reduce((sum, i) => sum + (i.pageCount ?? 0), 0);

  return (
    <ToolShell
      tool={tool}
      progress={progress}
      error={error}
      onDismissError={() => setError(null)}
    >
      {items.length === 0 ? (
        <FileDropzone
          id="merge-pdf-input"
          accept="application/pdf,.pdf"
          multiple
          label="Drop two or more PDF files to merge"
          hint="Arrange them in the exact order you want before combining"
          buttonText="Select PDFs"
          onFilesSelected={addFiles}
        />
      ) : (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-sm text-slate-700 tabular-nums">
              <strong className="font-semibold text-slate-900">
                {items.length} {items.length === 1 ? 'file' : 'files'}
              </strong>
              <span aria-hidden="true" className="mx-2 text-slate-300">·</span>
              <span>{totalPages} total pages</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={addMoreRef}
                type="file"
                accept="application/pdf,.pdf"
                multiple
                className="sr-only"
                onChange={(e) => {
                  const files = Array.from(e.target.files ?? []);
                  if (files.length) void addFiles(files);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => addMoreRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                <FilePlus2 className="w-4 h-4" aria-hidden="true" />
                Add PDFs
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-sm font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                Clear all
              </button>
            </div>
          </div>

          <ul className="space-y-2.5">
            {items.map((item, idx) => (
              <li
                key={item.id}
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
                  if (dragIndex !== null && dragIndex !== idx) moveItem(dragIndex, idx);
                  setDragIndex(null);
                  setDragOverIndex(null);
                }}
                onDragEnd={() => {
                  setDragIndex(null);
                  setDragOverIndex(null);
                }}
                className={`rounded-xl border bg-white px-4 py-3 flex items-center justify-between gap-3 transition-all ${
                  dragOverIndex === idx
                    ? 'border-orange-600 ring-2 ring-orange-200'
                    : dragIndex === idx
                      ? 'opacity-50 border-slate-300'
                      : 'border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-slate-400 cursor-grab active:cursor-grabbing shrink-0">
                    <GripVertical className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-800 text-xs font-mono font-semibold flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <FileText className="w-4 h-4 text-slate-500 shrink-0 hidden sm:block" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{item.file.name}</p>
                    <p className="text-xs text-slate-500 tabular-nums font-mono">
                      {item.pageCount ?? '?'} pages · {formatFileSize(item.file.size)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, idx - 1)}
                    aria-label={`Move ${item.file.name} up`}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(idx, idx + 1)}
                    aria-label={`Move ${item.file.name} down`}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.file.name}`}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex-1 max-w-sm">
              <label htmlFor="merge-filename" className="block text-sm font-medium text-slate-700 mb-1.5">
                Output filename
              </label>
              <div className="flex items-center">
                <input
                  id="merge-filename"
                  type="text"
                  value={outputName}
                  onChange={(e) => setOutputName(e.target.value)}
                  className="flex-1 min-h-[44px] rounded-l-lg border border-slate-300 px-3 text-sm text-slate-900"
                />
                <span className="inline-flex items-center min-h-[44px] px-3 rounded-r-lg border border-l-0 border-slate-300 bg-slate-100 font-mono text-xs text-slate-600">
                  .pdf
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={progress !== null || items.length < 2}
              onClick={handleMerge}
              className="inline-flex items-center justify-center px-6 py-3 min-h-[48px] rounded-lg text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              {progress ? 'Merging...' : 'Merge PDFs'}
            </button>
          </div>

          {result && (
            <ResultBanner
              title="Your merged PDF is ready"
              filename={result.filename}
              sizeBytes={result.blob.size}
              meta={`${result.pageCount} pages combined`}
              downloadLabel="Download merged PDF"
              onDownload={() => triggerBlobDownload(result.blob, result.filename)}
              onReset={handleReset}
            />
          )}
        </div>
      )}
    </ToolShell>
  );
}
