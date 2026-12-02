import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'deep_translator_history_v1';
const MAX_HISTORY_ITEMS = 50;

function readInitialHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useTranslationHistory() {
  const [history, setHistory] = useState(readInitialHistory);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [history]);

  const addEntry = useCallback((entry) => {
    const id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    setHistory((prev) => {
      const next = [
        {
          id,
          createdAt: new Date().toISOString(),
          ...entry,
        },
        ...prev.filter(
          (item) =>
            !(
              item.sourceText === entry.sourceText &&
              item.sourceLanguage === entry.sourceLanguage &&
              item.targetLanguage === entry.targetLanguage &&
              item.translatedText === entry.translatedText
            )
        ),
      ];
      return next.slice(0, MAX_HISTORY_ITEMS);
    });
  }, []);

  const removeEntry = useCallback((id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  return {
    history,
    addEntry,
    removeEntry,
    clearHistory,
  };
}
