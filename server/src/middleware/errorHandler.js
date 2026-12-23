// Middleware penanganan error terpusat (HTTP Bridge).
// Menerjemahkan error dari Business Logic Layer (AppError), error CORS, dan error tak terduga menjadi JSON HTTP.
import { AppError } from '../services/errors.js';

// Menangkap error yang dikirim lewat next(err) dari controller atau middleware sebelumnya.
export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    const payload = { error: err.message };
    if (err.errors) payload.errors = err.errors;
    return res.status(err.statusCode).json(payload);
  }

  if (err.message?.includes('CORS')) {
    return res.status(403).json({ error: err.message });
  }

  console.error('Server Error:', err);
  return res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
}
