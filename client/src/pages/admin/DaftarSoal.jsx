// Halaman tabel Bank Soal Admin (Presentation Layer).
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../api/client.js';
import AdminLayout from '../../components/AdminLayout.jsx';

export default function DaftarSoal() {
  const [soalList, setSoalList] = useState([]);
  const [kelas, setKelas] = useState('');
  const [level, setLevel] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSoal = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (kelas) params.set('kelas', kelas);
      if (level) params.set('level', level);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const data = await apiFetch(`/api/admin/soal${qs}`);
      setSoalList(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [kelas, level]);

  useEffect(() => {
    loadSoal();
  }, [loadSoal]);

  const handleDelete = async (item) => {
    if (!window.confirm(`Hapus soal "${item.ekspresi}" (Kelas ${item.kelas} Level ${item.level})?`)) {
      return;
    }
    try {
      await apiFetch(`/api/admin/soal/${item.id}`, { method: 'DELETE' });
      loadSoal();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-extrabold text-3xl text-monsakun-ink">Bank Soal</h1>
          </div>
          <Link to="/admin/soal/baru" className="btn-primary text-sm">
            + Tambah Soal
          </Link>
        </div>

        <div className="flex flex-wrap gap-3 bg-white border-2 border-slate-200 rounded-2xl p-3.5 text-sm font-semibold">
          <label className="flex items-center gap-2 text-monsakun-muted">
            Kelas:
            <select
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              className="px-3 py-1.5 border-2 border-slate-200 rounded-xl bg-white text-monsakun-ink"
            >
              <option value="">Semua Kelas</option>
              <option value="4">Kelas 4</option>
              <option value="5">Kelas 5</option>
              <option value="6">Kelas 6</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-monsakun-muted">
            Level:
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="px-3 py-1.5 border-2 border-slate-200 rounded-xl bg-white text-monsakun-ink"
            >
              <option value="">Semua Level</option>
              <option value="1">Level 1</option>
              <option value="2">Level 2</option>
              <option value="3">Level 3</option>
            </select>
          </label>
          <span className="ml-auto self-center text-xs font-bold text-monsakun-muted">
            Total tampil: {soalList.length} soal
          </span>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border-2 border-rose-300 text-rose-700 rounded-2xl text-sm font-bold">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-sm font-semibold text-monsakun-muted">Memuat daftar soal...</p>
        ) : (
          <div className="bg-white border-2 border-slate-200 rounded-3xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b-2 border-slate-200 font-display text-monsakun-ink">
                <tr>
                  <th className="p-3.5">Kelas</th>
                  <th className="p-3.5">Level</th>
                  <th className="p-3.5">Urutan</th>
                  <th className="p-3.5">Ekspresi</th>
                  <th className="p-3.5">Jumlah Kunci</th>
                  <th className="p-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {soalList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-monsakun-muted font-semibold">
                      Tidak ada soal ditemukan.
                    </td>
                  </tr>
                ) : (
                  soalList.map((s) => (
                    <tr key={s.id} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50">
                      <td className="p-3.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-monsakun-eventFill text-monsakun-eventText font-bold text-xs">
                          Kelas {s.kelas}
                        </span>
                      </td>
                      <td className="p-3.5 font-semibold">Level {s.level}</td>
                      <td className="p-3.5 font-mono text-monsakun-muted">#{s.urutan}</td>
                      <td className="p-3.5 font-display font-extrabold text-base">{s.ekspresi}</td>
                      <td className="p-3.5 font-semibold">{s.jumlah_kunci} kunci</td>
                      <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                        <Link
                          to={`/admin/soal/${s.id}/edit`}
                          className="inline-block px-3 py-1 rounded-xl border-2 border-slate-200 bg-white font-bold text-xs hover:bg-slate-100"
                        >
                          Ubah
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(s)}
                          className="px-3 py-1 rounded-xl border-2 border-rose-200 bg-rose-50 text-rose-700 font-bold text-xs hover:bg-rose-100"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
