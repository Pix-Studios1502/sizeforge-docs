import { jsPDF } from 'jspdf';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import JSZip from 'jszip';
import mammoth from 'mammoth';
import {
  Document as DocxDocument,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from 'docx';
import {
  MarginOption,
  OrientationOption,
  PageNumberFormat,
  PageNumberPosition,
  PageSizeOption,
  classifyPdfLinesToBlocks,
  computeImageFitDimensions,
  formatPageNumber,
  friendlyPdfError,
  normalizeRotation,
  parsePageRanges,
  sanitizeFilename,
} from './documentLogic';
import {
  canvasToBlob,
  loadImageElement,
  prepareImageForPdf,
  readFileAsArrayBuffer,
} from './fileHelpers';
import { loadPdfDocument, renderPdfPageToCanvas } from './pdfjs';

export type ProgressCallback = (percent: number, message: string) => void;

export interface ImageInputItem {
  id: string;
  file: File;
  rotation: number;
}

export interface ImagesToPdfOptions {
  pageSize: PageSizeOption;
  orientation: OrientationOption;
  margin: MarginOption;
  quality: 'high' | 'standard' | 'compact';
  filename: string;
}

export async function convertImagesToPdf(
  items: ImageInputItem[],
  options: ImagesToPdfOptions,
  onProgress?: ProgressCallback
): Promise<{ blob: Blob; filename: string; pageCount: number }> {
  if (items.length === 0) {
    throw new Error('Add at least one JPG, PNG, or WebP image first.');
  }

  let doc: jsPDF | null = null;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    onProgress?.(
      Math.round((i / items.length) * 90),
      `Processing image ${i + 1} of ${items.length}: ${item.file.name}`
    );

    const prepared = await prepareImageForPdf(item.file, item.rotation, options.quality);
    const layout = computeImageFitDimensions(
      prepared.width,
      prepared.height,
      options.pageSize,
      options.orientation,
      options.margin
    );

    if (!doc) {
      doc = new jsPDF({
        orientation: layout.orientation,
        unit: 'mm',
        format: [layout.pageWidthMm, layout.pageHeightMm],
        compress: true,
      });
    } else {
      doc.addPage([layout.pageWidthMm, layout.pageHeightMm], layout.orientation);
    }

    doc.addImage(
      prepared.dataUrl,
      prepared.format,
      layout.offsetXMm,
      layout.offsetYMm,
      layout.drawWidthMm,
      layout.drawHeightMm,
      undefined,
      options.quality === 'compact' ? 'FAST' : 'MEDIUM'
    );
  }

  onProgress?.(95, 'Finalizing PDF document...');
  if (!doc) throw new Error('No pages were created.');
  const blob = doc.output('blob');
  onProgress?.(100, 'PDF ready to download.');

  return {
    blob,
    filename: sanitizeFilename(options.filename, 'pdf', 'sizeforge-images'),
    pageCount: items.length,
  };
}

