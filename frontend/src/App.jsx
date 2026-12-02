import { useState } from 'react';
import { ConfigBanner } from './components/ConfigBanner';
import { Footer } from './components/Footer';
import { HistoryDrawer } from './components/HistoryDrawer';
import { Navbar } from './components/Navbar';
import { TranslatorWorkspace } from './components/TranslatorWorkspace';
import { useTranslation } from './hooks/useTranslation';
import { useTranslationHistory } from './hooks/useTranslationHistory';

export default function App() {
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const { history, addEntry, removeEntry, clearHistory } =
    useTranslationHistory();

  const {
    languages,
    maxTextLength,
    health,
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
    checkBackendHealth,
    setSourceText,
    setSourceLanguage,
    setTargetLanguage,
    swapLanguages,
    translate,
    detectSourceLanguage,
    clearAll,
    copyOutput,
    restoreFromHistory,
    dismissError,
  } = useTranslation({ onTranslated: addEntry });

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-gradient-to-b from-[#050816] via-[#091026] to-[#060A1B] text-slate-100">
      {/* Ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-violet-700/20 blur-[120px]" />
        <div className="absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-indigo-600/20 blur-[130px]" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-purple-700/15 blur-[120px]" />
      </div>

      <Navbar
        health={health}
        historyCount={history.length}
        isHistoryOpen={isHistoryOpen}
        onToggleHistory={() => setIsHistoryOpen((prev) => !prev)}
        onRefreshHealth={checkBackendHealth}
      />

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
        <ConfigBanner health={health} onRetry={checkBackendHealth} />

        <TranslatorWorkspace
          languages={languages}
          maxTextLength={maxTextLength}
          sourceLanguage={sourceLanguage}
          targetLanguage={targetLanguage}
          sourceText={sourceText}
          translatedText={translatedText}
          detectedLanguage={detectedLanguage}
          activeProviderUsed={activeProviderUsed}
          isTranslating={isTranslating}
          isDetecting={isDetecting}
          error={error}
          copied={copied}
          canSwap={canSwap}
          onSourceLanguageChange={setSourceLanguage}
          onTargetLanguageChange={setTargetLanguage}
          onSourceTextChange={setSourceText}
          onSwapLanguages={swapLanguages}
          onTranslate={translate}
          onDetectLanguage={detectSourceLanguage}
          onClear={clearAll}
          onCopy={copyOutput}
          onDismissError={dismissError}
        />
      </main>

      <Footer
        languages={languages}
        targetLanguage={targetLanguage}
        onSelectTargetLanguage={setTargetLanguage}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        history={history}
        languages={languages}
        onClose={() => setIsHistoryOpen(false)}
        onRestore={restoreFromHistory}
        onRemove={removeEntry}
        onClearAll={clearHistory}
      />
    </div>
  );
}
