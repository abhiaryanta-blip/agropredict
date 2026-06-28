import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopHeader from './TopHeader';
import PremiumBackground from './PremiumBackground';

export default function DashboardLayout({ toast }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen relative" style={{ background: 'var(--sf-bg-page)', transition: 'background 0.3s ease' }}>
      <PremiumBackground />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-sidebar flex flex-col min-h-screen relative z-10">
        <TopHeader onMenuClick={() => setSidebarOpen(true)} toast={toast} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="page">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
