import { Check, Copy, Languages, Loader2, Sparkles } from 'lucide-react';

export function TargetPanel({
  translatedText,
  targetLanguageMeta,
  activeProviderUsed,
  isTranslating,
  copied,
  onCopy,
}) {
  const hasOutput = Boolean(translatedText);

  return (
    <div className="flex flex-col rounded-2xl border border-white/10 bg-[#0D1530]/80 p-4 shadow-2xl shadow-indigo-950/20 backdrop-blur-xl sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Translated Output
          </span>
          {targetLanguageMeta && (
            <span className="rounded-full border border-indigo-400/25 bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium text-indigo-200">
              {targetLanguageMeta.name} • {targetLanguageMeta.nativeName}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeProviderUsed && hasOutput && (
            <span className="hidden items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-medium capitalize text-slate-300 sm:inline-flex">
              <Sparkles className="h-3 w-3 text-violet-300" />
              {activeProviderUsed}
            </span>
          )}

          <button
            type="button"
            onClick={onCopy}
            disabled={!hasOutput || isTranslating}
            aria-label="Copy translation"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
              copied
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                : 'border-white/10 bg-white/5 text-slate-200 hover:border-violet-400/35 hover:bg-violet-500/15'
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>

      <div className="relative flex min-h-[210px] flex-1 flex-col rounded-xl border border-white/5 bg-[#070C1E]/65 p-4">
        {isTranslating ? (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="space-y-3 pt-1">
              <div className="shimmer-line h-4 w-11/12 animate-shimmer rounded-md" />
              <div className="shimmer-line h-4 w-4/5 animate-shimmer rounded-md" />
              <div className="shimmer-line h-4 w-3/5 animate-shimmer rounded-md" />
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-violet-300">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Translating into {targetLanguageMeta?.name || 'target language'}...
            </div>
          </div>
        ) : hasOutput ? (
          <div
            dir="auto"
            className="animate-fade-slide-up whitespace-pre-wrap break-words text-base leading-relaxed text-white"
          >
            {translatedText}
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-2.5 py-8 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-violet-300/80">
              <Languages className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-slate-300">
              Your translation will appear here
            </p>
            <p className="max-w-xs text-xs text-slate-500">
              Choose a source and target language, enter text on the left, and
              click Translate.
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
        <span>
          {hasOutput
            ? `${translatedText.length.toLocaleString()} characters`
            : 'Ready for output'}
        </span>
        <span className="text-slate-500">Real-time neural output</span>
      </div>
    </div>
  );
}
