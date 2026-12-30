import { useState } from 'react';
import { FileType2, X } from 'lucide-react';
import { ToolShell } from '../../components/ToolShell';
import { FileDropzone } from '../../components/FileDropzone';
import { ResultBanner } from '../../components/ResultBanner';
import { getToolById } from '../../data/tools';
import { convertWordToPdf } from '../../utils/converters';
import { formatFileSize } from '../../utils/documentLogic';
import { isDocxFile, triggerBlobDownload } from '../../utils/fileHelpers';

const tool = getToolById('word-to-pdf')!;

export function WordToPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pageSize, setPageSize] = useState<'a4' | 'letter'>('a4');
  const [progress, setProgress] = useState<{ percent: number; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
    pageCount: number;
    warningCount: number;
  } | null>(null);

  const handleSelect = (files: File[]) => {
    const picked = files[0];
    if (!isDocxFile(picked)) {
      setError('Please select a modern Word .docx file. Older .doc files must be re-saved as .docx first.');
      return;
    }
    setFile(picked);
    setError(null);
    setResult(null);
  };

  const handleConvert = async () => {
    if (!file) return;
    setError(null);
    setResult(null);
    setProgress({ percent: 5, message: 'Reading .docx document...' });
    try {
      const output = await convertWordToPdf(file, pageSize, (percent, message) =>
        setProgress({ percent, message })
      );
      setResult(output);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to convert this Word file to PDF.');
    } finally {
      setProgress(null);
    }
  };

  const handleReset = () => {
    setFile(null);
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
          id="word-to-pdf-input"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          label="Drop a Word (.docx) file to convert to PDF"
          hint="Converts headings, paragraphs, lists, basic tables, and inline images locally"
          buttonText="Select .docx file"
          onFilesSelected={handleSelect}
        />
      ) : (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-orange-50 text-orange-800 flex items-center justify-center shrink-0">
                  <FileType2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                    {file.name}
                  </p>
                  <p className="text-xs font-mono text-slate-500 tabular-nums">
                    {formatFileSize(file.size)}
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

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-4 border-t border-slate-100">
              <div className="w-full sm:w-56">
                <label htmlFor="docx-page-size" className="block text-sm font-medium text-slate-700 mb-1.5">
                  PDF page size
                </label>
                <select
                  id="docx-page-size"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(e.target.value as 'a4' | 'letter');
                    setResult(null);
                  }}
                  className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
                >
                  <option value="a4">A4 (210 × 297 mm)</option>
                  <option value="letter">Letter (8.5 × 11 in)</option>
                </select>
              </div>

              <button
                type="button"
                disabled={progress !== null}
                onClick={handleConvert}
                className="inline-flex items-center justify-center px-6 py-3 min-h-[48px] rounded-lg text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                {progress ? 'Converting...' : 'Convert to PDF'}
              </button>
            </div>
          </div>

          {result && (
            <ResultBanner
              title="Your PDF is ready"
              filename={result.filename}
              sizeBytes={result.blob.size}
              meta={`${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'}`}
              note={
                result.warningCount > 0
                  ? `Finished with ${result.warningCount} minor formatting note(s). Open the PDF to check spacing, tables, and fonts before sending.`
                  : 'Open the downloaded PDF to review layout, fonts, and page breaks before sending.'
              }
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
