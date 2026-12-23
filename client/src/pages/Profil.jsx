// Halaman Profil Siswa read-only (Presentation Layer).
import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import NavBar from '../components/NavBar.jsx';
import Mascot from '../components/Mascot.jsx';

export default function Profil() {
  const { user, logout } = useAuth();
  const [levels, setLevels] = useState([]);

  useEffect(() => {
    apiFetch('/api/level')
      .then(setLevels)
      .catch(() => {});
  }, []);

  const totalBintang = levels.reduce((acc, l) => acc + l.bintang, 0);
  const totalSoalBenar = levels.reduce((acc, l) => acc + l.soal_benar, 0);
  const totalSoal = levels.reduce((acc, l) => acc + l.total_soal, 0);
  const levelSelesai = levels.filter((l) => l.total_soal > 0 && l.soal_benar >= l.total_soal).length;

  return (
    <div className="min-h-screen bg-monsakun-cream">
      <NavBar totalBintang={totalBintang} />
      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        <div className="card-warm p-7 space-y-6 animate-pop">
          {/* Header Akun */}
          <div className="flex flex-wrap items-center gap-4 pb-5 border-b-2 border-slate-100">
            <div className="p-2 rounded-3xl bg-sky-50 border-2 border-sky-200">
              <Mascot mood="ramah" size={72} />
            </div>
            <div className="space-y-1">
              <h1 className="font-display font-extrabold text-3xl text-monsakun-ink leading-tight">
                {user?.nama}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-mono font-bold text-monsakun-muted">@{user?.username}</span>
                <span className="px-3 py-0.5 rounded-full bg-monsakun-eventFill border-2 border-sky-200 text-monsakun-eventText font-bold text-xs">
                  Kelas {user?.kelas} 
                </span>
              </div>
            </div>
          </div>

          {/* 3 Kartu Statistik Pastel */}
          <div className="space-y-2">
            <h2 className="font-display font-extrabold text-lg text-monsakun-ink">
              Ringkasan Progres
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="p-4 rounded-2xl bg-amber-100 border-2 border-amber-300 shadow-[0_4px_0_#FCD34D] text-center">
                <div className="text-xs font-bold text-amber-800">Total Bintang</div>
                <div className="font-display font-extrabold text-2xl text-amber-900 mt-1">
                  ★ {totalBintang}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-sky-100 border-2 border-sky-300 shadow-[0_4px_0_#7DD3FC] text-center">
                <div className="text-xs font-bold text-sky-800">Soal Selesai</div>
                <div className="font-display font-extrabold text-2xl text-sky-900 mt-1">
                  {totalSoalBenar} / {totalSoal}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-100 border-2 border-emerald-300 shadow-[0_4px_0_#86EFAC] text-center">
                <div className="text-xs font-bold text-emerald-800">Level Selesai</div>
                <div className="font-display font-extrabold text-2xl text-emerald-900 mt-1">
                  {levelSelesai} / 3
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button type="button" onClick={logout} className="btn-danger text-sm px-6">
              Logout
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
