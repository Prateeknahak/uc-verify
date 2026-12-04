import { useEffect } from 'react';
import { Navigate, NavLink, useLocation, useOutlet } from 'react-router-dom';
import { BellRing, ClipboardList, House, UserRound } from 'lucide-react';
import { cx } from './ui';
import { useStore } from '../store/useStore';

const TABS = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/bookings', label: 'Bookings', icon: ClipboardList },
  { to: '/reminders', label: 'Reminders', icon: BellRing },
  { to: '/account', label: 'Account', icon: UserRound },
];

const TAB_PATHS = new Set(['/', '/bookings', '/reminders', '/account']);
const AUTH_PATHS = new Set(['/welcome', '/signup', '/otp']);

/** Permanent footer label, on every screen. Bottom nav and sticky CTAs sit just above it. */
export function PrototypeLabel() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] mx-auto max-w-[430px] border-t border-line bg-[#F6F6F6] px-3 pt-1 pb-[calc(4px+env(safe-area-inset-bottom))] text-center text-[11px] font-medium leading-[14px] text-[#5C5C5C]">
      Concept prototype · Not affiliated with Urban Company
    </div>
  );
}

function BottomNav() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-[calc(22px+env(safe-area-inset-bottom))] z-30 mx-auto max-w-[430px] border-t border-line bg-white"
    >
      <ul className="grid grid-cols-4">
        {TABS.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cx('tap flex min-h-[60px] flex-col items-center justify-center gap-1 text-[12px] font-medium transition-colors', isActive ? 'text-ink' : 'text-[#666666]')
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={22} strokeWidth={isActive ? 2.2 : 1.8} className={isActive ? 'text-brand' : undefined} />
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function AppShell() {
  const location = useLocation();
  const outlet = useOutlet();
  const session = useStore((s) => s.session);
  const path = location.pathname;
  const showNav = TAB_PATHS.has(path);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // First open (no session yet): show the welcome screen before anything else.
  // Keyed by location so the redirect fires again if the location changes while it is mounted (else: blank page).
  if (!session && !AUTH_PATHS.has(path)) return <Navigate key={location.key} to="/welcome" replace />;
  // Already in: skip the welcome screen, and skip sign-up/OTP once logged in.
  if (session && (path === '/welcome' || (session.kind === 'user' && AUTH_PATHS.has(path)))) return <Navigate key={location.key} to="/" replace />;

  return (
    <div className="min-h-dvh bg-[#EDEDED]">
      <div className="relative mx-auto min-h-dvh max-w-[430px] bg-white [overflow-x:clip] shadow-[0_0_0_1px_rgba(0,0,0,0.03)]">
        <main key={location.pathname} className={cx('animate-pageIn', showNav ? 'pb-[96px]' : 'pb-6')}>
          {outlet}
        </main>
        {showNav && <BottomNav />}
        <PrototypeLabel />
      </div>
    </div>
  );
}
