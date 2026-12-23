// Skrip pengisian data awal (seed) untuk database Monsakun.
// Aman dijalankan berulang kali (idempotent) karena melewati user dan soal yang sudah ada.
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { initDb, withTransaction, closeDb } from './src/config/db.js';
import * as userRepository from './src/repositories/userRepository.js';
import * as soalRepository from './src/repositories/soalRepository.js';
import { SEED_SOAL } from './src/data/seedData.js';
import { validasiSoalPayload } from './src/services/cekJawaban.js';

// Menjalankan pengisian akun demo (guru, budi, sari) dan 90 soal awal dalam satu transaksi.
// Setiap soal divalidasi dulu memakai validasiSoalPayload sebelum dimasukkan ke database.
export async function runSeed() {
  await initDb();

  const adminHash = await bcrypt.hash('guru123', 10);
  const siswaHash = await bcrypt.hash('siswa123', 10);

  return withTransaction(async (tx) => {
    const defaultUsers = [
      { nama: 'Ibu Guru', username: 'guru', passwordHash: adminHash, role: 'admin', kelas: null },
      { nama: 'Budi Santoso', username: 'budi', passwordHash: siswaHash, role: 'siswa', kelas: 4 },
      { nama: 'Sari Dewi', username: 'sari', passwordHash: siswaHash, role: 'siswa', kelas: 4 },
    ];

    let insertedUsers = 0;
    for (const u of defaultUsers) {
      const created = await userRepository.createUserIfNotExists(u, tx);
      if (created) insertedUsers += 1;
    }

    let insertedSoal = 0;
    for (const item of SEED_SOAL) {
      const check = validasiSoalPayload(item);
      if (!check.valid) {
        throw new Error(
          `Seed soal kelas ${item.kelas} level ${item.level} urutan ${item.urutan} tidak valid: ${check.errors.join(' ')}`
        );
      }

      const existing = await soalRepository.findByKelasLevelUrutan(
        item.kelas,
        item.level,
        item.urutan,
        tx
      );
      if (existing) continue;

      await soalRepository.insertSoalWithDetails(item, tx);
      insertedSoal += 1;
    }

    const totalSoal = await soalRepository.countSoal(tx);
    return { insertedUsers, insertedSoal, totalSoal };
  });
}

// Mengecek apakah file ini dijalankan langsung dari terminal (node seed.js).
// Jika dijalankan langsung, jalankan runSeed lalu tampilkan ringkasan dan tutup koneksi database.
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  runSeed()
    .then(async (res) => {
      console.log(
        `Seed selesai: +${res.insertedUsers} user baru, +${res.insertedSoal} soal baru (total soal di DB: ${res.totalSoal}).`
      );
      await closeDb();
    })
    .catch(async (err) => {
      console.error('Seed gagal:', err);
      await closeDb();
      process.exit(1);
    });
}
