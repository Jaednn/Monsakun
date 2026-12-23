// Logika bisnis admin atau guru (Business Logic Layer).
// Mengatur statistik, CRUD soal, ringkasan siswa, export CSV, riwayat percobaan, dan hapus akun siswa uji coba.
import { withTransaction } from '../config/db.js';
import * as userRepository from '../repositories/userRepository.js';
import * as soalRepository from '../repositories/soalRepository.js';
import * as progresRepository from '../repositories/progresRepository.js';
import { validasiSoalPayload } from './cekJawaban.js';
import { recalculateSkorLevel } from './gameService.js';
import { NotFoundError, ValidationError } from './errors.js';

// Mengamankan nilai sel agar sesuai format CSV saat mengandung koma, tanda kutip, atau baris baru.
function csvEscape(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

// Mengambil ringkasan statistik untuk halaman dashboard admin (jumlah siswa, jumlah soal, rata-rata bintang).
export async function getStatistik() {
  const [siswaStats, jumlahSoal] = await Promise.all([
    userRepository.getSiswaStatistik(),
    soalRepository.countSoal(),
  ]);
  return {
    jumlah_siswa: siswaStats.jumlah_siswa,
    jumlah_soal: jumlahSoal,
    rata_rata_bintang: siswaStats.rata_rata_bintang,
  };
}

// Mengambil daftar soal untuk tabel admin dengan filter opsional level dan kelas.
export async function listSoal({ level, kelas }) {
  return soalRepository.findAdminList({
    level: level ? Number(level) : null,
    kelas: kelas ? Number(kelas) : null,
  });
}

// Mengambil detail lengkap satu soal beserta 6 opsi dan daftar kunci jawaban untuk form ubah admin.
// Memvalidasi id soal terlebih dahulu lalu melempar NotFoundError jika soal tidak ada.
export async function getSoalDetail(soalIdRaw) {
  const soalId = Number(soalIdRaw);
  if (!Number.isInteger(soalId) || soalId <= 0) {
    throw new ValidationError('ID soal tidak valid.');
  }

  const soal = await soalRepository.findById(soalId);
  if (!soal) {
    throw new NotFoundError('Soal tidak ditemukan.');
  }

  const [opsi, kunci] = await Promise.all([
    soalRepository.findOpsiBySoalId(soalId),
    soalRepository.findKunciBySoalId(soalId),
  ]);

  return { ...soal, opsi, kunci };
}

// Menambahkan soal baru beserta opsi dan kuncinya dalam satu transaksi database.
// Memvalidasi payload lewat validasiSoalPayload; jika urutan bernilai 0 maka nomor urutan dibuat otomatis.
export async function createSoal(payload) {
  const check = validasiSoalPayload(payload);
  if (!check.valid) {
    throw new ValidationError(check.errors[0], check.errors);
  }

  const data = check.data;
  return withTransaction(async (tx) => {
    let urutan = data.urutan;
    if (!urutan) {
      urutan = (await soalRepository.getMaxUrutan(data.kelas, data.level, tx)) + 1;
    }
    return soalRepository.insertSoalWithDetails({ ...data, urutan }, tx);
  });
}

// Memperbarui data soal yang sudah ada beserta mengganti seluruh opsi dan kuncinya.
// Memvalidasi id soal dan payload, lalu menyimpan perubahan dalam satu transaksi database.
export async function updateSoal(soalIdRaw, payload) {
  const soalId = Number(soalIdRaw);
  if (!Number.isInteger(soalId) || soalId <= 0) {
    throw new ValidationError('ID soal tidak valid.');
  }

  const check = validasiSoalPayload(payload);
  if (!check.valid) {
    throw new ValidationError(check.errors[0], check.errors);
  }

  const data = check.data;
  const updated = await withTransaction(async (tx) => {
    const existing = await soalRepository.findById(soalId, tx);
    if (!existing) return null;
    const urutan = data.urutan > 0 ? data.urutan : existing.urutan;
    return soalRepository.updateSoalWithDetails(soalId, { ...data, urutan }, tx);
  });

  if (!updated) {
    throw new NotFoundError('Soal tidak ditemukan.');
  }
  return updated;
}

// Menghapus satu soal dari database sekaligus menghitung ulang skor siswa yang terdampak.
// Langkah: ubah id soal menjadi angka dan pastikan bilangan bulat positif,
// cari soal di dalam transaksi, catat siswa yang pernah mengerjakannya,
// hapus soal tersebut, lalu perbarui ulang skor_level setiap siswa terdampak.
export async function deleteSoal(soalIdRaw) {
  const soalId = Number(soalIdRaw);
  if (!Number.isInteger(soalId) || soalId <= 0) {
    throw new ValidationError('ID soal tidak valid.');
  }

  const deleted = await withTransaction(async (tx) => {
    const soal = await soalRepository.findById(soalId, tx);
    if (!soal) return null;

    const affectedUsers = await progresRepository.findAffectedUsersBySoal(soalId, tx);
    await soalRepository.deleteSoalById(soalId, tx);

    for (const userId of affectedUsers) {
      await recalculateSkorLevel(tx, userId, soal.level, soal.kelas);
    }
    return soal;
  });

  if (!deleted) {
    throw new NotFoundError('Soal tidak ditemukan.');
  }
  return { message: 'Soal berhasil dihapus.', id: deleted.id };
}

// Mengambil daftar siswa beserta bintang tiap level dan total percobaan untuk tabel admin.
export async function listSiswa(kelasRaw) {
  const kelas = kelasRaw ? Number(kelasRaw) : null;
  return userRepository.findSiswaSummary(kelas);
}

// Membuat isi file CSV rekap nilai seluruh siswa (atau per kelas) untuk diunduh guru.
// Menambahkan penanda UTF-8 BOM di awal agar karakter terbaca rapi saat dibuka di Microsoft Excel.
export async function exportSiswaCsv(kelasRaw) {
  const kelas = kelasRaw ? Number(kelasRaw) : null;
  const rows = await userRepository.findSiswaSummary(kelas);

  const headers = [
    'ID',
    'Nama',
    'Username',
    'Kelas',
    'Bintang Level 1',
    'Bintang Level 2',
    'Bintang Level 3',
    'Total Bintang',
    'Total Percobaan',
  ];
  const lines = [headers.join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.id,
        r.nama,
        r.username,
        r.kelas,
        r.bintang_l1,
        r.bintang_l2,
        r.bintang_l3,
        r.total_bintang,
        r.total_percobaan,
      ]
        .map(csvEscape)
        .join(',')
    );
  }

  return '\uFEFF' + lines.join('\r\n');
}

