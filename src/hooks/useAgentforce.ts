/**
 * useAgentforce — React hook that owns the lifecycle of the Salesforce
 * Embedded Messaging bootstrap (which carries Agentforce conversations).
 *
 * Flow:
 *   1. Load the bootstrap script (once per page).
 *   2. Call `embeddedservice_bootstrap.init(orgId, deployment, siteUrl, opts)`.
 *   3. Resolve to `ready` when the SDK fires `onEmbeddedMessagingReady`, or
 *      after a short fallback timeout if the event never arrives.
 *
 * Notes:
 *  - The Embedded Messaging bootstrap is window-singleton and `init()` is
 *    idempotent at the namespace level — calling it twice is a no-op (and
 *    will warn in the console). We guard against re-init with a module flag.
 *  - There is no public `destroy()` API. On unmount we leave the launcher in
 *    place; the SPA's next route render is unaffected because the SDK lives
 *    outside the React tree.
 *  - The deployment determines which agent answers — `agentId` is not used.
 */

import { useEffect, useRef, useState } from 'react';
import { env, validateAgentforceConfig } from '@/config/env';
import { loadAccSdk } from '@/services/accSdkLoader';
import { getAuthToken } from '@/services/authService';
import { loadSession, saveSession } from '@/services/sessionService';
import type { AgentforceTheme, AgentforceUser } from '@/types/accSdk';

export type AgentforceStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface UseAgentforceOptions {
  mode: 'inline' | 'floating';
  /** Present for inline mode; Embedded Messaging itself ignores this and
   *  always renders a floating launcher. The inline component uses it to
   *  decide when to render its "open chat" affordance. */
  target?: HTMLElement | null;
  user?: AgentforceUser;
  theme?: AgentforceTheme;
  persistSession?: boolean;
  extra?: Record<string, unknown>;
  enabled?: boolean;
}

export interface UseAgentforceResult {
  status: AgentforceStatus;
  error: Error | null;
  missingConfig: string[];
  /** Open / focus the chat UI. */
  open: () => void;
  /** Force a fresh attempt after an error. */
  reload: () => void;
}

let bootstrapInitialized = false;

const READY_EVENT = 'onEmbeddedMessagingReady';
const READY_FALLBACK_MS = 6000;

export const useAgentforce = (options: UseAgentforceOptions): UseAgentforceResult => {
  const { mode, user, theme, persistSession = true, enabled = true } = options;

  const [status, setStatus] = useState<AgentforceStatus>('idle');
  const [error, setError] = useState<Error | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const openFnRef = useRef<(() => void) | null>(null);

  const missingConfig = validateAgentforceConfig();

  useEffect(() => {
    if (!enabled) return;
    if (missingConfig.length > 0) {
      setStatus('error');
      setError(
        new Error(
          `Agentforce is not configured. Missing: ${missingConfig.join(', ')}`,
        ),
      );
      return;
    }

    let cancelled = false;
    let readyTimer: number | undefined;
    setStatus('loading');
    setError(null);

    const onReady = () => {
      if (cancelled) return;
      setStatus('ready');
      if (readyTimer) window.clearTimeout(readyTimer);
    };

    window.addEventListener(READY_EVENT, onReady);

    loadAccSdk(env.accSdkUrl)
      .then((bootstrap) => {
        if (cancelled) return;

        // Save / restore the (placeholder) user — keeps the auth scaffold
        // working when a token endpoint is wired up later.
        const seedUser = user ?? loadSession()?.user;
        if (seedUser) saveSession(seedUser);

        // Programmatic open — both inline and floating modes use this.
        openFnRef.current = () => {
          try {
            bootstrap.utilAPI?.launchChat?.();
          } catch {
            // Util API may not be ready yet immediately after init.
          }
        };

        // Forward an auth token, if a provider is configured, to the SDK's
        // user-verification API. Safe no-op when getAuthToken returns null.
        getAuthToken()
          .then((token) => {
            if (token && bootstrap.userVerificationAPI?.setIdentityToken) {
              bootstrap.userVerificationAPI.setIdentityToken({
                identityTokenType: 'JWT',
                identityToken: token,
              });
            }
          })
          .catch(() => {
            /* token provider failures shouldn't break the chat */
          });

        if (bootstrapInitialized) {
          // init() was already called in a previous mount; the launcher is
          // already on the page. Just mark ready immediately.
          setStatus('ready');
          return;
        }

        bootstrap.settings.language = env.language;
        bootstrap.init(env.sfOrgId, env.deploymentName, env.siteUrl, {
          scrt2URL: env.scrt2Url,
        });
        bootstrapInitialized = true;

        // Some SDK builds don't emit `onEmbeddedMessagingReady` — fall back
        // to a soft timer so the UI doesn't spin forever.
        readyTimer = window.setTimeout(() => {
          if (cancelled) return;
          setStatus('ready');
        }, READY_FALLBACK_MS);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err : new Error(String(err)));
        setStatus('error');
      });

    return () => {
      cancelled = true;
      if (readyTimer) window.clearTimeout(readyTimer);
      window.removeEventListener(READY_EVENT, onReady);
    };
    // Re-run on reload requests or mode/user changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, mode, persistSession, reloadToken]);

  // Theme / user mutations after init — best-effort updates via prechat fields.
  useEffect(() => {
    if (status !== 'ready') return;
    const bootstrap = window.embeddedservice_bootstrap;
    if (!bootstrap?.prechatAPI?.setHiddenPrechatFields) return;
    const fields: Record<string, string> = {};
    if (user?.userId) fields._userId = user.userId;
    if (user?.name) fields._displayName = user.name;
    if (user?.email) fields._email = user.email;
    if (theme?.mode) fields._themeMode = theme.mode;
    if (Object.keys(fields).length > 0) {
      try {
        bootstrap.prechatAPI.setHiddenPrechatFields(fields);
      } catch {
        // older bootstraps may not support this
      }
    }
  }, [user, theme, status]);

  return {
    status,
    error,
    missingConfig,
    open: () => openFnRef.current?.(),
    reload: () => {
      // Force a re-init by clearing the singleton flag. The bootstrap script
      // itself stays loaded; init() will register a new session.
      bootstrapInitialized = false;
      setReloadToken((n) => n + 1);
    },
  };
};
