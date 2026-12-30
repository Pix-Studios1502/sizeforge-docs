import { Link } from '../components/Router';

export function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <header className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          About Sizeforge Docs
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          A straightforward, free collection of image and PDF tools that run directly inside your browser—built for privacy and honesty.
        </p>
      </header>

      <div className="space-y-6 text-base text-slate-700 leading-relaxed">
        <section className="space-y-2.5">
          <h2 className="text-xl font-bold text-slate-900">Why we built it</h2>
          <p>
            Too many online PDF converters make simple jobs frustrating: they upload private tax forms or ID photos to unknown servers, lock downloads behind sudden paywalls, or add watermarks after you finish waiting. Sizeforge Docs takes a different approach by shifting all document work onto your own device.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-xl font-bold text-slate-900">How everything stays local</h2>
          <p>
            Every converter on this site relies on well-established open-source JavaScript libraries—including pdf-lib, pdf.js, jsPDF, mammoth, docx, and JSZip—running right inside your browser tab. There is no upload server, no database storing your documents, and no API key required. Your files never leave your device.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-xl font-bold text-slate-900">What to expect honestly</h2>
          <p>
            Image to PDF, PDF to Images, Merge, Split, Rotate, Reorder, Delete, and Add Page Numbers are fast and reliable in the browser because they operate directly on pages and images. PDF to Word and Word to PDF are also built to run locally, which means they work best on straightforward text documents—complex layouts, custom fonts, and intricate tables may differ slightly from desktop office software.
          </p>
        </section>

        <div className="pt-4 flex flex-wrap gap-3">
          <Link
            to="/image-to-pdf"
            className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-lg text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 transition-colors"
          >
            Try Image to PDF
          </Link>
          <Link
            to="/privacy-policy"
            className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-lg text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 transition-colors"
          >
            Read Privacy Policy
          </Link>
        </div>
      </div>
    </div>
  );
}
