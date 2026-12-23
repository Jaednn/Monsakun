// Repository pengguna (Data Layer).
// Berisi seluruh query SQL untuk tabel users tanpa validasi bisnis maupun logika HTTP.
import * as defaultDb from '../config/db.js';

// Menguji apakah koneksi database masih aktif (dipakai oleh endpoint health check).
export async function ping(db = defaultDb) {
  return db.query('select 1');
}

// Menghitung total seluruh akun yang tersimpan di tabel users (admin dan siswa).
export async function countUsers(db = defaultDb) {
  const { rows } = await db.query('select count(*)::int as total from users');
  return Number(rows[0]?.total || 0);
}

// Mencari satu akun berdasarkan id tanpa mengambil kolom password_hash agar aman.
// Mengembalikan objek user jika ada, atau null jika tidak ditemukan.
export async function findById(id, db = defaultDb) {
  const { rows } = await db.query(
    'select id, nama, username, role, kelas, created_at from users where id = $1',
    [id]
  );
  return rows[0] || null;
}

// Mencari satu akun berdasarkan username beserta password_hash untuk proses login.
// Mengembalikan objek user lengkap jika ada, atau null jika username belum terdaftar.
export async function findByUsername(username, db = defaultDb) {
  const { rows } = await db.query(
    'select id, nama, username, password_hash, role, kelas, created_at from users where username = $1',
    [username]
  );
  return rows[0] || null;
}

// Menyimpan akun baru ke tabel users lalu mengembalikan data akun tanpa password_hash.
export async function createUser({ nama, username, passwordHash, role = 'siswa', kelas = null }, db = defaultDb) {
  const { rows } = await db.query(
    `insert into users (nama, username, password_hash, role, kelas)
     values ($1, $2, $3, $4, $5)
     returning id, nama, username, role, kelas, created_at`,
    [nama, username, passwordHash, role, kelas]
  );
  return rows[0];
}

// Menyimpan akun awal hanya jika username belum pernah ada (dipakai oleh seed.js).
// Mengembalikan id akun jika berhasil dibuat, atau null jika sudah ada sebelumnya.
export async function createUserIfNotExists(
  { nama, username, passwordHash, role, kelas },
  db = defaultDb
) {
  const { rows } = await db.query(
    `insert into users (nama, username, password_hash, role, kelas)
     values ($1, $2, $3, $4, $5)
     on conflict (username) do nothing
     returning id`,
    [nama, username, passwordHash, role, kelas]
  );
  return rows[0] || null;
}

// Mengambil ringkasan nilai seluruh siswa beserta bintang per level dan jumlah percobaan.
// Jika kelasFilter diisi 4, 5, atau 6 maka hasil disaring hanya untuk kelas tersebut.
export async function findSiswaSummary(kelasFilter = null, db = defaultDb) {
  const params = [];
  let kelasClause = '';
  if ([4, 5, 6].includes(kelasFilter)) {
    params.push(kelasFilter);
    kelasClause = 'and u.kelas = $1';
  }

  const { rows } = await db.query(
    `select
       u.id,
       u.nama,
       u.username,
       u.kelas,
       u.created_at,
       coalesce(max(case when sl.level = 1 then sl.bintang end), 0)::int as bintang_l1,
       coalesce(max(case when sl.level = 2 then sl.bintang end), 0)::int as bintang_l2,
       coalesce(max(case when sl.level = 3 then sl.bintang end), 0)::int as bintang_l3,
       coalesce(sum(sl.bintang), 0)::int as total_bintang,
       coalesce(sum(sl.skor), 0)::int as total_skor,
       (select count(*)::int from percobaan p where p.user_id = u.id) as total_percobaan
     from users u
     left join skor_level sl on sl.user_id = u.id
     where u.role = 'siswa' ${kelasClause}
     group by u.id, u.nama, u.username, u.kelas, u.created_at
     order by u.kelas asc, total_bintang desc, u.nama asc`,
    params
  );
  return rows;
}

// Menghitung jumlah seluruh siswa dan rata-rata total bintang mereka untuk dashboard admin.
export async function getSiswaStatistik(db = defaultDb) {
  const { rows } = await db.query(
    `select
       count(*)::int as jumlah_siswa,
       coalesce(round(avg(coalesce(tot.total_bintang, 0))::numeric, 1), 0)::float as rata_rata_bintang
     from users u
     left join (
       select user_id, sum(bintang) as total_bintang
       from skor_level
       group by user_id
     ) tot on tot.user_id = u.id
     where u.role = 'siswa'`
  );
  return {
    jumlah_siswa: Number(rows[0]?.jumlah_siswa || 0),
    rata_rata_bintang: Number(rows[0]?.rata_rata_bintang || 0),
  };
}

// Menghapus satu akun berdasarkan id dari tabel users.
export async function deleteById(id, db = defaultDb) {
  await db.query('delete from users where id = $1', [id]);
}
