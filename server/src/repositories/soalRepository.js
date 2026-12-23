// Repository soal (Data Layer).
// Berisi seluruh query SQL untuk tabel soal, opsi, dan kunci tanpa logika bisnis maupun HTTP.
import * as defaultDb from '../config/db.js';

// Menghitung total seluruh soal yang tersimpan di tabel soal.
export async function countSoal(db = defaultDb) {
  const { rows } = await db.query('select count(*)::int as total from soal');
  return Number(rows[0]?.total || 0);
}

// Mengambil data utama satu soal berdasarkan id tanpa opsi dan kunci.
// Mengembalikan null jika soal tidak ditemukan.
export async function findById(id, db = defaultDb) {
  const { rows } = await db.query(
    'select id, level, kelas, ekspresi, instruksi, urutan from soal where id = $1',
    [id]
  );
  return rows[0] || null;
}

// Mengecek apakah soal dengan kombinasi kelas, level, dan urutan tertentu sudah ada.
// Dipakai oleh seed.js agar pengisian soal tidak membuat data ganda.
export async function findByKelasLevelUrutan(kelas, level, urutan, db = defaultDb) {
  const { rows } = await db.query(
    'select id from soal where kelas = $1 and level = $2 and urutan = $3 limit 1',
    [kelas, level, urutan]
  );
  return rows[0] || null;
}

// Mengambil seluruh kartu opsi (label A sampai F) milik satu soal secara berurutan.
export async function findOpsiBySoalId(soalId, db = defaultDb) {
  const { rows } = await db.query(
    'select label, teks, bentuk from opsi where soal_id = $1 order by label asc',
    [soalId]
  );
  return rows;
}

// Mengambil seluruh kunci jawaban milik satu soal sebagai array string 3 huruf.
export async function findKunciBySoalId(soalId, db = defaultDb) {
  const { rows } = await db.query(
    'select jawaban from kunci where soal_id = $1 order by id asc',
    [soalId]
  );
  return rows.map((r) => r.jawaban);
}

// Mengambil daftar soal untuk siswa pada level dan kelas tertentu beserta status selesai dan bintang.
export async function findForSiswaByLevel(userId, level, kelas, db = defaultDb) {
  const { rows } = await db.query(
    `select
       s.id,
       s.level,
       s.kelas,
       s.urutan,
       s.ekspresi,
       s.instruksi,
       coalesce(ps.selesai, false) as selesai,
       coalesce(ps.bintang_terbaik, 0)::int as bintang
     from soal s
     left join progres_soal ps
       on ps.soal_id = s.id and ps.user_id = $1
     where s.level = $2 and s.kelas = $3
     order by s.urutan asc, s.id asc`,
    [userId, level, kelas]
  );
  return rows;
}

// Mengambil daftar soal beserta jumlah kunci jawaban untuk tabel admin.
// Mendukung filter opsional berdasarkan level dan kelas.
export async function findAdminList({ level = null, kelas = null } = {}, db = defaultDb) {
  const conditions = [];
  const params = [];
  if ([1, 2, 3].includes(level)) {
    params.push(level);
    conditions.push(`s.level = $${params.length}`);
  }
  if ([4, 5, 6].includes(kelas)) {
    params.push(kelas);
    conditions.push(`s.kelas = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `where ${conditions.join(' and ')}` : '';
  const { rows } = await db.query(
    `select
       s.id,
       s.level,
       s.kelas,
       s.ekspresi,
       s.instruksi,
       s.urutan,
       count(k.id)::int as jumlah_kunci
     from soal s
     left join kunci k on k.soal_id = s.id
     ${whereClause}
     group by s.id
     order by s.kelas asc, s.level asc, s.urutan asc, s.id asc`,
    params
  );
  return rows;
}

// Mencari nomor urutan soal paling besar pada kombinasi kelas dan level tertentu.
// Dipakai saat guru menambah soal baru dengan urutan otomatis.
export async function getMaxUrutan(kelas, level, db = defaultDb) {
  const { rows } = await db.query(
    'select coalesce(max(urutan), 0)::int as max_urutan from soal where kelas = $1 and level = $2',
    [kelas, level]
  );
  return Number(rows[0]?.max_urutan || 0);
}

// Menyimpan satu soal baru beserta 6 kartu opsi dan daftar kunci jawabannya sekaligus.
export async function insertSoalWithDetails(
  { level, kelas, ekspresi, instruksi, urutan, opsi, kunci },
  db = defaultDb
) {
  const { rows: soalRows } = await db.query(
    `insert into soal (level, kelas, ekspresi, instruksi, urutan)
     values ($1, $2, $3, $4, $5)
     returning id, level, kelas, ekspresi, instruksi, urutan`,
    [level, kelas, ekspresi, instruksi, urutan]
  );
  const soal = soalRows[0];

  for (const o of opsi) {
    await db.query(
      'insert into opsi (soal_id, label, teks, bentuk) values ($1, $2, $3, $4)',
      [soal.id, o.label, o.teks, o.bentuk]
    );
  }
  for (const k of kunci) {
    await db.query(
      'insert into kunci (soal_id, jawaban) values ($1, $2)',
      [soal.id, k]
    );
  }

  return { ...soal, opsi, kunci };
}

// Memperbarui data utama satu soal lalu mengganti seluruh opsi dan kuncinya dengan data baru.
// Mengembalikan null jika id soal tidak ditemukan.
export async function updateSoalWithDetails(
  id,
  { level, kelas, ekspresi, instruksi, urutan, opsi, kunci },
  db = defaultDb
) {
  const { rows: soalRows } = await db.query(
    `update soal
     set level = $1, kelas = $2, ekspresi = $3, instruksi = $4, urutan = $5
     where id = $6
     returning id, level, kelas, ekspresi, instruksi, urutan`,
    [level, kelas, ekspresi, instruksi, urutan, id]
  );
  if (soalRows.length === 0) return null;

  await db.query('delete from opsi where soal_id = $1', [id]);
  await db.query('delete from kunci where soal_id = $1', [id]);

  for (const o of opsi) {
    await db.query(
      'insert into opsi (soal_id, label, teks, bentuk) values ($1, $2, $3, $4)',
      [id, o.label, o.teks, o.bentuk]
    );
  }
  for (const k of kunci) {
    await db.query(
      'insert into kunci (soal_id, jawaban) values ($1, $2)',
      [id, k]
    );
  }

  return { ...soalRows[0], opsi, kunci };
}

// Menghapus satu soal berdasarkan id (opsi, kunci, dan progres terkait ikut terhapus otomatis).
export async function deleteSoalById(id, db = defaultDb) {
  await db.query('delete from soal where id = $1', [id]);
}
