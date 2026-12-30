import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  FilePlus2,
  GripVertical,
  RotateCcw,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { ToolShell } from '../../components/ToolShell';
import { FileDropzone } from '../../components/FileDropzone';
import { ResultBanner } from '../../components/ResultBanner';
import { getToolById } from '../../data/tools';
import { convertImagesToPdf } from '../../utils/converters';
import {
  type MarginOption,
  type OrientationOption,
  type PageSizeOption,
  formatFileSize,
  normalizeRotation,
  reorderArray,
} from '../../utils/documentLogic';
import { isAcceptedImageFile, triggerBlobDownload } from '../../utils/fileHelpers';

interface ManagedImage {
  id: string;
  file: File;
  previewUrl: string;
  rotation: number;
}

const tool = getToolById('image-to-pdf')!;

export function ImageToPdfPage() {
  const [images, setImages] = useState<ManagedImage[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>('a4');
  const [orientation, setOrientation] = useState<OrientationOption>('auto');
  const [margin, setMargin] = useState<MarginOption>('small');
  const [quality, setQuality] = useState<'high' | 'standard' | 'compact'>('standard');
  const [filename, setFilename] = useState('sizeforge-images');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [progress, setProgress] = useState<{ percent: number; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; filename: string; pageCount: number } | null>(null);
  const addMoreRef = useRef<HTMLInputElement>(null);
  const imagesRef = useRef<ManagedImage[]>([]);
  imagesRef.current = images;

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
  }, []);

  const addFiles = (files: File[]) => {
    const valid: File[] = [];
    const skipped: string[] = [];
    for (const file of files) {
      if (isAcceptedImageFile(file)) {
        valid.push(file);
      } else {
        skipped.push(file.name);
      }
    }

    if (skipped.length > 0) {
      setError(
        `Skipped unsupported file(s): ${skipped.join(', ')}. Please choose JPG, PNG, or WebP images.`
      );
    } else {
      setError(null);
    }

    if (valid.length === 0) return;
    const additions: ManagedImage[] = valid.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 8)}`,
      file,
      previewUrl: URL.createObjectURL(file),
      rotation: 0,
    }));
    setImages((prev) => [...prev, ...additions]);
    setResult(null);
  };

  const rotateItem = (id: string, delta: number) => {
    setImages((prev) =>
      prev.map((img) =>
        img.id === id ? { ...img, rotation: normalizeRotation(img.rotation + delta) } : img
      )
    );
    setResult(null);
  };

  const rotateAll = (delta: number) => {
    setImages((prev) =>
      prev.map((img) => ({ ...img, rotation: normalizeRotation(img.rotation + delta) }))
    );
    setResult(null);
  };

  const removeItem = (id: string) => {
    setImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
    setResult(null);
  };

  const moveItem = (from: number, to: number) => {
    setImages((prev) => reorderArray(prev, from, to));
    setResult(null);
  };

  const handleReset = () => {
    images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    setImages([]);
    setResult(null);
    setError(null);
    setProgress(null);
  };

  const handleConvert = async () => {
    if (images.length === 0) {
      setError('Add at least one JPG, PNG, or WebP image before creating a PDF.');
      return;
    }
    setError(null);
    setResult(null);
    setProgress({ percent: 4, message: 'Preparing images...' });
    try {
      const output = await convertImagesToPdf(
        images.map((i) => ({ id: i.id, file: i.file, rotation: i.rotation })),
        { pageSize, orientation, margin, quality, filename },
        (percent, message) => setProgress({ percent, message })
      );
      setResult(output);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create PDF from images.');
    } finally {
      setProgress(null);
    }
  };

  const totalInputBytes = images.reduce((sum, img) => sum + img.file.size, 0);

  return (
    <ToolShell
      tool={tool}
      progress={progress}
      error={error}
      onDismissError={() => setError(null)}
    >
      {images.length === 0 ? (
        <FileDropzone
          id="image-to-pdf-input"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          multiple
          label="Drop your JPG, PNG, or WebP images here"
          hint="Select one or multiple photos to combine into a single PDF"
          buttonText="Select images"
          onFilesSelected={addFiles}
        />
      ) : (
        <div className="space-y-6">
          {/* Toolbar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-sm text-slate-700 tabular-nums">
              <strong className="font-semibold text-slate-900">
                {images.length} {images.length === 1 ? 'image' : 'images'}
              </strong>
              <span aria-hidden="true" className="mx-2 text-slate-300">·</span>
              <span className="font-mono">{formatFileSize(totalInputBytes)}</span>
              <span className="hidden sm:inline text-slate-500 ml-2">
                Drag cards or use arrows to reorder
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={addMoreRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                multiple
                className="sr-only"
                onChange={(e) => {
                  const files = Array.from(e.target.files ?? []);
                  if (files.length) addFiles(files);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => addMoreRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                <FilePlus2 className="w-4 h-4" aria-hidden="true" />
                Add more
              </button>
              <button
                type="button"
                onClick={() => rotateAll(90)}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCw className="w-4 h-4" aria-hidden="true" />
                Rotate all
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

          {/* Grid of sortable image cards */}
          <div
            data-testid="image-grid"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
          >
            {images.map((item, idx) => (
              <div
                key={item.id}
                draggable
                onDragStart={(e) => {
                  setDragIndex(idx);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', String(idx));
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dragOverIndex !== idx) setDragOverIndex(idx);
                }}
                onDragLeave={() => {
                  if (dragOverIndex === idx) setDragOverIndex(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragIndex !== null && dragIndex !== idx) {
                    moveItem(dragIndex, idx);
                  }
                  setDragIndex(null);
                  setDragOverIndex(null);
                }}
                onDragEnd={() => {
                  setDragIndex(null);
                  setDragOverIndex(null);
                }}
                className={`rounded-xl border bg-white p-2.5 flex flex-col gap-2 transition-all ${
                  dragOverIndex === idx
                    ? 'border-orange-600 ring-2 ring-orange-200'
                    : dragIndex === idx
                      ? 'opacity-50 border-slate-300'
                      : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Header row */}
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 font-mono font-medium text-slate-800 cursor-grab active:cursor-grabbing">
                    <GripVertical className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                    Page {idx + 1}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">{item.rotation}°</span>
                </div>

                {/* Thumbnail Preview */}
                <div className="aspect-[4/5] rounded-lg bg-slate-100 overflow-hidden flex items-center justify-center p-1.5">
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="max-w-full max-h-full object-contain transition-transform duration-200"
                    style={{ transform: `rotate(${item.rotation}deg)` }}
                  />
                </div>

                <p className="text-xs font-medium text-slate-800 truncate" title={item.file.name}>
                  {item.file.name}
                </p>

                {/* Controls */}
                <div className="grid grid-cols-5 gap-1 pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, idx - 1)}
                    disabled={idx === 0}
                    aria-label={`Move ${item.file.name} earlier`}
                    className="h-9 rounded-md flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, idx + 1)}
                    disabled={idx === images.length - 1}
                    aria-label={`Move ${item.file.name} later`}
                    className="h-9 rounded-md flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => rotateItem(item.id, -90)}
                    aria-label={`Rotate ${item.file.name} left`}
                    className="h-9 rounded-md flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => rotateItem(item.id, 90)}
                    aria-label={`Rotate ${item.file.name} right`}
                    className="h-9 rounded-md flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.file.name}`}
                    className="h-9 rounded-md flex items-center justify-center text-slate-500 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* PDF Settings Panel */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
            <h2 className="text-base font-bold text-slate-900">PDF layout settings</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label htmlFor="pdf-page-size" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Page size
                </label>
                <select
                  id="pdf-page-size"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(e.target.value as PageSizeOption);
                    setResult(null);
                  }}
                  className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
                >
                  <option value="a4">A4 (210 × 297 mm)</option>
                  <option value="letter">Letter (8.5 × 11 in)</option>
                  <option value="fit">Fit to image</option>
                </select>
              </div>

              <div>
                <label htmlFor="pdf-orientation" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Orientation
                </label>
                <select
                  id="pdf-orientation"
                  value={orientation}
                  disabled={pageSize === 'fit'}
                  onChange={(e) => {
                    setOrientation(e.target.value as OrientationOption);
                    setResult(null);
                  }}
                  className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-500"
                >
                  <option value="auto">Auto (match image)</option>
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                </select>
              </div>

              <div>
                <label htmlFor="pdf-margin" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Margins
                </label>
                <select
                  id="pdf-margin"
                  value={margin}
                  onChange={(e) => {
                    setMargin(e.target.value as MarginOption);
                    setResult(null);
                  }}
                  className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
                >
                  <option value="none">None (0 mm)</option>
                  <option value="small">Small (6 mm)</option>
                  <option value="normal">Normal (12 mm)</option>
                  <option value="large">Large (20 mm)</option>
                </select>
              </div>

              <div>
                <label htmlFor="pdf-quality" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Image quality
                </label>
                <select
                  id="pdf-quality"
                  value={quality}
                  onChange={(e) => {
                    setQuality(e.target.value as 'high' | 'standard' | 'compact');
                    setResult(null);
                  }}
                  className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
                >
                  <option value="high">High (best for print)</option>
                  <option value="standard">Standard (balanced)</option>
                  <option value="compact">Compact (smaller file)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-3 border-t border-slate-100">
              <div className="flex-1 max-w-sm">
                <label htmlFor="pdf-filename" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Output filename
                </label>
                <div className="flex items-center">
                  <input
                    id="pdf-filename"
                    type="text"
                    value={filename}
                    onChange={(e) => setFilename(e.target.value)}
                    placeholder="sizeforge-images"
                    className="flex-1 min-h-[44px] rounded-l-lg border border-slate-300 px-3 text-sm text-slate-900"
                  />
                  <span className="inline-flex items-center min-h-[44px] px-3 rounded-r-lg border border-l-0 border-slate-300 bg-slate-100 font-mono text-xs text-slate-600">
                    .pdf
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={progress !== null}
                onClick={handleConvert}
                className="inline-flex items-center justify-center px-6 py-3 min-h-[48px] rounded-lg text-sm sm:text-base font-semibold text-white bg-orange-700 hover:bg-orange-800 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                {progress ? 'Creating PDF...' : 'Create PDF'}
              </button>
            </div>
          </div>

          {result && (
            <ResultBanner
              title="Your PDF is ready"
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