export async function convertPdfToWord(
  file: File,
  onProgress?: ProgressCallback
): Promise<{ blob: Blob; filename: string; pageCount: number; paragraphCount: number; isLikelyScanned: boolean }> {
  onProgress?.(5, 'Reading PDF file...');
  const bytes = await readFileAsArrayBuffer(file);
  const handle = await loadPdfDocument(bytes);
  const { pdfDoc } = handle;

  const children: Paragraph[] = [];
  let totalChars = 0;

  try {
    for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
      onProgress?.(
        Math.round(10 + (pageNum / pdfDoc.numPages) * 75),
        `Extracting text from page ${pageNum} of ${pdfDoc.numPages}...`
      );
      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();

      const fragments = textContent.items
        .map((item) => {
          if (!('str' in item)) return null;
          const transform = item.transform;
          const fontSize = Math.hypot(transform[0], transform[1]) || Math.abs(transform[3]) || 11;
          return {
            text: item.str,
            x: transform[4] ?? 0,
            y: transform[5] ?? 0,
            fontSize,
            width: item.width ?? 0,
          };
        })
        .filter((f): f is NonNullable<typeof f> => f !== null);

      const blocks = classifyPdfLinesToBlocks(fragments);
      for (const block of blocks) {
        totalChars += block.text.length;
        if (block.type === 'heading1') {
          children.push(
            new Paragraph({
              text: block.text,
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 240, after: 120 },
            })
          );
        } else if (block.type === 'heading2') {
          children.push(
            new Paragraph({
              text: block.text,
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 180, after: 80 },
            })
          );
        } else {
          children.push(
            new Paragraph({
              children: [new TextRun(block.text)],
              spacing: { after: 120 },
            })
          );
        }
      }

      if (pageNum < pdfDoc.numPages && blocks.length > 0) {
        children.push(new Paragraph({ text: '', pageBreakBefore: true }));
      }
      page.cleanup();
    }
  } finally {
    await handle.destroy();
  }

  const isLikelyScanned = totalChars < 15;
  if (children.length === 0) {
    children.push(
      new Paragraph({
        children: [
          new TextRun(
            'No selectable text was found in this PDF. If the document is a scanned image, please run OCR software before converting to Word.'
          ),
        ],
      })
    );
  }

  onProgress?.(90, 'Building Word (.docx) file...');
  const docx = new DocxDocument({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(docx);
  onProgress?.(100, 'Word document ready.');

  return {
    blob,
    filename: sanitizeFilename(file.name, 'docx', 'converted-document'),
    pageCount: pdfDoc.numPages,
    paragraphCount: children.length,
    isLikelyScanned,
  };
}

export async function convertWordToPdf(
  file: File,
  pageSize: 'a4' | 'letter',
  onProgress?: ProgressCallback
): Promise<{ blob: Blob; filename: string; pageCount: number; warningCount: number }> {
  onProgress?.(10, 'Reading Word (.docx) document...');
  const bytes = await readFileAsArrayBuffer(file);

  let html = '';
  let warningCount = 0;
  try {
    const result = await mammoth.convertToHtml(
      { arrayBuffer: bytes },
      {
        convertImage: mammoth.images.imgElement(async (image) => {
          const base64 = await image.read('base64');
          return { src: `data:${image.contentType};base64,${base64}` };
        }),
      }
    );
    html = result.value;
    warningCount = result.messages.filter((m) => m.type === 'warning').length;
  } catch (error) {
    const msg = error instanceof Error ? error.message.toLowerCase() : '';
    if (msg.includes('zip') || msg.includes('corrupt') || msg.includes('end of central')) {
      throw new Error(
        'This file does not appear to be a valid .docx document. Older .doc files must be re-saved as .docx first.'
      );
    }
    throw new Error('Could not read the Word document. Check that it is an unlocked, valid .docx file.');
  }

  onProgress?.(45, 'Laying out PDF pages...');
  const parser = new DOMParser();
  const parsed = parser.parseFromString(html, 'text/html');

  const pdfFormat = pageSize === 'letter' ? 'letter' : 'a4';
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: pdfFormat, compress: true });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 18;
  const marginTop = 20;
  const marginBottom = 20;
  const contentW = pageW - marginX * 2;
  let cursorY = marginTop;

  const ensureSpace = (neededMm: number) => {
    if (cursorY + neededMm > pageH - marginBottom) {
      doc.addPage();
      cursorY = marginTop;
    }
  };

  const renderWrappedText = (
    text: string,
    fontSize: number,
    style: 'normal' | 'bold' | 'italic',
    lineHeightMm: number,
    spaceAfterMm: number,
    indentMm = 0,
    colorRgb: [number, number, number] = [15, 23, 42]
  ) => {
    const normalized = text.replace(/\s+/g, ' ').trim();
    if (!normalized) return;

    doc.setFont('helvetica', style);
    doc.setFontSize(fontSize);
    doc.setTextColor(colorRgb[0], colorRgb[1], colorRgb[2]);

    const maxWidth = Math.max(20, contentW - indentMm);
    const lines = doc.splitTextToSize(normalized, maxWidth) as string[];
    for (const line of lines) {
      ensureSpace(lineHeightMm);
      doc.text(line, marginX + indentMm, cursorY);
      cursorY += lineHeightMm;
    }
    cursorY += spaceAfterMm;
  };

  const renderImageEl = async (imgEl: HTMLImageElement) => {
    const src = imgEl.getAttribute('src');
    if (!src || !src.startsWith('data:image/')) return;
    try {
      const img = await loadImageElement(src);
      const natW = img.naturalWidth || 100;
      const natH = img.naturalHeight || 100;
      const mmPerPx = 25.4 / 96;
      let w = natW * mmPerPx;
      let h = natH * mmPerPx;
      const maxH = pageH - marginTop - marginBottom - 10;
      const scale = Math.min(1, contentW / w, maxH / h);
      w *= scale;
      h *= scale;
      ensureSpace(h + 4);
      const format = src.includes('image/png') ? 'PNG' : 'JPEG';
      doc.addImage(src, format, marginX, cursorY, w, h, undefined, 'MEDIUM');
      cursorY += h + 5;
    } catch {
      // Skip unsupported inline image gracefully
    }
  };

  const elements = Array.from(parsed.body.children);
  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    const tag = el.tagName.toLowerCase();

    if (tag === 'h1') {
      ensureSpace(12);
      renderWrappedText(el.textContent || '', 20, 'bold', 8.5, 4, 0, [15, 23, 42]);
    } else if (tag === 'h2') {
      ensureSpace(10);
      renderWrappedText(el.textContent || '', 15, 'bold', 6.8, 3, 0, [15, 23, 42]);
    } else if (tag === 'h3' || tag === 'h4') {
      ensureSpace(8);
      renderWrappedText(el.textContent || '', 12.5, 'bold', 5.8, 2.5, 0, [30, 41, 59]);
    } else if (tag === 'ul' || tag === 'ol') {
      const items = Array.from(el.querySelectorAll(':scope > li'));
      items.forEach((li, idx) => {
        const prefix = tag === 'ol' ? `${idx + 1}. ` : '• ';
        renderWrappedText(`${prefix}${li.textContent || ''}`, 10.5, 'normal', 5.2, 1.5, 4, [51, 65, 85]);
      });
      cursorY += 2.5;
    } else if (tag === 'table') {
      const rows = Array.from(el.querySelectorAll('tr'));
      rows.forEach((tr, rIdx) => {
        const cells = Array.from(tr.querySelectorAll('th, td'));
        const rowText = cells.map((c) => (c.textContent || '').trim()).join('   |   ');
        const isHeader = rIdx === 0 && tr.querySelector('th') !== null;
        renderWrappedText(rowText, 9.5, isHeader ? 'bold' : 'normal', 4.8, 1.5, 2, [51, 65, 85]);
      });
      cursorY += 3;
    } else if (tag === 'blockquote') {
      renderWrappedText(el.textContent || '', 10.5, 'italic', 5.2, 3, 6, [71, 85, 105]);
    } else if (tag === 'img') {
      await renderImageEl(el as HTMLImageElement);
    } else {
      const nestedImages = Array.from(el.querySelectorAll('img'));
      if (nestedImages.length > 0) {
        const text = (el.textContent || '').trim();
        if (text) renderWrappedText(text, 10.5, 'normal', 5.2, 2.5, 0, [51, 65, 85]);
        for (const imgEl of nestedImages) {
          await renderImageEl(imgEl);
        }
      } else {
        const onlyBold = el.children.length === 1 && el.children[0].tagName.toLowerCase() === 'strong';
        const onlyItalic = el.children.length === 1 && el.children[0].tagName.toLowerCase() === 'em';
        renderWrappedText(
          el.textContent || '',
          10.5,
          onlyBold ? 'bold' : onlyItalic ? 'italic' : 'normal',
          5.2,
          3,
          0,
          [51, 65, 85]
        );
      }
    }

    if (i % 5 === 0) {
      onProgress?.(Math.round(50 + (i / Math.max(1, elements.length)) * 42), 'Formatting document content...');
    }
  }

  onProgress?.(96, 'Finalizing PDF...');
  const blob = doc.output('blob');
  onProgress?.(100, 'PDF ready to download.');

  return {
    blob,
    filename: sanitizeFilename(file.name, 'pdf', 'word-document'),
    pageCount: doc.getNumberOfPages(),
    warningCount,
  };
}

