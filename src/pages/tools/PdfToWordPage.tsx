import { useState } from 'react';
import { FileText, X } from 'lucide-react';
import { ToolShell } from '../../components/ToolShell';
import { FileDropzone } from '../../components/FileDropzone';
import { ResultBanner } from '../../components/ResultBanner';
import { getToolById } from '../../data/tools';
import { convertPdfToWord } from '../../utils/converters';
import { formatFileSize } from '../../utils/documentLogic';
import { isPdfFile, triggerBlobDownload } from '../../utils/fileHelpers';

const tool = getToolById('pdf-to-word')!;

export function PdfToWordPage() {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<{ percent: number; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
    pageCount: number;
    paragraphCount: number;
    isLikelyScanned: boolean;
  } | null>(null);

  const handleSelect = (files: File[]) => {
    const picked = files[0];
    if (!isPdfFile(picked)) {
      setError('Please choose a valid .pdf file.');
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
    setProgress({ percent: 4, message: 'Starting PDF text extraction...' });
    try {
      const output = await convertPdfToWord(file, (percent, message) =>
        setProgress({ percent, message })
      );
      setResult(output);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to convert this PDF to Word.');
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
          id="pdf-to-word-input"
          accept="application/pdf,.pdf"
          label="Drop a PDF file to convert to Word (.docx)"
          hint="Extracts selectable text, headings, and paragraphs locally"
          buttonText="Select PDF"
          onFilesSelected={handleSelect}
        />
      ) : (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" aria-hidden="true" />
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

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                Remove
              </button>
              <button
                type="button"
                disabled={progress !== null}
                onClick={handleConvert}
                className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                {progress ? 'Converting...' : 'Convert to Word'}
              </button>
            </div>
          </div>

          {result && (
            <ResultBanner
              title="Your Word document is ready"
              filename={result.filename}
              sizeBytes={result.blob.size}
              meta={`${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${result.paragraphCount} blocks`}
              note={
                result.isLikelyScanned
                  ? 'Very little selectable text was found. This PDF may be a scanned image—browser conversion cannot perform OCR on images.'
                  : 'Review spacing, tables, and fonts in Word or Google Docs before sharing, as complex layouts may shift during browser extraction.'
              }
              downloadLabel="Download .docx"
              onDownload={() => triggerBlobDownload(result.blob, result.filename)}
              onReset={handleReset}
            />
          )}
        </div>
      )}
    </ToolShell>
  );
}
