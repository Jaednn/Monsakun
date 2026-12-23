// Logika inti pengecekan jawaban siswa dan validasi soal admin (Business Logic Layer).
// File ini tidak mengakses database dan tidak menggunakan objek HTTP.

// Kumpulan pesan umpan balik maskot sesuai jenis kesalahan siswa.
export const PESAN_UMPAN_BALIK = {
  urutan_terbalik: 'Kartu kejadianmu sudah cocok, coba perhatikan lagi urutannya ya!',
  hasil_salah_tempat: 'Coba lihat lagi. Kalimat pertanyaannya belum tepat.',
  angka_tidak_sesuai_ekspresi: 'Angkanya belum cocok dengan soal yang diminta.',
  ada_kartu_pengecoh: 'Hmm, ada kartu yang bendanya beda sendiri.',
  umum: 'Belum tepat, ayo coba lagi!',
};

// Daftar label huruf resmi untuk 6 kartu pada setiap soal.
const VALID_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

// Mengambil semua angka dari sebuah teks lalu mengurutkannya dari kecil ke besar.
// Dipakai untuk mencocokkan angka di kalimat kartu dengan angka di ekspresi matematika.
function extractSortedNumbers(text) {
  const matches = String(text || '').match(/\d+/g) || [];
  return matches.map(Number).sort((a, b) => a - b);
}

// Membandingkan apakah dua array angka memiliki isi dan jumlah yang sama persis.
function sameNumberMultiset(a, b) {
  if (a.length !== b.length) return false;
  return a.every((val, idx) => val === b[idx]);
}

// Mengecek apakah string jawaban berisi tepat 3 huruf A sampai F tanpa huruf yang berulang.
// Contoh valid: ACE atau CAE. Contoh tidak valid: AAB atau AG1.
export function isValidJawabanFormat(jawaban) {
  if (typeof jawaban !== 'string' || !/^[A-F]{3}$/.test(jawaban)) {
    return false;
  }
  return new Set(jawaban.split('')).size === 3;
}

// Mengevaluasi jawaban siswa terhadap daftar kunci jawaban soal.
// Jika cocok dengan salah satu kunci maka benar.
// Jika salah, fungsi mengecek 5 jenis kesalahan secara berurutan agar petunjuk maskot tepat sasaran.
export function evaluasiJawaban({ jawaban, ekspresi, opsiList, kunciList }) {
  if (kunciList.includes(jawaban)) {
    return { benar: true, umpan_balik: null, pesan: 'Hebat! Susunan soalmu sudah benar!' };
  }

  const jawabSet = new Set(jawaban.split(''));

  // Prioritas 1: Himpunan 3 kartu sama persis dengan salah satu kunci, tetapi urutannya berbeda
  const isUrutanTerbalik = kunciList.some((k) => {
    const kSet = new Set(k.split(''));
    return kSet.size === jawabSet.size && [...jawabSet].every((ch) => kSet.has(ch));
  });
  if (isUrutanTerbalik) {
    return {
      benar: false,
      umpan_balik: 'urutan_terbalik',
      pesan: PESAN_UMPAN_BALIK.urutan_terbalik,
    };
  }

  // Prioritas 2: Blank 3 (kartu hasil) tidak cocok dengan huruf ke-3 kunci mana pun
  const hasilValidSet = new Set(kunciList.map((k) => k[2]));
  if (!hasilValidSet.has(jawaban[2])) {
    return {
      benar: false,
      umpan_balik: 'hasil_salah_tempat',
      pesan: PESAN_UMPAN_BALIK.hasil_salah_tempat,
    };
  }

  // Prioritas 3: Angka pada kartu blank 1 & 2 tidak cocok dengan angka pada ekspresi
  const opsiMap = new Map(opsiList.map((o) => [o.label, o]));
  const ekspresiNums = extractSortedNumbers(ekspresi);
  const kartuNums = extractSortedNumbers(
    `${opsiMap.get(jawaban[0])?.teks || ''} ${opsiMap.get(jawaban[1])?.teks || ''}`
  );
  if (!sameNumberMultiset(ekspresiNums, kartuNums)) {
    return {
      benar: false,
      umpan_balik: 'angka_tidak_sesuai_ekspresi',
      pesan: PESAN_UMPAN_BALIK.angka_tidak_sesuai_ekspresi,
    };
  }

  // Prioritas 4: Ada kartu pengecoh pada blank 1 atau 2 (tidak ada di posisi kejadian kunci mana pun)
  const kejadianValidSet = new Set(kunciList.flatMap((k) => [k[0], k[1]]));
  if (!kejadianValidSet.has(jawaban[0]) || !kejadianValidSet.has(jawaban[1])) {
    return {
      benar: false,
      umpan_balik: 'ada_kartu_pengecoh',
      pesan: PESAN_UMPAN_BALIK.ada_kartu_pengecoh,
    };
  }

  // Prioritas 5: Kondisi umum
  return {
    benar: false,
    umpan_balik: 'umum',
    pesan: PESAN_UMPAN_BALIK.umum,
  };
}

