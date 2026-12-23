// Pintu masuk utama backend Express Monsakun.
// Mengatur CORS, pembaca JSON, health check, pendaftaran 3 controller, penanganan error, dan startup server.
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { initDb, isLocalMode } from './config/db.js';
import * as userRepository from './repositories/userRepository.js';
import { runSeed } from '../seed.js';
import { assertJwtConfig } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';
import authController from './controllers/authController.js';
import gameController from './controllers/gameController.js';
import adminController from './controllers/adminController.js';

// Objek aplikasi Express utama yang diekspor agar juga bisa diimpor saat pengujian.
export const app = express();

// Daftar alamat frontend yang diizinkan mengakses API ini (diambil dari variabel CLIENT_URL).
const defaultOrigins = ['http://localhost:5173', 'https://monsakuntfm.vercel.app'];
const envOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);
const allowedOrigins = Array.from(new Set([...defaultOrigins, ...envOrigins]));

// Mengaktifkan pemeriksaan CORS agar hanya frontend resmi yang boleh memanggil API.
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin tidak diizinkan oleh CORS.'));
    },
  })
);

// Mengaktifkan pembacaan body request berformat JSON ke dalam req.body.
app.use(express.json());

// Endpoint root sederhana untuk mengecek apakah backend sudah online.
app.get('/', (_req, res) => {
  return res.json({ status: 'ok', message: 'Monsakun API berjalan.' });
});

// Endpoint publik untuk mengecek status server dan jenis database yang sedang aktif.
app.get('/api/health', async (_req, res) => {
  try {
    await userRepository.ping();
    return res.json({
      status: 'ok',
      database: isLocalMode() ? 'pglite-local' : 'postgresql-cloud',
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', error: err.message });
  }
});

// Mendaftarkan ketiga controller utama sesuai pembagian fitur.
app.use('/api', authController);
app.use('/api', gameController);
app.use('/api/admin', adminController);

// Menangani alamat URL yang tidak terdaftar agar mengembalikan JSON status 404.
app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint tidak ditemukan.' });
});

// Memasang middleware error terpusat di paling akhir agar menangkap semua error.
app.use(errorHandler);

// Menyiapkan konfigurasi dan koneksi database sebelum server menerima request.
// Pada mode lokal, seed dijalankan otomatis bila tabel users masih kosong.
export async function bootstrapServer() {
  assertJwtConfig();
  await initDb();
  if (isLocalMode()) {
    const total = await userRepository.countUsers();
    if (total === 0) {
      const info = await runSeed();
      console.log(
        `Mode lokal aktif (PGlite): seed otomatis selesai (+${info.insertedUsers} user, +${info.insertedSoal} soal).`
      );
    }
  }
}

// Ekspor default aplikasi Express untuk lingkungan serverless Vercel (@vercel/node).
export default app;

// Menjalankan server HTTP pada port yang ditentukan hanya jika file ini dieksekusi langsung.
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const PORT = Number(process.env.PORT || 5000);
  bootstrapServer()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Monsakun API berjalan di http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Gagal menjalankan server:', err);
      process.exit(1);
    });
}
