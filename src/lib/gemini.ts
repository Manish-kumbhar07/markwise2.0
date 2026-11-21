import {
  GoogleGenAI,
  ThinkingLevel,
  type GenerateContentConfig,
  type GenerateContentParameters,
  type GenerateContentResponse,
} from '@google/genai';

const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';
const PRIMARY_COOLDOWN_MS = 90_000;

interface ModelCandidate {
  model: string;
  thinkingLevel: ThinkingLevel;
  timeoutMs: number;
}

// Short in-memory circuit breaker: if the primary model returns 503/high-demand
// or stalls, temporarily route directly to the fast fallback pool for 90s.
let primaryCooldownUntil = 0;

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  return cachedClient;
}

export class GeminiRequestError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status = 500, code?: string) {
    super(message);
    this.name = 'GeminiRequestError';
    this.status = status;
    this.code = code;
  }
}

function isAbortError(err: unknown): boolean {
  if (!err) return false;
  if (err instanceof DOMException && err.name === 'AbortError') return true;
  if (err instanceof Error && err.name === 'AbortError') return true;
  return false;
}

function extractRawErrorInfo(err: unknown): {
  statusCode?: number;
  statusText?: string;
  message: string;
} {
  const rawMessage = err instanceof Error ? err.message : String(err ?? 'Unknown AI error');

  // Many @google/genai errors embed JSON like {"error":{"code":503,"message":"...","status":"UNAVAILABLE"}}
  const jsonStart = rawMessage.indexOf('{');
  if (jsonStart !== -1) {
    try {
      const parsed = JSON.parse(rawMessage.slice(jsonStart)) as {
        error?: { code?: number; message?: string; status?: string };
      };
      if (parsed?.error) {
        return {
          statusCode: parsed.error.code,
          statusText: parsed.error.status,
          message: parsed.error.message || rawMessage,
        };
      }
    } catch {
      // Fall through to plain message parsing
    }
  }

  const anyErr = err as { status?: number; code?: number } | null;
  return {
    statusCode: typeof anyErr?.status === 'number' ? anyErr.status : typeof anyErr?.code === 'number' ? anyErr.code : undefined,
    message: rawMessage,
  };
}

function isRetryableGeminiError(err: unknown): boolean {
  if (isAbortError(err)) return false;

  const { statusCode, statusText, message } = extractRawErrorInfo(err);
  const lower = message.toLowerCase();
  const statusUpper = (statusText || '').toUpperCase();

  if (
    statusCode === 503 ||
    statusCode === 502 ||
    statusCode === 504 ||
    statusCode === 500 ||
    statusCode === 429 ||
    statusCode === 408
  ) {
    return true;
  }

  if (
    statusUpper === 'UNAVAILABLE' ||
    statusUpper === 'RESOURCE_EXHAUSTED' ||
    statusUpper === 'DEADLINE_EXCEEDED' ||
    statusUpper === 'INTERNAL'
  ) {
    return true;
  }

  return (
    lower.includes('high demand') ||
    lower.includes('unavailable') ||
    lower.includes('overloaded') ||
    lower.includes('timed out') ||
    lower.includes('timeout') ||
    lower.includes('rate limit') ||
    lower.includes('temporarily') ||
    lower.includes('fetch failed') ||
    lower.includes('socket') ||
    lower.includes('econnreset')
  );
}

export function formatGeminiError(err: unknown, defaultMessage: string): GeminiRequestError {
  if (err instanceof GeminiRequestError) return err;

  const { statusCode, statusText, message } = extractRawErrorInfo(err);
  const lower = message.toLowerCase();
  const upperStatus = (statusText || '').toUpperCase();

  if (statusCode === 503 || upperStatus === 'UNAVAILABLE' || lower.includes('high demand') || lower.includes('overloaded')) {
    return new GeminiRequestError(
      'AI models are experiencing a temporary spike in demand. Please wait a few seconds and try again.',
      503,
      'UNAVAILABLE'
    );
  }

  if (statusCode === 429 || upperStatus === 'RESOURCE_EXHAUSTED' || lower.includes('quota')) {
    return new GeminiRequestError(
      'AI rate limit reached temporarily. Please wait a moment and try again.',
      429,
      'RESOURCE_EXHAUSTED'
    );
  }

  if (statusCode === 504 || statusCode === 408 || upperStatus === 'DEADLINE_EXCEEDED' || lower.includes('timed out')) {
    return new GeminiRequestError(
      'AI review took too long to respond under heavy load. Please try again with shorter copy or retry in a few seconds.',
      504,
      'DEADLINE_EXCEEDED'
    );
  }

  if (statusCode === 401 || statusCode === 403) {
    return new GeminiRequestError(
      'Gemini API authentication failed. Please check your GEMINI_API_KEY configuration.',
      statusCode,
      'AUTH_ERROR'
    );
  }

  return new GeminiRequestError(defaultMessage, statusCode && statusCode >= 400 ? statusCode : 500);
}

