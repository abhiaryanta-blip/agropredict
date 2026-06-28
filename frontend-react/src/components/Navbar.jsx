import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/* ─── SVG Icons ─── */
const Icon = {
  Dashboard: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
      <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
    </svg>
  ),
  Flask:    () => <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 3h6m-6 0v6l-5.5 11a1 1 0 0 0 .9 1.45h15.2a1 1 0 0 0 .9-1.45L15 9V3"/></svg>,
  Clock:    () => <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Users:    () => <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Leaf:     () => <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>,
  Database: () => <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>,
  LogOut:   () => <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  Menu:     () => <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
  X:        () => <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
};

const Navbar = ({ toast }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.info('Anda telah keluar.');
    navigate('/login');
    setMenuOpen(false);
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', Icon: Icon.Dashboard },
    { to: '/prediksi',  label: 'Prediksi',  Icon: Icon.Flask },
    { to: '/riwayat',   label: 'Riwayat',   Icon: Icon.Clock },
    ...(isAdmin ? [
      { to: '/users',   label: 'Pengguna',  Icon: Icon.Users },
      { to: '/cluster', label: 'Cluster',   Icon: Icon.Leaf  },
      { to: '/dataset', label: 'Dataset',   Icon: Icon.Database },
    ] : []),
  ];

  const linkBase   = 'flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200';
  const linkActive = 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20';
  const linkIdle   = 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.06] border border-transparent';

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${
      scrolled
        ? 'bg-base-900/80 backdrop-blur-xl border-b border-white/[0.07] shadow-xl shadow-black/30'
        : 'bg-transparent backdrop-blur-sm border-b border-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">

          {/* ── Logo ── */}
          <NavLink to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-glow-sm group-hover:shadow-glow transition-shadow duration-300 shrink-0">
              <span className="text-base leading-none">🌱</span>
            </div>
            <span className="font-extrabold text-[15px] tracking-tight hidden sm:block">
              <span className="text-white">Smart</span>
              <span className="text-emerald-400">Farming</span>
            </span>
          </NavLink>

          {/* ── Desktop nav links ── */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map(({ to, label, Icon: NavIcon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkIdle}`}
              >
                <NavIcon />
                {label}
              </NavLink>
            ))}
          </div>

          {/* ── Desktop right: user + logout ── */}
          <div className="hidden md:flex items-center gap-2">
            <div className="flex items-center gap-2 bg-white/[0.05] border border-white/[0.08] rounded-xl px-3 py-1.5">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center text-[11px] font-extrabold text-white shrink-0">
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <span className="text-slate-300 text-sm font-semibold max-w-[120px] truncate">{user?.name}</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${
                isAdmin
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20'
                  : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
              }`}>
                {isAdmin ? 'ADMIN' : 'PETANI'}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-slate-400 hover:text-rose-400 text-sm font-medium px-3 py-2 rounded-lg border border-transparent hover:border-rose-500/20 hover:bg-rose-500/10 transition-all duration-200"
            >
              <Icon.LogOut />
              Keluar
            </button>
          </div>

          {/* ── Mobile hamburger ── */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/[0.06] border border-transparent transition-all duration-200"
            aria-label="Toggle menu"
          >
            {menuOpen ? <Icon.X /> : <Icon.Menu />}
          </button>
        </div>
      </div>

      {/* ── Mobile dropdown ── */}
      {menuOpen && (
        <div className="md:hidden border-t border-white/[0.06] bg-base-900/90 backdrop-blur-xl animate-fade-in">
          <div className="px-4 pt-3 pb-4 space-y-1">
            {navItems.map(({ to, label, Icon: NavIcon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive ? linkActive : linkIdle
                  }`
                }
              >
                <NavIcon />
                {label}
              </NavLink>
            ))}

            <div className="glow-line my-3" />

            {/* Mobile user info + logout */}
            <div className="flex items-center justify-between px-3 py-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center text-sm font-extrabold text-white shrink-0">
                  {user?.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="text-slate-200 text-sm font-semibold">{user?.name}</p>
                  <p className={`text-xs font-bold ${isAdmin ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {isAdmin ? '👑 Admin' : '🌾 Petani'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-rose-400 text-sm font-semibold px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 transition-all duration-200 hover:bg-rose-500/20"
              >
                <Icon.LogOut />
                Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
