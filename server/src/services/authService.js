// Logika bisnis autentikasi (Business Logic Layer).
// Mengatur pendaftaran siswa dan login pengguna tanpa query SQL maupun objek HTTP.
import bcrypt from 'bcryptjs';
import * as userRepository from '../repositories/userRepository.js';
import { signToken } from '../middleware/auth.js';
import { ConflictError, UnauthorizedError, ValidationError } from './errors.js';

// Pola regex username: minimal 3 sampai 20 karakter, hanya huruf, angka, dan garis bawah.
const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;

// Mendaftarkan akun siswa baru.
// Memvalidasi nama, username, password, dan kelas, mengecek username belum dipakai,
// mengenkripsi password memakai bcrypt, menyimpan akun lewat userRepository, lalu membuat token JWT.
export async function registerSiswa(payload) {
  const nama = typeof payload?.nama === 'string' ? payload.nama.trim() : '';
  const username = typeof payload?.username === 'string' ? payload.username.trim().toLowerCase() : '';
  const password = typeof payload?.password === 'string' ? payload.password : '';
  const kelas = Number(payload?.kelas);

  if (!nama || nama.length < 2) {
    throw new ValidationError('Nama minimal 2 karakter.');
  }
  if (!USERNAME_RE.test(username)) {
    throw new ValidationError('Username harus 3-20 karakter (huruf, angka, atau underscore).');
  }
  if (password.length < 6) {
    throw new ValidationError('Password minimal 6 karakter.');
  }
  if (![4, 5, 6].includes(kelas)) {
    throw new ValidationError('Kelas harus dipilih (4, 5, atau 6).');
  }

  const existing = await userRepository.findByUsername(username);
  if (existing) {
    throw new ConflictError('Username sudah dipakai, coba yang lain.');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  try {
    const user = await userRepository.createUser({
      nama,
      username,
      passwordHash,
      role: 'siswa',
      kelas,
    });
    const token = signToken(user);
    return { token, user };
  } catch (err) {
    if (err.code === '23505') {
      throw new ConflictError('Username sudah dipakai.');
    }
    throw err;
  }
}

// Memproses login siswa atau admin.
// Mencari akun berdasarkan username, mencocokkan password dengan hash bcrypt di database,
// membuang password_hash dari data balikan, lalu membuat token JWT baru.
export async function loginUser(payload) {
  const username = typeof payload?.username === 'string' ? payload.username.trim().toLowerCase() : '';
  const password = typeof payload?.password === 'string' ? payload.password : '';

  if (!username || !password) {
    throw new ValidationError('Username dan password wajib diisi.');
  }

  const userRow = await userRepository.findByUsername(username);
  if (!userRow) {
    throw new UnauthorizedError('Username atau password salah.');
  }

  const valid = await bcrypt.compare(password, userRow.password_hash);
  if (!valid) {
    throw new UnauthorizedError('Username atau password salah.');
  }

  const user = {
    id: userRow.id,
    nama: userRow.nama,
    username: userRow.username,
    role: userRow.role,
    kelas: userRow.kelas,
    created_at: userRow.created_at,
  };
  const token = signToken(user);
  return { token, user };
}
