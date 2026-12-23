// Pengatur rute (alamat halaman) utama aplikasi React (Presentation Layer).
// Membungkus seluruh halaman dengan AuthProvider agar data login bisa dipakai di mana saja.
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Daftar from './pages/Daftar.jsx';
import Beranda from './pages/Beranda.jsx';
import Level from './pages/Level.jsx';
import Main from './pages/Main.jsx';
import Ranking from './pages/Ranking.jsx';
import Profil from './pages/Profil.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import DaftarSoal from './pages/admin/DaftarSoal.jsx';
import FormSoal from './pages/admin/FormSoal.jsx';
import DaftarSiswa from './pages/admin/DaftarSiswa.jsx';

// Mengarahkan user otomatis dari alamat utama sesuai status login dan perannya.
// Jika belum login pindah ke login; jika admin ke admin; jika siswa ke beranda.
function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/beranda'} replace />;
}

// Komponen utama yang mendaftarkan semua halaman publik, siswa, dan admin beserta proteksinya.
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/daftar" element={<Daftar />} />

          <Route
            path="/beranda"
            element={
              <ProtectedRoute role="siswa">
                <Beranda />
              </ProtectedRoute>
            }
          />
          <Route
            path="/level/:n"
            element={
              <ProtectedRoute role="siswa">
                <Level />
              </ProtectedRoute>
            }
          />
          <Route
            path="/main/:soalId"
            element={
              <ProtectedRoute role="siswa">
                <Main />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ranking"
            element={
              <ProtectedRoute>
                <Ranking />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profil"
            element={
              <ProtectedRoute role="siswa">
                <Profil />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/soal"
            element={
              <ProtectedRoute role="admin">
                <DaftarSoal />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/soal/baru"
            element={
              <ProtectedRoute role="admin">
                <FormSoal />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/soal/:id/edit"
            element={
              <ProtectedRoute role="admin">
                <FormSoal />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/siswa"
            element={
              <ProtectedRoute role="admin">
                <DaftarSiswa />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<HomeRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
