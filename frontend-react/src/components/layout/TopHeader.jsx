import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, UserCircle, Menu, LogOut, Sun, Moon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getRouteMeta } from '../../config/routes';

export default function TopHeader({ onMenuClick, toast }) {
  const { user, logout, isAdmin } = useAuth();
  const { theme, toggle } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const meta = getRouteMeta(location.pathname);

  const handleLogout = async () => {
    await logout();
    toast?.info('Anda telah keluar.');
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/riwayat?search=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <header
      className="sticky top-0 z-30 h-14 sf-surface-soft shrink-0"
      style={{
        borderBottom: '1px solid var(--sf-border)',
        boxShadow: '0 1px 8px rgba(99,102,241,0.08)',
        background: 'var(--sf-header-bg)',
      }}
    >
      <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            className="lg:hidden btn-icon"
            onClick={onMenuClick}
            aria-label="Buka menu"
          >
            <Menu className="icon-sm" />
          </button>
          <h2 className="text-sm font-semibold truncate lg:hidden" style={{ color: 'var(--sf-text-primary)' }}>
            {meta.title}
          </h2>
        </div>

        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 icon-sm" strokeWidth={1.75}
              style={{ color: 'var(--sf-text-secondary)' }} />
            <input
              type="search"
              placeholder="Cari prediksi, tanaman..."
              className="sf-input pl-9 py-2 text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </form>

        <div className="flex items-center gap-2 shrink-0">
          {/* Theme toggle */}
          <button
            type="button"
            onClick={toggle}
            className="theme-toggle"
            aria-label={theme === 'dark' ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'}
            title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
          >
            {theme === 'dark'
              ? <Sun className="w-4 h-4" strokeWidth={2} />
              : <Moon className="w-4 h-4" strokeWidth={2} />
            }
          </button>

          <div className="hidden sm:flex items-center gap-2 pl-2" style={{ borderLeft: '1px solid var(--sf-border)' }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: 'var(--sf-bg-surface-2)', border: '1px solid var(--sf-border)' }}>
              <UserCircle className="icon-sm" strokeWidth={1.75} style={{ color: 'var(--sf-text-secondary)' }} />
            </div>
            <div className="hidden md:block min-w-0">
              <p className="text-sm font-medium truncate max-w-[120px]" style={{ color: 'var(--sf-text-primary)' }}>{user?.name}</p>
              <p className="text-[11px]" style={{ color: 'var(--sf-text-secondary)' }}>{isAdmin ? 'Administrator' : 'Pengguna'}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="btn-icon"
            title="Keluar"
            aria-label="Keluar"
          >
            <LogOut className="icon-sm" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </header>
  );
}
