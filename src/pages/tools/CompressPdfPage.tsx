import { useState } from 'react';
import { Minimize2, X } from 'lucide-react';
import { ToolShell } from '../../components/ToolShell';
import { FileDropzone } from '../../components/FileDropzone';
import { ResultBanner } from '../../components/ResultBanner';
import { getToolById } from '../../data/tools';
import { compressPdfFile, type CompressionPreset } from '../../utils/converters';
import { formatFileSize } from '../../utils/documentLogic';
import { isPdfFile, triggerBlobDownload } from '../../utils/fileHelpers';

const tool = getToolById('compress-pdf')!;

export function CompressPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preset, setPreset] = useState<CompressionPreset>('balanced');
  const [progress, setProgress] = useState<{ percent: number; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
    originalBytes: number;
    compressedBytes: number;
    pageCount: number;
    rasterized: boolean;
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

  const handleCompress = async () => {
    if (!file) return;
    setError(null);
    setResult(null);
    setProgress({ percent: 5, message: 'Analyzing PDF...' });
    try {
      const output = await compressPdfFile(file, preset, (percent, message) =>
        setProgress({ percent, message })
      );
      setResult(output);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to compress this PDF.');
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

  const buildNote = () => {
    if (!result) return undefined;
    const diff = result.originalBytes - result.compressedBytes;
    const pct = result.originalBytes > 0 ? Math.round((diff / result.originalBytes) * 100) : 0;
    if (diff > 0) {
      return `Reduced from ${formatFileSize(result.originalBytes)} to ${formatFileSize(result.compressedBytes)} (${pct}% smaller).${
        result.rasterized ? ' Pages were converted to compressed images, so text is no longer selectable.' : ' Text stays sharp and selectable.'
      }`;
    }
    return `The output (${formatFileSize(result.compressedBytes)}) is not smaller than your original (${formatFileSize(result.originalBytes)}). Keep your original file, or try a stronger compression preset.`;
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
          id="compress-pdf-input"
          accept="application/pdf,.pdf"
          label="Drop a PDF file to reduce its size"
          hint="Choose lossless cleanup or image-based compression presets"
          buttonText="Select PDF"
          onFilesSelected={handleSelect}
        />
      ) : (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
                  <Minimize2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                    {file.name}
                  </p>
                  <p className="text-xs font-mono text-slate-500 tabular-nums">
                    Original size: {formatFileSize(file.size)}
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

            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div
                role="radiogroup"
                aria-label="Compression level"
                className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
              >
                {(
                  [
                    {
                      id: 'light',
                      title: 'Light (lossless)',
                      desc: 'Optimizes PDF structure. Keeps text selectable.',
                    },
                    {
                      id: 'balanced',
                      title: 'Balanced',
                      desc: 'Good quality images. Smaller file for email.',
                    },
                    {
                      id: 'strong',
                      title: 'Strong',
                      desc: 'Lowest size for strict upload limits.',
                    },
                  ] as const
                ).map((option) => {
                  const active = preset === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setPreset(option.id);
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
                      <span className="block text-xs text-slate-600 mt-0.5 leading-relaxed">
                        {option.desc}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  disabled={progress !== null}
                  onClick={handleCompress}
                  className="inline-flex items-center justify-center px-6 py-3 min-h-[48px] rounded-lg text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {progress ? 'Compressing...' : 'Compress PDF'}
                </button>
              </div>
            </div>
          </div>

          {result && (
            <ResultBanner
              title="Compression finished"
              filename={result.filename}
              sizeBytes={result.compressedBytes}
              meta={`Was ${formatFileSize(result.originalBytes)} · ${result.pageCount} pages`}
              note={buildNote()}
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
