import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutDashboard, User, LogOut, ShieldCheck } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../contexts/AuthContext';
import { useSiteSettings } from '../contexts/SiteSettingsContext';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/materials', label: 'Study Materials' },
  { to: '/quizzes', label: 'Online Quizzes' },
  { to: '/updates', label: 'Important Updates' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const { settings } = useSiteSettings();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  const dashboardPath = isAdmin ? '/admin/dashboard' : '/dashboard';
  const profilePath = isAdmin ? '/admin/teacher-profile' : '/dashboard?tab=profile';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="focus:outline-none" onClick={() => setMobileOpen(false)}>
          <Logo showTagline tagline={settings.tagline} />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#102D59]/8 text-[#102D59] font-semibold'
                    : 'text-[#64748B] hover:bg-slate-100 hover:text-[#102D59]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Auth / Dashboard actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          {user ? (
            <>
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#102D59] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D4ED8]"
              >
                {isAdmin ? <ShieldCheck className="h-4 w-4 text-[#FFD600]" /> : <LayoutDashboard className="h-4 w-4 text-[#FFD600]" />}
                Dashboard
              </Link>
              <Link
                to={profilePath}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-[#172554] transition hover:bg-slate-50"
              >
                <User className="h-4 w-4 text-[#1D4ED8]" />
                <span className="max-w-[110px] truncate">{user.fullName.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Logout"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-[#64748B] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-[#102D59] transition hover:bg-slate-100"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-xl bg-[#FFD600] px-4 py-2 text-sm font-bold text-[#102D59] shadow-sm transition hover:bg-[#f0c800]"
              >
                Sign Up Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle Menu"
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-[#102D59] lg:hidden"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-[#102D59] text-white font-semibold'
                      : 'text-[#172554] hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
            {user ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#102D59] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <LayoutDashboard className="h-4 w-4 text-[#FFD600]" />
                  Dashboard
                </Link>
                <Link
                  to={profilePath}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#172554]"
                >
                  <User className="h-4 w-4 text-[#1D4ED8]" />
                  Profile ({user.fullName})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-[#102D59]"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-[#FFD600] px-4 py-2.5 text-center text-sm font-bold text-[#102D59]"
                >
                  Sign Up Free
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
