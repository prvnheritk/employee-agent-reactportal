interface LoadingSpinnerProps {
  label?: string;
  className?: string;
}

const LoadingSpinner = ({ label = 'Loading…', className = '' }: LoadingSpinnerProps) => (
  <div className={`flex flex-col items-center justify-center gap-3 py-12 ${className}`}>
    <span className="block h-8 w-8 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
    <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
  </div>
);

export default LoadingSpinner;