// Mengambil profil singkat seorang siswa beserta riwayat percobaan menjawab soalnya.
// Memastikan id valid dan akun tersebut benar berperan sebagai siswa.
export async function getRiwayatPercobaanSiswa(siswaIdRaw) {
  const siswaId = Number(siswaIdRaw);
  if (!Number.isInteger(siswaId) || siswaId <= 0) {
    throw new ValidationError('ID siswa tidak valid.');
  }

  const user = await userRepository.findById(siswaId);
  if (!user || user.role !== 'siswa') {
    throw new NotFoundError('Siswa tidak ditemukan.');
  }

  const percobaan = await progresRepository.findPercobaanBySiswa(siswaId);
  return { siswa: user, percobaan };
}

// Menghapus akun siswa uji coba dari database.
// Memvalidasi id, mengecek akun ada, dan menolak penghapusan jika akun tersebut berperan sebagai admin.
export async function deleteSiswa(siswaIdRaw) {
  const siswaId = Number(siswaIdRaw);
  if (!Number.isInteger(siswaId) || siswaId <= 0) {
    throw new ValidationError('ID siswa tidak valid.');
  }

  const target = await userRepository.findById(siswaId);
  if (!target) {
    throw new NotFoundError('Akun siswa tidak ditemukan.');
  }
  if (target.role !== 'siswa') {
    throw new ValidationError('Akun admin tidak boleh dihapus dari endpoint ini.');
  }

  await userRepository.deleteById(siswaId);
  return { message: `Akun siswa "${target.nama}" berhasil dihapus.` };
}
