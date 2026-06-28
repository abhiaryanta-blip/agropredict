import React from 'react';
import { motion } from 'framer-motion';
import {
  FlaskConical, Beaker, TestTube, Thermometer,
  CloudRain, CloudDrizzle, Droplets,
} from 'lucide-react';

const METRICS = [
  { key: 'nitrogen',    label: 'Nitrogen',    unit: 'mg/kg', icon: FlaskConical, grad: 'linear-gradient(135deg,#3D9B65,#2D7A4F)', glow: 'rgba(45,122,79,0.1)'  },
  { key: 'fosfor',      label: 'Fosfor',      unit: 'mg/kg', icon: Beaker,       grad: 'linear-gradient(135deg,#3DADA6,#2A8A80)', glow: 'rgba(42,138,128,0.1)' },
  { key: 'kalium',      label: 'Kalium',      unit: 'mg/kg', icon: TestTube,     grad: 'linear-gradient(135deg,#5DBF85,#3D9B65)', glow: 'rgba(61,155,101,0.1)'  },
  { key: 'ph',          label: 'pH Tanah',    unit: '',      icon: Droplets,     grad: 'linear-gradient(135deg,#6BAED6,#4A7FAD)', glow: 'rgba(74,127,173,0.1)'  },
  { key: 'suhu',        label: 'Suhu',        unit: '°C',    icon: Thermometer,  grad: 'linear-gradient(135deg,#D4A832,#8A6A1A)', glow: 'rgba(138,106,26,0.1)',  suffix: '°C'  },
  { key: 'kelembaban',  label: 'Kelembaban',  unit: '%',     icon: CloudRain,    grad: 'linear-gradient(135deg,#4DB8AA,#2A7A75)', glow: 'rgba(42,122,117,0.1)', suffix: '%'   },
  { key: 'curah_hujan', label: 'Curah Hujan', unit: 'mm',    icon: CloudDrizzle, grad: 'linear-gradient(135deg,#4A7FAD,#2A8A80)', glow: 'rgba(42,138,128,0.1)',  suffix: ' mm' },
];

export default function ParameterMetrics({ result }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-3">
      {METRICS.map((m, i) => {
        const Icon = m.icon;
        const raw = result[m.key];
        const display = raw != null ? `${raw}${m.suffix ?? ''}` : '—';
        return (
          <motion.div
            key={m.key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 + i * 0.05, ease: [0.34, 1.56, 0.64, 1] }}
            className="metric-card group"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center mb-2.5 relative overflow-hidden"
              style={{ background: m.grad, boxShadow: `0 2px 8px ${m.glow}` }}
            >
              <div className="absolute inset-0 opacity-15"
                style={{ background: 'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.7), transparent 55%)' }} />
              <Icon className="w-4 h-4 text-white relative" strokeWidth={2} />
            </div>

            <p
              className="text-xl font-bold leading-none tracking-tight"
              style={{ color: 'var(--sf-text-primary)' }}
            >{display}</p>

            <p className="text-xs font-medium mt-1" style={{ color: 'var(--sf-text-secondary)' }}>
              {m.label}
            </p>

            {m.unit && (
              <p className="text-[10px] mt-0.5" style={{ color: 'var(--sf-text-muted)' }}>
                {m.unit}
              </p>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
