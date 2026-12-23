// Halaman daftar 10 soal di dalam satu level (Presentation Layer).
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../api/client.js';
import NavBar from '../components/NavBar.jsx';

const LEVEL_TITLES = {
  1: 'Level 1: Penjumlahan',
  2: 'Level 2: Pengurangan',
  3: 'Level 3: Perkalian & Pembagian',
};

export default function Level() {
  const { n } = useParams();
  const navigate = useNavigate();
  const [soalList, setSoalList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    apiFetch(`/api/soal?level=${n}`)
      .then((data) => {
        if (active) setSoalList(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [n]);

  const selesaiCount = soalList.filter((s) => s.status === 'selesai').length;
  const totalBintang = soalList.reduce((acc, s) => acc + s.bintang, 0);

  return (
    <div className="min-h-screen bg-monsakun-cream">
      <NavBar totalBintang={totalBintang} />
      <main className="max-w-5xl mx-auto px-4 py-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link to="/beranda" className="btn-secondary py-1.5 text-sm">
            ← Kembali ke Beranda
          </Link>
        </div>

        {/* Banner Level */}
        <div className="bg-monsakun-blue rounded-3xl border-2 border-monsakun-blueEdge shadow-[0_5px_0_#1D4ED8] p-6 flex flex-wrap items-center justify-between gap-4 text-white">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-yellow-200">
              Pilih Soal Cerita
            </p>
            <h1 className="font-display font-extrabold text-3xl leading-tight">
              {LEVEL_TITLES[n] || `Level ${n}`}
            </h1>
          </div>
          <span className="px-4 py-2 rounded-2xl bg-monsakun-yellow border-2 border-amber-500 shadow-[0_3px_0_#D97706] text-monsakun-ink font-display font-extrabold text-sm">
            {selesaiCount} / {soalList.length} Selesai
          </span>
        </div>

        {loading && (
          <div className="card-warm p-8 text-center text-sm font-bold text-monsakun-muted">
            Memuat daftar soal...
          </div>
        )}

        {error && (
          <div className="card-warm p-5 border-rose-300 bg-rose-50 text-sm text-rose-700 space-y-3">
            <p className="font-bold">{error}</p>
            <button type="button" onClick={() => navigate('/beranda')} className="btn-primary text-sm">
              Kembali ke Beranda
            </button>
          </div>
        )}

        {!loading && !error && soalList.length === 0 && (
          <div className="card-warm p-8 text-center text-sm font-semibold text-monsakun-muted">
            Belum ada soal untuk kelas/level ini, hubungi guru.
          </div>
        )}

        {/* Grid 10 Kartu Soal */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {soalList.map((s) => {
            const done = s.status === 'selesai';
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => navigate(`/main/${s.id}`)}
                className={`text-left p-4 rounded-3xl border-2 transition hover:-translate-y-0.5 flex items-center justify-between gap-3 ${
                  done
                    ? 'bg-emerald-50 border-emerald-400 shadow-[0_4px_0_#6EE7B7]'
                    : 'bg-white border-monsakun-border shadow-[0_4px_0_#E6DEC8] hover:border-monsakun-eventBorder'
                }`}
              >
                <div className="space-y-1">
                  <div className="text-xs font-extrabold text-monsakun-muted">Soal #{s.urutan}</div>
                  <div className="inline-block px-3 py-1 rounded-xl bg-monsakun-cream border-2 border-monsakun-border font-display font-extrabold text-xl text-monsakun-ink">
                    {s.ekspresi}
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                      done ? 'bg-emerald-200 text-emerald-800' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {done ? 'Selesai' : 'Belum'}
                  </span>
                  <div className="text-lg leading-none text-amber-400 tracking-wide">
                    {'★'.repeat(s.bintang)}
                    <span className="text-slate-300">{'★'.repeat(3 - s.bintang)}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}
