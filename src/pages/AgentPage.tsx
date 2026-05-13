import InlineChat from '@/components/Agent/InlineChat';
import { env } from '@/config/env';

const AgentPage = () => {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
          Employee Agent
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Ask anything about HR, IT, onboarding, or company policy. Answers are grounded by Agentforce in your org's data.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <InlineChat heading={`Conversation · ${env.deploymentName || 'Employee Agent'}`} />

        <aside className="card flex flex-col gap-4 p-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Tips</h2>
            <ul className="mt-2 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>• Ask in plain language — no special syntax needed.</li>
              <li>• Share IDs or links when relevant; the agent can follow them.</li>
              <li>• If an answer feels off, ask for the source.</li>
            </ul>
          </div>

          <div className="border-t border-slate-200 pt-4 dark:border-slate-700">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Session</h2>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Conversations persist across reloads. Use the launcher menu to start a new session.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default AgentPage;
