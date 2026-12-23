// Penghubung HTTP dari React ke backend Express (Presentation Layer).
// Mengatur alamat dasar API, penyimpanan token JWT di localStorage, dan penanganan error jaringan.

// Alamat server backend diambil dari VITE_API_URL, atau bawaan localhost port 5000 saat di komputer lokal.
const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
// Nama kunci penyimpanan token JWT di localStorage browser.
const TOKEN_KEY = 'monsakun_token';

// Menyimpan fungsi logout otomatis yang dipanggil saat server mengembalikan status 401 (sesi habis).
let unauthorizedHandler = null;

// Mendaftarkan fungsi callback yang dijalankan ketika token sudah tidak valid atau kedaluwarsa.
export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

// Mengambil token JWT yang sedang tersimpan di localStorage browser.
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

// Menyimpan token JWT baru ke localStorage, atau menghapusnya jika nilainya kosong saat logout.
export function saveToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

// Helper utama untuk mengirim request ke backend Monsakun.
// Otomatis memasang header JSON dan token Authorization, memicu logout saat status 401,
// membaca respons JSON atau teks, lalu melempar Error dengan pesan ramah jika gagal.
export async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Koneksi bermasalah, coba lagi.');
  }

  if (res.status === 401 && unauthorizedHandler && !path.startsWith('/api/auth/')) {
    unauthorizedHandler();
  }

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const err = new Error(data?.error || 'Terjadi kesalahan pada server.');
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

// Mengunduh file CSV rekap nilai siswa dari endpoint admin sambil mengirim token JWT.
// File hasil respons diubah menjadi Blob lalu diunduh otomatis melalui tag link sementara.
export async function downloadAdminCsv(kelas = '') {
  const token = getToken();
  const qs = kelas ? `?kelas=${encodeURIComponent(kelas)}` : '';
  const res = await fetch(`${BASE_URL}/api/admin/siswa/export${qs}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    throw new Error('Gagal mengunduh CSV.');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'hasil-siswa-monsakun.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
