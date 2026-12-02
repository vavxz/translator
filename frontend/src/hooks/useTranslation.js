import { useCallback, useEffect, useState } from 'react';
import { SUPPORTED_LANGUAGES } from '../constants/languages';
import {
  ApiError,
  detectLanguage as detectLanguageRequest,
  fetchHealth,
  fetchLanguages,
  translateText,
} from '../services/api';

export function useTranslation({ onTranslated } = {}) {
  const [languages, setLanguages] = useState(SUPPORTED_LANGUAGES);
  const [maxTextLength, setMaxTextLength] = useState(5000);
  const [health, setHealth] = useState({
    loading: true,
    configured: true,
    activeProvider: null,
    message: '',
    offline: false,
  });

  const [sourceLanguage, setSourceLanguage] = useState('auto');
  const [targetLanguage, setTargetLanguage] = useState('te');
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [detectedLanguage, setDetectedLanguage] = useState(null);
  const [activeProviderUsed, setActiveProviderUsed] = useState(null);

  const [isTranslating, setIsTranslating] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const checkBackendHealth = useCallback(async () => {
    setHealth((prev) => ({ ...prev, loading: true }));
    try {
      const [healthData, languagesData] = await Promise.all([
        fetchHealth(),
        fetchLanguages().catch(() => null),
      ]);

      if (languagesData?.languages?.length) {
        setLanguages(languagesData.languages);
      }
      if (healthData?.maxTextLength) {
        setMaxTextLength(healthData.maxTextLength);
      }

      setHealth({
        loading: false,
        configured: Boolean(healthData.configured),
        activeProvider: healthData.activeProvider || null,
        message: healthData.message || '',
        offline: false,
      });
    } catch (err) {
      setHealth({
        loading: false,
        configured: false,
        activeProvider: null,
        message:
          err?.message ||
          'Backend server is unreachable. Start the Express server on port 5000.',
        offline: true,
      });
    }
  }, []);

  useEffect(() => {
    checkBackendHealth();
  }, [checkBackendHealth]);

  const handleSourceTextChange = useCallback((value) => {
    setSourceText(value);
    setError(null);
    if (!value.trim()) {
      setTranslatedText('');
      setDetectedLanguage(null);
      setActiveProviderUsed(null);
    }
  }, []);

  const handleSourceLanguageChange = useCallback((code) => {
    setSourceLanguage(code);
    setError(null);
    if (code !== 'auto') {
      setDetectedLanguage(null);
    }
  }, []);

  const handleTargetLanguageChange = useCallback((code) => {
    setTargetLanguage(code);
    setError(null);
  }, []);

  const canSwap =
    sourceLanguage !== 'auto' ||
    Boolean(
      detectedLanguage?.code &&
        languages.some((lang) => lang.code === detectedLanguage.code)
    );

  const swapLanguages = useCallback(() => {
    if (!canSwap) return;

    const resolvedSource =
      sourceLanguage === 'auto' ? detectedLanguage?.code : sourceLanguage;
    if (!resolvedSource) return;

    setSourceLanguage(targetLanguage);
    setTargetLanguage(resolvedSource);
    setDetectedLanguage(null);
    setError(null);

    if (translatedText) {
      setSourceText(translatedText);
      setTranslatedText(sourceText);
    }
  }, [canSwap, detectedLanguage, sourceLanguage, sourceText, targetLanguage, translatedText]);

  const translate = useCallback(async () => {
    const trimmed = sourceText.trim();
    if (!trimmed) {
      setError({
        code: 'VALIDATION_ERROR',
        message: 'Enter some text first to translate.',
      });
      return;
    }

    if (sourceText.length > maxTextLength) {
      setError({
        code: 'TEXT_TOO_LONG',
        message: `Text exceeds the ${maxTextLength.toLocaleString()} character limit.`,
      });
      return;
    }

    setIsTranslating(true);
    setError(null);
    setCopied(false);

    try {
      const result = await translateText({
        text: sourceText,
        sourceLanguage,
        targetLanguage,
      });

      setTranslatedText(result.translatedText);
      setDetectedLanguage(result.detectedLanguage || null);
      setActiveProviderUsed(result.provider || null);

      if (onTranslated) {
        onTranslated({
          sourceText,
          translatedText: result.translatedText,
          sourceLanguage,
          targetLanguage,
          detectedLanguage: result.detectedLanguage || null,
          provider: result.provider || null,
        });
      }
    } catch (err) {
      if (err instanceof ApiError && err.code === 'API_CREDENTIALS_MISSING') {
        setHealth((prev) => ({
          ...prev,
          configured: false,
          activeProvider: null,
          message: err.message,
          offline: false,
        }));
      }
      setError({
        code: err?.code || 'TRANSLATION_ERROR',
        message: err?.message || 'Failed to translate text.',
      });
    } finally {
      setIsTranslating(false);
    }
  }, [maxTextLength, onTranslated, sourceLanguage, sourceText, targetLanguage]);

  const detectSourceLanguage = useCallback(async () => {
    if (!sourceText.trim()) return;
    setIsDetecting(true);
    setError(null);

    try {
      const result = await detectLanguageRequest({ text: sourceText });
      setDetectedLanguage(result.detectedLanguage || null);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'API_CREDENTIALS_MISSING') {
        setHealth((prev) => ({
          ...prev,
          configured: false,
          activeProvider: null,
          message: err.message,
          offline: false,
        }));
      }
      setError({
        code: err?.code || 'DETECTION_ERROR',
        message: err?.message || 'Failed to detect language.',
      });
    } finally {
      setIsDetecting(false);
    }
  }, [sourceText]);

  const clearAll = useCallback(() => {
    setSourceText('');
    setTranslatedText('');
    setDetectedLanguage(null);
    setActiveProviderUsed(null);
    setError(null);
    setCopied(false);
  }, []);

  const copyOutput = useCallback(async () => {
    if (!translatedText) return false;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      return true;
    } catch {
      setError({
        code: 'CLIPBOARD_ERROR',
        message: 'Could not access clipboard. Please copy manually.',
      });
      return false;
    }
  }, [translatedText]);

  const restoreFromHistory = useCallback((entry) => {
    setSourceLanguage(entry.sourceLanguage || 'auto');
    setTargetLanguage(entry.targetLanguage || 'te');
    setSourceText(entry.sourceText || '');
    setTranslatedText(entry.translatedText || '');
    setDetectedLanguage(entry.detectedLanguage || null);
    setActiveProviderUsed(entry.provider || null);
    setError(null);
    setCopied(false);
  }, []);

  return {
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
    setSourceText: handleSourceTextChange,
    setSourceLanguage: handleSourceLanguageChange,
    setTargetLanguage: handleTargetLanguageChange,
    swapLanguages,
    translate,
    detectSourceLanguage,
    clearAll,
    copyOutput,
    restoreFromHistory,
    dismissError: () => setError(null),
  };
}
