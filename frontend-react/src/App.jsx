import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastContainer, useToast } from './components/Toast';
import DashboardLayout from './components/layout/DashboardLayout';
import { ProtectedRoute, AdminRoute, GuestRoute } from './components/RouteGuards';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import PredictionPage from './pages/PredictionPage';
import HistoryPage from './pages/HistoryPage';
import UserManagementPage from './pages/UserManagementPage';
import ClusterManagementPage from './pages/ClusterManagementPage';
import DatasetManagementPage from './pages/DatasetManagementPage';
import SettingsPage from './pages/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';

function AppContent() {
  const { toasts, removeToast, toast } = useToast();

  return (
    <>
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <Routes>
        {/* Public */}
        <Route path="/" element={<GuestRoute><LandingPage /></GuestRoute>} />
        <Route path="/login" element={<GuestRoute><LoginPage toast={toast} /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><RegisterPage toast={toast} /></GuestRoute>} />

        {/* Protected — dashboard layout */}
        <Route element={<ProtectedRoute><DashboardLayout toast={toast} /></ProtectedRoute>}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/prediksi" element={<PredictionPage toast={toast} />} />
          <Route path="/riwayat" element={<HistoryPage toast={toast} />} />
          <Route path="/pengaturan" element={<SettingsPage />} />
          <Route path="/users" element={<AdminRoute><UserManagementPage toast={toast} /></AdminRoute>} />
          <Route path="/cluster" element={<AdminRoute><ClusterManagementPage toast={toast} /></AdminRoute>} />
          <Route path="/dataset" element={<AdminRoute><DatasetManagementPage toast={toast} /></AdminRoute>} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
