// Custom hook logika papan permainan Monsakun (Presentation Layer).
// Memisahkan seluruh state dan interaksi kartu dari tampilan JSX agar UI mudah diganti manual.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../api/client.js';

// Mengacak urutan elemen array memakai algoritma Fisher-Yates tanpa mengubah array asli.
// Dipakai agar posisi 6 kartu selalu berbeda setiap kali siswa membuka soal.
function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Mengambil semua angka dari teks lalu mengurutkannya agar mudah dibandingkan di mode pratinjau.
function extractSortedNumbers(text) {
  const matches = String(text || '').match(/\d+/g) || [];
  return matches.map(Number).sort((a, b) => a - b);
}

// Membandingkan dua daftar angka untuk memastikan isi dan jumlahnya sama persis.
function sameNumberMultiset(a, b) {
  if (a.length !== b.length) return false;
  return a.every((val, idx) => val === b[idx]);
}

// Evaluasi jawaban khusus mode pratinjau admin (berjalan lokal di browser tanpa menyentuh database).
// Urutan 5 prioritas umpan baliknya disamakan dengan cekJawaban.js di server.
function previewEvaluate(jawaban, soalData) {
  const kunciList = soalData.kunci || [];
  if (kunciList.includes(jawaban)) {
    return { benar: true, bintang: 3, pesan: 'Pratinjau: Susunan kartu benar!' };
  }
  const jawabSet = new Set(jawaban.split(''));

  // Prioritas 1: Urutan terbalik
  const isUrutanTerbalik = kunciList.some((k) => {
    const kSet = new Set(k.split(''));
    return kSet.size === jawabSet.size && [...jawabSet].every((ch) => kSet.has(ch));
  });
  if (isUrutanTerbalik) {
    return {
      benar: false,
      umpan_balik: 'urutan_terbalik',
      pesan: 'Kartu kejadianmu sudah cocok, coba perhatikan lagi urutannya ya!',
    };
  }

  // Prioritas 2: Blank 3 (kartu hasil) salah
  const hasilSet = new Set(kunciList.map((k) => k[2]));
  if (!hasilSet.has(jawaban[2])) {
    return {
      benar: false,
      umpan_balik: 'hasil_salah_tempat',
      pesan: 'Coba lihat lagi. Kalimat pertanyaannya belum tepat.',
    };
  }

  // Prioritas 3: Angka pada kartu blank 1 & 2 tidak cocok dengan ekspresi
  const opsiMap = new Map((soalData.opsi || []).map((o) => [o.label, o]));
  const ekspresiNums = extractSortedNumbers(soalData.ekspresi);
  const kartuNums = extractSortedNumbers(
    `${opsiMap.get(jawaban[0])?.teks || ''} ${opsiMap.get(jawaban[1])?.teks || ''}`
  );
  if (!sameNumberMultiset(ekspresiNums, kartuNums)) {
    return {
      benar: false,
      umpan_balik: 'angka_tidak_sesuai_ekspresi',
      pesan: 'Angkanya belum cocok dengan soal yang diminta.',
    };
  }

  // Prioritas 4: Ada kartu pengecoh pada blank 1 atau 2
  const kejadianValidSet = new Set(kunciList.flatMap((k) => [k[0], k[1]]));
  if (!kejadianValidSet.has(jawaban[0]) || !kejadianValidSet.has(jawaban[1])) {
    return {
      benar: false,
      umpan_balik: 'ada_kartu_pengecoh',
      pesan: 'Hmm, ada kartu yang bendanya beda sendiri.',
    };
  }

  // Prioritas 5: Umum
  return {
    benar: false,
    umpan_balik: 'umum',
    pesan: 'Belum tepat, ayo coba lagi!',
  };
}

