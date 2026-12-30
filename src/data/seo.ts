export const SITE_URL = 'https://example.com';
export const SITE_NAME = 'Sizeforge Docs';

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  changefreq: 'weekly' | 'monthly' | 'yearly';
  priority: string;
}

export const ROUTES: RouteMeta[] = [
  {
    path: '/',
    title: 'Sizeforge Docs – Free In-Browser Image & PDF Converter',
    description:
      'Convert images to PDF, turn PDFs into Word or images, and merge, split, compress, rotate, organize, or number PDF pages right in your browser. No uploads.',
    changefreq: 'weekly',
    priority: '1.0',
  },
  {
    path: '/image-to-pdf',
    title: 'Image to PDF Converter (JPG, PNG, WebP) | Sizeforge Docs',
    description:
      'Combine JPG, PNG, and WebP images into a single PDF in your browser. Drag to reorder, rotate, pick A4, Letter, or fit to image, set margins, and download.',
    changefreq: 'monthly',
    priority: '0.9',
  },
  {
    path: '/pdf-to-word',
    title: 'PDF to Word (.docx) Converter | Sizeforge Docs',
    description:
      'Extract text, headings, and paragraphs from a PDF into an editable Word (.docx) file directly in your browser. Fast, free, and no file uploads required.',
    changefreq: 'monthly',
    priority: '0.9',
  },
  {
    path: '/word-to-pdf',
    title: 'Word (.docx) to PDF Converter | Sizeforge Docs',
    description:
      'Turn a Word (.docx) document into a clean, shareable PDF right in your browser. Keeps headings, paragraphs, lists, and basic tables with no uploads.',
    changefreq: 'monthly',
    priority: '0.9',
  },
  {
    path: '/pdf-to-images',
    title: 'PDF to Images (JPG & PNG with ZIP) | Sizeforge Docs',
    description:
      'Export every page of a PDF as a crisp JPG or PNG image directly in your browser. Choose resolution and download pages individually or together as one ZIP.',
    changefreq: 'monthly',
    priority: '0.9',
  },
  {
    path: '/merge-pdf',
    title: 'Merge PDF Files Online in Your Browser | Sizeforge Docs',
    description:
      'Combine multiple PDF documents into one organized file. Drag to set the exact order, review page counts, and download your merged PDF without uploading.',
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    path: '/split-pdf',
    title: 'Split PDF & Extract Pages | Sizeforge Docs',
    description:
      'Extract specific page ranges like 1-3, 5 or split every page into separate PDF files downloaded as a ZIP archive. Runs locally in your web browser.',
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    path: '/compress-pdf',
    title: 'Compress PDF Size in Your Browser | Sizeforge Docs',
    description:
      'Reduce PDF file size locally using stream optimization or adjustable page quality presets. Compare before and after sizes before downloading your file.',
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    path: '/rotate-pdf',
    title: 'Rotate PDF Pages Individually or All | Sizeforge Docs',
    description:
      'Preview every page of your PDF and fix sideways or upside-down scans. Rotate single pages or the whole document 90 or 180 degrees and save instantly.',
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    path: '/organize-pages',
    title: 'Delete or Reorder PDF Pages | Sizeforge Docs',
    description:
      'Visually sort, rearrange, or remove unwanted pages from any PDF in your browser. Drag thumbnails or use arrow buttons, then download the updated PDF.',
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    path: '/add-page-numbers',
    title: 'Add Page Numbers to PDF | Sizeforge Docs',
    description:
      'Stamp customizable page numbers onto your PDF. Choose position, format, font size, starting number, margins, and optionally skip the cover page.',
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    path: '/how-to-use',
    title: 'How to Use Sizeforge Docs – Step-by-Step Guide',
    description:
      'Learn how to convert images to PDF, extract Word text, merge or split documents, and avoid common file errors with Sizeforge Docs browser-based tools.',
    changefreq: 'monthly',
    priority: '0.6',
  },
  {
    path: '/faq',
    title: 'Frequently Asked Questions | Sizeforge Docs',
    description:
      'Answers about privacy, browser-based conversion accuracy, supported formats, file size limits, password-protected PDFs, and mobile support.',
    changefreq: 'monthly',
    priority: '0.6',
  },
  {
    path: '/about',
    title: 'About Sizeforge Docs – Private Browser Document Tools',
    description:
      'Why we built Sizeforge Docs as a free, no-upload document toolkit that runs entirely on your device using open web technologies.',
    changefreq: 'yearly',
    priority: '0.5',
  },
  {
    path: '/privacy-policy',
    title: 'Privacy Policy | Sizeforge Docs',
    description:
      'Read how Sizeforge Docs keeps your documents private. Every conversion runs locally inside your browser with no file uploads, no tracking, and no accounts.',
    changefreq: 'yearly',
    priority: '0.5',
  },
  {
    path: '/contact',
    title: 'Contact Sizeforge Docs – Support & Feedback',
    description:
      'Get in touch to report a conversion bug, suggest a new PDF tool, or ask a question about Sizeforge Docs.',
    changefreq: 'yearly',
    priority: '0.4',
  },
];

export const ROUTE_MAP: Record<string, RouteMeta> = Object.fromEntries(
  ROUTES.map((route) => [route.path, route])
);

export function getRouteMeta(pathname: string): RouteMeta {
  const normalized = pathname !== '/' && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  return (
    ROUTE_MAP[normalized] ?? {
      path: normalized,
      title: 'Page Not Found | Sizeforge Docs',
      description: 'The requested page could not be found. Browse all free browser-based PDF and image tools on Sizeforge Docs.',
      changefreq: 'yearly',
      priority: '0.1',
    }
  );
}
