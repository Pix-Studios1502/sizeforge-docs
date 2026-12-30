import { useEffect, useRef, useState } from 'react';
import { Archive, Download, Images, X } from 'lucide-react';
import { ToolShell } from '../../components/ToolShell';
import { FileDropzone } from '../../components/FileDropzone';
import { getToolById } from '../../data/tools';
import { convertPdfToImages, type ExportedPageImage } from '../../utils/converters';
import { formatFileSize } from '../../utils/documentLogic';
import { isPdfFile, triggerBlobDownload } from '../../utils/fileHelpers';

const tool = getToolById('pdf-to-images')!;

export function PdfToImagesPage() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<'jpeg' | 'png'>('jpeg');
  const [scale, setScale] = useState<number>(1.5);
  const [progress, setProgress] = useState<{ percent: number; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    images: ExportedPageImage[];
    zipBlob: Blob;
    zipFilename: string;
  } | null>(null);
  const resultRef = useRef(result);
  resultRef.current = result;

  useEffect(() => {
    return () => {
      resultRef.current?.images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
  }, []);

  const clearResult = () => {
    result?.images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    setResult(null);
  };

  const handleSelect = (files: File[]) => {
    const picked = files[0];
    if (!isPdfFile(picked)) {
      setError('Please choose a valid .pdf file.');
      return;
    }
    clearResult();
    setFile(picked);
    setError(null);
  };

  const handleConvert = async () => {
    if (!file) return;
    clearResult();
    setError(null);
    setProgress({ percent: 4, message: 'Opening PDF...' });
    try {
      const output = await convertPdfToImages(file, format, scale, 0.88, (percent, message) =>
        setProgress({ percent, message })
      );
      setResult(output);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to export pages as images.');
    } finally {
      setProgress(null);
    }
  };

  const handleReset = () => {
    clearResult();
    setFile(null);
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
          id="pdf-to-images-input"
          accept="application/pdf,.pdf"
          label="Drop a PDF file to export as JPG or PNG images"
          hint="Every page becomes its own image, ready to download singly or in one ZIP"
          buttonText="Select PDF"
          onFilesSelected={handleSelect}
        />
      ) : (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center shrink-0">
                  <Images className="w-5 h-5" aria-hidden="true" />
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 max-w-lg">
                <div>
                  <label htmlFor="export-format" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Image format
                  </label>
                  <select
                    id="export-format"
                    value={format}
                    onChange={(e) => {
                      setFormat(e.target.value as 'jpeg' | 'png');
                      clearResult();
                    }}
                    className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
                  >
                    <option value="jpeg">JPG (smaller size)</option>
                    <option value="png">PNG (crisp text &amp; graphics)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="export-scale" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Resolution
                  </label>
                  <select
                    id="export-scale"
                    value={scale}
                    onChange={(e) => {
                      setScale(Number(e.target.value));
                      clearResult();
                    }}
                    className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
                  >
                    <option value={1}>Compact (1× · fast)</option>
                    <option value={1.5}>Standard (1.5× · screens)</option>
                    <option value={2}>High (2× · print &amp; zoom)</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                disabled={progress !== null}
                onClick={handleConvert}
                className="inline-flex items-center justify-center px-6 py-3 min-h-[48px] rounded-lg text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                {progress ? 'Rendering...' : 'Convert to images'}
              </button>
            </div>
          </div>

          {result && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900">
                    Exported {result.images.length} {result.images.length === 1 ? 'image' : 'images'}
                  </h2>
                  <p className="text-sm text-slate-700 tabular-nums mt-0.5">
                    ZIP archive: <span className="font-mono">{formatFileSize(result.zipBlob.size)}</span>
                    <span aria-hidden="true" className="mx-2 text-slate-300">·</span>
                    <span>{format.toUpperCase()}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => triggerBlobDownload(result.zipBlob, result.zipFilename)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Archive className="w-4 h-4" aria-hidden="true" />
                  Download all (ZIP)
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {result.images.map((img) => (
                  <div
                    key={img.pageNumber}
                    className="rounded-xl border border-slate-200 bg-white p-2.5 flex flex-col gap-2"
                  >
                    <div className="aspect-[3/4] rounded-lg bg-slate-100 overflow-hidden flex items-center justify-center p-1">
                      <img
                        src={img.previewUrl}
                        alt={`Page ${img.pageNumber}`}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-600 tabular-nums">
                      <span className="font-medium text-slate-900">Page {img.pageNumber}</span>
                      <span className="font-mono">{formatFileSize(img.blob.size)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => triggerBlobDownload(img.blob, img.filename)}
                      className="inline-flex items-center justify-center gap-1.5 w-full min-h-[38px] rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      Download {format.toUpperCase()}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </ToolShell>
  );
}
