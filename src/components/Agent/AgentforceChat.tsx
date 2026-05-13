/**
 * AgentforceChat — the low-level component that drives the Salesforce
 * Embedded Messaging bootstrap via `useAgentforce`. Both InlineChat and
 * FloatingChat compose this.
 *
 * Important behavior of Embedded Messaging:
 *   - The SDK always renders its own floating launcher button + chat panel
 *     at the document level (it does NOT mount into a host div).
 *   - For `mode="floating"` we just init and return a hidden a11y anchor.
 *   - For `mode="inline"` we still init the SDK (so the launcher works) and
 *     additionally render a card in the page flow with an "Open chat" button
 *     that calls `embeddedservice_bootstrap.utilAPI.launchChat()`.
 *
 * Reference: https://developer.salesforce.com/docs/platform/accsdk/guide/acc-sdk-integrate.html
 */

import LoadingSpinner from '@/components/common/LoadingSpinner';
import ErrorMessage from '@/components/common/ErrorMessage';
import { useAgentforce } from '@/hooks/useAgentforce';
import { useTheme } from '@/context/ThemeContext';
import type { AgentforceUser } from '@/types/accSdk';

interface AgentforceChatProps {
  mode: 'inline' | 'floating';
  user?: AgentforceUser;
  /** Wrapper className for inline mode. */
  containerClassName?: string;
  /** Optional caption rendered above the inline chat host. */
  heading?: string;
}

const HOST_IDS = {
  inline: 'agentforce-inline-host',
  floating: 'agentforce-floating-host',
} as const;

const AgentforceChat = ({
  mode,
  user,
  containerClassName,
  heading,
}: AgentforceChatProps) => {
  const { resolvedTheme } = useTheme();

  const { status, error, missingConfig, open, reload } = useAgentforce({
    mode,
    user,
    theme: { mode: resolvedTheme },
    persistSession: true,
  });

  if (status === 'error') {
    return (
      <ErrorMessage
        title="Agentforce unavailable"
        description={error?.message}
        missingConfig={missingConfig.length > 0 ? missingConfig : undefined}
        hint={
          missingConfig.length > 0
            ? 'Set the required variables in your .env file (see .env.example) and reload.'
            : 'Check the bootstrap script URL, org ID, deployment, site URL, and scrt2URL, then try again.'
        }
        onRetry={reload}
      />
    );
  }

  if (mode === 'floating') {
    // The SDK renders its own launcher; we just keep an a11y anchor.
    return <div id={HOST_IDS.floating} aria-hidden="true" className="sr-only" />;
  }

  // Inline mode: render a card with an "Open chat" CTA. The Embedded Messaging
  // launcher will also appear floating on this page — that's expected.
  return (
    <section
      className={
        containerClassName ?? 'card flex h-[420px] flex-col overflow-hidden'
      }
    >
      {heading ? (
        <header className="border-b border-slate-200 px-4 py-3 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:text-white">
          {heading}
        </header>
      ) : null}
      <div className="relative flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        {status === 'loading' || status === 'idle' ? (
          <LoadingSpinner label="Connecting to Agentforce…" />
        ) : (
          <>
            <p className="max-w-sm text-sm text-slate-600 dark:text-slate-300">
              Your Employee Agent is ready. Click below to start a conversation, or
              use the chat launcher in the bottom-right of the screen.
            </p>
            <button
              type="button"
              onClick={open}
              className="btn-primary"
              data-agentforce-mode="inline"
              id={HOST_IDS.inline}
            >
              Open chat
            </button>
          </>
        )}
      </div>
    </section>
  );
};

export default AgentforceChat;