export interface ExportedPageImage {
  pageNumber: number;
  filename: string;
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
}

export async function convertPdfToImages(
  file: File,
  format: 'jpeg' | 'png',
  scale: number,
  jpegQuality: number,
  onProgress?: ProgressCallback
): Promise<{ images: ExportedPageImage[]; zipBlob: Blob; zipFilename: string }> {
  onProgress?.(5, 'Opening PDF...');
  const bytes = await readFileAsArrayBuffer(file);
  const handle = await loadPdfDocument(bytes);
  const { pdfDoc } = handle;

  const baseName = file.name.replace(/\.pdf$/i, '') || 'page';
  const ext = format === 'png' ? 'png' : 'jpg';
  const mime = format === 'png' ? 'image/png' : 'image/jpeg';
  const images: ExportedPageImage[] = [];
  const zip = new JSZip();

  try {
    for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
      onProgress?.(
        Math.round(10 + (pageNum / pdfDoc.numPages) * 75),
        `Rendering page ${pageNum} of ${pdfDoc.numPages}...`
      );
      const canvas = await renderPdfPageToCanvas(pdfDoc, pageNum, scale, '#FFFFFF');
      const blob = await canvasToBlob(canvas, mime, format === 'jpeg' ? jpegQuality : undefined);
      const filename = sanitizeFilename(`${baseName}-page-${String(pageNum).padStart(2, '0')}`, ext);
      zip.file(filename, blob);
      images.push({
        pageNumber: pageNum,
        filename,
        blob,
        previewUrl: URL.createObjectURL(blob),
        width: canvas.width,
        height: canvas.height,
      });
    }
  } finally {
    await handle.destroy();
  }

  onProgress?.(90, 'Creating ZIP archive...');
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  onProgress?.(100, 'Images ready.');

  return {
    images,
    zipBlob,
    zipFilename: sanitizeFilename(`${baseName}-images`, 'zip', 'pdf-images'),
  };
}

