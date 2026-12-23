import express from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import * as gameService from '../services/gameService.js';

// Controller permainan dan ranking (HTTP Bridge).
// Menerima request HTTP dari halaman siswa lalu meneruskannya ke gameService.
// Tidak boleh berisi query SQL maupun aturan bisnis.
const router = express.Router();

// Endpoint mengambil status keterbukaan, progres, dan bintang untuk level 1 sampai 3 milik siswa login.
router.get('/level', authenticate, requireRole('siswa'), async (req, res, next) => {
  try {
    const levels = await gameService.getStatusLevelUser(req.user.id, req.user.kelas);
    return res.json(levels);
  } catch (err) {
    return next(err);
  }
});

// Endpoint mengambil daftar soal pada satu level berdasarkan kelas siswa yang sedang login.
router.get('/soal', authenticate, requireRole('siswa'), async (req, res, next) => {
  try {
    const list = await gameService.getDaftarSoalLevel(req.user, req.query.level);
    return res.json(list);
  } catch (err) {
    return next(err);
  }
});

// Endpoint mengambil detail satu soal beserta 6 opsi kartunya tanpa kunci jawaban.
router.get('/soal/:id', authenticate, requireRole('siswa'), async (req, res, next) => {
  try {
    const detail = await gameService.getDetailSoalSiswa(req.user, req.params.id);
    return res.json(detail);
  } catch (err) {
    return next(err);
  }
});

// Endpoint memeriksa jawaban 3 huruf siswa dan mengembalikan hasil benar atau petunjuk maskot.
router.post('/jawaban', authenticate, requireRole('siswa'), async (req, res, next) => {
  try {
    const outcome = await gameService.submitJawabanSiswa(req.user, req.body);
    return res.json(outcome);
  } catch (err) {
    return next(err);
  }
});

// Endpoint mengambil papan peringkat (leaderboard) siswa untuk kelas yang dipilih.
router.get('/ranking', authenticate, async (req, res, next) => {
  try {
    const result = await gameService.getRanking(req.user, req.query.kelas);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

export default router;
