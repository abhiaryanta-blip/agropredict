import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, BrainCircuit, Map,
  History, Users, Settings, X, Database,
} from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/dashboard',  label: 'Dashboard',    icon: LayoutDashboard, color: 'from-[#3D9B65] to-[#2D7A4F]' },
  { to: '/prediksi',   label: 'Prediksi',      icon: BrainCircuit,    color: 'from-[#2A8A80] to-[#3D9B65]' },
  { to: '/cluster',    label: 'Cluster Lahan', icon: Map,             color: 'from-[#3DADA6] to-[#2A8A80]',   adminOnly: true },
  { to: '/dataset',    label: 'Dataset',       icon: Database,        color: 'from-[#4A7FAD] to-[#3D9B65]',  adminOnly: true },
  { to: '/riwayat',    label: 'Riwayat',       icon: History,         color: 'from-[#3D9B65] to-[#3DADA6]' },
  { to: '/users',      label: 'Pengguna',      icon: Users,           color: 'from-[#B8900A] to-[#8A6A1A]', adminOnly: true },
  { to: '/pengaturan', label: 'Pengaturan',    icon: Settings,        color: 'from-[#8AA898] to-[#4A6657]' },
];

export default function Sidebar({ open, onClose }) {
  const { isAdmin } = useAuth();
  const items = navItems.filter(item => !item.adminOnly || isAdmin);

  const handleClose = (e) => {
    if (e) e.stopPropagation();
    onClose();
  };

  const content = (
    <>
      {/* ── Logo bar ── */}
      <div
        className="h-14 flex items-center gap-3 px-4 shrink-0"
        style={{ borderBottom: '1.5px solid var(--sf-border)' }}
      >
        <BrandLogo className="w-8 h-8 shrink-0" />
        <div className="min-w-0">
          <p className="text-sm font-bold leading-tight" style={{ color: 'var(--sf-text-primary)' }}>
            Agro<span style={{ color: 'var(--sf-accent)' }}>Predict</span>
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--sf-text-muted)' }}>
            AI Platform
          </p>
        </div>
        <button
          type="button"
          className="ml-auto lg:hidden p-2 -mr-2 rounded-xl cursor-pointer transition-colors hover:bg-[var(--sf-bg-surface-2)]"
          style={{ color: 'var(--sf-text-muted)' }}
          onClick={handleClose}
          onTouchEnd={(e) => { e.preventDefault(); handleClose(e); }}
          aria-label="Tutup menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* ── Section label ── */}
      <div className="px-4 pt-5 pb-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--sf-text-muted)' }}>
          Menu Utama
        </p>
      </div>

      {/* ── Nav links ── */}
      <nav className="flex-1 px-3 pb-4 space-y-0.5 overflow-y-auto">
        {items.map(({ to, label, icon: Icon, color, adminOnly }) => (
          <NavLink
            key={to}
            to={to}
            onClick={handleClose}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive ? 'nav-link-active' : 'nav-link-idle'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all duration-200 relative overflow-hidden ${
                    isActive ? `bg-gradient-to-br ${color} shadow-sm border border-black/5 dark:border-white/5` : ''
                  }`}
                >
                  {isActive && (
                    <div className="absolute inset-0 opacity-10"
                      style={{ background: 'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.7), transparent 55%)' }} />
                  )}
                  <Icon
                    className={`w-4 h-4 relative ${isActive ? 'text-white' : ''}`}
                    strokeWidth={isActive ? 2.5 : 1.75}
                    style={isActive ? {} : { color: 'var(--sf-text-secondary)' }}
                  />
                </div>
                <span>{label}</span>
                {adminOnly && (
                  <span className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded-md"
                    style={{
                      background: 'rgba(45,122,79,0.08)',
                      color: 'var(--sf-accent)',
                      border: '1px solid rgba(45,122,79,0.12)',
                    }}>
                    Admin
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ── Footer ── */}
      <div className="px-4 py-3 shrink-0" style={{ borderTop: '1.5px solid var(--sf-border)' }}>
        <p className="text-[11px]" style={{ color: 'var(--sf-text-muted)' }}>
          AgroPredict v2.0 · AI Powered
        </p>
      </div>
    </>
  );

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 lg:hidden cursor-pointer"
          style={{ background: 'rgba(26,48,40,0.4)', backdropFilter: 'blur(2px)' }}
          onClick={handleClose}
          onTouchEnd={(e) => { e.preventDefault(); handleClose(e); }}
          role="button" tabIndex={0} aria-label="Tutup sidebar" aria-hidden="true"
        />
      )}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-[260px] max-w-[80vw] lg:w-sidebar lg:max-w-none
          flex flex-col transition-transform duration-300 ease-out lg:translate-x-0
          ${open ? 'translate-x-0' : '-translate-x-full'}`}
        style={{
          background: 'var(--sf-sidebar-bg)',
          borderRight: '1.5px solid var(--sf-border)',
          boxShadow: '4px 0 24px rgba(0,0,0,0.03)',
        }}
      >
        {content}
      </aside>
    </>
  );
}
