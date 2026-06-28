import React, { useState } from 'react';
import {
  BrainCircuit, FlaskConical, Beaker, TestTube,
  Thermometer, CloudRain, CloudDrizzle, Droplets,
} from 'lucide-react';
import Card from './ui/Card';
import { FadeUp } from './ui/Motion';

const FIELDS = [
  { id: 'nitrogen', label: 'Nitrogen (N)', unit: 'mg/kg', min: 0, max: 140, step: 0.1, placeholder: '0 – 140', icon: FlaskConical },
  { id: 'fosfor', label: 'Fosfor (P)', unit: 'mg/kg', min: 0, max: 145, step: 0.1, placeholder: '0 – 145', icon: Beaker },
  { id: 'kalium', label: 'Kalium (K)', unit: 'mg/kg', min: 0, max: 205, step: 0.1, placeholder: '0 – 205', icon: TestTube },
  { id: 'suhu', label: 'Suhu', unit: '°C', min: 0, max: 50, step: 0.1, placeholder: '0 – 50', icon: Thermometer },
  { id: 'kelembaban', label: 'Kelembaban', unit: '%', min: 0, max: 100, step: 0.1, placeholder: '0 – 100', icon: CloudRain },
  { id: 'ph', label: 'pH Tanah', unit: '', min: 0, max: 14, step: 0.01, placeholder: '0 – 14', icon: Droplets },
  { id: 'curah_hujan', label: 'Curah Hujan', unit: 'mm', min: 0, max: 300, step: 0.1, placeholder: '0 – 300', icon: CloudDrizzle },
];

const EMPTY = Object.fromEntries(FIELDS.map((f) => [f.id, '']));

const PredictionForm = ({ onSubmit, loading }) => {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    FIELDS.forEach(({ id, label, min, max }) => {
      const v = parseFloat(form[id]);
      if (form[id] === '' || isNaN(v)) e[id] = `${label} wajib diisi.`;
      else if (v < min || v > max) e[id] = `Nilai harus antara ${min} – ${max}.`;
    });
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleChange = (id) => (ev) => {
    setForm((p) => ({ ...p, [id]: ev.target.value }));
    setErrors((p) => ({ ...p, [id]: '' }));
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    if (validate()) onSubmit(form);
  };

  const fillSample = () => {
    setForm({
      nitrogen: '90', fosfor: '42', kalium: '43', suhu: '20.9',
      kelembaban: '82', ph: '6.5', curah_hujan: '202.9',
    });
    setErrors({});
  };

  const errorCls = (id) => errors[id] ? 'border-danger focus:border-danger focus:ring-danger/20' : '';

  return (
    <FadeUp>
      <form onSubmit={handleSubmit} noValidate>
        <Card>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-content-primary">Parameter Lahan</h2>
              <p className="text-xs text-content-secondary mt-0.5">Masukkan kondisi tanah dan iklim</p>
            </div>
            <button type="button" onClick={fillSample} className="btn-secondary text-xs py-2">
              Isi Contoh
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {FIELDS.map(({ id, label, unit, placeholder, icon: Icon }) => (
              <div key={id} className={id === 'curah_hujan' ? 'sm:col-span-2' : ''}>
                <label htmlFor={id} className="sf-label flex items-center gap-2">
                  <Icon className="w-[18px] h-[18px] text-content-secondary" strokeWidth={1.75} />
                  {label}
                  {unit && <span className="text-content-muted font-normal">({unit})</span>}
                </label>
                <input
                  id={id}
                  type="number"
                  step="any"
                  className={`sf-input ${errorCls(id)}`}
                  placeholder={placeholder}
                  value={form[id]}
                  onChange={handleChange(id)}
                  disabled={loading}
                />
                {errors[id] && <p className="text-danger text-xs mt-1">{errors[id]}</p>}
              </div>
            ))}
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full mt-6">
            {loading ? (
              <><span className="spinner" /> Menganalisis…</>
            ) : (
              <><BrainCircuit className="icon-sm" strokeWidth={1.75} /> Analisis Rekomendasi Tanaman</>
            )}
          </button>
        </Card>
      </form>
    </FadeUp>
  );
};

export default PredictionForm;