function abortableDelay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Request canceled by user.', 'AbortError'));
      return;
    }

    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Request canceled by user.', 'AbortError'));
    };

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function raceWithAbortAndTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  signal?: AbortSignal
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Request canceled by user.', 'AbortError'));
      return;
    }

    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Request canceled by user.', 'AbortError'));
    };

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      reject(new Error(`Upstream model timed out after ${Math.round(timeoutMs / 1000)} seconds.`));
    }, timeoutMs);

    signal?.addEventListener('abort', onAbort, { once: true });

    promise.then(
      (value) => {
        clearTimeout(timer);
        signal?.removeEventListener('abort', onAbort);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        signal?.removeEventListener('abort', onAbort);
        reject(err);
      }
    );
  });
}

export interface ResilientGenerateOptions {
  contents: GenerateContentParameters['contents'];
  config?: Omit<GenerateContentConfig, 'thinkingConfig'>;
  signal?: AbortSignal;
  primaryTimeoutMs?: number;
  fallbackTimeoutMs?: number;
}

export interface ResilientGenerateResult {
  response: GenerateContentResponse;
  modelUsed: string;
}

/**
 * Calls Gemini with automatic low-latency thinking config, instant AbortSignal support,
 * short-circuit failover from gemini-4-hydrogen -> gemini-3.1-flash-lite on 503/high-demand/timeouts,
 * and bounded transient retry.
 */
export async function generateContentResilient(
  options: ResilientGenerateOptions
): Promise<ResilientGenerateResult> {
  const ai = getGeminiClient();
  if (!ai) {
    throw new GeminiRequestError(
      'Gemini API key is not configured on the server.',
      500,
      'MISSING_KEY'
    );
  }

  const primaryTimeoutMs = options.primaryTimeoutMs ?? 16_000;
  const fallbackTimeoutMs = options.fallbackTimeoutMs ?? 20_000;

  const now = Date.now();
  const candidates: ModelCandidate[] =
    now < primaryCooldownUntil
      ? [
          { model: FALLBACK_MODEL, thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: fallbackTimeoutMs },
          { model: FALLBACK_MODEL, thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: fallbackTimeoutMs },
        ]
      : [
          { model: PRIMARY_MODEL, thinkingLevel: ThinkingLevel.LOW, timeoutMs: primaryTimeoutMs },
          { model: FALLBACK_MODEL, thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: fallbackTimeoutMs },
          { model: FALLBACK_MODEL, thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: fallbackTimeoutMs },
        ];

  let lastError: unknown = null;

  for (let i = 0; i < candidates.length; i++) {
    if (options.signal?.aborted) {
      throw new DOMException('Request canceled by user.', 'AbortError');
    }

    const candidate = candidates[i];

    try {
      const response = await raceWithAbortAndTimeout(
        ai.models.generateContent({
          model: candidate.model,
          contents: options.contents,
          config: {
            ...(options.config ?? {}),
            thinkingConfig: {
              thinkingLevel: candidate.thinkingLevel,
            },
          },
        }),
        candidate.timeoutMs,
        options.signal
      );

      if (candidate.model === PRIMARY_MODEL) {
        primaryCooldownUntil = 0;
      }

      return { response, modelUsed: candidate.model };
    } catch (err) {
      if (isAbortError(err)) {
        throw err;
      }

      lastError = err;

      if (candidate.model === PRIMARY_MODEL && isRetryableGeminiError(err)) {
        primaryCooldownUntil = Date.now() + PRIMARY_COOLDOWN_MS;
      }

      const hasNext = i < candidates.length - 1;
      if (!hasNext || !isRetryableGeminiError(err)) {
        throw formatGeminiError(err, 'Unable to complete AI request right now. Please try again.');
      }

      // Brief abort-aware pause before failover/retry
      const backoffMs = i === 0 ? 250 : 750;
      await abortableDelay(backoffMs, options.signal);
    }
  }

  throw formatGeminiError(lastError, 'Unable to complete AI request right now. Please try again.');
}
