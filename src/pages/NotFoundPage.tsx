import { Link } from '../components/Router';

export function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-20 text-center space-y-5">
      <p className="font-mono text-sm font-semibold text-orange-800">404</p>
      <h1 className="text-3xl font-bold text-slate-900">Page not found</h1>
      <p className="text-base text-slate-600 leading-relaxed">
        We couldn’t find that page. Head back to the home page to browse all ten document tools.
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <Link
          to="/"
          className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-lg text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 transition-colors"
        >
          Go to Home
        </Link>
        <Link
          to="/image-to-pdf"
          className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-lg text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 transition-colors"
        >
          Image to PDF
        </Link>
      </div>
    </div>
  );
}
