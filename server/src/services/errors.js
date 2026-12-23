// Daftar class error khusus untuk Business Logic Layer.
// File ini tidak mengurus HTTP secara langsung; errorHandler yang mengubahnya menjadi status HTTP JSON.

// Class dasar untuk semua error bisnis yang membawa pesan, kode status HTTP, dan detail error opsional.
export class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

// Error saat data input tidak valid atau formatnya salah (status HTTP 400).
export class ValidationError extends AppError {
  constructor(message, errors = null) {
    super(message, 400, errors);
  }
}

// Error saat username atau password salah, atau user belum login (status HTTP 401).
export class UnauthorizedError extends AppError {
  constructor(message = 'Username atau password salah.') {
    super(message, 401);
  }
}

// Error saat user sudah login tetapi tidak punya hak akses ke fitur atau level tersebut (status HTTP 403).
export class ForbiddenError extends AppError {
  constructor(message = 'Anda tidak memiliki akses.') {
    super(message, 403);
  }
}

// Error saat data yang dicari di database tidak ditemukan (status HTTP 404).
export class NotFoundError extends AppError {
  constructor(message = 'Data tidak ditemukan.') {
    super(message, 404);
  }
}

// Error saat terjadi bentrok data, misalnya username sudah terdaftar sebelumnya (status HTTP 409).
export class ConflictError extends AppError {
  constructor(message = 'Data sudah ada.') {
    super(message, 409);
  }
}
