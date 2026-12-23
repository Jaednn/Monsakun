// Logika bisnis permainan siswa dan ranking (Business Logic Layer).
// Mengatur aturan bintang, pembukaan level permanen, daftar soal, cek jawaban, dan leaderboard.
import { withTransaction } from '../config/db.js';
import * as soalRepository from '../repositories/soalRepository.js';
import * as progresRepository from '../repositories/progresRepository.js';
import { evaluasiJawaban, isValidJawabanFormat } from './cekJawaban.js';
import { ForbiddenError, NotFoundError, ValidationError } from './errors.js';

// Menghitung perolehan bintang saat siswa pertama kali menjawab benar.
// Percobaan ke-1 mendapat 3 bintang, ke-2 mendapat 2 bintang, ke-3 atau lebih mendapat 1 bintang.
export function hitungBintang(percobaanKe) {
  if (percobaanKe <= 1) return 3;
  if (percobaanKe === 2) return 2;
  return 1;
}

// Menghitung ulang total bintang dan skor seorang siswa pada satu level lalu menyimpannya ke skor_level.
// Dipakai saat siswa selesai menjawab benar dan saat guru menghapus soal yang pernah dikerjakan siswa.
export async function recalculateSkorLevel(tx, userId, level, kelas) {
  const bintang = await progresRepository.getTotalBintangLevel(userId, level, kelas, tx);
  const skor = bintang * 10;
  await progresRepository.upsertSkorLevel({ userId, level, bintang, skor }, tx);
  return { bintang, skor };
}

// Mengambil status ketiga level (1 sampai 3) untuk seorang siswa.
// Level 1 selalu terbuka; level berikutnya terbuka jika level sebelumnya tamat atau sudah tercatat terbuka permanen.
export async function getStatusLevelUser(userId, kelas) {
  const [rows, unlockedRows] = await Promise.all([
    progresRepository.getLevelProgressSummary(userId, kelas),
    progresRepository.findUnlockedLevels(userId),
  ]);
  const unlockedSet = new Set(unlockedRows);
  const levelMap = new Map(rows.map((r) => [Number(r.level), r]));
  const result = [];
  let prevCompleted = true;

  for (const lvl of [1, 2, 3]) {
    const row = levelMap.get(lvl) || { total_soal: 0, soal_benar: 0, bintang: 0 };
    const totalSoal = Number(row.total_soal);
    const soalBenar = Number(row.soal_benar);
    const bintang = Number(row.bintang);
    const terbuka = lvl === 1 || prevCompleted || unlockedSet.has(lvl);

    result.push({
      level: lvl,
      terbuka,
      soal_benar: soalBenar,
      total_soal: totalSoal,
      bintang,
      skor: bintang * 10,
    });

    prevCompleted = terbuka && totalSoal > 0 && soalBenar >= totalSoal;
  }

  return result;
}

// Memastikan siswa sudah boleh mengakses level tertentu.
// Jika level masih terkunci, fungsi melempar ForbiddenError agar controller mengembalikan status 403.
async function ensureLevelUnlocked(userId, kelas, level) {
  const levels = await getStatusLevelUser(userId, kelas);
  const status = levels.find((l) => l.level === level);
  if (!status?.terbuka) {
    throw new ForbiddenError(`Selesaikan Level ${level - 1} dulu ya.`);
  }
}

// Mengambil daftar soal pada satu level untuk siswa yang sedang login.
// Memvalidasi nomor level, mengecek level sudah terbuka, lalu merapikan status selesai dan bintang tiap soal.
export async function getDaftarSoalLevel(user, levelRaw) {
  const level = Number(levelRaw);
  if (![1, 2, 3].includes(level)) {
    throw new ValidationError('Parameter level harus 1, 2, atau 3.');
  }

  await ensureLevelUnlocked(user.id, user.kelas, level);
  const rows = await soalRepository.findForSiswaByLevel(user.id, level, user.kelas);

  return rows.map((r) => ({
    id: r.id,
    level: r.level,
    kelas: r.kelas,
    urutan: r.urutan,
    ekspresi: r.ekspresi,
    instruksi: r.instruksi,
    status: r.selesai ? 'selesai' : 'belum',
    bintang: r.bintang,
  }));
}

// Mengambil detail satu soal beserta 6 kartu opsinya untuk dimainkan siswa (tanpa kunci jawaban).
// Mengecek id soal valid, soal milik kelas siswa, dan level soal sudah terbuka.
export async function getDetailSoalSiswa(user, soalIdRaw) {
  const soalId = Number(soalIdRaw);
  if (!Number.isInteger(soalId) || soalId <= 0) {
    throw new ValidationError('ID soal tidak valid.');
  }

  const soal = await soalRepository.findById(soalId);
  if (!soal) {
    throw new NotFoundError('Soal tidak ditemukan.');
  }
  if (soal.kelas !== user.kelas) {
    throw new ForbiddenError('Soal ini bukan untuk kelas kamu.');
  }

  await ensureLevelUnlocked(user.id, user.kelas, soal.level);

  const [opsi, prog] = await Promise.all([
    soalRepository.findOpsiBySoalId(soalId),
    progresRepository.findProgresSoal(user.id, soalId),
  ]);

  return {
    ...soal,
    status: prog?.selesai ? 'selesai' : 'belum',
    bintang: prog?.bintang_terbaik || 0,
    opsi,
  };
}

