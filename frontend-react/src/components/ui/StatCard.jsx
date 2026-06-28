import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const iconVariants = {
  green:  { grad: 'linear-gradient(135deg, #3D9B65, #2D7A4F)', glow: 'rgba(45,122,79,0.15)'  },
  teal:   { grad: 'linear-gradient(135deg, #3DADA6, #2A8A80)', glow: 'rgba(42,138,128,0.15)' },
  blue:   { grad: 'linear-gradient(135deg, #6BAED6, #4A7FAD)', glow: 'rgba(74,127,173,0.15)'  },
  amber:  { grad: 'linear-gradient(135deg, #D4A832, #8A6A1A)', glow: 'rgba(138,106,26,0.15)'  },
  emerald:{ grad: 'linear-gradient(135deg, #5DBF85, #3D9B65)', glow: 'rgba(61,155,101,0.15)'  },
  cyan:   { grad: 'linear-gradient(135deg, #4DB8AA, #2A7A75)', glow: 'rgba(42,122,117,0.15)'  },
};

const staggerClass = ['', 'stagger-1', 'stagger-2', 'stagger-3', 'stagger-4'];

export default function StatCard({ icon: Icon, label, value, sub, trend, variant = 'green', delay = 0 }) {
  const isPositive = trend > 0;
  const isNegative = trend < 0;
  const v = iconVariants[variant] || iconVariants.green;

  return (
    <div className={`sf-stat-card animate-fade-up ${staggerClass[delay] || ''}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--sf-text-muted)' }}>
            {label}
          </p>

          <p
            className="text-[26px] sm:text-[30px] md:text-[32px] font-bold mt-2 tracking-tight leading-none truncate"
            style={{
              background: v.grad,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            {value ?? '—'}
          </p>

          {sub && <p className="text-xs mt-1.5" style={{ color: 'var(--sf-text-muted)' }}>{sub}</p>}

          {trend !== undefined && trend !== null && (
            <div className="mt-3.5">
              {isPositive && (
                <span className="trend-up">
                  <TrendingUp className="w-3 h-3" strokeWidth={2} />
                  +{Math.abs(trend)}%
                </span>
              )}
              {isNegative && (
                <span className="trend-down">
                  <TrendingDown className="w-3 h-3" strokeWidth={2} />
                  {Math.abs(trend)}%
                </span>
              )}
              {trend === 0 && <span className="text-xs font-medium" style={{ color: 'var(--sf-text-muted)' }}>Tidak berubah</span>}
              <span className="text-xs ml-2" style={{ color: 'var(--sf-text-muted)' }}>vs periode lalu</span>
            </div>
          )}
        </div>

        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 relative overflow-hidden"
          style={{ background: v.grad, boxShadow: `0 4px 12px ${v.glow}` }}
        >
          <div className="absolute inset-0 opacity-15"
            style={{ background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.7), transparent 60%)' }} />
          <Icon className="w-5 h-5 text-white relative" strokeWidth={2} />
        </div>
      </div>
    </div>
  );
}
