import React from 'react';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';

export default function SettingsPage() {
  const { user, isAdmin } = useAuth();

  return (
    <div>
      <PageHeader
        title="Pengaturan"
        description="Kelola preferensi akun dan konfigurasi sistem."
        breadcrumbs={[
          { label: 'Beranda', to: '/dashboard' },
          { label: 'Pengaturan' },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <h3 className="text-sm font-semibold text-content-primary mb-4">Profil Akun</h3>
          <dl className="space-y-4">
            <div>
              <dt className="sf-label">Nama</dt>
              <dd className="text-sm text-content-primary font-medium">{user?.name}</dd>
            </div>
            <div>
              <dt className="sf-label">Email</dt>
              <dd className="text-sm text-content-primary font-medium">{user?.email}</dd>
            </div>
            <div>
              <dt className="sf-label">Peran</dt>
              <dd className="mt-1">
                <Badge variant={isAdmin ? 'info' : 'neutral'}>
                  {isAdmin ? 'Administrator' : 'Pengguna'}
                </Badge>
              </dd>
            </div>
          </dl>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-content-primary mb-4">Preferensi Sistem</h3>
          <dl className="space-y-4">
            <div>
              <dt className="sf-label">Bahasa</dt>
              <dd className="text-sm text-content-primary font-medium">Bahasa Indonesia</dd>
            </div>
            <div>
              <dt className="sf-label">Zona Waktu</dt>
              <dd className="text-sm text-content-primary font-medium">WIB (UTC+7)</dd>
            </div>
            <div>
              <dt className="sf-label">Notifikasi</dt>
              <dd className="text-sm text-content-primary font-medium">Aktif</dd>
            </div>
          </dl>
        </Card>
      </div>
    </div>
  );
}
