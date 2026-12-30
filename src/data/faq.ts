export interface FaqItem {
  category: 'Privacy & Speed' | 'Conversions' | 'Troubleshooting';
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    category: 'Privacy & Speed',
    question: 'Do my files really never leave my device?',
    answer:
      'Yes. Every converter and PDF tool in Sizeforge Docs runs completely inside your web browser using JavaScript libraries. Your images, Word documents, and PDFs are read from local memory, converted on your computer or phone, and offered back as a download—nothing is uploaded to a server or stored online.',
  },
  {
    category: 'Privacy & Speed',
    question: 'Do I need an account, subscription, or API key?',
    answer:
      'No. There are no sign-up forms, no watermarks, no daily file caps imposed by a server, and no API keys required. Just open the tool you need and process your files.',
  },
  {
    category: 'Privacy & Speed',
    question: 'Does Sizeforge Docs work offline once loaded?',
    answer:
      'Yes, all conversion logic and PDF rendering workers are bundled directly with the site rather than fetched from external CDNs. Once a page finishes loading in your browser, you can even disconnect from the internet and continue converting files.',
  },
  {
    category: 'Conversions',
    question: 'Which image formats does Image to PDF support?',
    answer:
      'Image to PDF accepts JPG/JPEG, PNG, and WebP images. You can mix all three formats in one batch, drag to reorder them, rotate individual photos, choose A4, Letter, or Fit to image page sizes, adjust margins and orientation, and download a single combined PDF.',
  },
  {
    category: 'Conversions',
    question: 'How accurate are PDF to Word and Word to PDF?',
    answer:
      'Because both tools run purely in the browser without a heavy desktop office suite on a server, they are designed for text-focused documents. Headings, paragraphs, basic lists, and simple tables generally carry over cleanly, while multi-column layouts, complex tables, floating graphics, custom fonts, and headers or footers may not match the original file exactly.',
  },
  {
    category: 'Conversions',
    question: 'Can PDF to Word convert scanned PDFs?',
    answer:
      'No. Scanned PDFs store pages as flat pictures rather than selectable text characters, so browser-based extraction cannot read words inside them. You would need optical character recognition (OCR) software first before converting to Word.',
  },
  {
    category: 'Conversions',
    question: 'Will Compress PDF always make my file smaller?',
    answer:
      'Not always. Light compression reorganizes PDF streams while keeping crisp selectable text, so already-compact PDFs may barely shrink or even grow slightly. If that happens, the result summary clearly tells you so you can keep your original file or switch to Balanced or Strong image-based compression.',
  },
  {
    category: 'Troubleshooting',
    question: 'Why did my PDF fail with a password-protected error?',
    answer:
      'Encrypted PDFs lock their contents behind a user or owner password, preventing browser libraries from reading or rewriting pages. Open the PDF in your normal viewer, print or save an unlocked copy if you know the password, and then try the tool again.',
  },
  {
    category: 'Troubleshooting',
    question: 'What if a very large file freezes or runs out of memory?',
    answer:
      'Since processing uses your own device RAM, phones and older laptops can struggle with 100+ high-resolution photos or massive scanned PDFs. Try working in smaller batches—for example, split a huge PDF with Split PDF first, or lower image quality in Image to PDF and PDF to Images.',
  },
  {
    category: 'Troubleshooting',
    question: 'Does it work on iPhone, Android, and tablets?',
    answer:
      'Yes. Every tool is built mobile-first with touch-friendly file pickers and arrow buttons so you can reorder images and PDF pages without needing a mouse. On mobile devices, keep individual batches modest so your browser tab stays responsive.',
  },
];
