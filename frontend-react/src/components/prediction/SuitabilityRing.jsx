import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BadgeCheck } from 'lucide-react';

export default function SuitabilityRing({ score = 0, size = 120 }) {
  const [animated, setAnimated] = useState(0);
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animated / 100) * circumference;

  useEffect(() => {
    const t = setTimeout(() => setAnimated(score), 120);
    return () => clearTimeout(t);
  }, [score]);

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Track ring — adapts to dark mode via CSS var */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--sf-border)"
            strokeWidth={stroke}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#suitGrad)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
          />
          <defs>
            <linearGradient id="suitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%"   stopColor="#3D9B65" />
              <stop offset="40%"  stopColor="#2D7A4F" />
              <stop offset="75%"  stopColor="#2A8A80" />
              <stop offset="100%" stopColor="#3DADA6" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-2xl font-bold leading-none"
            style={{ color: 'var(--sf-text-primary)' }}
          >{animated}%</span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 mt-3">
        <BadgeCheck className="w-4 h-4" strokeWidth={1.75} style={{ color: 'var(--sf-accent)' }} />
        <span
          className="text-xs font-semibold uppercase tracking-wide"
          style={{ color: 'var(--sf-text-secondary)' }}
        >
          Kesesuaian Lahan
        </span>
      </div>
    </div>
  );
}
