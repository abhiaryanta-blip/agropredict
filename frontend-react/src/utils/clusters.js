export const clusterInfo = {
  1: { name: 'Kering Rendah Hara', short: 'Kering', color: '#D97706' },
  2: { name: 'Subur Lembab', short: 'Subur', color: '#16A34A' },
  3: { name: 'Netral Sedang', short: 'Netral', color: '#2563EB' },
};

export const getCluster = (id) =>
  clusterInfo[id] || { name: `Cluster ${id}`, short: `C${id}`, color: '#6B7280' };

export const clusterBadge = {
  1: 'badge-warning',
  2: 'badge-success',
  3: 'badge-info',
};
