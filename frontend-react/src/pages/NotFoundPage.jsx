import React from 'react';
import { useNavigate } from 'react-router-dom';

const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-6 animate-fade-up">
      {/* Animated graphic */}
      <div className="relative mb-8">
        <div className="text-[7rem] leading-none animate-float select-none">🌾</div>
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-16 h-3 bg-black/30 blur-xl rounded-full" />
      </div>

      <h1 className="text-7xl font-black text-gradient-green mb-3">404</h1>
      <h2 className="text-xl font-bold text-slate-200 mb-2">Halaman Tidak Ditemukan</h2>
      <p className="text-slate-500 text-sm max-w-xs mb-8 leading-relaxed">
        Sepertinya halaman yang Anda cari tidak ada atau sudah dipindahkan ke tempat lain.
      </p>

      <div className="flex gap-3">
        <button onClick={() => navigate(-1)} className="btn-ghost">
          ← Kembali
        </button>
        <button onClick={() => navigate('/dashboard')} className="btn-primary shadow-glow">
          🏠 Dashboard
        </button>
      </div>
    </div>
  );
};

export default NotFoundPage;
