import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Calendar,
  ExternalLink,
  Home,
  ListChecks,
  LogOut,
  Menu,
  MessageSquare,
  Shield,
  X,
} from 'lucide-react';
import { useCrm } from '../crm/store';
import { LoginPage } from './LoginPage';
import { isStaffRole, USER_ROLE_LABELS } from './types';

export function PortalLayout() {
  const { authUser, authChecked, logout } = useCrm();
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#f8f4ee] flex items-center justify-center text-[#5a2d54] font-display text-[15px]">
        Loading Member Portal…
      </div>
    );
  }

  if (!authUser) {
    return (
      <LoginPage
        heading="Paws of L.A. Member Portal"
        subtitle="Sign in or create an account to track adoptions, shifts, donations, and guided workflows."
      />
    );
  }

  const navItems = [
    { to: '/portal', label: 'My Hub', icon: Home, end: true },
    { to: '/portal/workflows', label: 'Guided Workflows', icon: ListChecks },
    { to: '/portal/chat', label: 'Team Chat', icon: MessageSquare },
    { to: '/volunteercalendar', label: 'Volunteer Calendar', icon: Calendar },
  ];

  const renderLinks = (onNavigate?: () => void) => (
    <nav aria-label="Portal navigation" className="flex-1 px-3 py-4 space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3.5 py-2.5 rounded-[8px] text-[14px] font-display font-medium transition-colors ${
                isActive
                  ? 'bg-white text-[#5a2d54] font-semibold'
                  : 'text-white/90 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            {item.label}
          </NavLink>
        );
      })}
      {isStaffRole(authUser.role) && (
        <Link
          to="/crm"
          onClick={onNavigate}
          className="mt-4 flex items-center gap-2.5 px-3.5 py-2.5 rounded-[8px] text-[14px] font-display font-semibold bg-[#bbe8eb] text-[#1a1a1a] hover:bg-[#9ddadf]"
        >
          <Shield className="w-4 h-4 shrink-0" />
          Open Staff CRM
        </Link>
      )}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#f8f4ee] text-[#1a1a1a]">
      <aside className="hidden lg:flex w-[250px] shrink-0 bg-[#5a2d54] text-white flex-col sticky top-0 h-screen">
        <div className="px-5 py-5 border-b border-white/15">
          <p className="font-display font-bold text-[19px] leading-tight">Paws of L.A.</p>
          <p className="text-[12px] text-[#bbe8eb] font-display tracking-[0.08em] uppercase mt-0.5">
            {USER_ROLE_LABELS[authUser.role]}
          </p>
        </div>
        {renderLinks()}
        <div className="p-4 border-t border-white/15 space-y-2">
          <p className="text-[12px] text-white font-semibold truncate px-1">{authUser.name}</p>
          <p className="text-[12px] text-[#bbe8eb] truncate px-1">{authUser.email}</p>
          <button
            type="button"
            onClick={() => void logout()}
            className="flex items-center justify-center gap-2 w-full bg-white/10 hover:bg-white/20 text-white text-[13px] font-display font-medium py-2 rounded-[8px] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
          <Link
            to="/"
            className="flex items-center justify-center gap-2 w-full bg-white/10 hover:bg-white/20 text-white text-[13px] font-display font-medium py-2 rounded-[8px]"
          >
            <ExternalLink className="w-4 h-4" />
            Public Website
          </Link>
        </div>
      </aside>

      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-[260px] bg-[#5a2d54] text-white flex flex-col h-full shadow-2xl">
            <div className="px-5 py-4 border-b border-white/15 flex items-center justify-between">
              <p className="font-display font-bold text-[18px]">Member Portal</p>
              <button
                type="button"
                aria-label="Close portal menu"
                onClick={() => setDrawerOpen(false)}
                className="p-1 text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderLinks(() => setDrawerOpen(false))}
            <div className="p-4 border-t border-white/15 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  void logout();
                }}
                className="flex items-center justify-center gap-2 w-full bg-white/10 text-white text-[13px] font-display py-2 rounded-[8px] cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden bg-[#5a2d54] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <button
            type="button"
            aria-label="Open portal menu"
            onClick={() => setDrawerOpen(true)}
            className="p-1.5 rounded hover:bg-white/10 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-[16px]">Member Portal</span>
          <Link to="/" className="text-[12px] text-[#bbe8eb] underline">
            Site
          </Link>
        </header>
        <main className="flex-1 p-5 sm:p-8 max-w-[1180px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
