// Halaman Beranda & Peta Level siswa (Presentation Layer).
// Menggabungkan tampilan 01 · Beranda siswa dan 02 · Peta misi dari desain Figma.
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import NavBar from '../components/NavBar.jsx';
import ilustrasiHero from '../assets/ilustrasi-beranda.png';

const LEVEL_META = {
  1: { judul: 'Penjumlahan', simbol: '+', sub: 'Cerita bertambah' },
  2: { judul: 'Pengurangan', simbol: '−', sub: 'Cerita berkurang' },
  3: { judul: 'Perkalian & Pembagian', simbol: '× ÷', sub: 'Kelompok & bagi rata' },
};

const LANGKAH = [
  {
    no: 1,
    judul: 'Baca hitungannya',
    ket: 'Lihat angka dan tanda operasi.',
    style: 'bg-sky-100 border-sky-300 shadow-[0_4px_0_#7DD3FC]',
    badge: 'bg-sky-200 text-sky-800',
  },
  {
    no: 2,
    judul: 'Susun kartunya',
    ket: 'Isi dua Kejadian dan satu Hasil.',
    style: 'bg-amber-100 border-amber-300 shadow-[0_4px_0_#FCD34D]',
    badge: 'bg-amber-200 text-amber-800',
  },
  {
    no: 3,
    judul: 'Periksa ceritamu',
    ket: 'Cek apakah cerita dan hitungannya cocok.',
    style: 'bg-emerald-100 border-emerald-300 shadow-[0_4px_0_#86EFAC]',
    badge: 'bg-emerald-200 text-emerald-800',
  },
];

