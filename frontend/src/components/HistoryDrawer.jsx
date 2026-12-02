import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Copy,
  History,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { findLanguageByCode } from '../constants/languages';

function formatTimestamp(isoString) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}

export function HistoryDrawer({
  isOpen,
  history,
  languages,
  onClose,
  onRestore,
  onRemove,
  onClearAll,
}) {
  const [filterText, setFilterText] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const filteredHistory = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (item) =>
        item.sourceText.toLowerCase().includes(q) ||
        item.translatedText.toLowerCase().includes(q)
    );
  }, [filterText, history]);

  if (!isOpen) return null;

  async function handleCopyItem(item) {
    try {
      await navigator.clipboard.writeText(item.translatedText);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        aria-label="Translation history"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#080E22]/95 shadow-2xl backdrop-blur-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
              <History className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Translation History
              </h2>
              <p className="text-xs text-slate-400">
                {history.length} saved{' '}
                {history.length === 1 ? 'translation' : 'translations'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-rose-400/30 hover:bg-rose-500/15 hover:text-rose-200"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close history"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {history.length > 0 && (
          <div className="border-b border-white/10 px-5 py-3">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Search past translations..."
                className="w-full rounded-xl border border-white/10 bg-[#050816] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 outline-none focus:border-violet-400/50"
              />
            </div>
          </div>
        )}

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {history.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-400">
                <Clock className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-slate-300">
                No translation history yet
              </p>
              <p className="max-w-xs text-xs text-slate-500">
                Translations you complete will appear here for quick recall and
                copying.
              </p>
            </div>
          ) : filteredHistory.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              No saved translations match "{filterText}".
            </p>
          ) : (
            filteredHistory.map((item) => {
              const sourceMeta =
                item.sourceLanguage === 'auto' && item.detectedLanguage
                  ? item.detectedLanguage
                  : findLanguageByCode(item.sourceLanguage, languages);
              const targetMeta = findLanguageByCode(item.targetLanguage, languages);

              return (
                <article
                  key={item.id}
                  className="group rounded-2xl border border-white/10 bg-[#0E1633]/80 p-3.5 transition hover:border-violet-400/35 hover:bg-[#131D42]"
                >
                  <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5 font-medium text-violet-200">
                      <span>{sourceMeta?.name || item.sourceLanguage}</span>
                      <ArrowRight className="h-3 w-3 text-slate-500" />
                      <span>{targetMeta?.name || item.targetLanguage}</span>
                    </div>
                    <span className="text-[11px] text-slate-500">
                      {formatTimestamp(item.createdAt)}
                    </span>
                  </div>

                  <p
                    dir="auto"
                    className="line-clamp-2 text-xs leading-relaxed text-slate-300"
                  >
                    {item.sourceText}
                  </p>
                  <p
                    dir="auto"
                    className="mt-1.5 line-clamp-2 text-sm font-medium leading-relaxed text-white"
                  >
                    {item.translatedText}
                  </p>

                  <div className="mt-3 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyItem(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                    >
                      <Copy className="h-3 w-3" />
                      {copiedId === item.id ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onRestore(item);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-violet-400/30 bg-violet-500/15 px-2.5 py-1 text-[11px] font-medium text-violet-200 transition hover:bg-violet-500/25"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Restore
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label="Delete history item"
                      className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
