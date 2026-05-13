import { Component, type ErrorInfo, type ReactNode } from 'react';
import ErrorMessage from '@/components/common/ErrorMessage';

interface Props {
  children: ReactNode;
  onReset?: () => void;
}

interface State {
  error: Error | null;
}

/**
 * Boundary scoped to Agentforce chat components. The ACC SDK manipulates the
 * DOM directly inside its container, so we want a stable error wall that does
 * not blow up the whole portal if the SDK crashes during render.
 */
export default class ChatErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Agentforce] chat boundary caught error:', error, info);
  }

  reset = () => {
    this.setState({ error: null });
    this.props.onReset?.();
  };

  render() {
    if (this.state.error) {
      return (
        <ErrorMessage
          title="The chat experience hit an error"
          description={this.state.error.message}
          hint="Reloading the chat usually fixes transient SDK errors."
          onRetry={this.reset}
        />
      );
    }
    return this.props.children;
  }
}
