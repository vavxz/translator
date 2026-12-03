import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '../..');
const repoRoot = path.resolve(backendRoot, '..');

function loadEnvFiles() {
  const candidates = [
    path.join(backendRoot, '.env'),
    path.join(repoRoot, '.env'),
  ];

  for (const envPath of candidates) {
    if (fs.existsSync(envPath)) {
      dotenv.config({ path: envPath, override: false });
    }
  }
}

loadEnvFiles();

function parsePositiveInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function loadConfig(env = process.env) {
  return {
    port: parsePositiveInt(env.PORT, 5000),
    nodeEnv: env.NODE_ENV || 'development',
    frontendOrigin: env.FRONTEND_ORIGIN || 'http://localhost:5173',
    translationProvider: (env.TRANSLATION_PROVIDER || 'auto').toLowerCase().trim(),
    maxTextLength: parsePositiveInt(env.MAX_TEXT_LENGTH, 5000),
    requestTimeoutMs: parsePositiveInt(env.REQUEST_TIMEOUT_MS, 20000),
    credentials: {
      geminiApiKey: (env.GEMINI_API_KEY || '').trim(),
      geminiModel: (env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim(),
      openaiApiKey: (env.OPENAI_API_KEY || '').trim(),
      openaiBaseUrl: (env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, ''),
      openaiModel: (env.OPENAI_MODEL || 'gpt-4o-mini').trim(),
      googleTranslateApiKey: (env.GOOGLE_TRANSLATE_API_KEY || '').trim(),
    },
  };
}

export function getConfigurationStatus(config) {
  const availableProviders = [];
  if (config.credentials.geminiApiKey) availableProviders.push('gemini');
  if (config.credentials.openaiApiKey) availableProviders.push('openai');
  if (config.credentials.googleTranslateApiKey) availableProviders.push('google');

  const requested = config.translationProvider || 'auto';
  let activeProvider = null;

  if (requested === 'auto') {
    activeProvider = availableProviders[0] || null;
  } else if (availableProviders.includes(requested)) {
    activeProvider = requested;
  }

  const configured = Boolean(activeProvider);
  let message = 'Translation service is configured and ready.';

  if (!configured) {
    if (requested !== 'auto' && ['gemini', 'openai', 'google'].includes(requested)) {
      message = `TRANSLATION_PROVIDER is set to "${requested}", but its API key is missing. Add the credentials in backend/.env (see backend/.env.example) and restart the server.`;
    } else if (requested !== 'auto') {
      message = `Unsupported TRANSLATION_PROVIDER "${requested}". Use "auto", "gemini", "openai", or "google" in backend/.env.`;
    } else {
      message = 'Translation API credentials are missing. Copy backend/.env.example to backend/.env, add a GEMINI_API_KEY, OPENAI_API_KEY, or GOOGLE_TRANSLATE_API_KEY, and restart the backend server.';
    }
  }

  return {
    configured,
    activeProvider,
    availableProviders,
    message,
  };
}
