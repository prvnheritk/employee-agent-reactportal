/**
 * Tiny helper for persisting Agentforce session identity across reloads.
 *
 * The ACC SDK itself persists conversation state when `persistSession: true`,
 * but we still keep a small mirror in `localStorage` so the rest of the app
 * (e.g. the header avatar, recent-conversation list) can render synchronously
 * without round-tripping the SDK.
 */

import type { AgentforceUser } from '@/types/accSdk';

const KEY = 'reactapp.agentforce.session';

export interface PersistedSession {
  user: AgentforceUser;
  startedAt: number;
}

const isStorageAvailable = (): boolean => {
  try {
    const probe = '__probe__';
    window.localStorage.setItem(probe, probe);
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
};

export const loadSession = (): PersistedSession | null => {
  if (!isStorageAvailable()) return null;
  const raw = window.localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PersistedSession;
  } catch {
    window.localStorage.removeItem(KEY);
    return null;
  }
};

export const saveSession = (user: AgentforceUser) => {
  if (!isStorageAvailable()) return;
  const payload: PersistedSession = { user, startedAt: Date.now() };
  window.localStorage.setItem(KEY, JSON.stringify(payload));
};

export const clearSession = () => {
  if (!isStorageAvailable()) return;
  window.localStorage.removeItem(KEY);
};
