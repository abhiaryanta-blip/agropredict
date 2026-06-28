import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sprout, BrainCircuit, Map, BarChart3, Users, Smartphone,
  History, ArrowRight, Sparkles, Leaf,
} from 'lucide-react';
import PremiumBackground from '../components/layout/PremiumBackground';
import BrandLogo from '../components/ui/BrandLogo';
import { FadeUp } from '../components/ui/Motion';
import BlurText from '../components/ui/BlurText';
import CardSwap, { Card } from '../components/ui/CardSwap';

const features = [
  { icon: BrainCircuit, title: 'Random Forest AI',    desc: 'Akurasi rekomendasi tanaman tinggi',     grad: 'linear-gradient(135deg,#3D9B65,#2D7A4F)' },
  { icon: Map,          title: 'K-Means Clustering',  desc: 'Klasifikasi 3 tipe lahan otomatis',      grad: 'linear-gradient(135deg,#2A8A80,#3DADA6)' },
  { icon: BarChart3,    title: 'Dashboard Statistik', desc: 'Pantau tren dan distribusi data',        grad: 'linear-gradient(135deg,#4A7FAD,#6BAED6)' },
  { icon: Users,        title: 'Multi Pengguna',      desc: 'Sistem peran Admin & Pengguna',          grad: 'linear-gradient(135deg,#8A6A1A,#D4A832)' },
  { icon: Smartphone,   title: 'Responsif Mobile',    desc: 'Optimal di HP dan tablet',              grad: 'linear-gradient(135deg,#4DB8AA,#2A7A75)' },
  { icon: History,      title: 'Riwayat Analisis',    desc: 'Lacak semua prediksi lahan',            grad: 'linear-gradient(135deg,#3D9B65,#2D7A4F)' },
];

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden">
      <PremiumBackground />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 sm:px-10 py-5">
        <div className="flex items-center gap-3">
          <BrandLogo className="w-9 h-9" />
          <span className="font-bold text-[15px] tracking-tight" style={{ color: 'var(--sf-text-primary)' }}>
            Agro<span style={{ color: 'var(--sf-accent)' }}>Predict</span>
          </span>
        </div>
        <button type="button" onClick={() => navigate('/login')} className="btn-secondary text-sm">
          Masuk
          <ArrowRight className="icon-sm" strokeWidth={2} />
        </button>
      </header>

      {/* Hero */}
      <main className="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-between gap-12 px-5 py-16 sm:py-24 max-w-7xl mx-auto w-full">
        
        {/* Left Content */}
        <div className="flex-1 flex flex-col items-center lg:items-start text-center lg:text-left max-w-2xl">
          <FadeUp>
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 rounded-full text-xs font-semibold uppercase tracking-wider"
              style={{
                background: 'rgba(45,122,79,0.08)',
                border: '1.5px solid rgba(45,122,79,0.2)',
                color: 'var(--sf-accent)',
                backdropFilter: 'blur(8px)',
              }}
            >
              <Sparkles className="w-3.5 h-3.5" strokeWidth={2} />
              Platform AI Pertanian Enterprise
            </div>
          </FadeUp>

          <FadeUp delay={0.08}>
            <BrandLogo className="w-16 h-16 mb-6 lg:mx-0 mx-auto" style={{ filter: 'drop-shadow(0 8px 16px rgba(22,101,52,0.2))' }} />
          </FadeUp>

          <FadeUp delay={0.15}>
            <h1 className="text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.15] tracking-tight mb-5">
              <BlurText 
                text="Analisis Lahan"
                delay={300}
                animateBy="words"
                direction="top"
                className="block"
                style={{ color: 'var(--sf-text-primary)' }}
              />
              <BlurText 
                text="Berbasis AI"
                delay={600}
                animateBy="words"
                direction="top"
                className="block"
                style={{ color: 'var(--sf-accent)' }}
              />
            </h1>
          </FadeUp>

          <FadeUp delay={0.22}>
            <p
              className="max-w-lg text-[17px] leading-relaxed mb-10"
              style={{ color: 'var(--sf-text-secondary)' }}
            >
              Masukkan data kondisi tanah dan iklim. Sistem AI merekomendasikan tanaman terbaik
              dengan visualisasi premium dan klasifikasi lahan otomatis.
            </p>
          </FadeUp>

          <FadeUp delay={0.3}>
            <div className="flex flex-col sm:flex-row gap-4">
              <button type="button" onClick={() => navigate('/register')} className="btn-primary text-base px-8 py-3.5">
                <Leaf className="w-4 h-4" strokeWidth={2} />
                Mulai Gratis
              </button>
              <button type="button" onClick={() => navigate('/login')} className="btn-secondary text-base px-8 py-3.5">
                Sudah punya akun
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
          </FadeUp>

          {/* Tech stack tags */}
          <FadeUp delay={0.4}>
            <div className="flex flex-wrap gap-2 justify-center lg:justify-start mt-12">
              {['React', 'Laravel', 'Python Flask', 'scikit-learn', 'MySQL'].map((t) => (
                <span key={t} className="text-xs font-medium px-3 py-1.5 rounded-full"
                  style={{
                    background: 'var(--sf-bg-surface-2)',
                    color: 'var(--sf-text-secondary)',
                    border: '1.5px solid var(--sf-border)',
                  }}>
                  {t}
                </span>
              ))}
            </div>
          </FadeUp>
        </div>

        {/* Right Content: Animated Feature Cards */}
        <div className="flex-1 w-full max-w-xl relative z-20 mt-24 lg:mt-0 lg:ml-10">
          <FadeUp delay={0.5} className="w-full">
            <div className="h-[420px] w-full">
              <CardSwap
                cardDistance={40}
                verticalDistance={45}
                delay={2200}
                pauseOnHover={true}
              >
                {features.map(({ icon: Icon, title, desc, grad }) => (
                  <Card key={title} className="text-left max-w-[420px] p-8" style={{ border: '1.5px solid rgba(255,255,255,0.05)' }}>
                    <div className="flex items-center gap-4 mb-5">
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center relative overflow-hidden shrink-0"
                        style={{ background: grad, boxShadow: '0 8px 16px rgba(0,0,0,0.15)' }}
                      >
                        <div className="absolute inset-0 opacity-20"
                          style={{ background: 'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.8), transparent 55%)' }} />
                        <Icon className="w-7 h-7 text-white relative" strokeWidth={2.5} />
                      </div>
                      <div>
                        <h3 className="text-[22px] font-bold tracking-tight leading-tight mb-1" style={{ color: 'var(--sf-text-primary)' }}>{title}</h3>
                        <p className="text-[14px] uppercase tracking-wider font-bold" style={{ color: 'var(--sf-accent)' }}>Fitur AI</p>
                      </div>
                    </div>
                    <p className="text-[16px] leading-relaxed mt-2 font-medium" style={{ color: 'var(--sf-text-secondary)' }}>{desc}</p>
                  </Card>
                ))}
              </CardSwap>
            </div>
          </FadeUp>
        </div>
      </main>
    </div>
  );
};

export default LandingPage;