export async function loadPdfPageCount(file: File): Promise<number> {
  const bytes = await readFileAsArrayBuffer(file);
  try {
    const pdfDoc = await PDFDocument.load(bytes);
    return pdfDoc.getPageCount();
  } catch (error) {
    throw new Error(friendlyPdfError(error));
  }
}

export async function mergePdfFiles(
  files: File[],
  outputName: string,
  onProgress?: ProgressCallback
): Promise<{ blob: Blob; filename: string; pageCount: number }> {
  if (files.length < 2) {
    throw new Error('Select at least two PDF files to merge.');
  }

  const merged = await PDFDocument.create();
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    onProgress?.(
      Math.round((i / files.length) * 90),
      `Adding file ${i + 1} of ${files.length}: ${file.name}`
    );
    const bytes = await readFileAsArrayBuffer(file);
    let source: PDFDocument;
    try {
      source = await PDFDocument.load(bytes);
    } catch (error) {
      throw new Error(`Could not read "${file.name}". ${friendlyPdfError(error)}`);
    }
    const copied = await merged.copyPages(source, source.getPageIndices());
    copied.forEach((page) => merged.addPage(page));
  }

  onProgress?.(95, 'Saving merged PDF...');
  const saved = await merged.save();
  onProgress?.(100, 'Merged PDF ready.');
  return {
    blob: new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' }),
    filename: sanitizeFilename(outputName, 'pdf', 'merged-document'),
    pageCount: merged.getPageCount(),
  };
}

export type SplitMode = 'ranges' | 'every-page' | 'chunks';

export async function splitPdfFile(
  file: File,
  mode: SplitMode,
  rangeInput: string,
  chunkSize: number,
  onProgress?: ProgressCallback
): Promise<{ blob: Blob; filename: string; fileCount: number; pageCount: number; isZip: boolean }> {
  onProgress?.(8, 'Reading PDF...');
  const bytes = await readFileAsArrayBuffer(file);
  let source: PDFDocument;
  try {
    source = await PDFDocument.load(bytes);
  } catch (error) {
    throw new Error(friendlyPdfError(error));
  }

  const totalPages = source.getPageCount();
  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';

  if (mode === 'ranges') {
    const pageNumbers = parsePageRanges(rangeInput, totalPages);
    onProgress?.(50, `Extracting ${pageNumbers.length} page(s)...`);
    const out = await PDFDocument.create();
    const indices = pageNumbers.map((p) => p - 1);
    const copied = await out.copyPages(source, indices);
    copied.forEach((p) => out.addPage(p));
    const saved = await out.save();
    onProgress?.(100, 'Extracted PDF ready.');
    return {
      blob: new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' }),
      filename: sanitizeFilename(`${baseName}-extracted`, 'pdf', 'extracted-pages'),
      fileCount: 1,
      pageCount: pageNumbers.length,
      isZip: false,
    };
  }

  const zip = new JSZip();
  const step = mode === 'every-page' ? 1 : Math.max(1, Math.floor(chunkSize || 1));
  const groups: number[][] = [];
  for (let start = 0; start < totalPages; start += step) {
    const end = Math.min(totalPages, start + step);
    const indices: number[] = [];
    for (let i = start; i < end; i++) indices.push(i);
    groups.push(indices);
  }

  for (let g = 0; g < groups.length; g++) {
    onProgress?.(
      Math.round(15 + (g / groups.length) * 70),
      `Creating part ${g + 1} of ${groups.length}...`
    );
    const partDoc = await PDFDocument.create();
    const copied = await partDoc.copyPages(source, groups[g]);
    copied.forEach((p) => partDoc.addPage(p));
    const partBytes = await partDoc.save();
    const first = groups[g][0] + 1;
    const last = groups[g][groups[g].length - 1] + 1;
    const suffix = first === last ? `page-${String(first).padStart(2, '0')}` : `pages-${first}-${last}`;
    zip.file(sanitizeFilename(`${baseName}-${suffix}`, 'pdf'), partBytes);
  }

  onProgress?.(92, 'Packing ZIP archive...');
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  onProgress?.(100, 'ZIP ready to download.');

  return {
    blob: zipBlob,
    filename: sanitizeFilename(`${baseName}-split`, 'zip', 'split-pages'),
    fileCount: groups.length,
    pageCount: totalPages,
    isZip: true,
  };
}

