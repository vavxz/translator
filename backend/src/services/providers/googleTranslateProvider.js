import { getLanguageMeta } from '../../config/languages.js';
import { AppError } from '../../middleware/errorHandler.js';
import { normalizeLanguageCode, postJsonWithTimeout } from './httpClient.js';

export function createGoogleTranslateProvider(credentials, timeoutMs) {
  const translateEndpoint = 'https://translation.googleapis.com/language/translate/v2';
  const detectEndpoint = 'https://translation.googleapis.com/language/translate/v2/detect';

  return {
    name: 'google',

    async translate({ text, sourceLanguage, targetLanguage }) {
      const body = {
        q: text,
        target: targetLanguage,
        format: 'text',
      };

      if (sourceLanguage !== 'auto') {
        body.source = sourceLanguage;
      }

      const data = await postJsonWithTimeout(translateEndpoint, {
        headers: {
          'X-Goog-Api-Key': credentials.googleTranslateApiKey,
        },
        body,
        timeoutMs,
        providerName: 'Google Cloud Translation API',
      });

      const translation = data?.data?.translations?.[0];
      if (typeof translation?.translatedText !== 'string') {
        throw new AppError(
          502,
          'PROVIDER_INVALID_RESPONSE',
          'Google Cloud Translation API did not return translatedText.'
        );
      }

      const detectedCode = normalizeLanguageCode(
        translation.detectedSourceLanguage ||
          (sourceLanguage === 'auto' ? '' : sourceLanguage)
      );
      const meta = getLanguageMeta(detectedCode);

      return {
        translatedText: translation.translatedText,
        detectedLanguageCode: detectedCode || null,
        detectedLanguageName: meta?.name || null,
        confidence: null,
      };
    },

    async detect({ text }) {
      const data = await postJsonWithTimeout(detectEndpoint, {
        headers: {
          'X-Goog-Api-Key': credentials.googleTranslateApiKey,
        },
        body: { q: text },
        timeoutMs,
        providerName: 'Google Cloud Translation API',
      });

      const detection = data?.data?.detections?.[0]?.[0];
      const code = normalizeLanguageCode(detection?.language);
      if (!code) {
        throw new AppError(
          502,
          'PROVIDER_INVALID_RESPONSE',
          'Google Cloud Translation API could not detect the language.'
        );
      }

      const meta = getLanguageMeta(code);
      return {
        languageCode: code,
        languageName: meta?.name || code,
        confidence:
          typeof detection.confidence === 'number' ? detection.confidence : null,
      };
    },
  };
}
