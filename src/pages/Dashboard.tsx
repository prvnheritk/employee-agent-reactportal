import { Link } from 'react-router-dom';
import { env } from '@/config/env';

interface Card {
  title: string;
  description: string;
  to?: string;
  cta?: string;
  badge?: string;
}

const cards: Card[] = [
  {
    title: 'Ask the Employee Agent',
    description:
      'Get answers about HR policies, IT requests, leave balances, and onboarding — powered by Agentforce.',
    to: '/agent',
    cta: 'Open chat →',
    badge: 'Agentforce',
  },
  {
    title: 'Knowledge Base',
    description:
      'Browse curated policies and FAQs. Use this as the source of truth that the agent grounds its answers in.',
    to: '/knowledge',
    cta: 'Browse articles →',
  },
  {
    title: 'Quick links',
    description:
      'Single sign-on launchers for the systems your team uses every day — wire them up via the catalog.',
    cta: 'Coming soon',
  },
];

const Dashboard = () => {
  return (
    <div className="flex flex-col gap-8">
      <section className="card relative overflow-hidden p-6 sm:p-8">
        <div className="absolute inset-y-0 right-0 hidden w-1/2 bg-gradient-to-l from-brand-100 to-transparent sm:block dark:from-brand-900/30" />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-700 dark:bg-brand-900/40 dark:text-brand-200">
            {env.appTagline}
          </span>
          <h1 className="mt-4 text-2xl font-semibold text-slate-900 dark:text-white sm:text-3xl">
            Welcome to the {env.appName}
          </h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
            A single front door for everyday workplace tasks. The Employee Agent answers in plain language and routes the rest.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/agent" className="btn-primary">
              Open the agent
            </Link>
            <Link to="/knowledge" className="btn-secondary">
              Browse knowledge
            </Link>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          What you can do
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <article key={card.title} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {card.title}
                </h3>
                {card.badge ? (
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-700 dark:bg-brand-900/40 dark:text-brand-200">
                    {card.badge}
                  </span>
                ) : null}
              </div>
              <p className="mt-2 flex-1 text-sm text-slate-600 dark:text-slate-300">
                {card.description}
              </p>
              {card.cta ? (
                card.to ? (
                  <Link to={card.to} className="mt-4 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-300">
                    {card.cta}
                  </Link>
                ) : (
                  <span className="mt-4 text-sm font-medium text-slate-400">{card.cta}</span>
                )
              ) : null}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
