import { normalizeRotation } from './documentLogic';

export function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(reader.result);
      } else {
        reject(new Error(`Could not read "${file.name}".`));
      }
    };
    reader.onerror = () => reject(new Error(`Failed to read "${file.name}".`));
    reader.readAsArrayBuffer(file);
  });
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Delay revocation slightly so mobile Safari and Firefox complete the download
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode one of the selected images.'));
    img.src = src;
  });
}

export interface RasterizedImage {
  dataUrl: string;
  format: 'JPEG' | 'PNG';
  width: number;
  height: number;
}

/**
 * Loads an image file (JPG, PNG, or WebP), applies rotation cleanly on a canvas,
 * fills transparent areas with white for JPEG/PDF printing, and returns a data URL
 * ready for jsPDF.
 */
export async function prepareImageForPdf(
  file: File,
  rotationDegrees: number,
  qualityMode: 'high' | 'standard' | 'compact'
): Promise<RasterizedImage> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const rot = normalizeRotation(rotationDegrees);
    const naturalW = img.naturalWidth || img.width;
    const naturalH = img.naturalHeight || img.height;

    if (!naturalW || !naturalH) {
      throw new Error(`Image "${file.name}" appears to be empty or corrupted.`);
    }

    // Cap extreme dimensions based on selected quality so mobile browsers stay responsive
    const maxDim = qualityMode === 'high' ? 3200 : qualityMode === 'standard' ? 2200 : 1400;
    const downscale = Math.min(1, maxDim / Math.max(naturalW, naturalH));
    const drawW = Math.max(1, Math.round(naturalW * downscale));
    const drawH = Math.max(1, Math.round(naturalH * downscale));

    const swap = rot === 90 || rot === 270;
    const canvas = document.createElement('canvas');
    canvas.width = swap ? drawH : drawW;
    canvas.height = swap ? drawW : drawH;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not prepare canvas for image conversion.');

    // White background ensures transparent PNG/WebP images look clean on paper
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);

    const isPngLike =
      file.type === 'image/png' && qualityMode === 'high' && drawW * drawH < 4_500_000;
    const jpegQuality = qualityMode === 'high' ? 0.92 : qualityMode === 'standard' ? 0.82 : 0.65;

    if (isPngLike) {
      return {
        dataUrl: canvas.toDataURL('image/png'),
        format: 'PNG',
        width: canvas.width,
        height: canvas.height,
      };
    }
    return {
      dataUrl: canvas.toDataURL('image/jpeg', jpegQuality),
      format: 'JPEG',
      width: canvas.width,
      height: canvas.height,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Could not export rendered page image.'));
      },
      mime,
      quality
    );
  });
}

export function isAcceptedImageFile(file: File): boolean {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowedTypes.includes(file.type.toLowerCase())) return true;
  return /\.(jpe?g|png|webp)$/i.test(file.name);
}

export function isPdfFile(file: File): boolean {
  return file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
}

export function isDocxFile(file: File): boolean {
  return (
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    /\.docx$/i.test(file.name)
  );
}
