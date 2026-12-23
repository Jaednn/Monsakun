# Monsakun — Prototype Web App

Aplikasi web belajar matematika berbasis *problem posing* (menyusun soal cerita dari kartu kalimat) untuk siswa SD kelas 4–6.

> **Status saat ini:** Backend & Database lengkap + **UI Sementara** (wireframe fungsional siap pakai). Lihat [PRD.md](./PRD.md) untuk spesifikasi produk lengkap.

---

## Fitur Utama Prototype
- **Mode Database Ganda (Otomatis):**
  - Jika `DATABASE_URL` kosong di `server/.env`, backend otomatis memakai **embedded PostgreSQL lokal** (`@electric-sql/pglite` tersimpan di `database/local-pgdata/`) dan otomatis menjalankan `schema.sql` + `seed.js` saat pertama kali dinyalakan.
  - Jika `DATABASE_URL` diisi (mis. URI Connection Pooler Supabase), backend langsung memakai PostgreSQL cloud via `pg`.
- **90 Soal Seed Siap Pakai (Kunci Teracak Deterministik):** Masing-masing **30 soal untuk Kelas 4, 5, dan 6** (10 Level 1 penjumlahan, 10 Level 2 pengurangan, 10 Level 3 perkalian & pembagian). Soal 1 Level 1 Kelas 4 tetap memakai kunci `ACE`/`CAE` sesuai contoh, sementara 89 soal lainnya mengacak penempatan label `A–F`.
- **Keamanan Production:** Server menolak start bila `NODE_ENV=production` dan `JWT_SECRET` belum diisi.
- **Unlock Level Permanen:** Status level yang sudah terbuka disimpan pada kolom `skor_level.terbuka` sehingga menambah soal baru tidak mengunci ulang level siswa yang sudah selesai.
- **Arsitektur 3-Layer Ringkas (Opsi B — Sesuai Materi Dosen):**
  - `client/` (**Presentation Layer**): React + Vite (logika game terpisah di `hooks/useGameSoal.js`).
  - `server/src/controllers/` + `middleware/` (**HTTP Bridge**): 3 controller (`auth`, `game`, `admin`) berisi URL + `req`/`res`, tanpa SQL maupun aturan bisnis.
  - `server/src/services/` (**Business Logic Layer**): `authService`, `gameService` (termasuk ranking), `adminService`, `cekJawaban`, `errors` — tanpa SQL maupun `req`/`res`.
  - `database/schema.sql` + `server/src/config/db.js` + `server/src/repositories/` (**Data Layer**): `userRepository`, `soalRepository`, `progresRepository` — seluruh query SQL.

---

## Akun Demo (dari `seed.js`)
| Peran | Username | Password | Keterangan |
|---|---|---|---|
| Admin (Guru) | `guru` | `guru123` | CRUD soal, pratinjau, lihat siswa, export CSV, hapus siswa tes |
| Siswa Kelas 4 | `budi` | `siswa123` | Bermain level 1–3, ranking, profil |
| Siswa Kelas 4 | `sari` | `siswa123` | Bermain level 1–3, ranking, profil |

---

## Cara Menjalankan di Lokal (Windows / PowerShell)

### 1. Jalankan Backend (`server/`)
```powershell
cd server
npm.cmd install
npm.cmd run dev
```
> Tidak perlu konfigurasi `.env` jika ingin langsung mencoba dengan database lokal otomatis. Server berjalan di `http://localhost:5000` (cek `http://localhost:5000/api/health`).

Jika ingin mengisi ulang / reset seed secara manual:
```powershell
npm.cmd run seed
```

### 2. Jalankan Frontend (`client/`)
Buka terminal baru:
```powershell
cd client
npm.cmd install
npm.cmd run dev
```
Frontend berjalan di `http://localhost:5173`.

---

## Menghubungkan ke Supabase PostgreSQL (Cloud)
1. Buat project di [supabase.com](https://supabase.com).
2. Buka **SQL Editor**, salin isi `database/schema.sql`, lalu jalankan.
3. Ambil URI **Connection Pooler (Session/Transaction Pooler — IPv4)** dari *Project Settings > Database* (hindari direct connection IPv6 agar kompatibel dengan Render free tier).
4. Buat file `server/.env` dengan isi berikut (isi `DATABASE_URL` dari langkah 3 dan ganti `JWT_SECRET`):
   ```env
   PORT=5000
   DATABASE_URL=postgresql://...
   JWT_SECRET=ganti-dengan-secret-minimal-32-karakter
   CLIENT_URL=http://localhost:5173
   ```
   *(Opsional untuk frontend jika URL API bukan `http://localhost:5000`, buat `client/.env` berisi `VITE_API_URL=http://localhost:5000`.)*
5. Jalankan seed ke database cloud:
   ```powershell
   cd server
   npm.cmd run seed
   ```

---

## Panduan Deploy (Render + Vercel)
1. **Backend (Render):**
   - Root directory: `server`
   - Build command: `npm install`
   - Start command: `npm start`
   - Env vars: `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL` (URL Vercel tanpa `/` di akhir)
   - Uji `GET https://<url-render>/api/health` sebelum demo untuk membangunkan server.
2. **Frontend (Vercel):**
   - Root directory: `client`, framework Vite (`client/vercel.json` sudah tersedia untuk SPA rewrite).
   - Env var: `VITE_API_URL` = URL backend Render.

---

## Panduan Mengganti UI Sementara ke UI Manual
Saat tim/kamu mulai mengerjakan UI final secara manual:
- **Jangan perlu diubah (Logic & API):**
  - `client/src/api/client.js`
  - `client/src/context/AuthContext.jsx`
  - `client/src/hooks/useGameSoal.js`
- **Silakan ubah / desain ulang sesuka hati (ditandai `// UI SEMENTARA`):**
  - `client/src/components/GameBoard.jsx` (pasang ilustrasi maskot SVG, kartu berbentuk pita/bendera, animasi bintang/konfeti)
  - `client/src/components/NavBar.jsx`
  - `client/src/pages/*.jsx` dan `client/src/pages/admin/*.jsx`
  - `client/src/index.css` & `client/tailwind.config.js` (font Nunito/Baloo 2, palet warna cerah anak SD)
