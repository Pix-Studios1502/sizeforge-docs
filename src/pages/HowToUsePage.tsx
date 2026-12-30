import { ArrowRight } from 'lucide-react';
import { Link } from '../components/Router';
import { MAIN_TOOLS } from '../data/tools';

export function HowToUsePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      <header className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          How to Use Sizeforge Docs
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
          Every tool follows the same simple three-step workflow directly in your browser. Your files never leave your device.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            step: '01',
            title: 'Select your files',
            body: 'Pick the tool you need, then drag files into the dropzone or click the button to browse from your phone or computer.',
          },
          {
            step: '02',
            title: 'Adjust options',
            body: 'Reorder images, rotate sideways pages, set paper size and margins, type page ranges, or pick a compression level.',
          },
          {
            step: '03',
            title: 'Convert and download',
            body: 'Start the conversion to watch progress in real time. Once finished, check the file size summary and click Download.',
          },
        ].map((item) => (
          <div key={item.step} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2.5">
            <span className="font-mono text-sm font-semibold text-orange-800">{item.step}</span>
            <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{item.body}</p>
          </div>
        ))}
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-900">Quick guides for main tools</h2>
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {MAIN_TOOLS.map((tool) => (
            <div key={tool.id} className="p-5 sm:p-6 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-900">{tool.name}</h3>
                <Link
                  to={tool.path}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-orange-800 hover:underline whitespace-nowrap"
                >
                  Open {tool.shortName}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{tool.guide.whenToUse}</p>
              <p className="text-sm text-slate-600 leading-relaxed">{tool.guide.tips}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 border-t border-slate-200 pt-8">
        <h2 className="text-xl font-bold text-slate-900">Handling common file errors</h2>
        <ul className="space-y-2 text-sm sm:text-base text-slate-700 list-disc pl-5 leading-relaxed">
          <li>
            <strong>Password-protected PDFs:</strong> Unlock or print to an unencrypted PDF in your viewer before loading it here.
          </li>
          <li>
            <strong>Older Word (.doc) files:</strong> Word to PDF supports modern .docx files only. Open old .doc files and save them as .docx first.
          </li>
          <li>
            <strong>Scanned PDFs in PDF to Word:</strong> Browser extraction reads selectable text only. Use OCR software for scanned image pages.
          </li>
          <li>
            <strong>Large batches on mobile:</strong> Split giant PDFs or choose Compact quality in Image to PDF so your phone browser stays responsive.
          </li>
        </ul>
      </section>
    </div>
  );
}
