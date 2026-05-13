interface ErrorMessageProps {
  title?: string;
  description?: string;
  hint?: string;
  onRetry?: () => void;
  missingConfig?: string[];
}

const ErrorMessage = ({
  title = 'Something went wrong',
  description,
  hint,
  onRetry,
  missingConfig,
}: ErrorMessageProps) => (
  <div className="card p-6">
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100 text-lg text-red-600 dark:bg-red-900/40 dark:text-red-300">
        !
      </span>
      <div className="flex-1">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
        {description ? (
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{description}</p>
        ) : null}

        {missingConfig && missingConfig.length > 0 ? (
          <div className="mt-3 rounded-md bg-slate-50 p-3 text-xs dark:bg-surface-dark">
            <p className="font-medium text-slate-700 dark:text-slate-200">Missing environment variables:</p>
            <ul className="mt-1 list-inside list-disc text-slate-600 dark:text-slate-300">
              {missingConfig.map((key) => (
                <li key={key}>
                  <code>{key}</code>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {hint ? <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{hint}</p> : null}

        {onRetry ? (
          <button type="button" className="btn-secondary mt-4" onClick={onRetry}>
            Try again
          </button>
        ) : null}
      </div>
    </div>
  </div>
);

export default ErrorMessage;