// Hook utama papan permainan yang dipakai oleh Main.jsx dan modal pratinjau FormSoal.jsx.
// Mengelola data soal, posisi acak kartu, isi 3 blank, kartu terpilih, pesan maskot, dan submit jawaban.
export function useGameSoal({ soalId = null, previewData = null } = {}) {
  const [soal, setSoal] = useState(null);
  const [shuffledOpsi, setShuffledOpsi] = useState([]);
  const [blanks, setBlanks] = useState([null, null, null]);
  const [selectedLabel, setSelectedLabel] = useState(null);
  const [mascotMessage, setMascotMessage] = useState('Taruh kartu di blank yang bentuknya sama.');
  const [mascotTone, setMascotTone] = useState('info');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  // Mengembalikan papan ke kondisi awal sambil mengacak ulang urutan kartu.
  const resetBoard = useCallback((opsiList) => {
    setShuffledOpsi(shuffleArray(opsiList || []));
    setBlanks([null, null, null]);
    setSelectedLabel(null);
    setMascotMessage('Taruh kartu di blank yang bentuknya sama.');
    setMascotTone('info');
    setResult(null);
  }, []);

  // Mengambil data soal dari server (atau memakai previewData pada mode pratinjau admin).
  const loadSoal = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (previewData) {
        setSoal(previewData);
        resetBoard(previewData.opsi);
        return;
      }
      if (!soalId) return;
      const data = await apiFetch(`/api/soal/${soalId}`);
      setSoal(data);
      resetBoard(data.opsi);
    } catch (err) {
      setError(err.message || 'Gagal memuat soal.');
    } finally {
      setLoading(false);
    }
  }, [previewData, resetBoard, soalId]);

  // Memuat ulang soal secara otomatis setiap kali soalId atau previewData berubah.
  useEffect(() => {
    loadSoal();
  }, [loadSoal]);

  // Peta pencarian cepat kartu berdasarkan label hurufnya (A sampai F).
  const opsiMap = useMemo(() => {
    const map = new Map();
    for (const o of soal?.opsi || []) {
      map.set(o.label, o);
    }
    return map;
  }, [soal]);

  // Menghitung daftar kartu yang masih tersisa di tumpukan kanan (belum masuk blank mana pun).
  const usedLabels = useMemo(() => new Set(blanks.filter(Boolean)), [blanks]);
  const availableCards = useMemo(
    () => shuffledOpsi.filter((o) => !usedLabels.has(o.label)),
    [shuffledOpsi, usedLabels]
  );

  // Menaruh kartu ke salah satu blank sambil memeriksa aturan bentuk kartu.
  // Blank 1 dan 2 hanya menerima kejadian; blank 3 hanya menerima hasil.
  // Jika blank sudah terisi, kartu lama otomatis kembali ke tumpukan kanan.
  const placeCard = useCallback(
    (label, blankIndex) => {
      if (blankIndex < 0 || blankIndex > 2) return false;
      const card = opsiMap.get(label);
      if (!card) return false;

      const expectedBentuk = blankIndex === 2 ? 'hasil' : 'kejadian';
      if (card.bentuk !== expectedBentuk) {
        setMascotMessage('Taruh kartu di blank yang bentuknya sama.');
        setMascotTone('warning');
        return false;
      }

      setBlanks((prev) => {
        const next = [...prev];
        const prevIdx = next.indexOf(label);
        if (prevIdx !== -1) next[prevIdx] = null;
        // Jika blank sudah terisi, kartu lama otomatis terganti dan kembali ke tumpukan
        next[blankIndex] = label;
        return next;
      });
      setSelectedLabel(null);
      setResult(null);
      setMascotMessage('Bagus! Lanjutkan sampai semua blank terisi.');
      setMascotTone('info');
      return true;
    },
    [opsiMap]
  );

  // Mengeluarkan kartu dari salah satu blank agar kembali ke tumpukan kanan.
  const ejectBlank = useCallback((blankIndex) => {
    setBlanks((prev) => {
      const next = [...prev];
      next[blankIndex] = null;
      return next;
    });
    setResult(null);
  }, []);

  // Memilih atau membatalkan pilihan kartu pada mode klik-untuk-pilih (ramah HP dan tablet).
  const selectOrPlaceCard = useCallback((label) => {
    setSelectedLabel((prev) => (prev === label ? null : label));
  }, []);

  // Menaruh kartu yang sedang dipilih ke blank yang diklik user.
  const clickBlank = useCallback(
    (blankIndex) => {
      if (!selectedLabel) return;
      placeCard(selectedLabel, blankIndex);
    },
    [placeCard, selectedLabel]
  );

  // Bernilai true hanya jika ketiga blank sudah terisi kartu (untuk mengaktifkan tombol Cek Soal).
  const allFilled = blanks.every(Boolean);

  // Mengirim susunan 3 huruf ke server (atau evaluasi lokal saat pratinjau) lalu memperbarui pesan maskot.
  const submitJawaban = useCallback(async () => {
    if (!allFilled || submitting || !soal) return null;
    const jawaban = blanks.join('');
    setSubmitting(true);
    setError('');
    try {
      const res = previewData
        ? previewEvaluate(jawaban, previewData)
        : await apiFetch('/api/jawaban', {
            method: 'POST',
            body: JSON.stringify({ soal_id: soal.id, jawaban }),
          });

      setResult(res);
      setMascotMessage(res.pesan);
      setMascotTone(res.benar ? 'success' : 'error');
      return res;
    } catch (err) {
      setError(err.message || 'Gagal memeriksa jawaban.');
      return null;
    } finally {
      setSubmitting(false);
    }
  }, [allFilled, blanks, previewData, soal, submitting]);

  return {
    soal,
    blanks,
    opsiMap,
    availableCards,
    selectedLabel,
    mascotMessage,
    mascotTone,
    loading,
    submitting,
    error,
    result,
    allFilled,
    loadSoal,
    placeCard,
    ejectBlank,
    selectOrPlaceCard,
    clickBlank,
    submitJawaban,
  };
}
