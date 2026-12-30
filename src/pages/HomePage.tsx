import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link } from '../components/Router';
import { SizeforgeLogo } from '../components/Logo';
import { ToolIcon } from '../components/ToolIcon';
import { TOOLS } from '../data/tools';

const HOME_FAQ_ITEMS = [
  {
    question: 'Do my photos and files ever leave my device?',
    answer:
      'No. Every photo, PDF, and Word document you select stays strictly on your phone or computer. All converting and editing happens 100% on your device inside your browser—no files are ever uploaded to a server, stored online, or seen by anyone.',
  },
  {
    question: 'Are there any servers processing my documents?',
    answer:
      'None at all. There is no backend server, no cloud storage, and no upload queue. Your browser reads your file locally, converts it right on your device, and hands the finished file straight back to you to download.',
  },
  {
    question: 'Is it safe for personal photos, IDs, or receipts?',
    answer:
      'Yes. Because your files never leave your device, your private photos, bills, IDs, and contracts remain under your control at all times. As soon as you close or refresh the page, your browser clears the files from memory.',
  },
  {
    question: 'Is it free, and do I need an account?',
    answer:
      'It is completely free with no sign-up, no account, and no watermarks. Once a tool page finishes loading, all conversion runs locally on your phone or computer.',
  },
];

export function HomePage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="bg-white w-full border-b border-slate-200">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="flex items-center gap-3 mb-6 sm:mb-8">
          <SizeforgeLogo className="w-8 h-8 shrink-0" />
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
            Free image and PDF tools
          </h1>
        </div>

        <div
          id="tools"
          className="grid grid-cols-2 gap-3 sm:gap-4 auto-rows-fr scroll-mt-20"
        >
          {TOOLS.map((tool) => (
            <Link
              key={tool.id}
              to={tool.path}
              className="group flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2.5 sm:gap-3.5 h-full min-h-[104px] sm:min-h-[88px] p-4 sm:px-5 sm:py-4 rounded-md border border-slate-200 bg-white text-slate-900 hover:border-orange-700 hover:bg-orange-50/40 focus-visible:border-orange-700 transition-colors text-center sm:text-left"
            >
              <ToolIcon
                iconKey={tool.iconKey}
                className="w-6 h-6 shrink-0 text-orange-700"
              />
              <span className="text-base sm:text-lg font-medium leading-snug text-slate-900">
                {tool.name}
              </span>
            </Link>
          ))}
        </div>

        {/* Privacy & Trust FAQ */}
        <section
          aria-labelledby="home-faq-heading"
          className="mt-12 sm:mt-16 pt-10 border-t border-slate-200"
        >
          <div className="mb-5">
            <h2
              id="home-faq-heading"
              className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900"
            >
              Frequently asked questions
            </h2>
            <p className="text-base text-slate-700 mt-1.5 leading-relaxed">
              100% on-device processing. Your photos and files never leave your device.
            </p>
          </div>

          <div className="divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">
            {HOME_FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full px-4 sm:px-5 py-4 min-h-[56px] text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <span className="text-base sm:text-[17px] font-medium text-slate-900 leading-snug">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-orange-700 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-5 text-[15px] sm:text-base text-slate-700 leading-relaxed">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <p className="mt-4 text-base text-slate-700">
            Have more questions?{' '}
            <Link to="/faq" className="font-medium text-orange-700 underline underline-offset-2 hover:text-orange-800">
              Read the full FAQ
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
