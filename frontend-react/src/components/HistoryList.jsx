import React from 'react';
import { cropMapping } from './ResultCard';

const HistoryList = ({ history }) => {
  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return dateStr;
    }
  };

  const getCropDisplayName = (cropName) => {
    const key = cropName.toLowerCase();
    return cropMapping[key] ? `${cropMapping[key].emoji} ${cropMapping[key].nama}` : `🌱 ${cropName}`;
  };

  return (
    <div className="history-section animate-fade-in" style={{ animationDelay: '0.3s' }}>
      <h3 className="section-title">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
        Riwayat Rekomendasi Lahan
      </h3>

      {history.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.6 }} className="floating-icon">🍂</div>
          <p style={{ fontWeight: 500, fontSize: '1.05rem', marginBottom: '0.25rem' }}>Belum Ada Data Riwayat</p>
          <p style={{ fontSize: '0.85rem' }}>Lakukan prediksi pertama Anda dengan mengisi formulir di atas.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="history-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Nutrisi (N-P-K)</th>
                <th>Suhu & Kelembaban</th>
                <th>pH</th>
                <th>Hujan</th>
                <th>Rekomendasi RF</th>
                <th>Kategori Cluster</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item.id}>
                  <td style={{ fontSize: '0.8rem', whiteSpace: 'nowrap' }}>{formatDate(item.created_at)}</td>
                  <td>
                    <span style={{ fontWeight: 600, color: '#f3f4f6' }}>{item.nitrogen}</span> - <span style={{ color: '#d1d5db' }}>{item.fosfor}</span> - <span style={{ color: '#9ca3af' }}>{item.kalium}</span>
                  </td>
                  <td>
                    <span>{item.suhu}°C</span> / <span style={{ color: '#9ca3af' }}>{item.kelembaban}%</span>
                  </td>
                  <td style={{ fontWeight: 600, color: '#a7f3d0' }}>{item.ph}</td>
                  <td>{item.curah_hujan} mm</td>
                  <td>
                    <span className="history-crop-badge">
                      {getCropDisplayName(item.hasil_rf)}
                    </span>
                  </td>
                  <td>
                    {item.cluster_info ? (
                      <span className="history-cluster-badge">
                        {item.cluster_info.nama_cluster}
                      </span>
                    ) : (
                      <span style={{ color: '#6b7280' }}>Cluster #{item.cluster_id}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default HistoryList;
