import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { DataProvider } from './context/DataContext';

// Layouts
import PublicLayout from './pages/PublicLayout';
import AdminLayout from './pages/AdminLayout';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import Pendaftaran from './pages/public/Pendaftaran';
import Jadwal from './pages/public/Jadwal';
import Klasemen from './pages/public/Klasemen';
import Kontak from './pages/public/Kontak';

// Admin Pages
import Login from './pages/admin/Login';
import Dashboard from './pages/admin/Dashboard';
import ManajemenLomba from './pages/admin/ManajemenLomba';
import ManajemenPeserta from './pages/admin/ManajemenPeserta';
import SertifikatJuara from './pages/admin/SertifikatJuara';
import BeritaAcara from './pages/admin/BeritaAcara';
import Laporan, { ProgressLaporanPage, JuaraLaporanPage, KlasemenLaporanPage } from './pages/admin/Laporan';
import ManajemenUser from './pages/admin/ManajemenUser';
import Pengaturan from './pages/admin/Pengaturan';

// Utils
import ProtectedRoute from './components/ProtectedRoute';


function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <SettingsProvider>
          <DataProvider>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<PublicLayout />}>
                <Route index element={<LandingPage />} />
                <Route path="pendaftaran" element={<Pendaftaran />} />
                <Route path="jadwal" element={<Jadwal />} />
                <Route path="klasemen" element={<Klasemen />} />
                <Route path="kontak" element={<Kontak />} />
              </Route>

              {/* Auth Route */}
              <Route path="/login" element={<Login />} />

              {/* Admin Routes */}
              <Route path="/admin" element={<ProtectedRoute />}>
                <Route element={<AdminLayout />}>
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="manajemen-lomba" element={<ManajemenLomba />} />
                    <Route path="sertifikat-juara" element={<SertifikatJuara />} />
                    <Route path="manajemen-peserta" element={<ManajemenPeserta />} />
                    <Route path="berita-acara" element={<BeritaAcara />} />
                    <Route path="laporan" element={<Laporan />}>
                        <Route index element={<Navigate to="progress" replace />} />
                        <Route path="progress" element={<ProgressLaporanPage />} />
                        <Route path="juara" element={<JuaraLaporanPage />} />
                        <Route path="klasemen" element={<KlasemenLaporanPage />} />
                    </Route>
                    <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                      <Route path="manajemen-user" element={<ManajemenUser />} />
                      <Route path="pengaturan" element={<Pengaturan />} />
                    </Route>
                    <Route index element={<Navigate to="dashboard" replace />} />
                </Route>
              </Route>
              
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </DataProvider>
        </SettingsProvider>
      </AuthProvider>
    </HashRouter>
  );
}

export default App;
