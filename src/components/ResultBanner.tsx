import { CheckCircle2, Download, RotateCcw } from 'lucide-react';
import { formatFileSize } from '../utils/documentLogic';

interface ResultBannerProps {
  title: string;
  filename: string;
  sizeBytes: number;
  meta?: string;
  note?: string;
  downloadLabel?: string;
  onDownload: () => void;
  onReset: () => void;
}

export function ResultBanner({
  title,
  filename,
  sizeBytes,
  meta,
  note,
  downloadLabel = 'Download file',
  onDownload,
  onReset,
}: ResultBannerProps) {
  return (
    <div
      role="region"
      aria-label="Conversion result"
      className="rounded-2xl border border-teal-200 bg-teal-50/70 p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <CheckCircle2 className="w-6 h-6 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">{title}</h2>
            <p className="text-sm text-slate-700 truncate mt-0.5">{filename}</p>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 tabular-nums">
              <span className="font-mono">{formatFileSize(sizeBytes)}</span>
              {meta && (
                <>
                  <span aria-hidden="true" className="mx-2 text-slate-300">·</span>
                  <span>{meta}</span>
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            {downloadLabel}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-lg text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Start over
          </button>
        </div>
      </div>

      {note && (
        <p className="text-xs sm:text-sm text-teal-950/90 pt-3 border-t border-teal-200/80 leading-relaxed">
          {note}
        </p>
      )}
    </div>
  );
}
