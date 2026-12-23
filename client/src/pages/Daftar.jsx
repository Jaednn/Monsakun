// Halaman Pendaftaran Siswa Baru (Presentation Layer).
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Mascot from '../components/Mascot.jsx';

export default function Daftar() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nama: '',
    username: '',
    password: '',
    kelas: 4,
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/beranda', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-monsakun-cream flex items-center justify-center p-4">
      <div className="w-full max-w-lg card-warm p-7 space-y-5 animate-pop">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <Mascot mood="senang" size={64} />
          </div>
          <h1 className="font-display font-extrabold text-3xl text-monsakun-ink leading-tight">
            Daftar Akun Siswa
          </h1>
          <p className="text-sm font-semibold text-monsakun-muted">
            Pilih kelasmu dan mulai petualangan cerita!
          </p>
        </div>

        {error && (
          <div className="p-3 text-sm font-bold bg-rose-50 border-2 border-rose-300 text-rose-700 rounded-2xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-sm font-bold text-monsakun-ink mb-1">Nama Lengkap</label>
            <input
              type="text"
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              required
              className="input-field"
              placeholder="Contoh: Raka Pratama"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-monsakun-ink mb-1">Username</label>
            <input
              type="text"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
              className="input-field"
              placeholder="3-20 huruf/angka/underscore"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-monsakun-ink mb-1">Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              minLength={6}
              className="input-field"
              placeholder="Minimal 6 karakter"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-monsakun-ink mb-2">Pilih Kelas</label>
            <div className="grid grid-cols-3 gap-2.5">
              {[4, 5, 6].map((k) => {
                const selected = form.kelas === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setForm({ ...form, kelas: k })}
                    className={`py-3 rounded-2xl font-display font-bold text-sm border-2 transition ${
                      selected
                        ? 'bg-monsakun-eventFill border-monsakun-eventBorder text-monsakun-eventText shadow-[0_3px_0_#38BDF8]'
                        : 'bg-white border-monsakun-border text-monsakun-muted hover:border-slate-300'
                    }`}
                  >
                    Kelas {k} SD
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full text-base py-3 mt-1"
          >
            {submitting ? 'Mendaftar...' : 'Daftar & Mulai'}
          </button>
        </form>

        <p className="text-sm font-semibold text-center text-monsakun-muted">
          Sudah punya akun?{' '}
          <Link to="/login" className="text-monsakun-blue font-extrabold hover:underline">
            Masuk
          </Link>
        </p>
      </div>
    </div>
  );
}
