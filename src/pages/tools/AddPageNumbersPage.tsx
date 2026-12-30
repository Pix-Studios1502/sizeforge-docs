import { useState } from 'react';
import { Hash, X } from 'lucide-react';
import { ToolShell } from '../../components/ToolShell';
import { FileDropzone } from '../../components/FileDropzone';
import { ResultBanner } from '../../components/ResultBanner';
import { getToolById } from '../../data/tools';
import { addPageNumbersToPdfFile, loadPdfPageCount } from '../../utils/converters';
import {
  type PageNumberFormat,
  type PageNumberPosition,
  formatFileSize,
  formatPageNumber,
} from '../../utils/documentLogic';
import { isPdfFile, triggerBlobDownload } from '../../utils/fileHelpers';

const tool = getToolById('add-page-numbers')!;

const POSITIONS: { id: PageNumberPosition; label: string }[] = [
  { id: 'top-left', label: 'Top left' },
  { id: 'top-center', label: 'Top center' },
  { id: 'top-right', label: 'Top right' },
  { id: 'bottom-left', label: 'Bottom left' },
  { id: 'bottom-center', label: 'Bottom center' },
  { id: 'bottom-right', label: 'Bottom right' },
];

export function AddPageNumbersPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [position, setPosition] = useState<PageNumberPosition>('bottom-center');
  const [format, setFormat] = useState<PageNumberFormat>('page-n-of-total');
  const [fontSize, setFontSize] = useState(11);
  const [marginPt, setMarginPt] = useState(24);
  const [startNumber, setStartNumber] = useState(1);
  const [skipFirstPage, setSkipFirstPage] = useState(false);
  const [progress, setProgress] = useState<{ percent: number; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
    pageCount: number;
    numberedCount: number;
  } | null>(null);

  const handleSelect = async (files: File[]) => {
    const picked = files[0];
    if (!isPdfFile(picked)) {
      setError('Please choose a valid .pdf file.');
      return;
    }
    setError(null);
    setResult(null);
    try {
      const count = await loadPdfPageCount(picked);
      setFile(picked);
      setPageCount(count);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read this PDF.');
    }
  };

  const handleApply = async () => {
    if (!file) return;
    setError(null);
    setResult(null);
    setProgress({ percent: 8, message: 'Adding page numbers...' });
    try {
      const output = await addPageNumbersToPdfFile(
        file,
        { position, format, fontSize, marginPt, startNumber, skipFirstPage },
        (percent, message) => setProgress({ percent, message })
      );
      setResult(output);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add page numbers.');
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

  const previewLabel = formatPageNumber(
    startNumber,
    Math.max(1, pageCount - (skipFirstPage ? 1 : 0) + (startNumber - 1)),
    format
  );

  return (
    <ToolShell
      tool={tool}
      progress={progress}
      error={error}
      onDismissError={() => setError(null)}
    >
      {!file ? (
        <FileDropzone
          id="page-numbers-input"
          accept="application/pdf,.pdf"
          label="Drop a PDF file to add page numbers"
          hint="Pick position, numbering format, font size, margins, and starting number"
          buttonText="Select PDF"
          onFilesSelected={(files) => void handleSelect(files)}
        />
      ) : (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
                  <Hash className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                    {file.name}
                  </p>
                  <p className="text-xs font-mono text-slate-500 tabular-nums">
                    {pageCount} pages · {formatFileSize(file.size)}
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

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4 border-t border-slate-100">
              {/* Position selector */}
              <div className="space-y-2">
                <span className="block text-sm font-medium text-slate-700">Position</span>
                <div
                  role="radiogroup"
                  aria-label="Page number position"
                  className="grid grid-cols-3 gap-2"
                >
                  {POSITIONS.map((pos) => {
                    const active = position === pos.id;
                    return (
                      <button
                        key={pos.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          setPosition(pos.id);
                          setResult(null);
                        }}
                        className={`min-h-[44px] rounded-lg border text-xs font-medium transition-colors cursor-pointer px-2 ${
                          active
                            ? 'border-orange-600 bg-orange-50 text-orange-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {pos.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Format & sizing */}
              <div className="space-y-4">
                <div>
                  <label htmlFor="num-format" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Format
                  </label>
                  <select
                    id="num-format"
                    value={format}
                    onChange={(e) => {
                      setFormat(e.target.value as PageNumberFormat);
                      setResult(null);
                    }}
                    className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
                  >
                    <option value="number">1, 2, 3</option>
                    <option value="page-n">Page 1, Page 2</option>
                    <option value="n-slash-total">1 / {pageCount}</option>
                    <option value="page-n-of-total">Page 1 of {pageCount}</option>
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label htmlFor="num-size" className="block text-xs font-medium text-slate-700 mb-1">
                      Size (pt)
                    </label>
                    <input
                      id="num-size"
                      type="number"
                      min={7}
                      max={32}
                      value={fontSize}
                      onChange={(e) => setFontSize(Math.min(32, Math.max(7, Number(e.target.value) || 11)))}
                      className="w-full min-h-[42px] rounded-lg border border-slate-300 px-2.5 text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="num-margin" className="block text-xs font-medium text-slate-700 mb-1">
                      Margin
                    </label>
                    <input
                      id="num-margin"
                      type="number"
                      min={10}
                      max={90}
                      value={marginPt}
                      onChange={(e) => setMarginPt(Math.min(90, Math.max(10, Number(e.target.value) || 24)))}
                      className="w-full min-h-[42px] rounded-lg border border-slate-300 px-2.5 text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="num-start" className="block text-xs font-medium text-slate-700 mb-1">
                      Start #
                    </label>
                    <input
                      id="num-start"
                      type="number"
                      min={1}
                      max={9999}
                      value={startNumber}
                      onChange={(e) => setStartNumber(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full min-h-[42px] rounded-lg border border-slate-300 px-2.5 text-sm font-mono tabular-nums"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer min-h-[40px]">
                  <input
                    type="checkbox"
                    checked={skipFirstPage}
                    onChange={(e) => {
                      setSkipFirstPage(e.target.checked);
                      setResult(null);
                    }}
                    className="w-4 h-4 accent-orange-700 rounded"
                  />
                  Skip first page (cover sheet)
                </label>
              </div>

              {/* Placement preview */}
              <div className="flex flex-col items-center justify-center">
                <span className="text-xs font-medium text-slate-500 mb-2">Placement preview</span>
                <div className="relative w-32 h-42 rounded-lg border border-slate-300 bg-white shadow-sm p-2.5 flex flex-col justify-between">
                  <div className={`text-[10px] font-mono text-orange-800 font-semibold ${
                    position.startsWith('top')
                      ? position.endsWith('center')
                        ? 'text-center'
                        : position.endsWith('right')
                          ? 'text-right'
                          : 'text-left'
                      : 'invisible'
                  }`}>
                    {previewLabel}
                  </div>
                  <div className="space-y-1.5 opacity-25">
                    <div className="h-1.5 bg-slate-900 rounded w-3/4" />
                    <div className="h-1.5 bg-slate-900 rounded w-full" />
                    <div className="h-1.5 bg-slate-900 rounded w-5/6" />
                    <div className="h-1.5 bg-slate-900 rounded w-2/3" />
                  </div>
                  <div className={`text-[10px] font-mono text-orange-800 font-semibold ${
                    position.startsWith('bottom')
                      ? position.endsWith('center')
                        ? 'text-center'
                        : position.endsWith('right')
                          ? 'text-right'
                          : 'text-left'
                      : 'invisible'
                  }`}>
                    {previewLabel}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={progress !== null}
                onClick={handleApply}
                className="inline-flex items-center justify-center px-6 py-3 min-h-[48px] rounded-lg text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {progress ? 'Numbering...' : 'Add page numbers'}
              </button>
            </div>
          </div>

          {result && (
            <ResultBanner
              title="Your numbered PDF is ready"
              filename={result.filename}
              sizeBytes={result.blob.size}
              meta={`${result.numberedCount} of ${result.pageCount} pages numbered`}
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
