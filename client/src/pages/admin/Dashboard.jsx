// Halaman ringkasan Dashboard Guru / Admin (Presentation Layer).
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../api/client.js';
import AdminLayout from '../../components/AdminLayout.jsx';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/api/admin/statistik')
      .then(setStats)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-monsakun-ink">
            Dashboard Guru
          </h1>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border-2 border-rose-300 text-rose-700 rounded-2xl text-sm font-bold">
            {error}
          </div>
        )}

        {stats ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 bg-white border-2 border-sky-200 rounded-3xl shadow-[0_4px_0_#BAE6FD]">
              <div className="text-xs font-bold text-monsakun-muted">Jumlah Siswa</div>
              <div className="font-display font-extrabold text-4xl text-monsakun-eventText mt-1">
                {stats.jumlah_siswa}
              </div>
            </div>
            <div className="p-5 bg-white border-2 border-emerald-200 rounded-3xl shadow-[0_4px_0_#A7F3D0]">
              <div className="text-xs font-bold text-monsakun-muted">Jumlah Soal</div>
              <div className="font-display font-extrabold text-4xl text-emerald-700 mt-1">
                {stats.jumlah_soal}
              </div>
            </div>
            <div className="p-5 bg-white border-2 border-amber-200 rounded-3xl shadow-[0_4px_0_#FDE68A]">
              <div className="text-xs font-bold text-monsakun-muted">Rata-rata Bintang Siswa</div>
              <div className="font-display font-extrabold text-4xl text-amber-700 mt-1">
                ★ {stats.rata_rata_bintang}
              </div>
            </div>
          </div>
        ) : (
          !error && <p className="text-sm font-semibold text-monsakun-muted">Memuat ringkasan...</p>
        )}

        <div className="bg-white border-2 border-slate-200 rounded-3xl p-5 flex flex-wrap gap-3 items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-lg text-monsakun-ink">Aksi Cepat</h2>
            <p className="text-xs font-semibold text-monsakun-muted">
              Kelola soal cerita, kunci jawaban alternatif, dan rekap hasil siswa.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/admin/soal/baru" className="btn-primary text-sm">
              + Tambah Soal Baru
            </Link>
            <Link to="/admin/soal" className="btn-secondary text-sm">
              Kelola Bank Soal
            </Link>
            <Link to="/admin/siswa" className="btn-secondary text-sm">
              Data & Hasil Siswa
            </Link>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