// Memvalidasi seluruh data tambah atau ubah soal dari halaman admin.
// Mengecek level, kelas, ekspresi, instruksi, urutan, tepat 6 opsi A sampai F,
// minimal 2 kartu kejadian dan 1 hasil, format kunci, serta kesesuaian bentuk kartu pada tiap kunci.
export function validasiSoalPayload(body) {
  const errors = [];
  const level = Number(body?.level);
  const kelas = Number(body?.kelas);
  const ekspresi = typeof body?.ekspresi === 'string' ? body.ekspresi.trim() : '';
  const instruksi = typeof body?.instruksi === 'string' ? body.instruksi.trim() : '';
  const urutan = body?.urutan !== undefined ? Number(body.urutan) : 0;
  const opsi = Array.isArray(body?.opsi) ? body.opsi : [];
  const kunci = Array.isArray(body?.kunci) ? body.kunci : [];

  if (![1, 2, 3].includes(level)) errors.push('Level harus 1, 2, atau 3.');
  if (![4, 5, 6].includes(kelas)) errors.push('Kelas harus 4, 5, atau 6.');
  if (!ekspresi) errors.push('Ekspresi matematika wajib diisi.');
  if (!instruksi) errors.push('Instruksi soal wajib diisi.');
  if (!Number.isInteger(urutan) || urutan < 0) errors.push('Urutan harus bilangan bulat >= 0.');

  if (opsi.length !== 6) {
    errors.push('Opsi kartu harus berjumlah tepat 6 (label A sampai F).');
  }

  const opsiMap = new Map();
  let jumlahKejadian = 0;
  let jumlahHasil = 0;

  for (const item of opsi) {
    const label = typeof item?.label === 'string' ? item.label.trim().toUpperCase() : '';
    const teks = typeof item?.teks === 'string' ? item.teks.trim() : '';
    const bentuk = item?.bentuk;

    if (!VALID_LABELS.includes(label)) {
      errors.push(`Label opsi tidak valid: ${label || '(kosong)'}.`);
      continue;
    }
    if (opsiMap.has(label)) {
      errors.push(`Label opsi ${label} duplikat.`);
      continue;
    }
    if (!teks) {
      errors.push(`Teks opsi ${label} tidak boleh kosong.`);
    }
    if (bentuk !== 'kejadian' && bentuk !== 'hasil') {
      errors.push(`Bentuk opsi ${label} harus 'kejadian' atau 'hasil'.`);
    } else {
      if (bentuk === 'kejadian') jumlahKejadian += 1;
      if (bentuk === 'hasil') jumlahHasil += 1;
    }
    opsiMap.set(label, { label, teks, bentuk });
  }

  if (opsi.length === 6 && opsiMap.size === 6) {
    if (jumlahKejadian < 2 || jumlahHasil < 1) {
      errors.push('Soal minimal harus memiliki 2 kartu bentuk kejadian dan 1 kartu bentuk hasil.');
    }
  }

  const normalizedKunci = [];
  const kunciSet = new Set();
  if (kunci.length === 0) {
    errors.push('Minimal harus ada 1 kunci jawaban.');
  }

  for (const raw of kunci) {
    const k = typeof raw === 'string' ? raw.trim().toUpperCase() : '';
    if (!isValidJawabanFormat(k)) {
      errors.push(`Kunci "${raw}" harus berupa 3 huruf A-F tanpa huruf berulang.`);
      continue;
    }
    if (kunciSet.has(k)) {
      errors.push(`Kunci "${k}" duplikat.`);
      continue;
    }
    kunciSet.add(k);
    normalizedKunci.push(k);

    if (opsiMap.size === 6) {
      const o1 = opsiMap.get(k[0]);
      const o2 = opsiMap.get(k[1]);
      const o3 = opsiMap.get(k[2]);
      if (o1?.bentuk !== 'kejadian' || o2?.bentuk !== 'kejadian' || o3?.bentuk !== 'hasil') {
        errors.push(
          `Kunci "${k}" tidak sesuai bentuk kartu: 2 huruf pertama wajib 'kejadian' dan huruf ke-3 wajib 'hasil'.`
        );
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    data: {
      level,
      kelas,
      ekspresi,
      instruksi,
      urutan,
      opsi: VALID_LABELS.map((lbl) => opsiMap.get(lbl)).filter(Boolean),
      kunci: normalizedKunci,
    },
  };
}
