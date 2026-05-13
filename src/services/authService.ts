/**
 * Placeholder token provider for the ACC SDK.
 *
 * Replace `fetchToken` with whatever your back-end exposes. Typical options:
 *  - A Heroku/Functions endpoint that signs a JWT with your Connected App.
 *  - An Experience Cloud-issued session token (when hosted in SF, the SDK
 *    can usually use the page session directly — no token needed).
 *  - A guest mode that returns `null` to use the public site session.
 *
 * The result is cached for `TOKEN_TTL_MS` to avoid hammering the endpoint on
 * every SDK reconnect.
 */

import { env } from '@/config/env';

interface CachedToken {
  token: string;
  expiresAt: number;
}

const TOKEN_TTL_MS = 5 * 60 * 1000;

let cache: CachedToken | null = null;
let inflight: Promise<string | null> | null = null;

const fetchToken = async (endpoint: string): Promise<string | null> => {
  const response = await fetch(endpoint, {
    method: 'GET',
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Token endpoint returned ${response.status}`);
  }

  // Accept either `{ token: "..." }` or a bare string body.
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    const body = (await response.json()) as { token?: string; access_token?: string };
    return body.token ?? body.access_token ?? null;
  }
  const text = (await response.text()).trim();
  return text || null;
};

export const getAuthToken = async (): Promise<string | null> => {
  if (!env.authTokenEndpoint) return null;

  const now = Date.now();
  if (cache && cache.expiresAt > now) return cache.token;

  if (inflight) return inflight;

  inflight = (async () => {
    try {
      const token = await fetchToken(env.authTokenEndpoint);
      if (token) {
        cache = { token, expiresAt: now + TOKEN_TTL_MS };
      } else {
        cache = null;
      }
      return token;
    } finally {
      inflight = null;
    }
  })();

  return inflight;
};

/** Drop the cached token (e.g. on logout). */
export const clearAuthToken = () => {
  cache = null;
};
