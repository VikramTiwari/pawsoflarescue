import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, Heart, User } from 'lucide-react';
import { NAV_ITEMS } from '../data/siteData';
import { useCrm } from '../crm/store';
import { prefetchRoute } from '../lib/routePrefetch';
import { ArrowCircleIcon } from './Icons';

export function Header() {
  const { pathname } = useLocation();
  const { authUser } = useCrm();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    }
    function handleClickOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    }
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header
      ref={navRef}
      className={`w-full bg-white border-b border-[#d9d9d9] sticky top-0 z-40 transition-shadow ${
        scrolled ? 'shadow-md' : ''
      }`}
    >
      {/* Top Row: Logo + Action Pills */}
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-3 pb-2 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5a2d54] rounded"
          aria-label="Paws of L.A. Rescue Home"
        >
          <img
            src="/images/logo.webp"
            alt="Paws of L.A. Rescue"
            width={600}
            height={600}
            decoding="async"
            className="h-[62px] w-auto object-contain"
          />
        </Link>

        {/* Right CTA Pills (Desktop) */}
        <div className="hidden md:flex items-center gap-2.5">
          <Link
            to="/stay"
            onMouseEnter={() => prefetchRoute('/stay')}
            onFocus={() => prefetchRoute('/stay')}
            className="inline-flex items-center justify-center gap-2 bg-[#bbe8eb] hover:bg-[#9ddadf] text-[#1a1a1a] font-display font-semibold text-[13px] tracking-[0.02em] px-5 py-2 rounded-full transition-colors whitespace-nowrap"
          >
            <span>S.T.A.Y. Program</span>
            <ArrowCircleIcon className="w-[16px] h-[16px]" />
          </Link>
          <Link
            to="/adoptabledogs"
            onMouseEnter={() => prefetchRoute('/adoptabledogs')}
            onFocus={() => prefetchRoute('/adoptabledogs')}
            className="inline-flex items-center justify-center gap-2 bg-[#ffcd9b] hover:bg-[#f7b97c] text-[#1a1a1a] font-display font-semibold text-[13px] tracking-[0.02em] px-5 py-2 rounded-full transition-colors whitespace-nowrap"
          >
            <span>ADOPT A DOG</span>
            <ArrowCircleIcon className="w-[16px] h-[16px]" />
          </Link>
          <Link
            to="/donate"
            onMouseEnter={() => prefetchRoute('/donate')}
            onFocus={() => prefetchRoute('/donate')}
            className="inline-flex items-center justify-center gap-1.5 bg-[#5a2d54] hover:bg-[#452040] text-white font-display font-semibold text-[13px] tracking-[0.02em] px-5 py-2 rounded-full transition-colors whitespace-nowrap"
          >
            <Heart className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Donate</span>
          </Link>
          <Link
            to={authUser ? '/portal' : '/login'}
            onMouseEnter={() => prefetchRoute(authUser ? '/portal' : '/login')}
            onFocus={() => prefetchRoute(authUser ? '/portal' : '/login')}
            className="inline-flex items-center justify-center gap-1.5 border border-[#5a2d54]/30 hover:border-[#5a2d54] text-[#5a2d54] font-display font-semibold text-[12.5px] px-3.5 py-2 rounded-full transition-colors whitespace-nowrap"
          >
            <User className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{authUser ? 'Portal' : 'Sign In'}</span>
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-[#1a1a1a] hover:bg-[#f5f0f4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5a2d54]"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Bottom Row: Desktop Main Navigation */}
      <nav
        aria-label="Primary navigation"
        className="hidden md:block w-full bg-white"
      >
        <ul className="max-w-[1160px] mx-auto px-6 flex items-center justify-center gap-12 lg:gap-20 h-[44px]">
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.to ||
              (item.children?.some((c) => !c.external && pathname.startsWith(c.to)) ?? false);
            const isOpen = openDropdown === item.label;

            return (
              <li
                key={item.label}
                className="relative h-full flex items-center"
                onMouseEnter={() => {
                  setOpenDropdown(item.label);
                  prefetchRoute(item.to);
                }}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <Link
                  to={item.to}
                  aria-haspopup={item.children ? 'true' : undefined}
                  aria-expanded={item.children ? isOpen : undefined}
                  onFocus={() => {
                    setOpenDropdown(item.label);
                    prefetchRoute(item.to);
                  }}
                  className={`inline-flex items-center gap-1 font-display font-semibold text-[15px] tracking-[0.06em] uppercase px-2 py-1 transition-colors whitespace-nowrap ${
                    isActive ? 'text-[#5a2d54]' : 'text-[#1a1a1a] hover:text-[#5a2d54]'
                  }`}
                >
                  {item.label}
                  {item.children && (
                    <ChevronDown
                      aria-hidden="true"
                      className={`w-3.5 h-3.5 text-[#5a2d54]/70 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  )}
                </Link>

                {item.children && isOpen && (
                  <div
                    role="menu"
                    aria-label={`${item.label} submenu`}
                    className="absolute left-1/2 -translate-x-1/2 top-full min-w-[220px] bg-white shadow-lg border border-[#e5e5e5] rounded-b-md py-2 z-50"
                  >
                    {item.children.map((child) =>
                      child.external ? (
                        <a
                          key={child.label}
                          href={child.to}
                          target="_blank"
                          rel="noopener noreferrer"
                          role="menuitem"
                          className="block px-5 py-2.5 text-[13px] font-display font-medium tracking-[0.04em] text-[#333333] hover:bg-[#f8f4ee] hover:text-[#5a2d54] whitespace-nowrap transition-colors"
                        >
                          {child.label}
                        </a>
                      ) : (
                        <Link
                          key={child.label}
                          to={child.to}
                          role="menuitem"
                          onMouseEnter={() => prefetchRoute(child.to)}
                          onFocus={() => prefetchRoute(child.to)}
                          onClick={() => setOpenDropdown(null)}
                          className={`block px-5 py-2.5 text-[13px] font-display font-medium tracking-[0.04em] hover:bg-[#f8f4ee] hover:text-[#5a2d54] whitespace-nowrap transition-colors ${
                            pathname === child.to ? 'text-[#5a2d54] bg-[#f8f4ee]/60' : 'text-[#333333]'
                          }`}
                        >
                          {child.label}
                        </Link>
                      )
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="md:hidden bg-white border-t border-[#e5e5e5] shadow-lg"
          data-testid="mobile-nav-drawer"
        >
          <div className="px-5 pt-4 pb-2 flex flex-col gap-2.5">
            <Link
              to="/stay"
              className="inline-flex items-center justify-center gap-2 bg-[#bbe8eb] text-[#1a1a1a] font-display font-semibold text-[14px] px-5 py-2.5 rounded-full"
            >
              <span>S.T.A.Y. Program</span>
              <ArrowCircleIcon className="w-[17px] h-[17px]" />
            </Link>
            <Link
              to="/adoptabledogs"
              className="inline-flex items-center justify-center gap-2 bg-[#ffcd9b] text-[#1a1a1a] font-display font-semibold text-[14px] px-5 py-2.5 rounded-full"
            >
              <span>ADOPT A DOG</span>
              <ArrowCircleIcon className="w-[17px] h-[17px]" />
            </Link>
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/donate"
                className="inline-flex items-center justify-center gap-1.5 bg-[#5a2d54] text-white font-display font-semibold text-[14px] px-4 py-2.5 rounded-full"
              >
                <Heart className="w-4 h-4" aria-hidden="true" />
                <span>Donate</span>
              </Link>
              <Link
                to={authUser ? '/portal' : '/login'}
                className="inline-flex items-center justify-center gap-1.5 border border-[#5a2d54] text-[#5a2d54] font-display font-semibold text-[14px] px-4 py-2.5 rounded-full"
              >
                <User className="w-4 h-4" aria-hidden="true" />
                <span>{authUser ? 'Portal' : 'Sign In'}</span>
              </Link>
            </div>
          </div>
          <nav aria-label="Mobile navigation" className="px-5 py-3 divide-y divide-[#eee]">
            {NAV_ITEMS.map((item) => {
              const expanded = mobileExpanded === item.label;
              return (
                <div key={item.label} className="py-2">
                  <div className="flex items-center justify-between">
                    <Link
                      to={item.to}
                      className="font-display font-semibold text-[15px] tracking-[0.06em] text-[#1a1a1a] py-1.5"
                    >
                      {item.label}
                    </Link>
                    {item.children && (
                      <button
                        type="button"
                        aria-label={`Toggle ${item.label} submenu`}
                        aria-expanded={expanded}
                        onClick={() => setMobileExpanded(expanded ? null : item.label)}
                        className="p-2 text-[#5a2d54]"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
                        />
                      </button>
                    )}
                  </div>
                  {item.children && expanded && (
                    <div className="pl-4 pb-1 flex flex-col gap-1">
                      {item.children.map((child) =>
                        child.external ? (
                          <a
                            key={child.label}
                            href={child.to}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[14px] text-[#555555] py-1.5 hover:text-[#5a2d54]"
                          >
                            {child.label}
                          </a>
                        ) : (
                          <Link
                            key={child.label}
                            to={child.to}
                            className="text-[14px] text-[#555555] py-1.5 hover:text-[#5a2d54]"
                          >
                            {child.label}
                          </Link>
                        )
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
