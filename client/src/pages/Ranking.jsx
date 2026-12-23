// Halaman Papan Peringkat Kelas (Presentation Layer).
import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import NavBar from '../components/NavBar.jsx';

const PODIUM_STYLES = [
  'bg-amber-100 border-amber-400 shadow-[0_4px_0_#F59E0B]',
  'bg-slate-100 border-slate-300 shadow-[0_4px_0_#94A3B8]',
  'bg-orange-100 border-orange-300 shadow-[0_4px_0_#FB923C]',
];

export default function Ranking() {
  const { user } = useAuth();
  const [kelas, setKelas] = useState(user?.kelas || 4);
  const [data, setData] = useState({ top: [], saya: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    apiFetch(`/api/ranking?kelas=${kelas}`)
      .then((res) => {
        if (active) setData(res);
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
  }, [kelas]);

  const top3 = data.top.slice(0, 3);

  return (
    <div className="min-h-screen bg-monsakun-cream">
      <NavBar totalBintang={data.saya ? data.saya.bintang : null} />
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-5">
        {/* Banner + Filter Kelas */}
        <div className="bg-monsakun-blue rounded-3xl border-2 border-monsakun-blueEdge shadow-[0_5px_0_#1D4ED8] p-6 flex flex-wrap items-center justify-between gap-4 text-white">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-yellow-200">
              Leaderboard
            </p>
            <h1 className="font-display font-extrabold text-3xl leading-tight">
              Papan Peringkat Kelas {kelas}
            </h1>
          </div>

          <div className="flex gap-1.5 bg-white/20 p-1 rounded-2xl border border-white/30">
            {[4, 5, 6].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKelas(k)}
                className={`px-3.5 py-1.5 rounded-xl font-display font-bold text-sm transition ${
                  kelas === k
                    ? 'bg-monsakun-yellow text-monsakun-ink border-2 border-amber-500'
                    : 'text-white hover:bg-white/15 border-2 border-transparent'
                }`}
              >
                Kelas {k}
              </button>
            ))}
          </div>
        </div>

        {/* Highlight Posisi Saya */}
        {data.saya && (
          <div className="p-4 bg-monsakun-resultFill border-2 border-monsakun-resultBorder shadow-[0_4px_0_#F59E0B] rounded-2xl text-sm font-bold text-amber-950 flex flex-wrap items-center justify-between gap-2">
            <span>Posisi kamu saat ini</span>
            <span className="font-display font-extrabold text-base">
              Peringkat #{data.saya.peringkat} · ★ {data.saya.bintang} bintang
            </span>
          </div>
        )}

        {error && (
          <div className="p-3 bg-rose-50 border-2 border-rose-300 text-rose-700 rounded-2xl text-sm font-bold">
            {error}
          </div>
        )}

        {loading ? (
          <div className="card-warm p-8 text-center text-sm font-bold text-monsakun-muted">
            Memuat ranking...
          </div>
        ) : (
          <>
            {/* Podium Top 3 */}
            {top3.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {top3.map((row, idx) => (
                  <div
                    key={row.id}
                    className={`p-4 rounded-3xl border-2 text-center space-y-1 ${PODIUM_STYLES[idx]}`}
                  >
                    <div className="font-display font-extrabold text-2xl">
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'} #{row.peringkat}
                    </div>
                    <div className="font-display font-extrabold text-lg text-monsakun-ink truncate">
                      {row.nama}
                    </div>
                    <div className="text-xs font-bold text-monsakun-muted">
                      ★ {row.bintang} bintang
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Tabel Top 10 */}
            <div className="card-warm overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-monsakun-cream border-b-2 border-monsakun-border font-display text-monsakun-ink">
                  <tr>
                    <th className="p-3.5">Peringkat</th>
                    <th className="p-3.5">Nama</th>
                    <th className="p-3.5 text-right">Bintang</th>
                  </tr>
                </thead>
                <tbody>
                  {data.top.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="p-6 text-center text-monsakun-muted font-semibold">
                        Belum ada siswa di kelas ini.
                      </td>
                    </tr>
                  ) : (
                    data.top.map((row) => (
                      <tr
                        key={row.id}
                        className={`border-b border-slate-100 last:border-b-0 ${
                          row.id === user?.id ? 'bg-monsakun-eventFill font-extrabold' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="p-3.5 font-display font-bold">#{row.peringkat}</td>
                        <td className="p-3.5">{row.nama}</td>
                        <td className="p-3.5 text-right font-display font-bold text-amber-600">
                          ★ {row.bintang}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
