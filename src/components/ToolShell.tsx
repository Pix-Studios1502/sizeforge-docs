import type { ReactNode } from 'react';
import { AlertCircle, ChevronRight, Lock, Info } from 'lucide-react';
import { Link } from './Router';
import { TOOLS, type ToolDefinition } from '../data/tools';
import { ToolIcon } from './ToolIcon';

interface ToolShellProps {
  tool: ToolDefinition;
  children: ReactNode;
  progress?: { percent: number; message: string } | null;
  error?: string | null;
  onDismissError?: () => void;
}

export function ToolShell({ tool, children, progress, error, onDismissError }: ToolShellProps) {
  const relatedTools = TOOLS.filter((t) => t.id !== tool.id).slice(0, 4);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-5">
        <ol className="flex items-center gap-1.5 text-sm text-slate-500">
          <li>
            <Link to="/" className="hover:text-slate-900 transition-colors">
              Home
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </li>
          <li className="text-slate-900 font-medium truncate">{tool.name}</li>
        </ol>
      </nav>

      {/* Tool heading */}
      <header className="mb-6 sm:mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              tool.accent === 'orange'
                ? 'bg-orange-100 text-orange-800'
                : tool.accent === 'teal'
                  ? 'bg-teal-50 text-teal-800'
                  : 'bg-slate-200 text-slate-800'
            }`}
          >
            <ToolIcon iconKey={tool.iconKey} className="w-5 h-5" />
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900">
            {tool.name}
          </h1>
        </div>
        <p className="text-base text-slate-600 max-w-2xl leading-relaxed">{tool.summary}</p>
        <div className="mt-2.5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-600">
          <span className="font-mono text-slate-700">{tool.formats}</span>
          <span aria-hidden="true" className="hidden sm:inline text-slate-300">·</span>
          <span className="inline-flex items-center gap-1.5 text-teal-800 font-medium">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Files never leave your device
          </span>
        </div>
      </header>

      {/* Honesty notice strictly for PDF <-> Word */}
      {tool.honestyNote && (
        <aside
          role="note"
          className="mb-6 rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-3.5 text-sm text-teal-950 flex items-start gap-3"
        >
          <Info className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong className="font-semibold">Good to know:</strong> {tool.honestyNote}
          </p>
        </aside>
      )}

      {/* Error Banner */}
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-900 flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">{error}</p>
          </div>
          {onDismissError && (
            <button
              type="button"
              onClick={onDismissError}
              className="text-xs font-semibold text-red-800 underline underline-offset-2 hover:text-red-950 shrink-0 min-h-[32px] px-1"
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      {/* Progress Bar */}
      {progress && (
        <div
          role="status"
          aria-live="polite"
          className="mb-6 rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-3 text-sm mb-2">
            <span className="font-medium text-slate-900">{progress.message}</span>
            <span className="font-mono tabular-nums text-slate-600">{Math.round(progress.percent)}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-orange-700 transition-all duration-200 ease-out"
              style={{ width: `${Math.min(100, Math.max(4, progress.percent))}%` }}
            />
          </div>
        </div>
      )}

      {/* Interactive Tool Workspace */}
      <section aria-label={`${tool.name} workspace`} className="space-y-6">
        {children}
      </section>

      {/* Helpful 150-250 word Guide */}
      <article className="mt-14 pt-10 border-t border-slate-200">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-6">
          Guide: {tool.name}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 text-sm sm:text-[15px] leading-relaxed text-slate-700">
          <div>
            <h3 className="text-base font-semibold text-slate-900 mb-2">When to use it</h3>
            <p>{tool.guide.whenToUse}</p>
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900 mb-2">Practical tips</h3>
            <p>{tool.guide.tips}</p>
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900 mb-2">Common problems</h3>
            <p>{tool.guide.commonProblems}</p>
          </div>
        </div>
      </article>

      {/* Quick Links to Other Tools */}
      <aside className="mt-12 pt-8 border-t border-slate-200">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="text-base font-semibold text-slate-900">Try another tool</h2>
          <Link to="/#tools" className="text-sm font-medium text-orange-800 hover:underline">
            View all 10 tools
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {relatedTools.map((rel) => (
            <Link
              key={rel.id}
              to={rel.path}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 hover:border-orange-300 hover:bg-orange-50/40 transition-colors flex items-center gap-2.5"
            >
              <ToolIcon iconKey={rel.iconKey} className="w-4 h-4 text-slate-600 shrink-0" />
              <span className="truncate">{rel.shortName}</span>
            </Link>
          ))}
        </div>
      </aside>
    </div>
  );
}
