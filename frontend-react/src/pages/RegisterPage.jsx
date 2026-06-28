import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import BrandLogo from '../components/ui/BrandLogo';
import Card from '../components/ui/Card';

const RegisterPage = ({ toast }) => {
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  const set = (f) => (e) => {
    setForm((p) => ({ ...p, [f]: e.target.value }));
    setErrors((p) => ({ ...p, [f]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Nama wajib diisi.';
    if (!form.email) e.email = 'Email wajib diisi.';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Format email tidak valid.';
    if (!form.password) e.password = 'Password wajib diisi.';
    else if (form.password.length < 6) e.password = 'Password minimal 6 karakter.';
    if (form.password !== form.password_confirmation) e.password_confirmation = 'Password tidak cocok.';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      const { token, user } = res.data;
      localStorage.setItem('sf_token', token);
      localStorage.setItem('sf_user', JSON.stringify(user));
      toast.success('Akun berhasil dibuat.');
      window.location.href = '/dashboard';
    } catch (err) {
      const errData = err.response?.data;
      if (errData?.errors) {
        setErrors(Object.fromEntries(Object.entries(errData.errors).map(([k, v]) => [k, v[0]])));
      } else {
        toast.error(errData?.message || 'Pendaftaran gagal.');
      }
    } finally {
      setLoading(false);
    }
  };

  const inputCls = (f) =>
    `sf-input ${errors[f] ? 'border-danger focus:border-danger focus:ring-danger/20' : ''}`;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{ background: 'var(--sf-bg-page)', transition: 'background 0.3s ease' }}>
      <div className="w-full max-w-sm">
        <Card>
          <div className="text-center mb-7">
            <BrandLogo className="w-12 h-12 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-content-primary">Daftar Akun</h1>
            <p className="text-content-secondary text-sm mt-1">Buat akun dan mulai analisis lahan</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {[
              { id: 'name', label: 'Nama Lengkap', type: 'text', placeholder: 'Budi Santoso' },
              { id: 'email', label: 'Email', type: 'email', placeholder: 'nama@email.com' },
            ].map(({ id, label, type, placeholder }) => (
              <div key={id}>
                <label htmlFor={id} className="sf-label">{label}</label>
                <input
                  id={id}
                  type={type}
                  className={inputCls(id)}
                  placeholder={placeholder}
                  value={form[id]}
                  onChange={set(id)}
                />
                {errors[id] && <p className="text-danger text-xs mt-1">{errors[id]}</p>}
              </div>
            ))}

            <div>
              <label htmlFor="password" className="sf-label">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={show ? 'text' : 'password'}
                  className={`${inputCls('password')} pr-24`}
                  placeholder="Min. 6 karakter"
                  value={form.password}
                  onChange={set('password')}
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
              <label htmlFor="conf" className="sf-label">Konfirmasi Password</label>
              <input
                id="conf"
                type={show ? 'text' : 'password'}
                className={inputCls('password_confirmation')}
                placeholder="Ulangi password"
                value={form.password_confirmation}
                onChange={set('password_confirmation')}
              />
              {errors.password_confirmation && (
                <p className="text-danger text-xs mt-1">{errors.password_confirmation}</p>
              )}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-1">
              {loading ? <><span className="spinner" /> Mendaftar…</> : 'Buat Akun'}
            </button>
          </form>

          <p className="text-center text-sm text-content-secondary mt-5">
            Sudah punya akun?{' '}
            <Link to="/login" className="text-accent font-medium hover:text-accent-hover">
              Masuk di sini
            </Link>
          </p>

          <div className="mt-4 p-3.5 rounded-lg bg-blue-50 border border-blue-200">
            <p className="text-xs text-content-secondary leading-relaxed">
              Akun baru otomatis mendapat peran Pengguna. Untuk akun Admin, hubungi administrator.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default RegisterPage;
