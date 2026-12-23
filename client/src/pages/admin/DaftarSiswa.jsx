// Halaman Data Siswa, Riwayat Percobaan, Export CSV, dan Hapus Siswa Uji Coba.
import { useCallback, useEffect, useState } from 'react';
import { apiFetch, downloadAdminCsv } from '../../api/client.js';
import AdminLayout from '../../components/AdminLayout.jsx';

export default function DaftarSiswa() {
  const [siswaList, setSiswaList] = useState([]);
  const [kelas, setKelas] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [riwayatModal, setRiwayatModal] = useState(null);

  const loadSiswa = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = kelas ? `?kelas=${kelas}` : '';
      const data = await apiFetch(`/api/admin/siswa${qs}`);
      setSiswaList(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [kelas]);

  useEffect(() => {
    loadSiswa();
  }, [loadSiswa]);

  const handleLihatPercobaan = async (siswa) => {
    try {
      const data = await apiFetch(`/api/admin/siswa/${siswa.id}/percobaan`);
      setRiwayatModal(data);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleHapusSiswa = async (siswa) => {
    if (!window.confirm(`Hapus akun siswa "${siswa.nama}" (${siswa.username}) beserta seluruh riwayat belajarnya?`)) {
      return;
    }
    try {
      await apiFetch(`/api/admin/siswa/${siswa.id}`, { method: 'DELETE' });
      loadSiswa();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleExport = async () => {
    try {
      await downloadAdminCsv(kelas);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-extrabold text-3xl text-monsakun-ink">
              Data & Hasil Siswa
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              className="px-3.5 py-2 border-2 border-slate-200 rounded-2xl text-sm font-bold bg-white"
            >
              <option value="">Semua Kelas</option>
              <option value="4">Kelas 4</option>
              <option value="5">Kelas 5</option>
              <option value="6">Kelas 6</option>
            </select>
            <button type="button" onClick={handleExport} className="btn-primary text-sm py-2">
              Export CSV
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border-2 border-rose-300 text-rose-700 rounded-2xl text-sm font-bold">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-sm font-semibold text-monsakun-muted">Memuat data siswa...</p>
        ) : (
          <div className="bg-white border-2 border-slate-200 rounded-3xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b-2 border-slate-200 font-display text-monsakun-ink">
                <tr>
                  <th className="p-3.5">Nama</th>
                  <th className="p-3.5">Kelas</th>
                  <th className="p-3.5">L1 ★</th>
                  <th className="p-3.5">L2 ★</th>
                  <th className="p-3.5">L3 ★</th>
                  <th className="p-3.5">Total Bintang</th>
                  <th className="p-3.5">Percobaan</th>
                  <th className="p-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {siswaList.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-6 text-center text-monsakun-muted font-semibold">
                      Belum ada data siswa.
                    </td>
                  </tr>
                ) : (
                  siswaList.map((s) => (
                    <tr key={s.id} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50">
                      <td className="p-3.5">
                        <div className="font-bold text-monsakun-ink">{s.nama}</div>
                        <div className="text-xs font-mono text-monsakun-muted">@{s.username}</div>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-monsakun-eventFill text-monsakun-eventText font-bold text-xs">
                          Kelas {s.kelas}
                        </span>
                      </td>
                      <td className="p-3.5 font-bold text-amber-600">{s.bintang_l1}</td>
                      <td className="p-3.5 font-bold text-amber-600">{s.bintang_l2}</td>
                      <td className="p-3.5 font-bold text-amber-600">{s.bintang_l3}</td>
                      <td className="p-3.5 font-display font-extrabold text-amber-600">★ {s.total_bintang}</td>
                      <td className="p-3.5 font-semibold">{s.total_percobaan}</td>
                      <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleLihatPercobaan(s)}
                          className="px-3 py-1 rounded-xl border-2 border-slate-200 bg-white font-bold text-xs hover:bg-slate-100"
                        >
                          Riwayat
                        </button>
                        <button
                          type="button"
                          onClick={() => handleHapusSiswa(s)}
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

      {riwayatModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border-2 border-slate-200 shadow-2xl max-w-2xl w-full p-5 space-y-4 max-h-[85vh] overflow-y-auto animate-pop">
            <div className="flex items-center justify-between border-b-2 border-slate-100 pb-3">
              <h2 className="font-display font-extrabold text-xl text-monsakun-ink">
                Riwayat Percobaan: {riwayatModal.siswa.nama} (Kelas {riwayatModal.siswa.kelas})
              </h2>
              <button
                type="button"
                onClick={() => setRiwayatModal(null)}
                className="btn-secondary py-1 text-sm"
              >
                Tutup
              </button>
            </div>
            {riwayatModal.percobaan.length === 0 ? (
              <p className="text-sm font-semibold text-monsakun-muted text-center py-6">
                Siswa ini belum mengerjakan soal.
              </p>
            ) : (
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 font-display text-monsakun-ink">
                  <tr>
                    <th className="p-2.5">Level</th>
                    <th className="p-2.5">Ekspresi</th>
                    <th className="p-2.5">Jawaban</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {riwayatModal.percobaan.map((p) => (
                    <tr key={p.id} className="border-b border-slate-100">
                      <td className="p-2.5 font-semibold">L{p.level} #{p.urutan}</td>
                      <td className="p-2.5 font-mono font-bold">{p.ekspresi}</td>
                      <td className="p-2.5 font-mono font-bold">{p.jawaban_siswa}</td>
                      <td className="p-2.5">
                        {p.benar ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                            Benar
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold">
                            Salah
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