export default function Beranda() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lockNotice, setLockNotice] = useState('');

  const loadLevels = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/api/level');
      setLevels(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLevels();
  }, []);

  const totalBintang = levels.reduce((acc, l) => acc + l.bintang, 0);
  const activeLevel =
    levels.find((l) => l.terbuka && l.total_soal > 0 && l.soal_benar < l.total_soal) ||
    levels.find((l) => l.terbuka) ||
    { level: 1 };

  return (
    <div className="min-h-screen bg-monsakun-cream">
      <NavBar totalBintang={totalBintang} />
      <main className="max-w-6xl mx-auto px-4 py-7 space-y-8">
        {/* Sapaan */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
           
            <h1 className="font-display font-extrabold text-3xl md:text-4xl text-monsakun-ink">
              Halo, {user?.nama}!
            </h1>
          </div>
          <span className="px-4 py-1.5 rounded-full bg-monsakun-eventFill border-2 border-sky-200 text-monsakun-eventText font-bold text-sm">
            Kelas {user?.kelas}
          </span>
        </div>

        {/* Hero Banner Biru Langit */}
        <section className="bg-monsakun-blue rounded-3xl border-2 border-monsakun-blueEdge shadow-[0_6px_0_#1D4ED8] p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 text-white">
          <div className="space-y-3 max-w-xl">
            <span className="inline-block px-3 py-1 rounded-full bg-white/20 border border-white/40 text-xs font-extrabold uppercase tracking-wider text-yellow-200">
              Lanjutkan Level {activeLevel.level}
            </span>
            <h2 className="font-display font-extrabold text-3xl md:text-5xl leading-tight">
              Satu hitungan. Banyak cerita!
            </h2>
            <p className="text-sm md:text-base text-sky-50 font-semibold">
              Pilih kartu kalimat dan susun cerita yang cocok dengan hitungan.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => navigate(`/level/${activeLevel.level}`)}
                className="btn-primary text-base px-6 py-3"
              >
                Lanjut bermain →
              </button>
            </div>
          </div>

          {/* Ilustrasi kartu Kejadian & Hasil */}
          <div className="shrink-0">
            <img
              src={ilustrasiHero}
              alt="Ilustrasi kartu Kejadian dan Hasil"
              className="w-64 md:w-80 lg:w-96 h-auto object-contain select-none"
            />
          </div>
        </section>

        {lockNotice && (
          <div className="p-3.5 bg-amber-50 border-2 border-amber-300 shadow-[0_3px_0_#FCD34D] text-amber-950 rounded-2xl text-sm font-bold animate-pop">
            {lockNotice}
          </div>
        )}

        {error && (
          <div className="card-warm p-4 border-rose-300 bg-rose-50 text-sm text-rose-700 space-y-2">
            <p className="font-bold">{error}</p>
            <button type="button" onClick={loadLevels} className="btn-primary text-sm py-1.5">
              Coba Lagi
            </button>
          </div>
        )}

        {/* Daftar 3 Level (Peta Misi) */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-extrabold text-2xl text-monsakun-ink">Pilih levelmu</h2>
            <Link to="/ranking" className="text-sm font-extrabold text-monsakun-blue hover:underline">
              Lihat Ranking Kelas →
            </Link>
          </div>

          {loading ? (
            <p className="text-sm font-semibold text-monsakun-muted">Memuat level...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {levels.map((lvl) => {
                const meta = LEVEL_META[lvl.level] || { judul: `Level ${lvl.level}`, simbol: '?', sub: '' };
                const isDone = lvl.terbuka && lvl.total_soal > 0 && lvl.soal_benar >= lvl.total_soal;
                const percent = lvl.total_soal > 0 ? Math.round((lvl.soal_benar / lvl.total_soal) * 100) : 0;

                const cardTheme = !lvl.terbuka
                  ? 'bg-[#F8F5EC] border-2 border-dashed border-[#D6CEBC] text-monsakun-muted'
                  : isDone
                  ? 'bg-emerald-50 border-2 border-emerald-400 shadow-[0_5px_0_#6EE7B7] text-monsakun-ink'
                  : 'bg-monsakun-eventFill border-2 border-monsakun-eventBorder shadow-[0_5px_0_#38BDF8] text-monsakun-ink';

                return (
                  <div
                    key={lvl.level}
                    onClick={() => {
                      if (lvl.terbuka) {
                        setLockNotice('');
                        navigate(`/level/${lvl.level}`);
                      } else {
                        setLockNotice(`Selesaikan Level ${lvl.level - 1} dulu ya!`);
                      }
                    }}
                    className={`rounded-3xl p-5 flex flex-col justify-between gap-4 cursor-pointer transition hover:-translate-y-0.5 ${cardTheme}`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-xl bg-white/80 border border-slate-200 font-display font-extrabold text-sm">
                          0{lvl.level} · {meta.simbol}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                            !lvl.terbuka
                              ? 'bg-slate-200 text-slate-600'
                              : isDone
                              ? 'bg-emerald-200 text-emerald-800'
                              : 'bg-sky-200 text-sky-800'
                          }`}
                        >
                          {!lvl.terbuka ? 'Terkunci' : isDone ? 'Selesai' : 'Siap dimainkan'}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-display font-extrabold text-xl leading-snug">
                          {meta.judul}
                        </h3>
                        <p className="text-xs font-semibold opacity-75">{meta.sub} · Kelas {user?.kelas}</p>
                      </div>

                      {lvl.total_soal === 0 ? (
                        <p className="text-xs font-semibold opacity-75">
                          Belum ada soal untuk kelas/level ini, hubungi guru.
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs font-bold">
                            <span>{lvl.soal_benar}/{lvl.total_soal} soal</span>
                            <span>★ {lvl.bintang}</span>
                          </div>
                          <div className="h-2.5 bg-white/80 rounded-full overflow-hidden border border-black/5">
                            <div
                              className={`h-full rounded-full transition-all ${
                                isDone ? 'bg-emerald-500' : 'bg-monsakun-blue'
                              }`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <div>
                      {!lvl.terbuka ? (
                        <div className="w-full py-2 text-center rounded-2xl bg-slate-200/80 text-slate-600 font-display font-bold text-xs">
                          Selesaikan Level {lvl.level - 1}
                        </div>
                      ) : isDone ? (
                        <div className="btn-secondary w-full py-2 text-sm">Main lagi</div>
                      ) : (
                        <div className="btn-primary w-full py-2 text-sm">Mulai level →</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Cara Bermain */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-extrabold text-2xl text-monsakun-ink">Cara bermain</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {LANGKAH.map((step) => (
              <div key={step.no} className={`p-4 rounded-2xl border-2 flex items-center gap-3.5 ${step.style}`}>
                <span className={`w-11 h-11 rounded-2xl font-display font-extrabold text-xl flex items-center justify-center shrink-0 ${step.badge}`}>
                  {step.no}
                </span>
                <div>
                  <h3 className="font-display font-extrabold text-base text-monsakun-ink">{step.judul}</h3>
                  <p className="text-xs font-semibold text-monsakun-muted">{step.ket}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
