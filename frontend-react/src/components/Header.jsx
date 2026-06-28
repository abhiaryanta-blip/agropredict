import React from 'react';

const Header = () => {
  return (
    <header className="app-header">
      <div className="logo-wrapper">
        <div className="logo-icon floating-icon">
          {/* Glowing premium leaf SVG */}
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ color: '#fff' }}
          >
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 3.5 1 9.8a7 7 0 0 1-9 8.2z" />
            <path d="M9 22v-4H5" />
          </svg>
        </div>
        <div className="logo-text">
          <h1>AgroPredict</h1>
          <p>Sistem Rekomendasi Tanaman & Klasifikasi Lahan</p>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#9ca3af' }}>
        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
        Sistem Aktif
      </div>
    </header>
  );
};

export default Header;
