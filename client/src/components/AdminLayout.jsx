// Layout bersih untuk seluruh halaman Admin / Guru (latar #F8FAFC + sidebar putih).
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const MENU = [
  { to: '/admin', label: 'Dasbor', exact: true },
  { to: '/admin/soal', label: 'Bank Soal' },
  { to: '/admin/siswa', label: 'Data Siswa' },
];

export default function AdminLayout({ children }) {
  const { logout } = useAuth();
  const { pathname } = useLocation();

  const isActive = (item) =>
    item.exact ? pathname === item.to : pathname.startsWith(item.to);

  return (
    <div className="min-h-screen bg-monsakun-admin flex flex-col md:flex-row">
      {/* Sidebar Guru */}
      <aside className="w-full md:w-64 bg-white border-b-2 md:border-b-0 md:border-r-2 border-slate-200 p-4 flex flex-col gap-5 shrink-0">
        <Link to="/admin" className="block">
          <div className="font-display font-extrabold text-xl leading-none text-monsakun-ink">
            Monsakun
          </div>
          <div className="text-[11px] font-bold text-monsakun-muted mt-0.5">
            Panel Guru / Admin
          </div>
        </Link>

        <nav className="flex md:flex-col gap-1.5 overflow-x-auto">
          {MENU.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`px-3.5 py-2.5 rounded-2xl font-display font-bold text-sm whitespace-nowrap transition border-2 ${
                isActive(item)
                  ? 'bg-monsakun-eventFill text-monsakun-eventText border-monsakun-eventBorder'
                  : 'text-monsakun-muted border-transparent hover:bg-slate-50 hover:text-monsakun-ink'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex flex-col gap-2 mt-auto pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={logout}
            className="btn-secondary text-sm py-2 w-full"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Konten Utama */}
      <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto">
        <div className="flex md:hidden items-center justify-end mb-4 pb-3 border-b border-slate-200">
          <button
            type="button"
            onClick={logout}
            className="px-3 py-1 rounded-xl border border-slate-300 bg-white text-xs font-bold"
          >
            Logout
          </button>
        </div>
        {children}
      </main>
    </div>
  );
}
