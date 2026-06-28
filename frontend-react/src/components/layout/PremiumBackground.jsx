import React from 'react';

const PARTICLES = [
  { left: '8%', top: '12%', size: 3, duration: 28, delay: 0 },
  { left: '18%', top: '68%', size: 2, duration: 34, delay: 2 },
  { left: '32%', top: '28%', size: 4, duration: 22, delay: 5 },
  { left: '45%', top: '82%', size: 2, duration: 38, delay: 1 },
  { left: '55%', top: '15%', size: 3, duration: 26, delay: 8 },
  { left: '62%', top: '55%', size: 2, duration: 32, delay: 3 },
  { left: '72%', top: '35%', size: 4, duration: 24, delay: 6 },
  { left: '78%', top: '78%', size: 2, duration: 36, delay: 4 },
  { left: '85%', top: '18%', size: 3, duration: 30, delay: 7 },
  { left: '92%', top: '62%', size: 2, duration: 40, delay: 9 },
  { left: '25%', top: '45%', size: 2, duration: 33, delay: 11 },
  { left: '68%', top: '88%', size: 3, duration: 27, delay: 10 },
];

export default function PremiumBackground() {
  return (
    <div className="premium-bg" aria-hidden="true">
      <div className="premium-bg__base" />
      
      {/* Professional Photographic Background */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat" 
        style={{ backgroundImage: 'url(/bg-farm.png)', opacity: 0.25, mixBlendMode: 'luminosity' }} 
      />
      {/* Blend gradient */}
      <div className="absolute inset-0 z-0" style={{ background: 'linear-gradient(to bottom, transparent 0%, var(--sf-bg-page) 100%)' }} />

      <div className="premium-bg__orb premium-bg__orb--tl" />
      <div className="premium-bg__orb premium-bg__orb--tr" />
      <div className="premium-bg__orb premium-bg__orb--bc" />
      <div className="premium-bg__mesh" />
      <div className="premium-bg__ambient premium-bg__ambient--header" />
      <div className="premium-bg__ambient premium-bg__ambient--stats" />
      <div className="premium-bg__ambient premium-bg__ambient--content" />
      <div className="premium-bg__noise" />
      <div className="premium-bg__particles">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="premium-bg__particle"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
