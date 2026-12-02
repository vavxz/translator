import { Loader2, Sparkles, Trash2, Wand2 } from 'lucide-react';

export function SourcePanel({
  sourceText,
  onSourceTextChange,
  sourceLanguage,
  detectedLanguage,
  maxTextLength,
  isTranslating,
  isDetecting,
  onTranslate,
  onDetectLanguage,
  onClear,
}) {
  const charCount = sourceText.length;
  const isNearLimit = charCount > maxTextLength * 0.9;
  const isOverLimit = charCount > maxTextLength;

  function handleKeyDown(event) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      onTranslate();
    }
  }

  return (
    <div className="flex flex-col rounded-2xl border border-white/10 bg-[#0D1530]/80 p-4 shadow-2xl shadow-violet-950/20 backdrop-blur-xl transition focus-within:border-violet-400/40 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Source Text
          </span>
          {sourceLanguage === 'auto' && detectedLanguage && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/15 px-2.5 py-0.5 text-xs font-medium text-violet-200">
              <Sparkles className="h-3 w-3 text-violet-300" />
              Detected: {detectedLanguage.name}
              {typeof detectedLanguage.confidence === 'number' && (
                <span className="text-violet-300/80">
                  ({Math.round(detectedLanguage.confidence * 100)}%)
                </span>
              )}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {sourceLanguage === 'auto' && sourceText.trim().length > 0 && (
            <button
              type="button"
              onClick={onDetectLanguage}
              disabled={isDetecting || isTranslating}
              className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/25 bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-200 transition hover:bg-violet-500/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isDetecting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Wand2 className="h-3.5 w-3.5" />
              )}
              Detect
            </button>
          )}

          {sourceText.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear text"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      <textarea
        value={sourceText}
        onChange={(e) => onSourceTextChange(e.target.value)}
        onKeyDown={handleKeyDown}
        dir="auto"
        rows={8}
        placeholder="Type or paste text in any of the 10 supported languages..."
        aria-label="Source text input"
        className="min-h-[210px] w-full flex-1 resize-y rounded-xl border border-white/5 bg-[#070C1E]/75 p-4 text-base leading-relaxed text-slate-100 placeholder-slate-500 outline-none transition focus:border-violet-400/40 focus:ring-2 focus:ring-violet-500/20"
      />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`text-xs font-medium tabular-nums ${
              isOverLimit
                ? 'text-rose-400'
                : isNearLimit
                ? 'text-amber-300'
                : 'text-slate-400'
            }`}
          >
            {charCount.toLocaleString()} / {maxTextLength.toLocaleString()} characters
          </span>
          <span className="hidden text-xs text-slate-500 md:inline">
            Press Ctrl + Enter to translate
          </span>
        </div>

        <button
          type="button"
          onClick={onTranslate}
          disabled={isTranslating || !sourceText.trim() || isOverLimit}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:from-violet-500 hover:via-purple-500 hover:to-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isTranslating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Translating...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Translate
            </>
          )}
        </button>
      </div>
    </div>
  );
}
