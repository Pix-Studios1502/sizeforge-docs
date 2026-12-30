import { useState } from 'react';
import { Scissors, X } from 'lucide-react';
import { ToolShell } from '../../components/ToolShell';
import { FileDropzone } from '../../components/FileDropzone';
import { ResultBanner } from '../../components/ResultBanner';
import { getToolById } from '../../data/tools';
import { loadPdfPageCount, splitPdfFile, type SplitMode } from '../../utils/converters';
import { formatFileSize } from '../../utils/documentLogic';
import { isPdfFile, triggerBlobDownload } from '../../utils/fileHelpers';

const tool = getToolById('split-pdf')!;

export function SplitPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [mode, setMode] = useState<SplitMode>('ranges');
  const [rangeInput, setRangeInput] = useState('1-2');
  const [chunkSize, setChunkSize] = useState(2);
  const [progress, setProgress] = useState<{ percent: number; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
    fileCount: number;
    pageCount: number;
    isZip: boolean;
  } | null>(null);

  const handleSelect = async (files: File[]) => {
    const picked = files[0];
    if (!isPdfFile(picked)) {
      setError('Please select a valid .pdf file.');
      return;
    }
    setError(null);
    setResult(null);
    try {
      const count = await loadPdfPageCount(picked);
      setFile(picked);
      setPageCount(count);
      setRangeInput(count > 1 ? `1-${Math.min(3, count)}` : '1');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read this PDF.');
    }
  };

  const handleSplit = async () => {
    if (!file) return;
    setError(null);
    setResult(null);
    setProgress({ percent: 5, message: 'Splitting PDF...' });
    try {
      const output = await splitPdfFile(file, mode, rangeInput, chunkSize, (percent, message) =>
        setProgress({ percent, message })
      );
      setResult(output);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not split this PDF.');
    } finally {
      setProgress(null);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPageCount(0);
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
          id="split-pdf-input"
          accept="application/pdf,.pdf"
          label="Drop a PDF file to split or extract pages"
          hint="Extract a custom range or save every page as its own PDF inside a ZIP"
          buttonText="Select PDF"
          onFilesSelected={(files) => void handleSelect(files)}
        />
      ) : (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
                  <Scissors className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                    {file.name}
                  </p>
                  <p className="text-xs font-mono text-slate-500 tabular-nums">
                    {pageCount} {pageCount === 1 ? 'page' : 'pages'} · {formatFileSize(file.size)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                Remove
              </button>
            </div>

            {/* Mode selector */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div
                role="radiogroup"
                aria-label="Split mode"
                className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
              >
                {(
                  [
                    { id: 'ranges', title: 'Extract page range', desc: 'Save selected pages as one PDF' },
                    { id: 'every-page', title: 'Split every page', desc: 'One PDF per page in a ZIP' },
                    { id: 'chunks', title: 'Fixed page chunks', desc: 'Group every N pages into a ZIP' },
                  ] as const
                ).map((option) => {
                  const active = mode === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setMode(option.id);
                        setResult(null);
                      }}
                      className={`text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                        active
                          ? 'border-orange-600 bg-orange-50'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <span className="block text-sm font-semibold text-slate-900">
                        {option.title}
                      </span>
                      <span className="block text-xs text-slate-600 mt-0.5">{option.desc}</span>
                    </button>
                  );
                })}
              </div>

              {mode === 'ranges' && (
                <div className="max-w-md">
                  <label htmlFor="split-ranges" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Pages to extract (1–{pageCount})
                  </label>
                  <input
                    id="split-ranges"
                    type="text"
                    value={rangeInput}
                    onChange={(e) => {
                      setRangeInput(e.target.value);
                      setResult(null);
                    }}
                    placeholder="e.g. 1-3, 5, 8-10"
                    className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3 text-sm font-mono text-slate-900"
                  />
                  <p className="text-xs text-slate-500 mt-1.5">
                    Separate individual pages or ranges with commas (for example: 1-3, 5).
                  </p>
                </div>
              )}

              {mode === 'chunks' && (
                <div className="max-w-xs">
                  <label htmlFor="split-chunk" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Pages per split file
                  </label>
                  <input
                    id="split-chunk"
                    type="number"
                    min={1}
                    max={Math.max(1, pageCount)}
                    value={chunkSize}
                    onChange={(e) => {
                      setChunkSize(Math.max(1, Number(e.target.value) || 1));
                      setResult(null);
                    }}
                    className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3 text-sm font-mono text-slate-900 tabular-nums"
                  />
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  disabled={progress !== null}
                  onClick={handleSplit}
                  className="inline-flex items-center justify-center px-6 py-3 min-h-[48px] rounded-lg text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {progress ? 'Splitting...' : mode === 'ranges' ? 'Extract pages' : 'Split PDF'}
                </button>
              </div>
            </div>
          </div>

          {result && (
            <ResultBanner
              title={result.isZip ? 'Your split PDFs are ready' : 'Your extracted PDF is ready'}
              filename={result.filename}
              sizeBytes={result.blob.size}
              meta={
                result.isZip
                  ? `${result.fileCount} PDF files in ZIP`
                  : `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'}`
              }
              downloadLabel={result.isZip ? 'Download ZIP' : 'Download PDF'}
              onDownload={() => triggerBlobDownload(result.blob, result.filename)}
              onReset={handleReset}
            />
          )}
        </div>
      )}
    </ToolShell>
  );
}
