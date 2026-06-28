export const ROUTE_META = {
  '/dashboard': { title: 'Dashboard', breadcrumb: 'Dashboard' },
  '/prediksi': { title: 'Prediksi', breadcrumb: 'Prediksi' },
  '/cluster': { title: 'Cluster Lahan', breadcrumb: 'Cluster Lahan' },
  '/riwayat': { title: 'Riwayat', breadcrumb: 'Riwayat' },
  '/users': { title: 'Pengguna', breadcrumb: 'Pengguna' },
  '/pengaturan': { title: 'Pengaturan', breadcrumb: 'Pengaturan' },
};

export const getRouteMeta = (pathname) =>
  ROUTE_META[pathname] || { title: 'AgroPredict', breadcrumb: 'Halaman' };
