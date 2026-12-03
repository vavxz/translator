import { AppError } from '../../middleware/errorHandler.js';

export async function postJsonWithTimeout(
  url,
  { headers = {}, body, timeoutMs = 20000, providerName = 'Translation API' }
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const rawText = await response.text();
    let parsed = null;
    if (rawText) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = null;
      }
    }

    if (!response.ok) {
      const upstreamMessage =
        parsed?.error?.message ||
        parsed?.message ||
        `${providerName} returned HTTP ${response.status}.`;

      if (
        response.status === 401 ||
        response.status === 403 ||
        (response.status === 400 && /api key not valid/i.test(upstreamMessage))
      ) {
        throw new AppError(
          401,
          'INVALID_API_KEY',
          `${providerName} rejected the configured API credentials. Verify your key in backend/.env.`
        );
      }
      if (response.status === 429) {
        throw new AppError(
          429,
          'PROVIDER_RATE_LIMIT',
          `${providerName} rate limit or quota exceeded. Please try again shortly.`
        );
      }

      throw new AppError(
        502,
        'PROVIDER_ERROR',
        `${providerName} error: ${upstreamMessage}`
      );
    }

    if (!parsed) {
      throw new AppError(
        502,
        'PROVIDER_INVALID_RESPONSE',
        `${providerName} returned an unexpected non-JSON response.`
      );
    }

    return parsed;
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    if (err?.name === 'AbortError') {
      throw new AppError(
        504,
        'PROVIDER_TIMEOUT',
        `${providerName} timed out after ${Math.round(timeoutMs / 1000)}s.`
      );
    }
    throw new AppError(
      502,
      'PROVIDER_NETWORK_ERROR',
      `Failed to reach ${providerName}. Check network connectivity and configuration.`
    );
  } finally {
    clearTimeout(timer);
  }
}

export function parseJsonFromModelText(rawText, providerName) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw new AppError(
      502,
      'PROVIDER_INVALID_RESPONSE',
      `${providerName} returned an empty response.`
    );
  }

  const trimmed = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(trimmed);
  } catch {
    throw new AppError(
      502,
      'PROVIDER_INVALID_RESPONSE',
      `${providerName} returned malformed JSON output.`
    );
  }
}

export function normalizeLanguageCode(code) {
  if (typeof code !== 'string') return '';
  return code.trim().toLowerCase().split(/[-_]/)[0];
}
