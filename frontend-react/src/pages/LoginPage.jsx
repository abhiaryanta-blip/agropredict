import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/ui/BrandLogo';
import Card from '../components/ui/Card';

const LoginPage = ({ toast }) => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = (f) => (e) => {
    setForm((p) => ({ ...p, [f]: e.target.value }));
    setErrors((p) => ({ ...p, [f]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Email wajib diisi.';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Format email tidak valid.';
    if (!form.password) e.password = 'Password wajib diisi.';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Login berhasil. Selamat datang.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Email atau password salah.');
    } finally {
      setLoading(false);
    }
  };

  const inputCls = (field) =>
    `sf-input ${errors[field] ? 'border-danger focus:border-danger focus:ring-danger/20' : ''}`;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{ background: 'var(--sf-bg-page)', transition: 'background 0.3s ease' }}>
      <div className="w-full max-w-sm">
        <Card>
          <div className="text-center mb-8">
            <BrandLogo className="w-12 h-12 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-content-primary">Selamat Datang</h1>
            <p className="text-content-secondary text-sm mt-1">Masuk ke akun AgroPredict Anda</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="email" className="sf-label">Email</label>
              <input
                id="email"
                type="email"
                className={inputCls('email')}
                placeholder="nama@email.com"
                value={form.email}
                onChange={set('email')}
                autoComplete="email"
              />
              {errors.email && <p className="text-danger text-xs mt-1">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="password" className="sf-label">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={show ? 'text' : 'password'}
                  className={`${inputCls('password')} pr-24`}
                  placeholder="Masukkan password"
                  value={form.password}
                  onChange={set('password')}
                  autoComplete="current-password"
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

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? <><span className="spinner" /> Masuk…</> : 'Masuk'}
            </button>
          </form>

          <p className="text-center text-sm text-content-secondary mt-5">
            Belum punya akun?{' '}
            <Link to="/register" className="text-accent font-medium hover:text-accent-hover">
              Daftar sekarang
            </Link>
          </p>


        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
