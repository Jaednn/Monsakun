// Repository progres (Data Layer).
// Berisi seluruh query SQL untuk percobaan, progres_soal, skor_level, dan ranking.
import * as defaultDb from '../config/db.js';

// Mengambil ringkasan jumlah soal, soal selesai, dan total bintang per level untuk satu siswa.
export async function getLevelProgressSummary(userId, kelas, db = defaultDb) {
  const { rows } = await db.query(
    `select
       s.level,
       count(s.id)::int as total_soal,
       coalesce(sum(case when ps.selesai then 1 else 0 end), 0)::int as soal_benar,
       coalesce(sum(ps.bintang_terbaik), 0)::int as bintang
     from soal s
     left join progres_soal ps
       on ps.soal_id = s.id and ps.user_id = $1
     where s.kelas = $2
     group by s.level`,
    [userId, kelas]
  );
  return rows;
}

// Mengambil status selesai dan bintang terbaik seorang siswa pada satu soal tertentu.
export async function findProgresSoal(userId, soalId, db = defaultDb) {
  const { rows } = await db.query(
    'select selesai, bintang_terbaik from progres_soal where user_id = $1 and soal_id = $2',
    [userId, soalId]
  );
  return rows[0] || null;
}

// Mencatat satu kali percobaan menjawab soal oleh siswa ke tabel percobaan.
export async function insertPercobaan({ userId, soalId, jawabanSiswa, benar }, db = defaultDb) {
  await db.query(
    'insert into percobaan (user_id, soal_id, jawaban_siswa, benar) values ($1, $2, $3, $4)',
    [userId, soalId, jawabanSiswa, benar]
  );
}

// Menghitung berapa kali seorang siswa sudah mencoba menjawab satu soal tertentu.
export async function countPercobaan(userId, soalId, db = defaultDb) {
  const { rows } = await db.query(
    'select count(*)::int as total from percobaan where user_id = $1 and soal_id = $2',
    [userId, soalId]
  );
  return Number(rows[0]?.total || 0);
}

// Menyimpan atau memperbarui status selesai dan bintang terbaik siswa pada satu soal.
export async function upsertProgresSoal({ userId, soalId, bintang, percobaanKe }, db = defaultDb) {
  await db.query(
    `insert into progres_soal (user_id, soal_id, selesai, bintang_terbaik, percobaan_sampai_benar, updated_at)
     values ($1, $2, true, $3, $4, now())
     on conflict (user_id, soal_id)
     do update set selesai = true, bintang_terbaik = excluded.bintang_terbaik,
       percobaan_sampai_benar = excluded.percobaan_sampai_benar, updated_at = now()`,
    [userId, soalId, bintang, percobaanKe]
  );
}

// Menjumlahkan seluruh bintang soal yang sudah selesai pada satu level dan kelas tertentu.
export async function getTotalBintangLevel(userId, level, kelas, db = defaultDb) {
  const { rows } = await db.query(
    `select coalesce(sum(ps.bintang_terbaik), 0)::int as total_bintang
     from progres_soal ps
     join soal s on s.id = ps.soal_id
     where ps.user_id = $1 and s.level = $2 and s.kelas = $3 and ps.selesai = true`,
    [userId, level, kelas]
  );
  return Number(rows[0]?.total_bintang || 0);
}

// Menyimpan atau memperbarui total bintang, skor, dan status terbuka pada tabel skor_level.
export async function upsertSkorLevel({ userId, level, bintang, skor }, db = defaultDb) {
  await db.query(
    `insert into skor_level (user_id, level, bintang, skor, terbuka, updated_at)
     values ($1, $2, $3, $4, true, now())
     on conflict (user_id, level)
     do update set bintang = excluded.bintang, skor = excluded.skor, terbuka = true, updated_at = now()`,
    [userId, level, bintang, skor]
  );
}

// Mengambil daftar nomor level yang sudah pernah dibuka permanen oleh seorang siswa.
export async function findUnlockedLevels(userId, db = defaultDb) {
  const { rows } = await db.query(
    'select level from skor_level where user_id = $1 and terbuka = true',
    [userId]
  );
  return rows.map((r) => Number(r.level));
}

// Menandai satu level sebagai terbuka permanen tanpa menimpa bintang dan skor yang sudah ada.
export async function markLevelUnlocked(userId, level, db = defaultDb) {
  await db.query(
    `insert into skor_level (user_id, level, bintang, skor, terbuka, updated_at)
     values ($1, $2, 0, 0, true, now())
     on conflict (user_id, level)
     do update set terbuka = true, updated_at = now()`,
    [userId, level]
  );
}

// Menghitung total soal dan jumlah soal yang sudah benar pada satu level untuk mengecek tamat level.
export async function getLevelCompletionCounts(userId, kelas, level, db = defaultDb) {
  const { rows } = await db.query(
    `select
       count(s.id)::int as total_soal,
       coalesce(sum(case when ps.selesai then 1 else 0 end), 0)::int as soal_benar
     from soal s
     left join progres_soal ps on ps.soal_id = s.id and ps.user_id = $1
     where s.kelas = $2 and s.level = $3`,
    [userId, kelas, level]
  );
  return {
    totalSoal: Number(rows[0]?.total_soal || 0),
    soalBenar: Number(rows[0]?.soal_benar || 0),
  };
}

// Mencari daftar id siswa yang pernah menyelesaikan soal tertentu (dipakai saat guru menghapus soal).
export async function findAffectedUsersBySoal(soalId, db = defaultDb) {
  const { rows } = await db.query(
    'select distinct user_id from progres_soal where soal_id = $1',
    [soalId]
  );
  return rows.map((r) => r.user_id);
}

// Mengambil data siswa satu kelas yang diurutkan dari bintang tertinggi, waktu selesai terawal, lalu nama.
export async function findRankingByKelas(kelas, db = defaultDb) {
  const { rows } = await db.query(
    `select
       u.id,
       u.nama,
       u.username,
       u.kelas,
       coalesce(sum(sl.bintang), 0)::int as bintang
     from users u
     left join skor_level sl on sl.user_id = u.id
     where u.role = 'siswa' and u.kelas = $1
     group by u.id, u.nama, u.username, u.kelas
     order by bintang desc, max(sl.updated_at) asc nulls last, u.nama asc`,
    [kelas]
  );
  return rows;
}

// Mengambil maksimal 100 riwayat percobaan terbaru seorang siswa beserta info soalnya.
export async function findPercobaanBySiswa(siswaId, db = defaultDb) {
  const { rows } = await db.query(
    `select
       p.id,
       p.soal_id,
       s.level,
       s.urutan,
       s.ekspresi,
       p.jawaban_siswa,
       p.benar,
       p.created_at
     from percobaan p
     join soal s on s.id = p.soal_id
     where p.user_id = $1
     order by p.created_at desc, p.id desc
     limit 100`,
    [siswaId]
  );
  return rows;
}
