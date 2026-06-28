import React, { useState, useMemo, useEffect } from 'react';
import { RefreshCw, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { getCropName } from '../utils/crops';
import { getCluster } from '../utils/clusters';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';

const fmtDate = (d) => {
  try {
    return new Date(d).toLocaleString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  } catch { return d; }
};

const clusterVariant = { 1: 'warning', 2: 'success', 3: 'info' };

const SortIcon = ({ active, dir }) => (
  <span className={`ml-1 text-[10px] ${active ? 'text-accent' : 'text-content-secondary'}`}>
    {active ? (dir === 'asc' ? '↑' : '↓') : '↕'}
  </span>
);

const HistoryPage = ({ toast }) => {
  const { isAdmin } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterC, setFilterC] = useState('');
  const [sort, setSort] = useState({ field: 'created_at', dir: 'desc' });
  const [delId, setDelId] = useState(null);

  const fetch = async () => {
    setLoading(true);
    try {
      const r = await api.get('/riwayat');
      setData(r.data);
    } catch {
      toast.error('Gagal memuat riwayat.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const handleSort = (field) => {
    setSort((s) => ({ field, dir: s.field === field && s.dir === 'asc' ? 'desc' : 'asc' }));
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus data ini?')) return;
    setDelId(id);
    try {
      await api.delete(`/riwayat/${id}`);
      setData((p) => p.filter((h) => h.id !== id));
      toast.success('Dihapus.');
    } catch {
      toast.error('Gagal menghapus.');
    } finally {
      setDelId(null);
    }
  };

  const filtered = useMemo(() => {
    let d = [...data];
    if (search) {
      const q = search.toLowerCase();
      d = d.filter((h) =>
        (h.hasil_rf + ' ' + (h.user?.name || '') + (h.cluster_info?.nama_cluster || '')).toLowerCase().includes(q)
      );
    }
    if (filterC) d = d.filter((h) => h.cluster_id == filterC);
    d.sort((a, b) => {
      let av = a[sort.field];
      let bv = b[sort.field];
      if (typeof av === 'string') { av = av.toLowerCase(); bv = (bv || '').toLowerCase(); }
      return (av < bv ? -1 : av > bv ? 1 : 0) * (sort.dir === 'asc' ? 1 : -1);
    });
    return d;
  }, [data, search, filterC, sort]);

  const Th = ({ field, children }) => (
    <th className="cursor-pointer select-none" onClick={() => handleSort(field)}>
      <span className="inline-flex items-center">
        {children}
        <SortIcon active={sort.field === field} dir={sort.dir} />
      </span>
    </th>
  );

  return (
    <div>
      <PageHeader
        title="Riwayat"
        description={isAdmin ? 'Seluruh riwayat prediksi dari semua pengguna.' : 'Riwayat analisis lahan Anda.'}
        breadcrumbs={[
          { label: 'Beranda', to: '/dashboard' },
          { label: 'Riwayat' },
        ]}
        actions={
          <button type="button" onClick={fetch} className="btn-secondary">
            <RefreshCw className="icon-sm" strokeWidth={1.75} />
            Refresh
          </button>
        }
      />

      <Card className="mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="search"
            placeholder="Cari tanaman, cluster, atau nama..."
            className="sf-input flex-1"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="sf-select w-full sm:w-52" value={filterC} onChange={(e) => setFilterC(e.target.value)}>
            <option value="">Semua Cluster</option>
            <option value="1">Cluster 1 — Kering</option>
            <option value="2">Cluster 2 — Subur</option>
            <option value="3">Cluster 3 — Netral</option>
          </select>
          {(search || filterC) && (
            <button type="button" onClick={() => { setSearch(''); setFilterC(''); }} className="btn-danger shrink-0">
              Reset
            </button>
          )}
          <span className="text-content-secondary text-xs self-center shrink-0">{filtered.length} data</span>
        </div>
      </Card>

      {loading ? (
        <Card className="text-center py-12">
          <div className="spinner w-8 h-8 border-2 mx-auto mb-3" />
          <p className="text-content-secondary text-sm">Memuat riwayat…</p>
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-content-primary font-semibold">
            {data.length === 0 ? 'Belum Ada Riwayat' : 'Tidak Ada Hasil'}
          </p>
          <p className="text-content-secondary text-sm mt-1">
            {data.length === 0 ? 'Lakukan prediksi pertama di halaman Prediksi.' : 'Coba ubah kata kunci.'}
          </p>
        </Card>
      ) : (
        <Card padding={false} className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="sf-table">
              <thead>
                <tr>
                  <Th field="created_at">Tanggal</Th>
                  {isAdmin && <th>Pengguna</th>}
                  <th>N-P-K</th>
                  <th>Suhu/Lembab</th>
                  <th>pH</th>
                  <Th field="hasil_rf">Rekomendasi</Th>
                  <th>Cluster</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="text-xs text-content-secondary whitespace-nowrap">{fmtDate(item.created_at)}</td>
                    {isAdmin && <td className="text-sm font-medium">{item.user?.name ?? '—'}</td>}
                    <td className="font-mono text-xs">{item.nitrogen}-{item.fosfor}-{item.kalium}</td>
                    <td className="text-content-secondary text-xs">{item.suhu}°C / {item.kelembaban}%</td>
                    <td className="font-semibold">{item.ph}</td>
                    <td>
                      <Badge variant="success">{getCropName(item.hasil_rf)}</Badge>
                    </td>
                    <td>
                      <Badge variant={clusterVariant[item.cluster_id] || 'neutral'}>
                        {item.cluster_info?.nama_cluster || getCluster(item.cluster_id).name}
                      </Badge>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        disabled={delId === item.id}
                        className="btn-danger"
                        title="Hapus data"
                      >
                        {delId === item.id ? '...' : <Trash2 className="w-3.5 h-3.5" />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default HistoryPage;