export type CompressionPreset = 'light' | 'balanced' | 'strong';

export async function compressPdfFile(
  file: File,
  preset: CompressionPreset,
  onProgress?: ProgressCallback
): Promise<{
  blob: Blob;
  filename: string;
  originalBytes: number;
  compressedBytes: number;
  pageCount: number;
  rasterized: boolean;
}> {
  const bytes = await readFileAsArrayBuffer(file);
  const originalBytes = bytes.byteLength;

  if (preset === 'light') {
    onProgress?.(25, 'Re-saving PDF streams without losing text sharpness...');
    let doc: PDFDocument;
    try {
      doc = await PDFDocument.load(bytes, { updateMetadata: false });
    } catch (error) {
      throw new Error(friendlyPdfError(error));
    }
    const saved = await doc.save({
      useObjectStreams: true,
      addDefaultPage: false,
    });
    const blob = new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' });
    onProgress?.(100, 'Optimization complete.');
    return {
      blob,
      filename: sanitizeFilename(file.name.replace(/\.pdf$/i, '') + '-compressed', 'pdf'),
      originalBytes,
      compressedBytes: blob.size,
      pageCount: doc.getPageCount(),
      rasterized: false,
    };
  }

  const scale = preset === 'balanced' ? 1.35 : 0.95;
  const quality = preset === 'balanced' ? 0.68 : 0.45;
  onProgress?.(5, 'Reading PDF pages...');
  const handle = await loadPdfDocument(bytes);
  const { pdfDoc } = handle;
  let outDoc: jsPDF | null = null;

  try {
    for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
      onProgress?.(
        Math.round(10 + (pageNum / pdfDoc.numPages) * 80),
        `Compressing page ${pageNum} of ${pdfDoc.numPages}...`
      );
      const page = await pdfDoc.getPage(pageNum);
      const baseViewport = page.getViewport({ scale: 1 });
      const ptToMm = 25.4 / 72;
      const pageWMm = baseViewport.width * ptToMm;
      const pageHMm = baseViewport.height * ptToMm;
      const orientation = pageWMm > pageHMm ? 'landscape' : 'portrait';

      const canvas = await renderPdfPageToCanvas(pdfDoc, pageNum, scale, '#FFFFFF');
      const dataUrl = canvas.toDataURL('image/jpeg', quality);

      if (!outDoc) {
        outDoc = new jsPDF({
          orientation,
          unit: 'mm',
          format: [pageWMm, pageHMm],
          compress: true,
        });
      } else {
        outDoc.addPage([pageWMm, pageHMm], orientation);
      }

      outDoc.addImage(dataUrl, 'JPEG', 0, 0, pageWMm, pageHMm, undefined, 'FAST');
      page.cleanup();
    }
  } finally {
    await handle.destroy();
  }

  if (!outDoc) throw new Error('The PDF contains no pages.');
  onProgress?.(95, 'Finalizing compressed PDF...');
  const blob = outDoc.output('blob');
  onProgress?.(100, 'Compression complete.');
  return {
    blob,
    filename: sanitizeFilename(file.name.replace(/\.pdf$/i, '') + '-compressed', 'pdf'),
    originalBytes,
    compressedBytes: blob.size,
    pageCount: outDoc.getNumberOfPages(),
    rasterized: true,
  };
}

