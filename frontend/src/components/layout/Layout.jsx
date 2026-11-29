import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { CalendarDays, FolderHeart, LayoutGrid, LogOut, Pill, ShieldCheck, UserRound, Video } from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';
import { getProfile } from '../../api/patientApi';
import Avatar from '../ui/Avatar';
import Logo from './Logo';

const NAV = [
  {
    group: 'Care',
    links: [
      { to: '/dashboard', label: 'Overview', short: 'Home', icon: LayoutGrid },
      { to: '/appointments', label: 'Appointments', short: 'Visits', icon: CalendarDays },
      { to: '/consultation', label: 'Video consultation', short: 'Video', icon: Video },
    ],
  },
  {
    group: 'My records',
    links: [
      { to: '/medical-record', label: 'Medical record', short: 'Record', icon: FolderHeart },
      { to: '/prescriptions', label: 'Prescriptions', short: 'Scripts', icon: Pill },
      { to: '/profile', label: 'My profile', short: 'Profile', icon: UserRound },
    ],
  },
];

const MOBILE = [NAV[0].links[0], NAV[0].links[1], NAV[0].links[2], NAV[1].links[0], NAV[1].links[1]];

function SideLink({ to, label, icon: Icon }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition-colors ${
          isActive ? 'bg-brand-50 font-semibold text-brand-700' : 'text-ink-soft hover:bg-mist hover:text-ink'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && <span className="absolute top-2 bottom-2 -left-4 w-1 rounded-r-full bg-brand-600" aria-hidden="true" />}
          <Icon className={`size-[18px] ${isActive ? 'text-brand-600' : 'text-ink-faint group-hover:text-ink-soft'}`} strokeWidth={1.9} aria-hidden="true" />
          {label}
        </>
      )}
    </NavLink>
  );
}

export default function Layout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    getProfile().then(setProfile).catch(() => {});
  }, []);

  const fullName = profile ? `${profile.firstName} ${profile.lastName}`.trim() : '';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[264px_1fr]">
      {/* ---------- Sidebar (desktop) ---------- */}
      <div className="hidden border-r border-line bg-white lg:block">
      <aside className="sticky top-0 flex h-svh flex-col px-4 pt-7 pb-5">
        <Link to="/dashboard" className="px-3">
          <Logo />
        </Link>

        <nav className="mt-10 flex-1 space-y-7" aria-label="Main navigation">
          {NAV.map(({ group, links }) => (
            <div key={group}>
              <p className="mb-2 px-3 text-[13px] font-medium text-ink-faint">{group}</p>
              <div className="space-y-0.5">
                {links.map((l) => (
                  <SideLink key={l.to} {...l} />
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="rounded-2xl bg-mist p-4">
          <ShieldCheck className="size-5 text-brand-600" aria-hidden="true" />
          <p className="mt-2 text-sm font-semibold text-ink">Medical confidentiality</p>
          <p className="mt-0.5 text-[13px] leading-snug text-ink-soft">
            Only you and your doctors can see your record.
          </p>
        </div>
      </aside>
      </div>

      <div className="flex min-w-0 flex-col">
        {/* ---------- Top bar ---------- */}
        <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
            <Link to="/dashboard" className="lg:hidden">
              <Logo />
            </Link>
            <p className="hidden text-sm text-ink-faint lg:block">Patient portal</p>

            <div className="flex items-center gap-1">
              <Link
                to="/profile"
                className={`flex items-center gap-3 rounded-full py-1 pr-1 pl-1 transition-colors hover:bg-mist sm:pr-4 ${location.pathname === '/profile' ? 'bg-mist' : ''}`}
              >
                <Avatar name={fullName || 'Patient'} size="sm" />
                <span className="hidden text-left leading-tight sm:block">
                  <span className="block text-sm font-semibold text-ink">{fullName || 'Patient'}</span>
                  <span className="block text-[13px] text-ink-faint">{profile?.email || 'Patient'}</span>
                </span>
              </Link>
              <span className="mx-1 hidden h-6 w-px bg-line sm:block" aria-hidden="true" />
              <button
                type="button"
                onClick={handleLogout}
                className="flex h-9 items-center gap-2 rounded-full px-3 text-sm font-medium text-ink-soft transition-colors hover:bg-mist hover:text-ink"
              >
                <LogOut className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Log out</span>
              </button>
            </div>
          </div>
        </header>

        {/* ---------- Page ---------- */}
        <main className="flex-1 px-4 pt-7 pb-28 sm:px-6 lg:px-10 lg:pt-10 lg:pb-14">
          <div key={location.pathname} className="mx-auto w-full max-w-[1100px] animate-enter">
            <Outlet context={{ profile, setProfile }} />
          </div>
        </main>
      </div>

      {/* ---------- Tab bar (phone) ---------- */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
        aria-label="Main navigation"
      >
        {MOBILE.map(({ to, short, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 pt-2.5 pb-2 text-[11px] font-medium ${isActive ? 'text-brand-700' : 'text-ink-faint'}`
            }
          >
            {({ isActive }) => (
              <>
                <span className={`grid h-7 w-12 place-items-center rounded-full ${isActive ? 'bg-brand-50' : ''}`}>
                  <Icon className="size-[19px]" strokeWidth={isActive ? 2.2 : 1.9} aria-hidden="true" />
                </span>
                {short}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
