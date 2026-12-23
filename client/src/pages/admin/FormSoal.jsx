// Form Tambah / Ubah Soal + Modal Pratinjau Admin (Presentation Layer).
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../../api/client.js';
import { useGameSoal } from '../../hooks/useGameSoal.js';
import AdminLayout from '../../components/AdminLayout.jsx';
import GameBoard from '../../components/GameBoard.jsx';

const DEFAULT_OPSI = [
  { label: 'A', teks: '', bentuk: 'kejadian' },
  { label: 'B', teks: '', bentuk: 'kejadian' },
  { label: 'C', teks: '', bentuk: 'kejadian' },
  { label: 'D', teks: '', bentuk: 'kejadian' },
  { label: 'E', teks: '', bentuk: 'hasil' },
  { label: 'F', teks: '', bentuk: 'hasil' },
];

function PreviewModal({ previewData, onClose }) {
  const game = useGameSoal({ previewData });

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-monsakun-cream rounded-3xl border-2 border-monsakun-border shadow-2xl max-w-5xl w-full p-5 space-y-4 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b-2 border-monsakun-border pb-3">
          <h2 className="font-display font-extrabold text-xl text-monsakun-ink">
            Pratinjau Tampilan Siswa
          </h2>
          <button type="button" onClick={onClose} className="btn-secondary py-1.5 text-sm">
            Tutup Pratinjau
          </button>
        </div>
        <GameBoard game={game} isPreview onKembali={onClose} />
      </div>
    </div>
  );
}

