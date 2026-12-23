// Middleware autentikasi dan otorisasi (HTTP Bridge).
// Bertugas memeriksa token JWT dan hak akses peran sebelum request masuk ke controller.
import jwt from 'jsonwebtoken';
import * as userRepository from '../repositories/userRepository.js';

// Kunci rahasia penanda tangan token JWT dari file .env (nilai bawaan hanya dipakai di mode pengembangan).
export const JWT_SECRET = process.env.JWT_SECRET || 'monsakun-dev-secret-ganti-di-produksi';

// Mengecek konfigurasi JWT_SECRET saat server dinyalakan di mode production.
// Melempar error agar server tidak berjalan tanpa kunci rahasia yang aman di cloud.
export function assertJwtConfig() {
  if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET?.trim()) {
    throw new Error('JWT_SECRET wajib diisi pada environment production.');
  }
}

// Membuat token JWT baru yang berisi id dan role user dengan masa berlaku 7 hari.
export function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
}

// Middleware untuk memverifikasi token JWT dari header Authorization.
// Mengambil token setelah kata Bearer, memvalidasinya dengan jwt.verify,
// memuat data user terbaru lewat userRepository, lalu menyimpannya di req.user.
export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      return res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
    }

    let payload;
    try {
      payload = jwt.verify(token, JWT_SECRET);
    } catch {
      return res.status(401).json({ error: 'Sesi telah berakhir, silakan login ulang.' });
    }

    const user = await userRepository.findById(payload.id);
    if (!user) {
      return res.status(401).json({ error: 'Akun tidak ditemukan atau sudah dihapus.' });
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

// Middleware pembatas akses berdasarkan peran user (misalnya hanya admin atau hanya siswa).
// Jika peran user tidak termasuk daftar yang diizinkan, request langsung ditolak dengan status 403.
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Anda tidak memiliki hak akses untuk halaman ini.' });
    }
    return next();
  };
}