export async function rotatePdfFile(
  file: File,
  extraRotationsByPage: number[],
  onProgress?: ProgressCallback
): Promise<{ blob: Blob; filename: string; pageCount: number }> {
  onProgress?.(20, 'Applying page rotations...');
  const bytes = await readFileAsArrayBuffer(file);
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(bytes);
  } catch (error) {
    throw new Error(friendlyPdfError(error));
  }

  const pages = doc.getPages();
  pages.forEach((page, idx) => {
    const addAngle = normalizeRotation(extraRotationsByPage[idx] ?? 0);
    if (addAngle !== 0) {
      const currentAngle = page.getRotation().angle;
      page.setRotation(degrees(normalizeRotation(currentAngle + addAngle)));
    }
  });

  onProgress?.(85, 'Saving rotated PDF...');
  const saved = await doc.save();
  onProgress?.(100, 'Rotated PDF ready.');
  return {
    blob: new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' }),
    filename: sanitizeFilename(file.name.replace(/\.pdf$/i, '') + '-rotated', 'pdf'),
    pageCount: pages.length,
  };
}

export async function organizePdfFile(
  file: File,
  keptOriginalIndices: number[],
  onProgress?: ProgressCallback
): Promise<{ blob: Blob; filename: string; pageCount: number }> {
  if (keptOriginalIndices.length === 0) {
    throw new Error('Keep at least one page before saving the PDF.');
  }

  onProgress?.(20, 'Building reordered document...');
  const bytes = await readFileAsArrayBuffer(file);
  let source: PDFDocument;
  try {
    source = await PDFDocument.load(bytes);
  } catch (error) {
    throw new Error(friendlyPdfError(error));
  }

  const out = await PDFDocument.create();
  const copied = await out.copyPages(source, keptOriginalIndices);
  copied.forEach((page) => out.addPage(page));

  onProgress?.(85, 'Saving organized PDF...');
  const saved = await out.save();
  onProgress?.(100, 'Organized PDF ready.');
  return {
    blob: new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' }),
    filename: sanitizeFilename(file.name.replace(/\.pdf$/i, '') + '-organized', 'pdf'),
    pageCount: copied.length,
  };
}

export interface PageNumbersOptions {
  position: PageNumberPosition;
  format: PageNumberFormat;
  fontSize: number;
  marginPt: number;
  startNumber: number;
  skipFirstPage: boolean;
}

export async function addPageNumbersToPdfFile(
  file: File,
  options: PageNumbersOptions,
  onProgress?: ProgressCallback
): Promise<{ blob: Blob; filename: string; pageCount: number; numberedCount: number }> {
  onProgress?.(15, 'Reading PDF...');
  const bytes = await readFileAsArrayBuffer(file);
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(bytes);
  } catch (error) {
    throw new Error(friendlyPdfError(error));
  }

  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const startIdx = options.skipFirstPage ? 1 : 0;
  const displayTotal = Math.max(1, pages.length - startIdx + (options.startNumber - 1));
  let numberedCount = 0;

  for (let i = startIdx; i < pages.length; i++) {
    onProgress?.(
      Math.round(20 + (i / Math.max(1, pages.length)) * 65),
      `Numbering page ${i + 1} of ${pages.length}...`
    );
    const page = pages[i];
    const { width, height } = page.getSize();
    const displayNum = options.startNumber + (i - startIdx);
    const label = formatPageNumber(displayNum, displayTotal, options.format);
    const textWidth = font.widthOfTextAtSize(label, options.fontSize);

    let x = options.marginPt;
    if (options.position.endsWith('center')) {
      x = (width - textWidth) / 2;
    } else if (options.position.endsWith('right')) {
      x = Math.max(options.marginPt, width - textWidth - options.marginPt);
    }

    const y = options.position.startsWith('top')
      ? Math.max(options.marginPt, height - options.marginPt - options.fontSize * 0.85)
      : options.marginPt;

    page.drawText(label, {
      x,
      y,
      size: options.fontSize,
      font,
      color: rgb(0.06, 0.09, 0.16),
    });
    numberedCount++;
  }

  onProgress?.(92, 'Saving numbered PDF...');
  const saved = await doc.save();
  onProgress?.(100, 'Numbered PDF ready.');
  return {
    blob: new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' }),
    filename: sanitizeFilename(file.name.replace(/\.pdf$/i, '') + '-numbered', 'pdf'),
    pageCount: pages.length,
    numberedCount,
  };
}
