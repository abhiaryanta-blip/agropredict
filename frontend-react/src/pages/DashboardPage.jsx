import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
  BrainCircuit, Users, Sprout, MapPinned, Plus, ArrowRight, Activity,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { getCropName } from '../utils/crops';
import { getCluster } from '../utils/clusters';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import DataTable from '../components/ui/DataTable';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';

const fmtDate = (d) => {
  try {
    return new Date(d).toLocaleString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  } catch { return d; }
};

const fmtShortDate = (d) => {
  try {
    return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  } catch { return d; }
};

const fmtMonth = (d) => {
  try {
    return new Date(d).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
  } catch { return d; }
};

const todayFormatted = new Date().toLocaleDateString('id-ID', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="font-semibold text-content-primary mb-1.5 text-xs uppercase tracking-wide">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="text-content-secondary text-sm">
          <span style={{ color: entry.color }}>{entry.name}: </span>
          <span className="font-bold text-content-primary">{entry.value}</span>
        </p>
      ))}
    </div>
  );
};

const calcTrend = (values) => {
  if (!values?.length || values.length < 2) return undefined;
  const mid = Math.floor(values.length / 2);
  const recent = values.slice(mid).reduce((s, v) => s + v, 0);
  const prior = values.slice(0, mid).reduce((s, v) => s + v, 0);
  if (prior === 0) return recent > 0 ? 100 : 0;
  return Math.round(((recent - prior) / prior) * 1000) / 10;
};

