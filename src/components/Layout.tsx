import { useState, type ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useRouter } from './Router';
import { SizeforgeLogo } from './Logo';
import { COMMON_TOOLS, MAIN_TOOLS } from '../data/tools';

const NAV_LINKS = [
  { label: 'Tools', to: '/#tools' },
  { label: 'How to Use', to: '/how-to-use' },
  { label: 'FAQ', to: '/faq' },
  { label: 'About', to: '/about' },
];

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (to: string) => {
    if (to === '/#tools') return pathname === '/';
    return pathname === to;
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 overflow-x-hidden">
      {/* Top Bar Contract: Brand | 4 Nav Links | 1 Primary CTA */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark + SVG mark */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
          >
            <SizeforgeLogo className="w-8 h-8 shrink-0" />
            <span style={{ fontFamily: 'var(--font-display)' }}>Sizeforge Docs</span>
          </Link>

          {/* Zone 2: Clean single-line navigation links */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                  isActive(link.to)
                    ? 'text-slate-900 border-orange-700'
                    : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: 1 primary CTA (desktop) + mobile menu toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/image-to-pdf"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 min-h-[40px] rounded-lg text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 transition-colors whitespace-nowrap shrink-0"
            >
              Image to PDF
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            id="mobile-nav"
            aria-label="Mobile"
            className="md:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-1 shadow-lg"
          >
            <Link
              to="/image-to-pdf"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center w-full min-h-[44px] mb-3 rounded-lg text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 transition-colors"
            >
              Image to PDF
            </Link>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive(link.to)
                    ? 'bg-orange-50 text-orange-800'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-3 mt-2 border-t border-slate-100">
              <p className="px-3 pb-1 text-xs font-semibold text-slate-500">All converters</p>
              <div className="grid grid-cols-2 gap-1">
                {[...MAIN_TOOLS, ...COMMON_TOOLS].map((tool) => (
                  <Link
                    key={tool.id}
                    to={tool.path}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center min-h-[44px] px-3 rounded-lg text-sm transition-colors ${
                      pathname === tool.path
                        ? 'bg-teal-50 text-teal-800 font-medium'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {tool.shortName}
                  </Link>
                ))}
              </div>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1 w-full">{children}</main>

      <footer className="bg-slate-900 text-slate-300 mt-16 border-t border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="space-y-3">
              <Link to="/" className="inline-flex items-center gap-2.5 text-white font-bold text-lg">
                <SizeforgeLogo className="w-7 h-7" />
                <span style={{ fontFamily: 'var(--font-display)' }}>Sizeforge Docs</span>
              </Link>
              <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
                Free document conversion and PDF tools that run directly in your browser. Your files never leave your device.
              </p>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-white mb-3">Main tools</h2>
              <ul className="space-y-2 text-sm">
                {MAIN_TOOLS.map((tool) => (
                  <li key={tool.id}>
                    <Link
                      to={tool.path}
                      className="text-slate-400 hover:text-white transition-colors"
                    >
                      {tool.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-white mb-3">PDF tools</h2>
              <ul className="space-y-2 text-sm">
                {COMMON_TOOLS.map((tool) => (
                  <li key={tool.id}>
                    <Link
                      to={tool.path}
                      className="text-slate-400 hover:text-white transition-colors"
                    >
                      {tool.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-white mb-3">Information</h2>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/how-to-use" className="text-slate-400 hover:text-white transition-colors">
                    How to Use
                  </Link>
                </li>
                <li>
                  <Link to="/faq" className="text-slate-400 hover:text-white transition-colors">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="text-slate-400 hover:text-white transition-colors">
                    About
                  </Link>
                </li>
                <li>
                  <Link to="/privacy-policy" className="text-slate-400 hover:text-white transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="text-slate-400 hover:text-white transition-colors">
                    Contact
                  </Link>
                </li>
                <li>
                  <a href="/sitemap.xml" className="text-slate-400 hover:text-white transition-colors">
                    Sitemap
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} Sizeforge Docs. Free browser-based document tools.</p>
            <p>100% local processing · No accounts · No uploads</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
