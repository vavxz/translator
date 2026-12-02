const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, { status = 500, code = 'API_ERROR', details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;

  let response;
  try {
    response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new ApiError(
      'Unable to connect to the Deep Translator backend server. Make sure the backend is running on port 5000.',
      { status: 0, code: 'NETWORK_ERROR' }
    );
  }

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const err = data?.error || {};
    throw new ApiError(
      err.message || `Request failed with status ${response.status}.`,
      {
        status: response.status,
        code: err.code || 'REQUEST_FAILED',
        details: err.details || null,
      }
    );
  }

  return data;
}

export function fetchHealth() {
  return request('/api/health');
}

export function fetchLanguages() {
  return request('/api/languages');
}

export function translateText({ text, sourceLanguage, targetLanguage }) {
  return request('/api/translate', {
    method: 'POST',
    body: JSON.stringify({ text, sourceLanguage, targetLanguage }),
  });
}

export function detectLanguage({ text }) {
  return request('/api/detect', {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
}
