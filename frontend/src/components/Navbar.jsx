import { History, Languages, RefreshCw, Sparkles } from 'lucide-react';

export function Navbar({
  health,
  historyCount,
  isHistoryOpen,
  onToggleHistory,
  onRefreshHealth,
}) {
  const isReady = !health.loading && health.configured && !health.offline;

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#050816]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-600 shadow-lg shadow-violet-600/30">
            <Languages className="h-5 w-5 text-white" />
            <Sparkles className="absolute -right-1 -top-1 h-3.5 w-3.5 text-violet-200" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                Deep Translator
              </h1>
              <span className="hidden rounded-full border border-violet-400/30 bg-violet-500/15 px-2 py-0.5 text-[11px] font-medium text-violet-200 sm:inline-flex">
                AI Neural Engine
              </span>
            </div>
            <p className="text-xs text-slate-400">
              10-language instant translation with automatic detection
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-2.5" aria-label="Primary navigation">
          <button
            type="button"
            onClick={onRefreshHealth}
            title={
              isReady
                ? `Connected (${health.activeProvider})`
                : health.message || 'Check backend status'
            }
            className={`hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition sm:inline-flex ${
              health.loading
                ? 'border-white/10 bg-white/5 text-slate-300'
                : isReady
                ? 'border-emerald-400/25 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/15'
                : 'border-amber-400/30 bg-amber-500/10 text-amber-200 hover:bg-amber-500/15'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                health.loading
                  ? 'animate-pulse bg-slate-400'
                  : isReady
                  ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                  : 'bg-amber-400'
              }`}
            />
            {health.loading ? (
              <span>Checking API...</span>
            ) : isReady ? (
              <span className="capitalize">Ready • {health.activeProvider}</span>
            ) : health.offline ? (
              <span>Backend Offline</span>
            ) : (
              <span>Setup Required</span>
            )}
            <RefreshCw className="h-3 w-3 opacity-70" />
          </button>

          <button
            type="button"
            onClick={onToggleHistory}
            aria-expanded={isHistoryOpen}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
              isHistoryOpen
                ? 'border-violet-400/50 bg-violet-600/25 text-white shadow-sm shadow-violet-500/20'
                : 'border-white/10 bg-white/5 text-slate-200 hover:border-violet-400/30 hover:bg-white/10'
            }`}
          >
            <History className="h-4 w-4 text-violet-300" />
            <span>History</span>
            {historyCount > 0 && (
              <span className="rounded-full bg-violet-500/30 px-2 py-0.5 text-xs font-semibold text-violet-200">
                {historyCount}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
