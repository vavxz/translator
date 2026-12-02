import { AlertCircle, ArrowLeftRight, X } from 'lucide-react';
import { findLanguageByCode } from '../constants/languages';
import { LanguageSelector } from './LanguageSelector';
import { SourcePanel } from './SourcePanel';
import { TargetPanel } from './TargetPanel';

export function TranslatorWorkspace({
  languages,
  maxTextLength,
  sourceLanguage,
  targetLanguage,
  sourceText,
  translatedText,
  detectedLanguage,
  activeProviderUsed,
  isTranslating,
  isDetecting,
  error,
  copied,
  canSwap,
  onSourceLanguageChange,
  onTargetLanguageChange,
  onSourceTextChange,
  onSwapLanguages,
  onTranslate,
  onDetectLanguage,
  onClear,
  onCopy,
  onDismissError,
}) {
  const targetLanguageMeta = findLanguageByCode(targetLanguage, languages);

  return (
    <section aria-label="Deep Translator Workspace" className="space-y-4">
      <div className="relative z-20 rounded-2xl border border-white/10 bg-[#0D1530]/75 p-4 shadow-xl shadow-black/25 backdrop-blur-xl sm:p-5">
        <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_auto_1fr] md:gap-4">
          <LanguageSelector
            label="From Language"
            value={sourceLanguage}
            onChange={onSourceLanguageChange}
            languages={languages}
            allowAuto
            detectedLanguage={detectedLanguage}
          />

          <div className="flex justify-center md:pb-1">
            <button
              type="button"
              onClick={onSwapLanguages}
              disabled={!canSwap || isTranslating}
              title={
                canSwap
                  ? 'Swap source and target languages'
                  : 'Select a specific source language or detect first to swap'
              }
              aria-label="Swap languages"
              className="group flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#131D3F] text-violet-300 shadow-md transition hover:border-violet-400/50 hover:bg-violet-600/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeftRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-180" />
            </button>
          </div>

          <LanguageSelector
            label="To Language"
            value={targetLanguage}
            onChange={onTargetLanguageChange}
            languages={languages}
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="animate-fade-slide-up flex items-start justify-between gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 backdrop-blur-md"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            <span>{error.message}</span>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            aria-label="Dismiss error"
            className="rounded-lg p-1 text-rose-300/80 transition hover:bg-rose-500/20 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="relative z-10 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
        <SourcePanel
          sourceText={sourceText}
          onSourceTextChange={onSourceTextChange}
          sourceLanguage={sourceLanguage}
          detectedLanguage={detectedLanguage}
          maxTextLength={maxTextLength}
          isTranslating={isTranslating}
          isDetecting={isDetecting}
          onTranslate={onTranslate}
          onDetectLanguage={onDetectLanguage}
          onClear={onClear}
        />

        <TargetPanel
          translatedText={translatedText}
          targetLanguageMeta={targetLanguageMeta}
          activeProviderUsed={activeProviderUsed}
          isTranslating={isTranslating}
          copied={copied}
          onCopy={onCopy}
        />
      </div>
    </section>
  );
}
