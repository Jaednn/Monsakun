// Halaman Masuk / Login (Presentation Layer).
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Mascot from '../components/Mascot.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login({ username, password });
      navigate(user.role === 'admin' ? '/admin' : '/beranda', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-monsakun-cream flex items-center justify-center p-4">
      <div className="w-full max-w-md card-warm p-7 space-y-5 animate-pop">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <Mascot mood="ramah" size={72} />
          </div>
          <h1 className="font-display font-extrabold text-3xl text-monsakun-ink leading-tight">
            Masuk ke Monsakun
          </h1>
          <p className="text-sm font-semibold text-monsakun-muted">
            Belajar menyusun soal cerita matematika
          </p>
        </div>

        {error && (
          <div className="p-3 text-sm font-bold bg-rose-50 border-2 border-rose-300 text-rose-700 rounded-2xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-sm font-bold text-monsakun-ink mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="input-field"
              placeholder="Contoh: budi atau guru"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-monsakun-ink mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="input-field"
              placeholder="Masukkan password"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full text-base py-3 mt-1"
          >
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="text-sm font-semibold text-center text-monsakun-muted">
          Belum punya akun?{' '}
          <Link to="/daftar" className="text-monsakun-blue font-extrabold hover:underline">
            Daftar Siswa
          </Link>
        </p>
      </div>
    </div>
  );
}
