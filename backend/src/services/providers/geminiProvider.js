import { getLanguageMeta, SUPPORTED_LANGUAGES } from '../../config/languages.js';
import { AppError } from '../../middleware/errorHandler.js';
import {
  normalizeLanguageCode,
  parseJsonFromModelText,
  postJsonWithTimeout,
} from './httpClient.js';

const SUPPORTED_SUMMARY = SUPPORTED_LANGUAGES.map(
  (lang) => `${lang.code} (${lang.name})`
).join(', ');

export function createGeminiProvider(credentials, timeoutMs) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    credentials.geminiModel
  )}:generateContent`;

  async function callGemini(prompt) {
    const data = await postJsonWithTimeout(endpoint, {
      headers: {
        'x-goog-api-key': credentials.geminiApiKey,
      },
      body: {
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json',
        },
      },
      timeoutMs,
      providerName: 'Gemini API',
    });

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return parseJsonFromModelText(rawText, 'Gemini API');
  }

  return {
    name: 'gemini',

    async translate({ text, sourceLanguage, targetLanguage }) {
      const targetMeta = getLanguageMeta(targetLanguage);
      const sourceInstruction =
        sourceLanguage === 'auto'
          ? `Automatically detect the source language of the input text. Prefer matching one of the supported ISO 639-1 codes (${SUPPORTED_SUMMARY}) when applicable, otherwise return the accurate ISO 639-1 code and English name.`
          : `The source language is ${getLanguageMeta(sourceLanguage)?.name || sourceLanguage} (${sourceLanguage}).`;

      const prompt = [
        'You are Deep Translator, a precise neural translation engine.',
        sourceInstruction,
        `Translate the input text naturally and accurately into ${targetMeta.name} (${targetMeta.code}).`,
        'Preserve formatting, line breaks, punctuation, numbers, and proper nouns unless standard localization applies.',
        'Return strictly valid JSON with keys: "translatedText" (string), "detectedLanguageCode" (string, ISO 639-1 lowercase), "detectedLanguageName" (string), and "confidence" (number between 0 and 1).',
        '',
        `INPUT_TEXT:\n${text}`,
      ].join('\n');

      const result = await callGemini(prompt);
      if (typeof result?.translatedText !== 'string') {
        throw new AppError(
          502,
          'PROVIDER_INVALID_RESPONSE',
          'Gemini API did not return a translatedText string.'
        );
      }

      const detectedCode = normalizeLanguageCode(
        result.detectedLanguageCode || (sourceLanguage === 'auto' ? '' : sourceLanguage)
      );

      return {
        translatedText: result.translatedText,
        detectedLanguageCode: detectedCode || null,
        detectedLanguageName: result.detectedLanguageName || null,
        confidence:
          typeof result.confidence === 'number' ? result.confidence : null,
      };
    },

    async detect({ text }) {
      const prompt = [
        'Identify the language of the following text.',
        `Supported language list for reference: ${SUPPORTED_SUMMARY}.`,
        'Return strictly valid JSON with keys: "languageCode" (string, ISO 639-1 lowercase), "languageName" (string, English name), and "confidence" (number between 0 and 1).',
        '',
        `INPUT_TEXT:\n${text}`,
      ].join('\n');

      const result = await callGemini(prompt);
      const code = normalizeLanguageCode(result?.languageCode);
      if (!code) {
        throw new AppError(
          502,
          'PROVIDER_INVALID_RESPONSE',
          'Gemini API could not determine the source language.'
        );
      }

      return {
        languageCode: code,
        languageName: result.languageName || getLanguageMeta(code)?.name || code,
        confidence:
          typeof result.confidence === 'number' ? result.confidence : null,
      };
    },
  };
}
