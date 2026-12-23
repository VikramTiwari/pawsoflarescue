import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Dog,
  Users,
  ClipboardList,
  HeartHandshake,
  Receipt,
  CheckSquare,
  Inbox,
  ListChecks,
  MessageSquare,
  Shield,
  Settings,
  ExternalLink,
  LogOut,
  Menu,
  Search,
  X,
} from 'lucide-react';
import { isStaffRole, USER_ROLE_LABELS } from '../portal/types';
import { CrmCommandSearch } from './CrmCommandSearch';
import { CrmLoginPage } from './CrmLoginPage';
import { useCrm } from './store';

export function CrmLayout() {
  const { state, authUser, authChecked, logout } = useCrm();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#f8f4ee] flex items-center justify-center text-[#5a2d54] font-display text-[15px]">
        Loading Staff CRM...
      </div>
    );
  }

  if (!authUser) {
    return <CrmLoginPage />;
  }

  if (!isStaffRole(authUser.role)) {
    return (
      <div className="min-h-screen bg-[#f8f4ee] flex items-center justify-center px-5">
        <div className="max-w-[440px] w-full bg-white rounded-[16px] p-8 border border-[#e5dfd7] shadow-md text-center space-y-4">
          <Shield className="w-10 h-10 text-[#5a2d54] mx-auto" />
          <h1 className="font-display font-bold text-[24px] text-[#5a2d54]">
            Staff Access Required
          </h1>
          <p className="text-[14px] text-[#555555]">
            You are signed in as <strong>{authUser.name}</strong> ({USER_ROLE_LABELS[authUser.role]}
            ). Use the Member Portal for your workflows, shifts, applications, and gifts.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link to="/portal" className="btn-plum text-[13.5px] px-5 py-2.5">
              Go to Member Portal
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="px-5 py-2.5 rounded-full border border-[#5a2d54] text-[#5a2d54] text-[13.5px] font-display font-semibold cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const openApps = state.applications.filter(
    (a) => a.status !== 'Approved' && a.status !== 'Declined'
  ).length;
  const openTasks = state.tasks.filter((t) => t.status !== 'Done').length;
  const openInbox = state.messages.filter((m) => m.status === 'Open').length;

  const navItems = [
    { to: '/crm', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/crm/dogs', label: 'Rescue Dogs', icon: Dog, badge: state.dogs.filter((d) => d.stage !== 'Adopted').length },
    { to: '/crm/contacts', label: 'Contacts', icon: Users, badge: state.contacts.length },
    { to: '/crm/applications', label: 'Applications', icon: ClipboardList, badge: openApps },
    { to: '/crm/donations', label: 'Donations', icon: HeartHandshake },
    { to: '/crm/expenses', label: 'Expenses', icon: Receipt },
    { to: '/crm/tasks', label: 'Tasks', icon: CheckSquare, badge: openTasks },
    { to: '/crm/workflows', label: 'Workflows', icon: ListChecks },
    { to: '/crm/chat', label: 'Team Chat', icon: MessageSquare },
    { to: '/crm/inbox', label: 'Inbox & Gizmo', icon: Inbox, badge: openInbox },
    ...(authUser.role === 'admin'
      ? [{ to: '/crm/team', label: 'Team & Accounts', icon: Shield }]
      : []),
    { to: '/crm/settings', label: 'Data & Backup', icon: Settings },
  ];

  const renderLinks = (onNavigate?: () => void) => (
    <nav aria-label="CRM navigation" className="flex-1 px-3 py-4 space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center justify-between px-3.5 py-2.5 rounded-[8px] text-[14px] font-display font-medium transition-colors ${
                isActive
                  ? 'bg-white text-[#5a2d54] font-semibold'
                  : 'text-white/90 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <span className="inline-flex items-center gap-2.5">
              <Icon className="w-4 h-4 shrink-0" />
              {item.label}
            </span>
            {typeof item.badge === 'number' && item.badge > 0 && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#ffcd9b] text-[#1a1a1a]">
                {item.badge}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#f8f4ee] text-[#1a1a1a]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[250px] shrink-0 bg-[#5a2d54] text-white flex-col sticky top-0 h-screen">
        <div className="px-5 py-5 border-b border-white/15">
          <p className="font-display font-bold text-[19px] tracking-[0.03em] leading-tight">
            Paws of L.A.
          </p>
          <p className="text-[12px] text-[#bbe8eb] font-display tracking-[0.08em] uppercase mt-0.5">
            Rescue CRM
          </p>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="mt-3 w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-[7px] bg-white/10 hover:bg-white/20 text-[12px] text-white/90 font-display cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5" />
              Quick Search
            </span>
            <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-white/15">⌘K</kbd>
          </button>
        </div>
        {renderLinks()}
        <div className="p-4 border-t border-white/15 space-y-2">
          <p className="text-[11px] text-[#bbe8eb] truncate px-1" title={authUser.email}>
            {authUser.email}
          </p>
          <button
            type="button"
            onClick={() => void logout()}
            className="flex items-center justify-center gap-2 w-full bg-white/10 hover:bg-white/20 text-white text-[13px] font-display font-medium py-2 rounded-[8px] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
          <Link
            to="/"
            className="flex items-center justify-center gap-2 w-full bg-white/10 hover:bg-white/20 text-white text-[13px] font-display font-medium py-2 rounded-[8px] transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            View Public Website
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-[260px] bg-[#5a2d54] text-white flex flex-col h-full shadow-2xl">
            <div className="px-5 py-4 border-b border-white/15 flex items-center justify-between">
              <div>
                <p className="font-display font-bold text-[18px]">Paws of L.A. CRM</p>
              </div>
              <button
                type="button"
                aria-label="Close CRM menu"
                onClick={() => setSidebarOpen(false)}
                className="p-1 text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderLinks(() => setSidebarOpen(false))}
            <div className="p-4 border-t border-white/15 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  void logout();
                }}
                className="flex items-center justify-center gap-2 w-full bg-white/10 text-white text-[13px] font-display py-2 rounded-[8px] cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center justify-center gap-2 w-full bg-white/10 text-white text-[13px] font-display py-2 rounded-[8px]"
              >
                <ExternalLink className="w-4 h-4" />
                View Public Website
              </Link>
            </div>
          </div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden bg-[#5a2d54] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <button
            type="button"
            aria-label="Open CRM menu"
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 rounded hover:bg-white/10 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-[16px]">Paws of L.A. CRM</span>
          <Link to="/" className="text-[12px] text-[#bbe8eb] underline">
            Site
          </Link>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-[1280px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
      <CrmCommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
