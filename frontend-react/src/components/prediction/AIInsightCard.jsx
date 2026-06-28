import React from 'react';
import { motion } from 'framer-motion';
import { Sprout, Sparkles } from 'lucide-react';

export default function AIInsightCard({ cropName }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.15, ease: [0.34, 1.56, 0.64, 1] }}
      className="ai-insight-card"
    >
      <div className="flex items-start gap-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #3D9B65, #2D7A4F)',
            boxShadow: '0 4px 12px rgba(45,122,79,0.15)',
          }}
        >
          <div className="absolute inset-0 opacity-15"
            style={{ background: 'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.7), transparent 55%)' }} />
          <Sprout className="w-5 h-5 text-white relative" strokeWidth={2} />
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-1.5 mb-2">
            <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--sf-accent)' }} strokeWidth={2.5} />
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--sf-accent)' }}>
              Analisis AI
            </p>
          </div>

          <p className="text-sm leading-relaxed" style={{ color: 'var(--sf-text-primary)' }}>
            Berdasarkan nutrisi tanah, tingkat pH, curah hujan, kelembaban, dan suhu, tanaman{' '}
            <span
              className="font-bold"
              style={{
                color: 'var(--sf-accent)',
                padding: '0 2px',
              }}
            >
              {cropName}
            </span>{' '}
            sangat cocok untuk kondisi lahan yang dipilih.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