const DashboardPage = () => {
  const { isAdmin } = useAuth();
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/dashboard'),
      api.get('/riwayat').catch(() => ({ data: [] })),
    ])
      .then(([dash, hist]) => {
        setData(dash.data);
        setHistory(hist.data || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const total = data?.total_prediksi || 0;
  const totalCluster = data?.distribusi_cluster?.reduce((s, c) => s + c.jumlah, 0) || 0;

  const clusterChartData = useMemo(() =>
    (data?.distribusi_cluster || []).map((item) => {
      const c = getCluster(item.cluster_id);
      return {
        name: `Cluster ${item.cluster_id}`,
        fullName: c.name,
        jumlah: item.jumlah,
        fill: c.color,
      };
    }),
  [data]);

  const pieData = useMemo(() =>
    clusterChartData.map((d) => ({ name: d.fullName, value: d.jumlah, fill: d.fill })),
  [clusterChartData]);

  const weeklyTrend = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const found = data?.tren_prediksi?.find((t) => t.tanggal?.startsWith(key));
      days.push({
        tanggal: fmtShortDate(d),
        jumlah: found?.jumlah || 0,
      });
    }
    return days;
  }, [data]);

  const monthlyTrend = useMemo(() => {
    const months = {};
    history.forEach((h) => {
      const key = new Date(h.created_at).toISOString().slice(0, 7);
      months[key] = (months[key] || 0) + 1;
    });
    return Object.entries(months)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([key, jumlah]) => ({ bulan: fmtMonth(key + '-01'), jumlah }));
  }, [history]);

  const prediksiTrend = calcTrend(weeklyTrend.map((d) => d.jumlah));
  const clusterTrend = calcTrend(clusterChartData.map((d) => d.jumlah));
  const monthlyValues = monthlyTrend.map((d) => d.jumlah);
  const aktivitasTrend = calcTrend(monthlyValues);

  const activities = useMemo(() =>
    [...history]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 20)
      .map((h) => ({
        id: `act-${h.id}`,
        waktu: h.created_at,
        aktivitas: `Prediksi ${getCropName(h.hasil_rf)}`,
        pengguna: h.user?.name || 'Anda',
        status: 'success',
      })),
  [history]);

  const predictionColumns = useMemo(() => [
    {
      key: 'created_at',
      header: 'Tanggal',
      sortable: true,
      sortValue: (r) => new Date(r.created_at),
      accessor: (r) => fmtDate(r.created_at),
      searchValue: (r) => fmtDate(r.created_at),
    },
    ...(isAdmin ? [{
      key: 'user',
      header: 'Pengguna',
      sortable: true,
      sortValue: (r) => r.user?.name || '',
      accessor: (r) => r.user?.name || '—',
      searchValue: (r) => r.user?.name || '',
    }] : []),
    {
      key: 'hasil_rf',
      header: 'Rekomendasi',
      sortable: true,
      sortValue: (r) => r.hasil_rf,
      searchValue: (r) => getCropName(r.hasil_rf),
      render: (r) => <Badge variant="success">{getCropName(r.hasil_rf)}</Badge>,
    },
    {
      key: 'cluster_id',
      header: 'Cluster',
      sortable: true,
      sortValue: (r) => r.cluster_id,
      render: (r) => (
        <Badge variant={r.cluster_id === 1 ? 'warning' : r.cluster_id === 2 ? 'success' : 'info'}>
          {getCluster(r.cluster_id).short}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: () => <Badge variant="success">Selesai</Badge>,
    },
  ], [isAdmin]);

  const activityColumns = useMemo(() => [
    {
      key: 'waktu',
      header: 'Waktu',
      sortable: true,
      sortValue: (r) => new Date(r.waktu),
      accessor: (r) => fmtDate(r.waktu),
      searchValue: (r) => r.aktivitas + r.pengguna,
    },
    {
      key: 'aktivitas',
      header: 'Aktivitas',
      sortable: true,
      sortValue: (r) => r.aktivitas,
      accessor: (r) => r.aktivitas,
    },
    ...(isAdmin ? [{
      key: 'pengguna',
      header: 'Pengguna',
      sortable: true,
      sortValue: (r) => r.pengguna,
      accessor: (r) => r.pengguna,
    }] : []),
    {
      key: 'status',
      header: 'Status',
      render: (r) => <Badge variant={r.status}>{r.status === 'success' ? 'Berhasil' : r.status}</Badge>,
    },
  ], [isAdmin]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center space-y-3">
          <div className="spinner w-8 h-8 border-2 mx-auto" />
          <p className="text-content-secondary text-sm">Memuat dashboard…</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Monitor aktivitas sistem AgroPredict secara real-time."
        date={todayFormatted}
        breadcrumbs={[{ label: 'Beranda', to: '/dashboard' }, { label: 'Dashboard' }]}
        actions={
          <>
            <Link to="/prediksi" className="btn-secondary">
              <Plus className="icon-sm" strokeWidth={1.75} />
              Prediksi Baru
            </Link>
            <Link to="/riwayat" className="btn-primary">
              Lihat Riwayat
              <ArrowRight className="icon-sm" strokeWidth={1.75} />
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={BrainCircuit}
          label="Total Prediksi"
          value={total.toLocaleString('id-ID')}
          sub={isAdmin ? 'Seluruh pengguna' : 'Prediksi Anda'}
          variant="blue"
          trend={prediksiTrend}
          delay={0}
        />
        <StatCard
          icon={Users}
          label="Total Pengguna"
          value={isAdmin ? (data?.total_user ?? '—') : 1}
          sub={isAdmin ? `${data?.total_admin ?? 0} administrator` : 'Akun aktif'}
          variant="purple"
          delay={1}
        />
        <StatCard
          icon={Sprout}
          label="Tanaman Dominan"
          value={data?.tanaman_terbanyak ? getCropName(data.tanaman_terbanyak) : '—'}
          sub="Rekomendasi paling sering"
          variant="green"
          trend={aktivitasTrend}
          delay={2}
        />
        <StatCard
          icon={MapPinned}
          label="Total Cluster"
          value={totalCluster.toLocaleString('id-ID')}
          sub="Distribusi lahan terklasifikasi"
          variant="amber"
          trend={clusterTrend}
          delay={3}
        />
      </div>

      {total > 0 ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <Card interactive reveal revealDelay={4}>
              <h3 className="text-[15px] font-semibold text-content-primary tracking-tight mb-1">Distribusi Cluster</h3>
              <p className="text-sm text-content-secondary mb-6">Jumlah prediksi per kategori lahan</p>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={clusterChartData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--sf-text-secondary)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: 'var(--sf-text-secondary)' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="jumlah" name="Prediksi" radius={[4, 4, 0, 0]}>
                    {clusterChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>

            <Card interactive reveal revealDelay={5}>
              <h3 className="text-[15px] font-semibold text-content-primary tracking-tight mb-1">Proporsi Cluster</h3>
              <p className="text-sm text-content-secondary mb-6">Persentase distribusi cluster lahan</p>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={2}
                    dataKey="value"
                    nameKey="name"
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                  <Legend
                    wrapperStyle={{ fontSize: 12 }}
                    formatter={(value) => <span className="text-content-secondary">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <Card interactive reveal revealDelay={6}>
              <div className="flex items-center gap-2 mb-1">
                <Activity className="icon-sm text-content-secondary" strokeWidth={1.75} />
                <h3 className="text-[15px] font-semibold text-content-primary tracking-tight">Aktivitas Prediksi</h3>
              </div>
              <p className="text-sm text-content-secondary mb-6">Tren 7 hari terakhir</p>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={weeklyTrend} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis dataKey="tanggal" tick={{ fontSize: 12, fill: 'var(--sf-text-secondary)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: 'var(--sf-text-secondary)' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="jumlah"
                    name="Prediksi"
                    stroke="#2563EB"
                    fill="#2563EB"
                    fillOpacity={0.08}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Card>

            <Card interactive reveal revealDelay={7}>
              <h3 className="text-[15px] font-semibold text-content-primary tracking-tight mb-1">Tren Prediksi Bulanan</h3>
              <p className="text-sm text-content-secondary mb-6">Agregasi prediksi per bulan</p>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart
                  data={monthlyTrend.length ? monthlyTrend : [{ bulan: '—', jumlah: 0 }]}
                  margin={{ top: 4, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis dataKey="bulan" tick={{ fontSize: 12, fill: 'var(--sf-text-secondary)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: 'var(--sf-text-secondary)' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="jumlah"
                    name="Prediksi"
                    stroke="#16A34A"
                    strokeWidth={2}
                    dot={{ r: 3, fill: '#16A34A' }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <DataTable
              title="Prediksi Terbaru"
              description="Riwayat prediksi terakhir"
              data={history.slice(0, 50)}
              columns={predictionColumns}
              searchPlaceholder="Cari tanaman atau pengguna..."
              emptyMessage="Belum ada prediksi"
              revealDelay={5}
            />
            <DataTable
              title="Aktivitas Terbaru"
              description="Log aktivitas sistem"
              data={activities}
              columns={activityColumns}
              searchPlaceholder="Cari aktivitas..."
              emptyMessage="Belum ada aktivitas"
              revealDelay={6}
            />
          </div>
        </>
      ) : (
        <Card className="relative overflow-hidden text-center py-12 sm:py-16 md:py-20 px-4 sm:px-6 animate-fade-up stagger-4">
          <div
            className="absolute inset-0 pointer-events-none"
            aria-hidden="true"
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-accent opacity-[0.04] rounded-full blur-3xl" />
            <div className="absolute top-1/3 right-1/4 w-32 h-32 bg-gradient-cyan opacity-[0.06] rounded-full blur-2xl" />
          </div>

          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-gradient-icon-blue flex items-center justify-center mx-auto mb-6 shadow-md">
              <BrainCircuit className="w-9 h-9 text-white" strokeWidth={1.5} />
            </div>
            <h3 className="text-xl font-bold text-content-primary tracking-tight">Belum Ada Data Prediksi</h3>
            <p className="text-[15px] text-content-secondary mt-3 mb-8 max-w-md mx-auto leading-relaxed">
              Mulai analisis lahan pertama untuk melihat statistik, visualisasi, dan insight di dashboard Anda.
            </p>
            <Link to="/prediksi" className="btn-primary inline-flex px-6 py-3">
              <Plus className="icon-sm" strokeWidth={1.75} />
              Mulai Prediksi
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
};

export default DashboardPage;
