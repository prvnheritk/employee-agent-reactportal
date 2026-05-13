import { Link } from 'react-router-dom';
import { env } from '@/config/env';
import { useTheme } from '@/context/ThemeContext';

interface HeaderProps {
  onToggleSidebar: () => void;
}

const Header = ({ onToggleSidebar }: HeaderProps) => {
  const { resolvedTheme, toggle } = useTheme();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur dark:border-slate-700/70 dark:bg-surface-dark/80">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-8">
        <button
          type="button"
          aria-label="Toggle navigation"
          className="rounded-md p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-surface-dark-muted lg:hidden"
          onClick={onToggleSidebar}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
          </svg>
        </button>

        <Link to="/" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
            AF
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-semibold text-slate-900 dark:text-white">
              {env.appName}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {env.appTagline}
            </span>
          </div>
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            className="btn-secondary"
            aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {resolvedTheme === 'dark' ? '☀︎ Light' : '☾ Dark'}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
