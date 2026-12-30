export type ToolGroup = 'main' | 'common';

export interface ToolGuide {
  whenToUse: string;
  tips: string;
  commonProblems: string;
}

export interface ToolDefinition {
  id: string;
  path: string;
  name: string;
  shortName: string;
  group: ToolGroup;
  order: number;
  summary: string;
  formats: string;
  iconKey:
    | 'images'
    | 'file-word'
    | 'file-pdf'
    | 'gallery'
    | 'merge'
    | 'split'
    | 'compress'
    | 'rotate'
    | 'organize'
    | 'numbers';
  accent: 'orange' | 'teal' | 'navy';
  honestyNote?: string;
  guide: ToolGuide;
}

export const TOOLS: ToolDefinition[] = [
  {
    id: 'image-to-pdf',
    path: '/image-to-pdf',
    name: 'Image to PDF',
    shortName: 'Image to PDF',
    group: 'main',
    order: 1,
    summary: 'Combine JPG, PNG, and WebP images. Reorder, rotate, set page size, margins, and orientation.',
    formats: 'JPG · PNG · WebP → PDF',
    iconKey: 'images',
    accent: 'orange',
    guide: {
      whenToUse:
        'Use Image to PDF whenever you need to turn phone photos, scanned receipts, ID cards, handwritten notes, or slide snapshots into a single clean document that is easy to email, print, or upload to a portal. It accepts JPG, PNG, and WebP files together so you do not have to convert formats beforehand.',
      tips:
        'Drag the image cards—or use the arrow buttons on touchscreens—to put pages in the right sequence before exporting. Rotate sideways scans upright, then choose A4 or Letter if you plan to print on standard paper. Pick Fit to image when you want zero white borders around artwork, screenshots, or receipts. Selecting Auto orientation lets tall photos stay portrait while wide screenshots become landscape automatically.',
      commonProblems:
        'Very large batches of high-resolution phone photos can temporarily slow down older mobile browsers because all images are processed in your device memory. If an export feels sluggish or stops, choose Compact quality or split the photos into two smaller PDFs and join them with Merge PDF. Animated WebP files only capture their first frame, and transparent PNG backgrounds are placed onto solid white pages so printers render them clearly.',
    },
  },
  {
    id: 'pdf-to-word',
    path: '/pdf-to-word',
    name: 'PDF to Word',
    shortName: 'PDF to Word',
    group: 'main',
    order: 2,
    summary: 'Extract text, headings, and paragraphs from a PDF into an editable .docx file.',
    formats: 'PDF → DOCX',
    iconKey: 'file-word',
    accent: 'teal',
    honestyNote:
      'Conversion runs entirely in your browser. Complex layouts, multi-column designs, tables, embedded graphics, and custom fonts may not match the original PDF exactly.',
    guide: {
      whenToUse:
        'Choose PDF to Word when you need to copy, edit, or rewrite text locked inside a report, draft letter, resume, or handout and you no longer have the original document file. It reads the selectable text layer from each page and rebuilds headings and paragraphs inside a standard .docx file you can open in Microsoft Word, Google Docs, or LibreOffice.',
      tips:
        'This tool works best on clean, single-column documents such as essays, policies, and meeting notes. After downloading the .docx file, skim the heading styles and spacing once to apply your preferred font or tighten line breaks. Keep the original PDF open side by side if you are updating exact figures or legal wording.',
      commonProblems:
        'Scanned PDFs made only of photos do not contain selectable text, so the converted Word document will appear mostly blank; those require optical character recognition (OCR) software instead. Multi-column newsletters, intricate tables, floating callouts, and mathematical symbols may lose alignment because browser text extraction cannot replicate full desktop publishing layouts. Password-protected PDFs must be unlocked in a PDF viewer before you convert them here.',
    },
  },
  {
    id: 'word-to-pdf',
    path: '/word-to-pdf',
    name: 'Word to PDF',
    shortName: 'Word to PDF',
    group: 'main',
    order: 3,
    summary: 'Read a .docx file in the browser and generate a clean, shareable PDF document.',
    formats: 'DOCX → PDF',
    iconKey: 'file-pdf',
    accent: 'orange',
    honestyNote:
      'Conversion runs entirely in your browser. Complex layouts, tables, headers/footers, and custom fonts may not match Microsoft Word exactly.',
    guide: {
      whenToUse:
        'Use Word to PDF when you have a .docx draft, cover letter, memo, or simple handout and want a portable PDF that anyone can open without editing tools. Because conversion happens locally in your browser, you can safely convert personal or confidential drafts without sending them to a third-party server.',
      tips:
        'Stick to standard document elements like headings, body paragraphs, bold or italic text, bulleted lists, numbered lists, and simple data tables for the cleanest output. Before converting, check whether your source document uses page size A4 or Letter and pick the matching size above so line breaks feel balanced. Always review the generated PDF once before submitting it formally.',
      commonProblems:
        'Only modern .docx files are supported; older binary .doc files must first be re-saved as .docx in Word or LibreOffice. Because browsers cannot access proprietary desktop fonts, custom typefaces fall back to clean built-in PDF fonts, which can shift page counts slightly. Tracked changes, floating text boxes, WordArt, nested tables, and decorative headers or footers may be simplified or omitted. For pixel-exact print layouts, export directly from Word.',
    },
  },
  {
    id: 'pdf-to-images',
    path: '/pdf-to-images',
    name: 'PDF to Images',
    shortName: 'PDF to Images',
    group: 'main',
    order: 4,
    summary: 'Export every PDF page as a JPG or PNG image. Download individually or as one ZIP.',
    formats: 'PDF → JPG · PNG · ZIP',
    iconKey: 'gallery',
    accent: 'teal',
    guide: {
      whenToUse:
        'Use PDF to Images when you need to post a document slide on social media, insert a single PDF page into a presentation, preview a flyer inside a chat app, or send someone an image they can view without a PDF reader. You can export every page as a sharp PNG or a compact JPG and save either single pages or a bundled ZIP archive.',
      tips:
        'Pick PNG for diagrams, text-heavy forms, or crisp screenshots where sharp edges matter most. Choose JPG for photo-heavy brochures or long decks when you want smaller file sizes that load quickly online. The Standard resolution works well for screens and email, while High resolution (2× scale) is better for zooming in or printing.',
      commonProblems:
        'Rendering many pages at high resolution creates large images in memory, which can slow down phones or older laptops. If the conversion stalls on a 100-page PDF, switch to Standard or Compact scale or use Split PDF first to keep only the pages you need. Corrupted or password-protected PDFs cannot be drawn until repaired or unlocked in a standard viewer.',
    },
  },
  {
    id: 'merge-pdf',
    path: '/merge-pdf',
    name: 'Merge PDF',
    shortName: 'Merge PDF',
    group: 'common',
    order: 5,
    summary: 'Join multiple PDF files into one document in the exact order you choose.',
    formats: 'PDF + PDF → PDF',
    iconKey: 'merge',
    accent: 'navy',
    guide: {
      whenToUse:
        'Use Merge PDF to combine separate contracts, bank statements, invoice packets, scanned chapters, or portfolio sections into a single file that is easier to share or archive. Rather than sending five email attachments, you can assemble everything in exact reading order and send one tidy PDF.',
      tips:
        'Add all of your files at once or append more files in batches. Check the page count shown beside each filename, then drag items—or tap the up and down buttons—to arrange them before clicking Merge PDFs. Use descriptive output names so recipients immediately know what the combined packet contains.',
      commonProblems:
        'Merging works best when every source file has unlocked permissions. If even one PDF is password-protected or corrupted, the browser will halt and tell you which file caused the issue so you can remove or unlock it and continue. Interactive form fields or digital signatures can sometimes lose their editable or verified status after combining, so keep signed originals archived separately.',
    },
  },
  {
    id: 'split-pdf',
    path: '/split-pdf',
    name: 'Split PDF',
    shortName: 'Split PDF',
    group: 'common',
    order: 6,
    summary: 'Extract custom page ranges or split every page into separate PDFs in a ZIP.',
    formats: 'PDF → PDF · ZIP',
    iconKey: 'split',
    accent: 'navy',
    guide: {
      whenToUse:
        'Use Split PDF when a document is larger than you need and you only want to share specific chapters, pull a single signed sheet out of a long packet, or break a bundled scan into individual single-page PDFs. It supports custom range extraction, splitting every page individually, and dividing evenly into fixed-size chunks.',
      tips:
        'When extracting a custom selection, type ranges separated by commas—for example, 1-3, 5, 8-10. Pages are exported in the exact order you list them, and duplicates are skipped automatically. For multi-file outputs such as one PDF per page, the tool packs all resulting files neatly into a single ZIP download so your browser does not block dozens of separate download prompts.',
      commonProblems:
        'The most frequent error is typing a page number higher than the total pages in the document or forgetting a comma between numbers. Double-check the total page badge shown above the input field. If a PDF is encrypted or damaged, unlock or re-save it first. Large split archives can take a few extra seconds to zip locally on mobile devices.',
    },
  },
  {
    id: 'compress-pdf',
    path: '/compress-pdf',
    name: 'Compress PDF',
    shortName: 'Compress PDF',
    group: 'common',
    order: 7,
    summary: 'Shrink oversized PDFs locally with lossless cleanup or adjustable image compression.',
    formats: 'PDF → Smaller PDF',
    iconKey: 'compress',
    accent: 'navy',
    guide: {
      whenToUse:
        'Use Compress PDF when a document exceeds email attachment limits, takes too long to load on a phone, or gets rejected by an application portal with a strict megabyte cap. It offers a Light mode that keeps text sharp and searchable, alongside Balanced and Strong modes that re-encode pages as compact images for larger size drops.',
      tips:
        'Try Light optimization first for text-based reports, forms, and invoices—it preserves selectable text and crisp vector graphics. Switch to Balanced or Strong when your PDF is packed with uncompressed photos or scanned paper pages. Always inspect the before-and-after byte comparison and open the downloaded file to confirm text stays comfortably readable.',
      commonProblems:
        'Already optimized PDFs or files made solely of short text may grow slightly or barely shrink under Light mode; if the result is not smaller, keep your original file. Balanced and Strong modes turn pages into JPEG images, which means text will no longer be selectable or searchable and hyperlinks inside the page become inactive. Use those modes when meeting a strict upload limit matters more than keeping selectable text.',
    },
  },
  {
    id: 'rotate-pdf',
    path: '/rotate-pdf',
    name: 'Rotate PDF',
    shortName: 'Rotate PDF',
    group: 'common',
    order: 8,
    summary: 'Preview every page and rotate individual pages or the whole document 90° or 180°.',
    formats: 'PDF → Rotated PDF',
    iconKey: 'rotate',
    accent: 'navy',
    guide: {
      whenToUse:
        'Use Rotate PDF to fix scanned contracts, landscape spreadsheets, or sideways forms that ended up rotated in the wrong direction when scanned or exported. Instead of tilting your head or screen every time you open the file, you can save the corrected orientation permanently inside the PDF.',
      tips:
        'Wait a moment for page thumbnails to render so you can visually spot every tilted or upside-down sheet. Rotate individual pages with the left or right buttons right below each preview, or use the global Rotate all controls when the entire scan came through sideways. Because rotation updates PDF page metadata without redrawing text, your text stays razor sharp and searchable.',
      commonProblems:
        'If a page still looks slightly rotated after saving in a specific viewer, remember that some PDFs already carry an internal rotation flag; the preview thumbnail reflects the final orientation that will be saved. Very long PDFs with dozens of pages may take a few seconds to draw previews—scroll gently or use the Rotate all buttons for quick batch fixes. Encrypted PDFs must be unlocked before rotation can be saved.',
    },
  },
  {
    id: 'organize-pages',
    path: '/organize-pages',
    name: 'Delete or Reorder Pages',
    shortName: 'Organize Pages',
    group: 'common',
    order: 9,
    summary: 'Visually drag pages into a new order and remove blank or unwanted pages.',
    formats: 'PDF → Organized PDF',
    iconKey: 'organize',
    accent: 'navy',
    guide: {
      whenToUse:
        'Use Delete or Reorder Pages when you need to tidy up a finished PDF by dropping blank scanned backsides, removing outdated slides, pulling the summary sheet to page one, or fixing pages fed out of sequence into a scanner. You can arrange and clean up a document in one quick pass.',
      tips:
        'On desktop computers, drag any page thumbnail directly to its new spot. On phones, tablets, or keyboards, use the clear left and right move buttons under each card. Removed pages fade out and stay reversible until you click Save PDF, so if you tap Delete by mistake you can simply click Restore to bring the page right back.',
      commonProblems:
        'You must keep at least one page in the document to generate a valid PDF; if you delete every page, restore one or more before saving. Reordering pages changes the visual sequence without altering text quality or image sharpness, though internal bookmark links pointing to specific page numbers may become outdated after heavy rearranging. Password-protected PDFs need to be unlocked before editing.',
    },
  },
  {
    id: 'add-page-numbers',
    path: '/add-page-numbers',
    name: 'Add Page Numbers',
    shortName: 'Page Numbers',
    group: 'common',
    order: 10,
    summary: 'Stamp clean page numbers with custom position, format, size, margin, and start number.',
    formats: 'PDF → Numbered PDF',
    iconKey: 'numbers',
    accent: 'navy',
    guide: {
      whenToUse:
        'Use Add Page Numbers when preparing printed handouts, legal exhibits, board packets, training manuals, or long merged PDFs that lack consistent numbering. Clear page numbers make it easy for readers to reference specific sections during meetings or keep printed sheets in the right order if dropped.',
      tips:
        'Choose bottom-center or bottom-right for classic reports and printed decks. Use the Skip first page toggle whenever your document starts with a title or cover sheet so numbering cleanly begins on page two. Formats like Page 1 of 12 immediately tell readers how long the packet is, and increasing the margin keeps numbers safely away from printers’ unprintable edge zones.',
      commonProblems:
        'Documents that mix tall portrait pages with wide landscape pages or scanned sheets with dark backgrounds may place numbers close to existing footers or against dark borders. Preview the resulting PDF after downloading and adjust the margin or font size if a stamp overlaps body text. Note that numbers are drawn directly on each page and cannot be easily removed later, so keep an unnumbered backup copy of important originals.',
    },
  },
];

export const MAIN_TOOLS = TOOLS.filter((t) => t.group === 'main');
export const COMMON_TOOLS = TOOLS.filter((t) => t.group === 'common');

export function getToolById(id: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.id === id);
}
