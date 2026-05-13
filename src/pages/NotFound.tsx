import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="card flex flex-col items-center gap-4 p-12 text-center">
    <span className="text-5xl">404</span>
    <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Page not found</h1>
    <p className="max-w-md text-sm text-slate-600 dark:text-slate-300">
      The page you were looking for doesn&apos;t exist. Try the dashboard or ask the Employee Agent.
    </p>
    <div className="flex gap-2">
      <Link to="/" className="btn-primary">
        Back to dashboard
      </Link>
      <Link to="/agent" className="btn-secondary">
        Ask the agent
      </Link>
    </div>
  </div>
);

export default NotFound;
