import { NavLink } from 'react-router-dom';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

interface NavItem {
  to: string;
  label: string;
  icon: string;
  description: string;
}

const items: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: '⌂', description: 'Overview' },
  { to: '/knowledge', label: 'Knowledge', icon: '◫', description: 'Policies & FAQs' },
  { to: '/agent', label: 'Employee Agent', icon: '✦', description: 'Inline Agentforce chat' },
];

const Sidebar = ({ open, onClose }: SidebarProps) => {
  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 z-20 bg-slate-900/40 transition-opacity lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden="true"
        onClick={onClose}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 border-r border-slate-200 bg-white px-4 py-6 transition-transform lg:static lg:translate-x-0 dark:border-slate-700 dark:bg-surface-dark ${
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <nav className="flex flex-col gap-1">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'nav-link-active' : ''}`
              }
            >
              <span className="text-base">{item.icon}</span>
              <span className="flex flex-col">
                <span>{item.label}</span>
                <span className="text-xs font-normal text-slate-400 dark:text-slate-500">
                  {item.description}
                </span>
              </span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-8 rounded-lg border border-dashed border-slate-300 px-3 py-4 text-xs text-slate-500 dark:border-slate-600 dark:text-slate-400">
          <p className="font-semibold text-slate-700 dark:text-slate-200">
            Need help?
          </p>
          <p className="mt-1 leading-relaxed">
            Use the floating Agentforce launcher or visit the Employee Agent page for the full-screen experience.
          </p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
