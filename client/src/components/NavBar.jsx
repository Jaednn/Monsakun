// Navigasi atas untuk siswa (Presentation Layer).
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar({ totalBintang = null }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  if (!user) return null;

  const isActive = (target) => {
    if (target === '/beranda') {
      return pathname === '/beranda' || pathname.startsWith('/level') || pathname.startsWith('/main');
    }
    return pathname.startsWith(target);
  };

  const navLinks =
    user.role === 'siswa'
      ? [
          { to: '/beranda', label: 'Beranda' },
          { to: '/ranking', label: 'Ranking' },
          { to: '/profil', label: 'Profil' },
        ]
      : [
          { to: '/admin', label: 'Dasbor' },
          { to: '/admin/soal', label: 'Bank Soal' },
          { to: '/admin/siswa', label: 'Data Siswa' },
        ];

  return (
    <header className="bg-white/95 backdrop-blur border-b-2 border-monsakun-border sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Logo */}
        <Link
          to={user.role === 'admin' ? '/admin' : '/beranda'}
          className="flex items-center"
        >
          <span className="font-display font-extrabold text-2xl tracking-tight text-monsakun-ink">
            Monsakun
          </span>
        </Link>

        {/* Menu tengah */}
        <nav className="flex items-center gap-1.5 bg-monsakun-cream p-1 rounded-2xl">
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`px-4 py-1.5 rounded-xl font-display font-bold text-sm transition ${
                isActive(item.to)
                  ? 'bg-monsakun-eventFill text-monsakun-eventText'
                  : 'text-monsakun-muted hover:text-monsakun-ink'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Badge bintang, akun, dan logout */}
        <div className="flex items-center gap-2">
          {user.role === 'siswa' && totalBintang !== null && (
            <span className="px-3 py-1.5 rounded-2xl bg-monsakun-resultFill text-monsakun-resultText font-display font-bold text-sm">
              ★ {totalBintang} bintang
            </span>
          )}
          <Link
            to={user.role === 'admin' ? '/admin' : '/profil'}
            className="px-3 py-1.5 rounded-2xl bg-monsakun-eventFill text-monsakun-ink font-bold text-sm hover:bg-sky-200/70 transition"
          >
            {user.nama}
          </Link>
          <button
            type="button"
            onClick={logout}
            className="px-3 py-1.5 rounded-2xl bg-slate-100 text-monsakun-muted font-bold text-xs hover:bg-rose-50 hover:text-rose-700 transition"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
