interface Article {
  title: string;
  category: string;
  summary: string;
}

const articles: Article[] = [
  {
    title: 'Requesting time off',
    category: 'HR',
    summary: 'How to submit, track, and amend a PTO request through Workday.',
  },
  {
    title: 'Setting up your VPN',
    category: 'IT',
    summary: 'Installation, MFA enrollment, and troubleshooting steps for the corporate VPN.',
  },
  {
    title: 'Onboarding day one',
    category: 'People Ops',
    summary: 'Your first-day checklist — accounts, badges, equipment, and intro meetings.',
  },
  {
    title: 'Expense reimbursement policy',
    category: 'Finance',
    summary: 'Limits, eligible categories, approval routing, and processing timelines.',
  },
];

const Knowledge = () => (
  <div className="flex flex-col gap-6">
    <header>
      <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Knowledge base</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Curated articles the Employee Agent uses as grounded sources. Searching here usually beats opening a ticket.
      </p>
    </header>

    <div className="grid gap-4 sm:grid-cols-2">
      {articles.map((article) => (
        <article key={article.title} className="card p-5">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-300">
            {article.category}
          </span>
          <h2 className="mt-1 text-base font-semibold text-slate-900 dark:text-white">
            {article.title}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{article.summary}</p>
        </article>
      ))}
    </div>
  </div>
);

export default Knowledge;
