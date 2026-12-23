// Konfigurasi koneksi database (Data Layer).
// File ini mengatur dua mode database: PostgreSQL lokal (PGlite) untuk pengembangan
// dan PostgreSQL cloud (Supabase) saat variabel DATABASE_URL diisi.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';
import { PGlite } from '@electric-sql/pglite';

// Path folder server dan file skema database yang berisi perintah pembuatan tabel.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SERVER_ROOT = path.resolve(__dirname, '../..');
const SCHEMA_PATH = path.resolve(SERVER_ROOT, '..', 'database', 'schema.sql');

// Variabel penyimpan koneksi database agar tidak dibuat ulang pada setiap query.
let pool = null;
let pglite = null;
let initialized = false;

// Mengecek apakah aplikasi sedang memakai database lokal (PGlite).
// Mengembalikan true bila DATABASE_URL kosong atau hanya berisi spasi.
export function isLocalMode() {
  return !process.env.DATABASE_URL || !process.env.DATABASE_URL.trim();
}

// Memilih dan menyiapkan objek koneksi database sesuai mode aktif.
// Jika mode lokal, membuat database PGlite di folder database/local-pgdata.
// Jika mode cloud, membuat pool koneksi PostgreSQL dengan SSL untuk server non-lokal.
function getClientKind() {
  if (isLocalMode()) {
    if (process.env.VERCEL) {
      throw new Error(
        'DATABASE_URL belum diatur di Environment Variables Vercel. Tambahkan DATABASE_URL Supabase lalu Redeploy.'
      );
    }
    if (!pglite) {
      const dataDir = path.resolve(SERVER_ROOT, '..', 'database', 'local-pgdata');
      pglite = new PGlite(dataDir);
    }
    return { type: 'pglite', client: pglite };
  }

  if (!pool) {
    const conn = process.env.DATABASE_URL.trim();
    const isLocalHost = conn.includes('localhost') || conn.includes('127.0.0.1');
    pool = new pg.Pool({
      connectionString: conn,
      ssl: isLocalHost ? false : { rejectUnauthorized: false },
    });
  }
  return { type: 'pg', client: pool };
}

// Menjalankan satu query SQL berparameter ($1, $2, dan seterusnya) dengan aman.
// Menerima teks SQL dan array nilai parameter, lalu mengembalikan hasil query dari database.
export async function query(text, params = []) {
  const { type, client } = getClientKind();
  if (type === 'pglite') {
    await client.waitReady;
    return client.query(text, params);
  }
  return client.query(text, params);
}

// Menjalankan skrip SQL yang berisi banyak perintah sekaligus, contohnya isi file schema.sql.
export async function exec(sql) {
  const { type, client } = getClientKind();
  if (type === 'pglite') {
    await client.waitReady;
    return client.exec(sql);
  }
  return client.query(sql);
}

// Menjalankan beberapa query dalam satu transaksi database.
// Jika semua berhasil maka perubahan disimpan permanen (COMMIT).
// Jika ada satu saja yang gagal maka semua perubahan dibatalkan (ROLLBACK).
export async function withTransaction(fn) {
  const { type, client } = getClientKind();
  if (type === 'pglite') {
    await client.waitReady;
    return client.transaction(async (tx) => {
      const txWrapper = { query: (text, params = []) => tx.query(text, params) };
      return fn(txWrapper);
    });
  }

  const pgClient = await client.connect();
  try {
    await pgClient.query('BEGIN');
    const txWrapper = { query: (text, params = []) => pgClient.query(text, params) };
    const result = await fn(txWrapper);
    await pgClient.query('COMMIT');
    return result;
  } catch (err) {
    await pgClient.query('ROLLBACK');
    throw err;
  } finally {
    pgClient.release();
  }
}

// Menyiapkan koneksi database saat server pertama kali dijalankan.
// Pada mode lokal, file schema.sql otomatis dijalankan agar semua tabel tersedia.
// Pada mode cloud, cukup menjalankan perintah select 1 untuk menguji koneksi.
export async function initDb() {
  if (initialized) return;
  getClientKind();

  if (isLocalMode()) {
    const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
    await exec(schemaSql);
  } else {
    await query('select 1');
  }
  initialized = true;
}

// Menutup koneksi database dengan rapi setelah skrip CLI seperti seed.js selesai.
export async function closeDb() {
  if (pool) {
    await pool.end();
    pool = null;
  }
  if (pglite) {
    await pglite.close();
    pglite = null;
  }
  initialized = false;
}