export default function FormSoal() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [level, setLevel] = useState(1);
  const [kelas, setKelas] = useState(4);
  const [urutan, setUrutan] = useState(0);
  const [ekspresi, setEkspresi] = useState('');
  const [instruksi, setInstruksi] = useState('Buatkan soal cerita yang dapat diselesaikan dengan ');
  const [opsi, setOpsi] = useState(DEFAULT_OPSI);
  const [kunciList, setKunciList] = useState(['ACE']);
  const [newKunci, setNewKunci] = useState('');

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    setLoading(true);
    apiFetch(`/api/admin/soal/${id}`)
      .then((data) => {
        setLevel(data.level);
        setKelas(data.kelas);
        setUrutan(data.urutan || 0);
        setEkspresi(data.ekspresi);
        setInstruksi(data.instruksi);
        setOpsi(data.opsi);
        setKunciList(data.kunci);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const opsiMap = useMemo(() => new Map(opsi.map((o) => [o.label, o])), [opsi]);

  const updateOpsi = (index, field, value) => {
    setOpsi((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  };

  const handleAddKunci = () => {
    const clean = newKunci.trim().toUpperCase();
    if (!/^[A-F]{3}$/.test(clean) || new Set(clean.split('')).size !== 3) {
      setError('Kunci harus tepat 3 huruf A-F tanpa huruf berulang (contoh: ACE).');
      return;
    }
    if (kunciList.includes(clean)) {
      setError(`Kunci ${clean} sudah ada.`);
      return;
    }
    const o1 = opsiMap.get(clean[0]);
    const o2 = opsiMap.get(clean[1]);
    const o3 = opsiMap.get(clean[2]);
    if (o1?.bentuk !== 'kejadian' || o2?.bentuk !== 'kejadian' || o3?.bentuk !== 'hasil') {
      setError(
        `Kunci ${clean} tidak sesuai bentuk kartu: ${clean[0]} & ${clean[1]} wajib 'kejadian' dan ${clean[2]} wajib 'hasil'.`
      );
      return;
    }
    setError('');
    setKunciList((prev) => [...prev, clean]);
    setNewKunci('');
  };

  const handleRemoveKunci = (target) => {
    setKunciList((prev) => prev.filter((k) => k !== target));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        level: Number(level),
        kelas: Number(kelas),
        urutan: Number(urutan) || 0,
        ekspresi,
        instruksi,
        opsi,
        kunci: kunciList,
      };
      if (isEdit) {
        await apiFetch(`/api/admin/soal/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/api/admin/soal', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      navigate('/admin/soal');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const previewData = useMemo(
    () => ({
      id: 0,
      level: Number(level),
      kelas: Number(kelas),
      urutan: Number(urutan) || 1,
      ekspresi: ekspresi || '2 + 3',
      instruksi: instruksi || 'Buatkan soal cerita',
      opsi,
      kunci: kunciList,
    }),
    [ekspresi, instruksi, kelas, kunciList, level, opsi, urutan]
  );

  return (
    <AdminLayout>
      <div className="max-w-4xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-monsakun-eventText">
              Editor Soal
            </p>
            <h1 className="font-display font-extrabold text-3xl text-monsakun-ink">
              {isEdit ? 'Ubah Soal' : 'Tambah Soal Baru'}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin/soal')}
            className="btn-secondary py-1.5 text-sm"
          >
            ← Batal
          </button>
        </div>

        {loading ? (
          <p className="text-sm font-semibold text-monsakun-muted">Memuat soal...</p>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white border-2 border-slate-200 rounded-3xl p-6 space-y-5">
            {error && (
              <div className="p-3 bg-rose-50 border-2 border-rose-300 text-rose-700 text-sm font-bold rounded-2xl">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div>
                <label className="block font-bold mb-1">Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(Number(e.target.value))}
                  className="input-field"
                >
                  <option value={1}>Level 1 (Penjumlahan)</option>
                  <option value={2}>Level 2 (Pengurangan)</option>
                  <option value={3}>Level 3 (Perkalian / Pembagian)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Kelas</label>
                <select
                  value={kelas}
                  onChange={(e) => setKelas(Number(e.target.value))}
                  className="input-field"
                >
                  <option value={4}>Kelas 4</option>
                  <option value={5}>Kelas 5</option>
                  <option value={6}>Kelas 6</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Urutan (0 = otomatis)</label>
                <input
                  type="number"
                  min={0}
                  value={urutan}
                  onChange={(e) => setUrutan(Number(e.target.value))}
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block font-bold mb-1">Ekspresi Matematika</label>
                <input
                  type="text"
                  required
                  value={ekspresi}
                  onChange={(e) => setEkspresi(e.target.value)}
                  placeholder="Contoh: 2 + 3"
                  className="input-field font-display font-bold text-base"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Instruksi</label>
                <input
                  type="text"
                  required
                  value={instruksi}
                  onChange={(e) => setInstruksi(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="font-display font-bold text-base text-monsakun-ink">
                6 Opsi Kartu (A–F)
              </div>
              {opsi.map((item, idx) => (
                <div
                  key={item.label}
                  className={`flex flex-wrap sm:flex-nowrap items-center gap-2.5 p-2.5 rounded-2xl border-2 text-sm ${
                    item.bentuk === 'hasil'
                      ? 'bg-amber-50/60 border-amber-200'
                      : 'bg-sky-50/60 border-sky-200'
                  }`}
                >
                  <span className="font-mono font-extrabold w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    {item.label}
                  </span>
                  <input
                    type="text"
                    required
                    value={item.teks}
                    onChange={(e) => updateOpsi(idx, 'teks', e.target.value)}
                    placeholder={`Kalimat kartu ${item.label}`}
                    className="flex-1 px-3 py-1.5 border-2 border-slate-200 rounded-xl bg-white focus:outline-none focus:border-monsakun-blue"
                  />
                  <select
                    value={item.bentuk}
                    onChange={(e) => updateOpsi(idx, 'bentuk', e.target.value)}
                    className="px-2.5 py-1.5 border-2 border-slate-200 rounded-xl bg-white font-bold text-xs"
                  >
                    <option value="kejadian">kejadian (Blank 1-2)</option>
                    <option value="hasil">hasil (Blank 3)</option>
                  </select>
                </div>
              ))}
            </div>

            <div className="space-y-2.5">
              <div className="font-display font-bold text-base text-monsakun-ink">
                Daftar Kunci Jawaban Alternatif
              </div>
              <div className="flex flex-wrap gap-2">
                {kunciList.map((k) => (
                  <span
                    key={k}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-monsakun-eventFill border-2 border-monsakun-eventBorder rounded-xl font-mono font-bold text-sm text-monsakun-eventText"
                  >
                    {k}
                    <button
                      type="button"
                      onClick={() => handleRemoveKunci(k)}
                      className="text-rose-600 font-extrabold hover:scale-110"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  maxLength={3}
                  value={newKunci}
                  onChange={(e) => setNewKunci(e.target.value.toUpperCase())}
                  placeholder="Mis. CAE"
                  className="input-field font-mono w-40 py-2"
                />
                <button type="button" onClick={handleAddKunci} className="btn-secondary py-2 text-sm">
                  + Tambah Kunci
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t-2 border-slate-100">
              <button
                type="button"
                onClick={() => setShowPreview(true)}
                className="btn-secondary text-sm"
              >
                Pratinjau Soal
              </button>
              <button type="submit" disabled={submitting} className="btn-primary text-sm px-6">
                {submitting ? 'Menyimpan...' : 'Simpan Soal'}
              </button>
            </div>
          </form>
        )}
      </div>

      {showPreview && <PreviewModal previewData={previewData} onClose={() => setShowPreview(false)} />}
    </AdminLayout>
  );
}
