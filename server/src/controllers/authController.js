import express from 'express';
import { authenticate } from '../middleware/auth.js';
import * as authService from '../services/authService.js';

// Controller autentikasi (HTTP Bridge).
// Menerima request HTTP pendaftaran, login, dan cek sesi akun lalu meneruskannya ke authService.
// Tidak boleh berisi query SQL maupun aturan bisnis.
const router = express.Router();

// Endpoint pendaftaran akun siswa baru. Meneruskan req.body ke authService.registerSiswa dan mengembalikan status 201.
router.post('/auth/register', async (req, res, next) => {
  try {
    const result = await authService.registerSiswa(req.body);
    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
});

// Endpoint login siswa atau admin. Meneruskan kredensial ke authService.loginUser.
router.post('/auth/login', async (req, res, next) => {
  try {
    const result = await authService.loginUser(req.body);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

// Endpoint cek data akun yang sedang login (memakai middleware authenticate).
router.get('/auth/me', authenticate, (req, res) => {
  return res.json({ user: req.user });
});

// Alias endpoint cek data akun yang sedang login sesuai dokumentasi API.
router.get('/me', authenticate, (req, res) => {
  return res.json({ user: req.user });
});

export default router;
