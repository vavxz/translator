import { getConfigurationStatus } from '../config/env.js';
import {
  getLanguageMeta,
  isValidSourceLanguage,
  isValidTargetLanguage,
} from '../config/languages.js';
import { AppError } from '../middleware/errorHandler.js';
import { createGeminiProvider } from './providers/geminiProvider.js';
import { createGoogleTranslateProvider } from './providers/googleTranslateProvider.js';
import { createOpenAIProvider } from './providers/openaiProvider.js';

function buildDefaultProviders(config) {
  return {
    gemini: () =>
      createGeminiProvider(config.credentials, config.requestTimeoutMs),
    openai: () =>
      createOpenAIProvider(config.credentials, config.requestTimeoutMs),
    google: () =>
      createGoogleTranslateProvider(
        config.credentials,
        config.requestTimeoutMs
      ),
  };
}

export function createTranslationService({ config, providers = null }) {
  const providerFactories = providers || buildDefaultProviders(config);

  function getActiveProvider() {
    const status = getConfigurationStatus(config);
    if (!status.configured || !status.activeProvider) {
      throw new AppError(503, 'API_CREDENTIALS_MISSING', status.message, {
        missingCredentials: true,
        supportedProviders: ['gemini', 'openai', 'google'],
      });
    }

    const factory = providerFactories[status.activeProvider];
    if (typeof factory !== 'function') {
      throw new AppError(
        500,
        'PROVIDER_NOT_AVAILABLE',
        `Translation provider "${status.activeProvider}" is not registered.`
      );
    }

    return factory();
  }

  function validateText(text) {
    if (typeof text !== 'string' || text.trim().length === 0) {
      throw new AppError(
        400,
        'VALIDATION_ERROR',
        'Please enter non-empty text to translate.'
      );
    }

    if (text.length > config.maxTextLength) {
      throw new AppError(
        400,
        'TEXT_TOO_LONG',
        `Text exceeds the maximum limit of ${config.maxTextLength} characters.`
      );
    }
  }

  return {
    getHealthStatus() {
      const status = getConfigurationStatus(config);
      return {
        status: 'ok',
        service: 'deep-translator-api',
        configured: status.configured,
        activeProvider: status.activeProvider,
        availableProviders: status.availableProviders,
        maxTextLength: config.maxTextLength,
        message: status.message,
      };
    },

    async translate({ text, sourceLanguage = 'auto', targetLanguage }) {
      validateText(text);

      const normalizedSource =
        typeof sourceLanguage === 'string'
          ? sourceLanguage.trim().toLowerCase()
          : 'auto';
      const normalizedTarget =
        typeof targetLanguage === 'string'
          ? targetLanguage.trim().toLowerCase()
          : '';

      if (!isValidSourceLanguage(normalizedSource)) {
        throw new AppError(
          400,
          'INVALID_SOURCE_LANGUAGE',
          'Unsupported source language selected.'
        );
      }

      if (!isValidTargetLanguage(normalizedTarget)) {
        throw new AppError(
          400,
          'INVALID_TARGET_LANGUAGE',
          'Unsupported target language selected.'
        );
      }

      const provider = getActiveProvider();

      if (normalizedSource !== 'auto' && normalizedSource === normalizedTarget) {
        return {
          translatedText: text,
          sourceLanguage: normalizedSource,
          targetLanguage: normalizedTarget,
          detectedLanguage: null,
          provider: provider.name,
          characterCount: text.length,
        };
      }

      const result = await provider.translate({
        text,
        sourceLanguage: normalizedSource,
        targetLanguage: normalizedTarget,
      });

      let detectedLanguage = null;
      if (normalizedSource === 'auto' && result.detectedLanguageCode) {
        const meta = getLanguageMeta(result.detectedLanguageCode);
        detectedLanguage = {
          code: result.detectedLanguageCode,
          name: meta?.name || result.detectedLanguageName || result.detectedLanguageCode,
          nativeName: meta?.nativeName || null,
          confidence: result.confidence ?? null,
        };
      }

      return {
        translatedText: result.translatedText,
        sourceLanguage: normalizedSource,
        targetLanguage: normalizedTarget,
        detectedLanguage,
        provider: provider.name,
        characterCount: text.length,
      };
    },

    async detect({ text }) {
      validateText(text);
      const provider = getActiveProvider();
      const result = await provider.detect({ text });
      const meta = getLanguageMeta(result.languageCode);

      return {
        detectedLanguage: {
          code: result.languageCode,
          name: meta?.name || result.languageName || result.languageCode,
          nativeName: meta?.nativeName || null,
          confidence: result.confidence ?? null,
        },
        provider: provider.name,
      };
    },
  };
}
