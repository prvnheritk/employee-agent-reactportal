import AgentforceChat from './AgentforceChat';
import ChatErrorBoundary from './ChatErrorBoundary';
import type { AgentforceUser } from '@/types/accSdk';

interface InlineChatProps {
  user?: AgentforceUser;
  heading?: string;
  className?: string;
}

/**
 * Inline Agentforce chat — renders the conversation inside the page flow.
 * Use this on dedicated agent pages or split-screen layouts.
 */
const InlineChat = ({ user, heading = 'Employee Agent', className }: InlineChatProps) => (
  <ChatErrorBoundary>
    <AgentforceChat mode="inline" user={user} heading={heading} containerClassName={className} />
  </ChatErrorBoundary>
);

export default InlineChat;
