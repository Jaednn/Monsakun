import express from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import * as adminService from '../services/adminService.js';

// Controller admin atau guru (HTTP Bridge).
// Seluruh endpoint di file ini dilindungi login dan peran admin, lalu meneruskan proses ke adminService.
const router = express.Router();

// Memasang satpam autentikasi dan cek peran admin agar berlaku untuk semua endpoint di bawahnya.
router.use(authenticate, requireRole('admin'));

// Endpoint mengambil ringkasan statistik jumlah siswa, jumlah soal, dan rata-rata skor.
router.get('/statistik', async (_req, res, next) => {
  try {
    return res.json(await adminService.getStatistik());
  } catch (err) {
    return next(err);
  }
});

// Endpoint mengambil daftar bank soal dengan filter opsional level dan kelas.
router.get('/soal', async (req, res, next) => {
  try {
    const rows = await adminService.listSoal({
      level: req.query.level,
      kelas: req.query.kelas,
    });
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
});

// Endpoint mengambil detail lengkap satu soal beserta opsi dan kunci untuk form edit admin.
router.get('/soal/:id', async (req, res, next) => {
  try {
    return res.json(await adminService.getSoalDetail(req.params.id));
  } catch (err) {
    return next(err);
  }
});

// Endpoint menyimpan soal baru dari form admin (mengembalikan status 201).
router.post('/soal', async (req, res, next) => {
  try {
    const created = await adminService.createSoal(req.body);
    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
});

// Endpoint memperbarui soal yang sudah ada beserta opsi dan kuncinya.
router.put('/soal/:id', async (req, res, next) => {
  try {
    return res.json(await adminService.updateSoal(req.params.id, req.body));
  } catch (err) {
    return next(err);
  }
});

// Endpoint menghapus satu soal berdasarkan id dari URL.
router.delete('/soal/:id', async (req, res, next) => {
  try {
    return res.json(await adminService.deleteSoal(req.params.id));
  } catch (err) {
    return next(err);
  }
});

// Endpoint mengambil daftar siswa beserta ringkasan bintang dan jumlah percobaan.
router.get('/siswa', async (req, res, next) => {
  try {
    return res.json(await adminService.listSiswa(req.query.kelas));
  } catch (err) {
    return next(err);
  }
});

// Endpoint mengunduh file CSV rekap nilai siswa untuk laporan atau bukti uji coba.
router.get('/siswa/export', async (req, res, next) => {
  try {
    const csvContent = await adminService.exportSiswaCsv(req.query.kelas);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="hasil-siswa-monsakun.csv"');
    return res.send(csvContent);
  } catch (err) {
    return next(err);
  }
});

// Endpoint mengambil riwayat percobaan menjawab soal untuk satu siswa tertentu.
router.get('/siswa/:id/percobaan', async (req, res, next) => {
  try {
    return res.json(await adminService.getRiwayatPercobaanSiswa(req.params.id));
  } catch (err) {
    return next(err);
  }
});

// Endpoint menghapus akun siswa uji coba berdasarkan id dari URL.
router.delete('/siswa/:id', async (req, res, next) => {
  try {
    return res.json(await adminService.deleteSiswa(req.params.id));
  } catch (err) {
    return next(err);
  }
});

export default router;
