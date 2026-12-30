import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/faq';
import { Link } from '../components/Router';

const CATEGORIES = ['All', 'Privacy & Speed', 'Conversions', 'Troubleshooting'] as const;

export function FaqPage() {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>('All');
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const visible =
    filter === 'All' ? FAQ_ITEMS : FAQ_ITEMS.filter((item) => item.category === filter);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <header className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Frequently Asked Questions
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Honest answers about how Sizeforge Docs processes your documents locally, what formats work best, and how to solve common errors.
        </p>
      </header>

      {/* Functional interactive filter tabs */}
      <div
        role="tablist"
        aria-label="Filter FAQ category"
        className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl w-fit"
      >
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={filter === category}
            onClick={() => {
              setFilter(category);
              setOpenIndex(0);
            }}
            className={`px-3.5 py-2 min-h-[38px] text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              filter === category
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
        {visible.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.question}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full px-5 sm:px-6 py-4 min-h-[56px] text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <span className="text-sm sm:text-base font-semibold text-slate-900">
                  {item.question}
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-150 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="px-5 sm:px-6 pb-5 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-sm text-slate-600">
        Still have a question?{' '}
        <Link to="/contact" className="font-semibold text-orange-800 hover:underline">
          Send us a note
        </Link>{' '}
        or read our{' '}
        <Link to="/privacy-policy" className="font-semibold text-orange-800 hover:underline">
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}
