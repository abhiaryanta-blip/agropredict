import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';

const EMPTY = { name: '', email: '', password: '', role: 'user' };

const UserManagementPage = ({ toast }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoad] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEdit] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [delId, setDelId] = useState(null);
  const [search, setSearch] = useState('');
  const [show, setShow] = useState(false);

  const fetch = async () => {
    setLoad(true);
    try {
      const r = await api.get('/users');
      setUsers(r.data);
    } catch {
      toast.error('Gagal memuat pengguna.');
    } finally {
      setLoad(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setEdit(null); setForm(EMPTY); setErrors({}); setModal(true); };
  const openEdit = (u) => {
    setEdit(u);
    setForm({ name: u.name, email: u.email, password: '', role: u.role });
    setErrors({});
    setModal(true);
  };
  const close = () => { setModal(false); setEdit(null); setErrors({}); };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Nama wajib diisi.';
    if (!form.email) e.email = 'Email wajib diisi.';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Format email tidak valid.';
    if (!editing && !form.password) e.password = 'Password wajib untuk pengguna baru.';
    if (form.password && form.password.length < 6) e.password = 'Password minimal 6 karakter.';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSave = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const p = { name: form.name, email: form.email, role: form.role };
      if (form.password) p.password = form.password;
      if (editing) {
        await api.put(`/users/${editing.id}`, p);
        toast.success('Pengguna diperbarui.');
      } else {
        await api.post('/users', p);
        toast.success('Pengguna ditambahkan.');
      }
      close();
      fetch();
    } catch (err) {
      const ed = err.response?.data;
      if (ed?.errors) setErrors(Object.fromEntries(Object.entries(ed.errors).map(([k, v]) => [k, v[0]])));
      else toast.error(ed?.message || 'Gagal menyimpan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Hapus pengguna "${name}"?`)) return;
    setDelId(id);
    try {
      await api.delete(`/users/${id}`);
      setUsers((p) => p.filter((u) => u.id !== id));
      toast.success('Dihapus.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus.');
    } finally {
      setDelId(null);
    }
  };

  const shown = users.filter((u) => !search || (u.name + u.email).toLowerCase().includes(search.toLowerCase()));
  const inp = (f) => `sf-input ${errors[f] ? 'border-danger focus:border-danger focus:ring-danger/20' : ''}`;

  return (
    <div>
      <PageHeader
        title="Pengguna"
        description="Kelola akun dan hak akses pengguna sistem."
        breadcrumbs={[
          { label: 'Beranda', to: '/dashboard' },
          { label: 'Pengguna' },
        ]}
        actions={
          <button type="button" onClick={openAdd} className="btn-primary">
            <Plus className="icon-sm" strokeWidth={1.75} />
            Tambah Pengguna
          </button>
        }
      />

      <Card className="mb-4">
        <input
          type="search"
          placeholder="Cari nama atau email…"
          className="sf-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </Card>

      {loading ? (
        <Card className="text-center py-12">
          <div className="spinner w-8 h-8 border-2 mx-auto" />
        </Card>
      ) : (
        <Card padding={false} className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="sf-table">
              <thead>
                <tr>
                  {['Nama', 'Email', 'Peran', 'Prediksi', 'Bergabung', 'Aksi'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.map((u) => (
                  <tr key={u.id}>
                    <td className="font-semibold">{u.name}</td>
                    <td className="text-content-secondary text-xs">{u.email}</td>
                    <td>
                      <Badge variant={u.role === 'admin' ? 'warning' : 'success'}>
                        {u.role === 'admin' ? 'Admin' : 'Pengguna'}
                      </Badge>
                    </td>
                    <td className="font-semibold">{u.jumlah_prediksi}</td>
                    <td className="text-content-secondary text-xs">
                      {u.created_at ? new Date(u.created_at).toLocaleDateString('id-ID') : '—'}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => openEdit(u)} className="btn-icon" title="Edit">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(u.id, u.name)}
                          disabled={delId === u.id}
                          className="btn-danger"
                          title="Hapus"
                        >
                          {delId === u.id ? '…' : <Trash2 className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
          onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        >
          <Card className="w-full max-w-md">
            <h3 className="text-lg font-semibold text-content-primary mb-6">
              {editing ? 'Edit Pengguna' : 'Tambah Pengguna'}
            </h3>
            <form onSubmit={handleSave} noValidate className="space-y-4">
              {[
                { id: 'name', label: 'Nama Lengkap', type: 'text', ph: 'Budi Santoso' },
                { id: 'email', label: 'Email', type: 'email', ph: 'nama@email.com' },
              ].map(({ id, label, type, ph }) => (
                <div key={id}>
                  <label htmlFor={id} className="sf-label">{label}</label>
                  <input
                    id={id}
                    type={type}
                    className={inp(id)}
                    placeholder={ph}
                    value={form[id]}
                    onChange={(e) => { setForm((p) => ({ ...p, [id]: e.target.value })); setErrors((p) => ({ ...p, [id]: '' })); }}
                  />
                  {errors[id] && <p className="text-danger text-xs mt-1">{errors[id]}</p>}
                </div>
              ))}

              <div>
                <label htmlFor="mpw" className="sf-label">
                  {editing ? 'Password Baru (opsional)' : 'Password'}
                </label>
                <div className="relative">
                  <input
                    id="mpw"
                    type={show ? 'text' : 'password'}
                    className={`${inp('password')} pr-24`}
                    placeholder={editing ? 'Kosongkan jika tidak diubah' : 'Min. 6 karakter'}
                    value={form.password}
                    onChange={(e) => { setForm((p) => ({ ...p, password: e.target.value })); setErrors((p) => ({ ...p, password: '' })); }}
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-content-secondary hover:text-content-primary text-xs font-medium"
                  >
                    {show ? 'Sembunyikan' : 'Tampilkan'}
                  </button>
                </div>
                {errors.password && <p className="text-danger text-xs mt-1">{errors.password}</p>}
              </div>

              <div>
                <label htmlFor="mrole" className="sf-label">Peran</label>
                <select
                  id="mrole"
                  className="sf-select"
                  value={form.role}
                  onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                >
                  <option value="user">Pengguna</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={close} className="btn-secondary flex-1">Batal</button>
                <button type="submit" disabled={saving} className="btn-primary flex-[2]">
                  {saving ? <><span className="spinner" /> Menyimpan…</> : (editing ? 'Simpan' : 'Tambah')}
                </button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};

export default UserManagementPage;
