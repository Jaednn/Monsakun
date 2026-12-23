// Komponen pelindung halaman (Presentation Layer).
// Mengecek apakah user sudah login dan memiliki peran yang sesuai sebelum menampilkan isi halaman.
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Menampilkan halaman loading saat sesi masih dicek, mengarahkan ke login bila belum masuk,
// atau mengalihkan ke halaman sesuai peran jika user mencoba membuka area yang bukan haknya.
export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-600">
        Memuat sesi...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/beranda'} replace />;
  }

  return children;
}
