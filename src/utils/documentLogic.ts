export type PageSizeOption = 'a4' | 'letter' | 'fit';
export type OrientationOption = 'auto' | 'portrait' | 'landscape';
export type MarginOption = 'none' | 'small' | 'normal' | 'large';
export type PageNumberFormat = 'number' | 'page-n' | 'n-slash-total' | 'page-n-of-total';
export type PageNumberPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export const MARGIN_MM_MAP: Record<MarginOption, number> = {
  none: 0,
  small: 6,
  normal: 12,
  large: 20,
};

export const PAPER_MM_MAP: Record<'a4' | 'letter', { width: number; height: number }> = {
  a4: { width: 210, height: 297 },
  letter: { width: 215.9, height: 279.4 },
};

/**
 * Formats byte counts into human-readable strings (e.g., "1.4 MB", "820 KB").
 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb < 10 ? mb.toFixed(2) : mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

/**
 * Normalizes any rotation angle (in degrees) to 0, 90, 180, or 270.
 */
export function normalizeRotation(degrees: number): 0 | 90 | 180 | 270 {
  const snapped = Math.round(degrees / 90) * 90;
  const mod = ((snapped % 360) + 360) % 360;
  return mod as 0 | 90 | 180 | 270;
}

/**
 * Returns a new array with the element at `fromIndex` moved to `toIndex`.
 */
export function reorderArray<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return items.slice();
  }
  const next = items.slice();
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

/**
 * Parses a human-friendly page range string such as "1-3, 5, 7-9" into unique
 * 1-based page numbers preserving input order. Throws an Error with a clear
 * message if any token is invalid or out of range.
 */
export function parsePageRanges(input: string, maxPages: number): number[] {
  if (!Number.isInteger(maxPages) || maxPages < 1) {
    throw new Error('The document has no pages to extract.');
  }
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error('Enter at least one page number or range (for example: 1-3, 5).');
  }

  const parts = trimmed.split(',').map((part) => part.trim()).filter(Boolean);
  if (parts.length === 0) {
    throw new Error('Enter at least one page number or range (for example: 1-3, 5).');
  }

  const seen = new Set<number>();
  const result: number[] = [];

  for (const part of parts) {
    const singleMatch = /^(\d+)$/.exec(part);
    if (singleMatch) {
      const page = Number(singleMatch[1]);
      if (page < 1 || page > maxPages) {
        throw new Error(`Page ${page} is out of range. Enter numbers between 1 and ${maxPages}.`);
      }
      if (!seen.has(page)) {
        seen.add(page);
        result.push(page);
      }
      continue;
    }

    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(part);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || end < 1 || start > maxPages || end > maxPages) {
        throw new Error(
          `Range "${part}" is out of range. Enter numbers between 1 and ${maxPages}.`
        );
      }
      const step = start <= end ? 1 : -1;
      for (let p = start; step > 0 ? p <= end : p >= end; p += step) {
        if (!seen.has(p)) {
          seen.add(p);
          result.push(p);
        }
      }
      continue;
    }

    throw new Error(`"${part}" is not a valid page or range. Use formats like "1-3, 5, 8".`);
  }

  return result;
}

/**
 * Formats a page number label according to the selected style.
 */
export function formatPageNumber(
  displayNumber: number,
  displayTotal: number,
  format: PageNumberFormat
): string {
  switch (format) {
    case 'number':
      return `${displayNumber}`;
    case 'page-n':
      return `Page ${displayNumber}`;
    case 'n-slash-total':
      return `${displayNumber} / ${displayTotal}`;
    case 'page-n-of-total':
      return `Page ${displayNumber} of ${displayTotal}`;
  }
}

export interface ImageFitResult {
  pageWidthMm: number;
  pageHeightMm: number;
  drawWidthMm: number;
  drawHeightMm: number;
  offsetXMm: number;
  offsetYMm: number;
  orientation: 'portrait' | 'landscape';
}

