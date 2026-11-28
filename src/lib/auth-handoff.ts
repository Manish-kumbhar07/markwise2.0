import crypto from 'node:crypto';
import { sanitizeRedirectPath } from './middleware-auth';

export interface AuthHandoffRecord {
  userId: string;
  email: string;
  accessToken: string;
  refreshToken: string;
  redirectTo: string;
  isDemo: boolean;
  expiresAt: number;
}

const HANDOFF_TTL_MS = 60 * 1000;
const MAX_HANDOFF_ENTRIES = 500;

const globalForHandoff = globalThis as unknown as {
  __markwiseAuthHandoffStore?: Map<string, AuthHandoffRecord>;
};

function getHandoffStore(): Map<string, AuthHandoffRecord> {
  if (!globalForHandoff.__markwiseAuthHandoffStore) {
    globalForHandoff.__markwiseAuthHandoffStore = new Map<string, AuthHandoffRecord>();
  }
  return globalForHandoff.__markwiseAuthHandoffStore;
}

function pruneExpired(store: Map<string, AuthHandoffRecord>, now: number): void {
  for (const [key, entry] of Array.from(store.entries())) {
    if (entry.expiresAt <= now) {
      store.delete(key);
    }
  }
  if (store.size > MAX_HANDOFF_ENTRIES) {
    const oldestKey = store.keys().next().value;
    if (oldestKey) {
      store.delete(oldestKey);
    }
  }
}

export function createAuthHandoffCode(params: {
  userId: string;
  email: string;
  accessToken: string;
  refreshToken: string;
  redirectTo?: string | null;
  isDemo?: boolean;
  nowMs?: number;
}): { code: string; expiresAt: number; redirectTo: string } {
  const now = params.nowMs ?? Date.now();
  const store = getHandoffStore();
  pruneExpired(store, now);

  const code = crypto.randomBytes(32).toString('hex');
  const expiresAt = now + HANDOFF_TTL_MS;
  const redirectTo = sanitizeRedirectPath(params.redirectTo);

  store.set(code, {
    userId: params.userId,
    email: params.email,
    accessToken: params.accessToken,
    refreshToken: params.refreshToken,
    redirectTo,
    isDemo: Boolean(params.isDemo),
    expiresAt,
  });

  return { code, expiresAt, redirectTo };
}

export function consumeAuthHandoffCode(
  code: string | null | undefined,
  nowMs?: number
): AuthHandoffRecord | null {
  if (!code || !/^[a-f0-9]{64}$/i.test(code)) {
    return null;
  }

  const now = nowMs ?? Date.now();
  const store = getHandoffStore();
  pruneExpired(store, now);

  const entry = store.get(code);
  if (!entry) {
    return null;
  }

  store.delete(code);
  if (entry.expiresAt <= now) {
    return null;
  }

  return entry;
}
