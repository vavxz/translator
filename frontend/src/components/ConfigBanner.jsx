import { AlertTriangle, KeyRound, RefreshCw, ServerCrash } from 'lucide-react';

export function ConfigBanner({ health, onRetry }) {
  if (health.loading || health.configured) {
    return null;
  }

  const isOffline = health.offline;

  return (
    <section
      aria-live="polite"
      className="animate-fade-slide-up rounded-2xl border border-amber-400/25 bg-gradient-to-r from-amber-500/10 via-[#121938]/90 to-violet-500/10 p-4 shadow-lg backdrop-blur-xl sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-amber-300">
            {isOffline ? (
              <ServerCrash className="h-5 w-5" />
            ) : (
              <KeyRound className="h-5 w-5" />
            )}
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-300" />
              <h2 className="text-sm font-semibold text-amber-100 sm:text-base">
                {isOffline
                  ? 'Backend Connection Unavailable'
                  : 'Translation API Configuration Required'}
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-300">
              {health.message}
            </p>
            {!isOffline && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-slate-300/90">
                <span className="font-medium text-violet-200">
                  Supported keys in{' '}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-violet-200">
                    backend/.env
                  </code>
                  :
                </span>
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-violet-200">
                  GEMINI_API_KEY
                </code>
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-violet-200">
                  OPENAI_API_KEY
                </code>
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-violet-200">
                  GOOGLE_TRANSLATE_API_KEY
                </code>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onRetry}
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-amber-300/30 bg-amber-400/15 px-3.5 py-2 text-xs font-semibold text-amber-100 transition hover:bg-amber-400/25"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Re-check Status
        </button>
      </div>
    </section>
  );
}
