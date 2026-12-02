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

export function createOpenAIProvider(credentials, timeoutMs) {
  const endpoint = `${credentials.openaiBaseUrl}/chat/completions`;

  async function callOpenAI(systemPrompt, userPrompt) {
    const data = await postJsonWithTimeout(endpoint, {
      headers: {
        Authorization: `Bearer ${credentials.openaiApiKey}`,
      },
      body: {
        model: credentials.openaiModel,
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      },
      timeoutMs,
      providerName: 'OpenAI API',
    });

    const rawText = data?.choices?.[0]?.message?.content;
    return parseJsonFromModelText(rawText, 'OpenAI API');
  }

  return {
    name: 'openai',

    async translate({ text, sourceLanguage, targetLanguage }) {
      const targetMeta = getLanguageMeta(targetLanguage);
      const sourceInstruction =
        sourceLanguage === 'auto'
          ? `Automatically detect the source language (prefer ISO 639-1 codes from ${SUPPORTED_SUMMARY} when applicable).`
          : `The source language is ${getLanguageMeta(sourceLanguage)?.name || sourceLanguage} (${sourceLanguage}).`;

      const systemPrompt = [
        'You are Deep Translator, a precise neural translation engine.',
        sourceInstruction,
        `Translate the user text into ${targetMeta.name} (${targetMeta.code}) while preserving line breaks, formatting, and tone.`,
        'Respond strictly with JSON containing keys: "translatedText", "detectedLanguageCode", "detectedLanguageName", and "confidence" (0..1).',
      ].join(' ');

      const result = await callOpenAI(systemPrompt, text);
      if (typeof result?.translatedText !== 'string') {
        throw new AppError(
          502,
          'PROVIDER_INVALID_RESPONSE',
          'OpenAI API did not return a translatedText string.'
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
      const systemPrompt = [
        'Identify the language of the provided text.',
        `Reference codes: ${SUPPORTED_SUMMARY}.`,
        'Respond strictly with JSON containing keys: "languageCode" (ISO 639-1 lowercase), "languageName" (English name), and "confidence" (0..1).',
      ].join(' ');

      const result = await callOpenAI(systemPrompt, text);
      const code = normalizeLanguageCode(result?.languageCode);
      if (!code) {
        throw new AppError(
          502,
          'PROVIDER_INVALID_RESPONSE',
          'OpenAI API could not determine the source language.'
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