/**
 * Computes PDF page dimensions and centered image placement in millimeters.
 * Assumes `imageWidthPx` and `imageHeightPx` are the dimensions AFTER rotation.
 */
export function computeImageFitDimensions(
  imageWidthPx: number,
  imageHeightPx: number,
  pageSize: PageSizeOption,
  orientation: OrientationOption,
  margin: MarginOption
): ImageFitResult {
  const safeW = Math.max(1, imageWidthPx);
  const safeH = Math.max(1, imageHeightPx);
  const marginMm = MARGIN_MM_MAP[margin];

  if (pageSize === 'fit') {
    // Convert pixels at 96 DPI (25.4 mm / 96 px) for a natural printable physical size
    const mmPerPx = 25.4 / 96;
    const rawW = Math.max(10, safeW * mmPerPx);
    const rawH = Math.max(10, safeH * mmPerPx);
    return {
      pageWidthMm: rawW + marginMm * 2,
      pageHeightMm: rawH + marginMm * 2,
      drawWidthMm: rawW,
      drawHeightMm: rawH,
      offsetXMm: marginMm,
      offsetYMm: marginMm,
      orientation: rawW > rawH ? 'landscape' : 'portrait',
    };
  }

  const base = PAPER_MM_MAP[pageSize];
  const effectiveOrientation: 'portrait' | 'landscape' =
    orientation === 'auto' ? (safeW > safeH ? 'landscape' : 'portrait') : orientation;

  const pageWidthMm = effectiveOrientation === 'landscape' ? base.height : base.width;
  const pageHeightMm = effectiveOrientation === 'landscape' ? base.width : base.height;

  const availW = Math.max(10, pageWidthMm - marginMm * 2);
  const availH = Math.max(10, pageHeightMm - marginMm * 2);
  const scale = Math.min(availW / safeW, availH / safeH);

  const drawWidthMm = safeW * scale;
  const drawHeightMm = safeH * scale;

  return {
    pageWidthMm,
    pageHeightMm,
    drawWidthMm,
    drawHeightMm,
    offsetXMm: (pageWidthMm - drawWidthMm) / 2,
    offsetYMm: (pageHeightMm - drawHeightMm) / 2,
    orientation: effectiveOrientation,
  };
}

export interface PdfTextFragment {
  text: string;
  x: number;
  y: number;
  fontSize: number;
  width: number;
}

export interface StructuredBlock {
  type: 'heading1' | 'heading2' | 'paragraph';
  text: string;
}

/**
 * Groups raw positioned text items from a single PDF page into ordered lines,
 * then merges lines into paragraphs and heading blocks using font-size and
 * vertical-gap heuristics.
 */
