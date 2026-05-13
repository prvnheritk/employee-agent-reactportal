import AgentforceChat from './AgentforceChat';
import ChatErrorBoundary from './ChatErrorBoundary';
import type { AgentforceUser } from '@/types/accSdk';

interface FloatingChatProps {
  user?: AgentforceUser;
}

/**
 * Floating Agentforce launcher — the SDK injects its own bottom-right button
 * and overlay, so this component renders nothing visible. It only owns the
 * lifecycle (mount/unmount) of the client instance.
 */
const FloatingChat = ({ user }: FloatingChatProps) => (
  <ChatErrorBoundary>
    <AgentforceChat mode="floating" user={user} />
  </ChatErrorBoundary>
);

export default FloatingChat;
