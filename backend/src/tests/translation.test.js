import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../app.js';
import { loadConfig } from '../config/env.js';
import { SUPPORTED_LANGUAGES } from '../config/languages.js';
import { createTranslationService } from '../services/translationService.js';

function startTestServer(app) {
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${address.port}`,
      });
    });
  });
}

function makeConfig(overrides = {}) {
  return {
    ...loadConfig({}),
    port: 0,
    maxTextLength: 5000,
    requestTimeoutMs: 5000,
    credentials: {
      geminiApiKey: '',
      geminiModel: 'gemini-2.5-flash',
      openaiApiKey: '',
      openaiBaseUrl: 'https://api.openai.com/v1',
      openaiModel: 'gpt-4o-mini',
      googleTranslateApiKey: '',
    },
    ...overrides,
  };
}

test('GET /api/languages returns all 10 required languages', async () => {
  const app = createApp({ config: makeConfig() });
  const { server, baseUrl } = await startTestServer(app);

  try {
    const res = await fetch(`${baseUrl}/api/languages`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.languages.length, 10);
    assert.deepEqual(
      data.languages.map((l) => l.code),
      SUPPORTED_LANGUAGES.map((l) => l.code)
    );
  } finally {
    server.close();
  }
});

test('GET /api/health reports configured: false when API credentials are missing', async () => {
  const app = createApp({ config: makeConfig() });
  const { server, baseUrl } = await startTestServer(app);

  try {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.configured, false);
    assert.equal(data.activeProvider, null);
    assert.match(data.message, /API credentials are missing/i);
  } finally {
    server.close();
  }
});

test('POST /api/translate returns 503 API_CREDENTIALS_MISSING without fake translation when unconfigured', async () => {
  const app = createApp({ config: makeConfig() });
  const { server, baseUrl } = await startTestServer(app);

  try {
    const res = await fetch(`${baseUrl}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'Hello world',
        sourceLanguage: 'auto',
        targetLanguage: 'te',
      }),
    });
    assert.equal(res.status, 503);
    const data = await res.json();
    assert.equal(data.error.code, 'API_CREDENTIALS_MISSING');
    assert.equal(data.translatedText, undefined);
  } finally {
    server.close();
  }
});

test('POST /api/translate validates empty text and invalid languages', async () => {
  const config = makeConfig({
    credentials: {
      geminiApiKey: 'test-key',
      geminiModel: 'gemini-2.5-flash',
      openaiApiKey: '',
      openaiBaseUrl: 'https://api.openai.com/v1',
      openaiModel: 'gpt-4o-mini',
      googleTranslateApiKey: '',
    },
  });
  const app = createApp({ config });
  const { server, baseUrl } = await startTestServer(app);

  try {
    const emptyRes = await fetch(`${baseUrl}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: '   ',
        sourceLanguage: 'en',
        targetLanguage: 'hi',
      }),
    });
    assert.equal(emptyRes.status, 400);
    const emptyData = await emptyRes.json();
    assert.equal(emptyData.error.code, 'VALIDATION_ERROR');

    const badTargetRes = await fetch(`${baseUrl}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'Hello',
        sourceLanguage: 'en',
        targetLanguage: 'xx',
      }),
    });
    assert.equal(badTargetRes.status, 400);
    const badTargetData = await badTargetRes.json();
    assert.equal(badTargetData.error.code, 'INVALID_TARGET_LANGUAGE');
  } finally {
    server.close();
  }
});

test('POST /api/translate returns translated output and detectedLanguage when provider succeeds', async () => {
  const config = makeConfig({
    translationProvider: 'gemini',
    credentials: {
      geminiApiKey: 'test-key',
      geminiModel: 'gemini-2.5-flash',
      openaiApiKey: '',
      openaiBaseUrl: 'https://api.openai.com/v1',
      openaiModel: 'gpt-4o-mini',
      googleTranslateApiKey: '',
    },
  });

  const mockService = createTranslationService({
    config,
    providers: {
      gemini: () => ({
        name: 'gemini',
        async translate({ text, sourceLanguage, targetLanguage }) {
          assert.equal(text, 'Good morning');
          assert.equal(sourceLanguage, 'auto');
          assert.equal(targetLanguage, 'te');
          return {
            translatedText: 'శుభోదయం',
            detectedLanguageCode: 'en',
            detectedLanguageName: 'English',
            confidence: 0.99,
          };
        },
        async detect() {
          return { languageCode: 'en', languageName: 'English', confidence: 0.99 };
        },
      }),
    },
  });

  const app = createApp({ config, translationService: mockService });
  const { server, baseUrl } = await startTestServer(app);

  try {
    const res = await fetch(`${baseUrl}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'Good morning',
        sourceLanguage: 'auto',
        targetLanguage: 'te',
      }),
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.translatedText, 'శుభోదయం');
    assert.equal(data.detectedLanguage.code, 'en');
    assert.equal(data.detectedLanguage.name, 'English');
    assert.equal(data.provider, 'gemini');
    assert.equal(data.characterCount, 12);

    const detectRes = await fetch(`${baseUrl}/api/detect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Good morning' }),
    });
    assert.equal(detectRes.status, 200);
    const detectData = await detectRes.json();
    assert.equal(detectData.detectedLanguage.code, 'en');
    assert.equal(detectData.detectedLanguage.name, 'English');
    assert.equal(detectData.provider, 'gemini');
  } finally {
    server.close();
  }
});