export function classifyPdfLinesToBlocks(
  fragments: PdfTextFragment[],
  bodyFontSizeHint?: number
): StructuredBlock[] {
  const cleaned = fragments.filter((f) => f.text.trim().length > 0);
  if (cleaned.length === 0) return [];

  // Determine median font size as the baseline body text size
  const sortedSizes = cleaned
    .map((f) => Math.max(6, Math.round(f.fontSize * 10) / 10))
    .sort((a, b) => a - b);
  const medianSize =
    bodyFontSizeHint ?? sortedSizes[Math.floor(sortedSizes.length / 2)] ?? 11;

  // Sort top-to-bottom (higher PDF y = higher on page), then left-to-right
  const ordered = cleaned.slice().sort((a, b) => {
    const lineTolerance = Math.max(2, Math.min(a.fontSize, b.fontSize) * 0.45);
    if (Math.abs(a.y - b.y) > lineTolerance) return b.y - a.y;
    return a.x - b.x;
  });

  // Group into visual lines
  interface Line {
    y: number;
    fontSize: number;
    text: string;
  }
  const lines: Line[] = [];
  for (const frag of ordered) {
    const prevLine = lines[lines.length - 1];
    const tolerance = Math.max(2.5, frag.fontSize * 0.5);
    if (prevLine && Math.abs(prevLine.y - frag.y) <= tolerance) {
      const needsSpace =
        prevLine.text.length > 0 &&
        !prevLine.text.endsWith(' ') &&
        !frag.text.startsWith(' ');
      prevLine.text += (needsSpace ? ' ' : '') + frag.text.trim();
      prevLine.fontSize = Math.max(prevLine.fontSize, frag.fontSize);
    } else {
      lines.push({
        y: frag.y,
        fontSize: frag.fontSize,
        text: frag.text.trim(),
      });
    }
  }

  // Merge lines into headings or paragraphs
  const blocks: StructuredBlock[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const prevLine = lines[i - 1];
    const ratio = line.fontSize / medianSize;

    const type: StructuredBlock['type'] =
      ratio >= 1.45 && line.text.length <= 140
        ? 'heading1'
        : ratio >= 1.18 && line.text.length <= 140
          ? 'heading2'
          : 'paragraph';

    if (type !== 'paragraph') {
      blocks.push({ type, text: line.text });
      continue;
    }

    const prevBlock = blocks[blocks.length - 1];
    const verticalGap = prevLine ? prevLine.y - line.y : 0;
    const isLargeGap = verticalGap > medianSize * 1.65;
    const startsBullet = /^([•\-–—*]|\d+[.)])\s+/.test(line.text);

    if (prevBlock && prevBlock.type === 'paragraph' && !isLargeGap && !startsBullet) {
      // Join wrapped lines into one paragraph, handling trailing hyphenation
      if (prevBlock.text.endsWith('-') && /^[a-z]/.test(line.text)) {
        prevBlock.text = prevBlock.text.slice(0, -1) + line.text;
      } else {
        prevBlock.text += ' ' + line.text;
      }
    } else {
      blocks.push({ type: 'paragraph', text: line.text });
    }
  }

  return blocks.map((b) => ({ ...b, text: b.text.replace(/\s+/g, ' ').trim() })).filter((b) => b.text.length > 0);
}

/**
 * Strips illegal filename characters and appends the expected extension.
 */
export function sanitizeFilename(raw: string, extension: string, fallback = 'sizeforge-output'): string {
  const ext = extension.startsWith('.') ? extension : `.${extension}`;
  const cleaned = raw
    .trim()
    .replace(/\.[^/.]+$/, '')
    .replace(/[<>:"/\\|?*\x00-\x1F]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return `${cleaned || fallback}${ext}`;
}

/**
 * Counts whitespace-delimited words in plain text.
 */
export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/**
 * Translates common browser/PDF library exceptions into clear, helpful messages.
 */
export function friendlyPdfError(error: unknown): string {
  if (!error) return 'Something went wrong while reading the file. Please try again.';
  const errObj = error as { name?: string; message?: string };
  const name = (errObj.name || '').toLowerCase();
  const msg = (errObj.message || String(error)).toLowerCase();

  if (
    name.includes('password') ||
    msg.includes('password') ||
    msg.includes('encrypted') ||
    msg.includes('no password given')
  ) {
    return 'This PDF is password-protected or encrypted. Remove the password in your PDF viewer first, then try again.';
  }
  if (
    name.includes('invalidpdf') ||
    msg.includes('invalid pdf') ||
    msg.includes('no pdf header') ||
    msg.includes('failed to parse') ||
    msg.includes('bad xref') ||
    msg.includes('corrupt') ||
    msg.includes('malformed')
  ) {
    return 'This file appears to be corrupted or is not a valid PDF document. Try opening it in a PDF viewer and re-saving it.';
  }
  if (msg.includes('out of memory') || msg.includes('allocation failed')) {
    return 'Your browser ran low on memory processing this file. Try splitting it into smaller parts or choosing a lower quality setting.';
  }
  return errObj.message && errObj.message.length < 220
    ? errObj.message
    : 'Unable to process this file. Please check that it is valid and not password-protected.';
}
