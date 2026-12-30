import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { UploadCloud } from 'lucide-react';

interface FileDropzoneProps {
  accept: string;
  multiple?: boolean;
  label: string;
  hint: string;
  buttonText?: string;
  compact?: boolean;
  onFilesSelected: (files: File[]) => void;
  id?: string;
}

export function FileDropzone({
  accept,
  multiple = false,
  label,
  hint,
  buttonText = 'Choose files',
  compact = false,
  onFilesSelected,
  id,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!dragging) setDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragging(false);
    const files = Array.from(event.dataTransfer.files);
    if (files.length > 0) {
      onFilesSelected(multiple ? files : [files[0]]);
    }
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length > 0) {
      onFilesSelected(multiple ? files : [files[0]]);
    }
    // Reset input value so re-selecting the same file triggers onChange
    event.target.value = '';
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative rounded-2xl border-2 border-dashed transition-colors ${
        dragging
          ? 'border-orange-600 bg-orange-50'
          : 'border-slate-300 bg-white forge-grid-surface hover:border-orange-400'
      } ${compact ? 'p-5' : 'p-8 sm:p-12'} text-center`}
    >
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        className="sr-only"
      />

      <div className={`mx-auto flex flex-col items-center ${compact ? 'gap-2' : 'gap-4'} max-w-md`}>
        <div
          className={`flex items-center justify-center rounded-xl ${
            dragging ? 'bg-orange-700 text-white' : 'bg-orange-50 text-orange-700'
          } ${compact ? 'w-10 h-10' : 'w-14 h-14'} transition-colors`}
        >
          <UploadCloud className={compact ? 'w-5 h-5' : 'w-7 h-7'} aria-hidden="true" />
        </div>

        <div className="space-y-1">
          <p className={`${compact ? 'text-sm' : 'text-base sm:text-lg'} font-semibold text-slate-900 text-balance`}>
            {label}
          </p>
          <p className="text-sm text-slate-600 text-balance">{hint}</p>
        </div>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold text-white bg-orange-700 hover:bg-orange-800 transition-colors cursor-pointer ${
            compact ? 'px-4 py-2 min-h-[40px] text-sm' : 'px-6 py-3 min-h-[48px] text-sm sm:text-base'
          }`}
        >
          {buttonText}
        </button>
      </div>
    </div>
  );
}
