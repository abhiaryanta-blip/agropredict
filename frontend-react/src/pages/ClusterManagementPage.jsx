import React, { useEffect, useState } from 'react';
import { Map, Pencil } from 'lucide-react';
import api from '../services/api';
import { getCluster } from '../utils/clusters';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';

const variantMap = { 1: 'warning', 2: 'success', 3: 'info' };

const ClusterManagementPage = ({ toast }) => {
  const [clusters, setClusters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nama_cluster: '', karakteristik: '', tanaman_cocok: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/cluster-info')
      .then((r) => setClusters(r.data))
      .catch(() => toast.error('Gagal memuat cluster.'))
      .finally(() => setLoading(false));
  }, []);

  const openEdit = (c) => {
    setEditing(c);
    setForm({ nama_cluster: c.nama_cluster, karakteristik: c.karakteristik, tanaman_cocok: c.tanaman_cocok });
    setErrors({});
  };
  const close = () => { setEditing(null); setErrors({}); };

  const validate = () => {
    const e = {};
    if (!form.nama_cluster.trim()) e.nama_cluster = 'Nama cluster wajib diisi.';
    if (!form.karakteristik.trim()) e.karakteristik = 'Karakteristik wajib diisi.';
    if (!form.tanaman_cocok.trim()) e.tanaman_cocok = 'Tanaman cocok wajib diisi.';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSave = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const r = await api.put(`/cluster-info/${editing.cluster_id}`, form);
      setClusters((p) => p.map((c) => (c.cluster_id === editing.cluster_id ? r.data.data : c)));
      toast.success('Cluster diperbarui.');
      close();
    } catch (err) {
      const ed = err.response?.data;
      if (ed?.errors) setErrors(Object.fromEntries(Object.entries(ed.errors).map(([k, v]) => [k, v[0]])));
      else toast.error(ed?.message || 'Gagal menyimpan.');
    } finally {
      setSaving(false);
    }
  };

  const inp = (f) => `sf-input ${errors[f] ? 'border-danger focus:border-danger focus:ring-danger/20' : ''}`;

  return (
    <div>
      <PageHeader
        title="Cluster Lahan"
        description="Edit deskripsi dan informasi tiap kategori cluster lahan pertanian."
        breadcrumbs={[
          { label: 'Beranda', to: '/dashboard' },
          { label: 'Cluster Lahan' },
        ]}
      />

      {loading ? (
        <Card className="text-center py-12">
          <div className="spinner w-8 h-8 border-2 mx-auto" />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {clusters.map((c) => {
            const info = getCluster(c.cluster_id);
            return (
              <Card key={c.cluster_id}>
                <div className="flex items-center gap-3 mb-5">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center border"
                    style={{ backgroundColor: `${info.color}10`, borderColor: `${info.color}30` }}
                  >
                    <Map className="icon-sm" style={{ color: info.color }} strokeWidth={1.75} />
                  </div>
                  <div>
                    <Badge variant={variantMap[c.cluster_id] || 'neutral'}>Cluster {c.cluster_id}</Badge>
                    <h3 className="text-base font-semibold text-content-primary mt-1">{c.nama_cluster}</h3>
                  </div>
                </div>

                <div className="space-y-3 mb-5">
                  <div>
                    <p className="text-xs font-medium text-content-secondary uppercase tracking-wide mb-1">Karakteristik</p>
                    <p className="text-sm text-content-primary leading-relaxed line-clamp-4">{c.karakteristik}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-content-secondary uppercase tracking-wide mb-1">Tanaman Cocok</p>
                    <p className="text-sm font-medium" style={{ color: info.color }}>{c.tanaman_cocok}</p>
                  </div>
                </div>

                <button type="button" onClick={() => openEdit(c)} className="btn-secondary w-full">
                  <Pencil className="icon-sm" strokeWidth={1.75} />
                  Edit Cluster {c.cluster_id}
                </button>
              </Card>
            );
          })}
        </div>
      )}

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
          onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        >
          <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-content-primary mb-6">
              Edit Cluster {editing.cluster_id}
            </h3>
            <form onSubmit={handleSave} noValidate className="space-y-4">
              <div>
                <label className="sf-label">Nama Cluster</label>
                <input
                  type="text"
                  className={inp('nama_cluster')}
                  value={form.nama_cluster}
                  onChange={(e) => { setForm((p) => ({ ...p, nama_cluster: e.target.value })); setErrors((p) => ({ ...p, nama_cluster: '' })); }}
                />
                {errors.nama_cluster && <p className="text-danger text-xs mt-1">{errors.nama_cluster}</p>}
              </div>
              <div>
                <label className="sf-label">Karakteristik Tanah & Iklim</label>
                <textarea
                  rows={5}
                  className={`sf-textarea ${errors.karakteristik ? 'border-danger' : ''}`}
                  value={form.karakteristik}
                  onChange={(e) => { setForm((p) => ({ ...p, karakteristik: e.target.value })); setErrors((p) => ({ ...p, karakteristik: '' })); }}
                />
                {errors.karakteristik && <p className="text-danger text-xs mt-1">{errors.karakteristik}</p>}
              </div>
              <div>
                <label className="sf-label">Tanaman yang Cocok</label>
                <textarea
                  rows={3}
                  className={`sf-textarea ${errors.tanaman_cocok ? 'border-danger' : ''}`}
                  value={form.tanaman_cocok}
                  onChange={(e) => { setForm((p) => ({ ...p, tanaman_cocok: e.target.value })); setErrors((p) => ({ ...p, tanaman_cocok: '' })); }}
                />
                {errors.tanaman_cocok && <p className="text-danger text-xs mt-1">{errors.tanaman_cocok}</p>}
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={close} className="btn-secondary flex-1">Batal</button>
                <button type="submit" disabled={saving} className="btn-primary flex-[2]">
                  {saving ? <><span className="spinner" /> Menyimpan…</> : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ClusterManagementPage;
