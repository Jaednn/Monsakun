// Penyimpan status login global memakai React Context (Presentation Layer).
// Memudahkan semua halaman membaca data user yang sedang login tanpa mengoper props berulang kali.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch, getToken, saveToken, setUnauthorizedHandler } from '../api/client.js';

// Wadah Context tempat data sesi user disimpan dan dibagikan ke komponen anak.
const AuthContext = createContext(null);

// Komponen pembungkus yang mengelola state user, status loading sesi, login, register, dan logout.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Menghapus token dari localStorage dan mengosongkan data user saat logout.
  const logout = useCallback(() => {
    saveToken(null);
    setUser(null);
  }, []);

  // Mengecek token tersimpan ke endpoint /api/me agar sesi login tetap aktif saat halaman di-refresh.
  const refreshMe = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const data = await apiFetch('/api/me');
      setUser(data.user);
      return data.user;
    } catch {
      saveToken(null);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Saat aplikasi pertama kali dibuka, pasang handler 401 dan periksa apakah token lama masih berlaku.
  useEffect(() => {
    setUnauthorizedHandler(logout);
    refreshMe();
  }, [logout, refreshMe]);

  // Mengirim username dan password ke server, menyimpan token baru, lalu memperbarui state user.
  const login = useCallback(async ({ username, password }) => {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    saveToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  // Mendaftarkan akun siswa baru ke server lalu otomatis menyimpan token dan masuk ke aplikasi.
  const register = useCallback(async ({ nama, username, password, kelas }) => {
    const data = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ nama, username, password, kelas: Number(kelas) }),
    });
    saveToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshMe }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook singkat untuk mengambil data dan fungsi autentikasi dari AuthContext di halaman mana pun.
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider.');
  return ctx;
}
