import React, { useState } from 'react';
import { BrainCircuit } from 'lucide-react';
import PredictionForm from '../components/PredictionForm';
import ResultCard from '../components/ResultCard';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import { FadeUp } from '../components/ui/Motion';
import api from '../services/api';

const PredictionPage = ({ toast }) => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (form) => {
    setLoading(true);
    setResult(null);
    try {
      const res = await api.post('/prediksi', form);
      const prediction = res.data.data;
      setResult({ ...prediction, ...form });
      toast.success('Analisis selesai. Lihat rekomendasi di bawah.');
      setTimeout(() => {
        document.getElementById('result-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 300);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Koneksi ke server ML gagal. Pastikan Flask berjalan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Prediksi"
        description="Masukkan parameter kondisi tanah dan iklim lahan untuk mendapat rekomendasi tanaman terbaik."
        breadcrumbs={[
          { label: 'Beranda', to: '/dashboard' },
          { label: 'Prediksi' },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PredictionForm onSubmit={handleSubmit} loading={loading} />

        <div id="result-card">
          {result ? (
            <ResultCard result={result} />
          ) : (
            <FadeUp delay={0.1}>
              <Card className="h-full min-h-[360px] flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-icon-blue flex items-center justify-center mb-5 shadow-md">
                  <BrainCircuit className="w-8 h-8 text-white" strokeWidth={1.5} />
                </div>
                <h3 className="text-lg font-bold text-content-primary">Hasil Analisis</h3>
                <p className="text-content-secondary text-sm mt-2 max-w-[260px] leading-relaxed">
                  {loading
                    ? 'Sedang menganalisis data lahan Anda…'
                    : 'Isi parameter lahan dan klik analisis untuk melihat rekomendasi premium dengan gambar tanaman.'}
                </p>
                {loading && (
                  <div className="mt-6 flex flex-col items-center gap-3">
                    <div className="spinner w-8 h-8 border-2" />
                    <p className="text-accent text-xs font-medium">Memproses…</p>
                  </div>
                )}
              </Card>
            </FadeUp>
          )}
        </div>
      </div>
    </div>
  );
};

export default PredictionPage;