// Memproses jawaban siswa saat menekan tombol Cek Soal.
// Langkah: validasi id dan format 3 huruf, cek kepemilikan kelas dan status level terbuka,
// evaluasi jawaban lewat cekJawaban.js, catat ke tabel percobaan dalam transaksi,
// kunci bintang pada keberhasilan pertama, perbarui skor_level, dan buka level berikutnya jika sudah tamat.
export async function submitJawabanSiswa(user, payload) {
  const soalId = Number(payload?.soal_id);
  const jawaban = typeof payload?.jawaban === 'string' ? payload.jawaban.trim().toUpperCase() : '';

  if (!Number.isInteger(soalId) || soalId <= 0) {
    throw new ValidationError('ID soal tidak valid.');
  }
  if (!isValidJawabanFormat(jawaban)) {
    throw new ValidationError('Jawaban harus berupa 3 huruf A-F tanpa huruf berulang.');
  }

  const soal = await soalRepository.findById(soalId);
  if (!soal) {
    throw new NotFoundError('Soal tidak ditemukan.');
  }
  if (soal.kelas !== user.kelas) {
    throw new ForbiddenError('Soal ini bukan untuk kelas kamu.');
  }

  await ensureLevelUnlocked(user.id, user.kelas, soal.level);

  const [opsiList, kunciList] = await Promise.all([
    soalRepository.findOpsiBySoalId(soalId),
    soalRepository.findKunciBySoalId(soalId),
  ]);

  const hasil = evaluasiJawaban({
    jawaban,
    ekspresi: soal.ekspresi,
    opsiList,
    kunciList,
  });

  return withTransaction(async (tx) => {
    await progresRepository.insertPercobaan(
      { userId: user.id, soalId, jawabanSiswa: jawaban, benar: hasil.benar },
      tx
    );

    if (!hasil.benar) {
      return {
        benar: false,
        umpan_balik: hasil.umpan_balik,
        pesan: hasil.pesan,
      };
    }

    const existingProg = await progresRepository.findProgresSoal(user.id, soalId, tx);
    let bintang = existingProg?.bintang_terbaik || 0;
    const sudahSelesaiSebelumnya = Boolean(existingProg?.selesai);

    if (!sudahSelesaiSebelumnya) {
      const percobaanKe = await progresRepository.countPercobaan(user.id, soalId, tx);
      bintang = hitungBintang(percobaanKe);

      await progresRepository.upsertProgresSoal(
        { userId: user.id, soalId, bintang, percobaanKe },
        tx
      );
      await recalculateSkorLevel(tx, user.id, soal.level, user.kelas);
    }

    const { totalSoal, soalBenar } = await progresRepository.getLevelCompletionCounts(
      user.id,
      user.kelas,
      soal.level,
      tx
    );
    const levelSelesai = totalSoal > 0 && soalBenar >= totalSoal;
    const levelBerikutnyaTerbuka = levelSelesai && soal.level < 3;

    if (levelBerikutnyaTerbuka) {
      await progresRepository.markLevelUnlocked(user.id, soal.level + 1, tx);
    }

    return {
      benar: true,
      bintang,
      skor_soal: bintang * 10,
      sudah_selesai_sebelumnya: sudahSelesaiSebelumnya,
      level_selesai: levelSelesai,
      level_berikutnya_terbuka: levelBerikutnyaTerbuka,
      pesan: sudahSelesaiSebelumnya
        ? 'Latihan berhasil! Bintang soal ini sudah terkunci dari keberhasilan pertamamu.'
        : hasil.pesan,
    };
  });
}

// Menyusun papan peringkat (leaderboard) siswa untuk kelas yang dipilih.
// Mengambil data terurut dari progresRepository, memberi nomor peringkat,
// lalu mengembalikan 10 siswa teratas beserta posisi siswa yang sedang login.
export async function getRanking(user, requestedKelasRaw) {
  const requestedKelas = requestedKelasRaw ? Number(requestedKelasRaw) : null;
  const kelas = [4, 5, 6].includes(requestedKelas)
    ? requestedKelas
    : user.kelas || 4;

  const rows = await progresRepository.findRankingByKelas(kelas);

  const ranked = rows.map((row, idx) => ({
    peringkat: idx + 1,
    id: row.id,
    nama: row.nama,
    username: row.username,
    kelas: row.kelas,
    bintang: Number(row.bintang),
  }));

  return {
    kelas,
    top: ranked.slice(0, 10),
    saya: ranked.find((r) => r.id === user.id) || null,
  };
}
