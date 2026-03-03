import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TonConnectButton } from '@tonconnect/ui-react';
import { Home, BookOpen, LayoutDashboard, LogOut, User } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-100 bg-white/80 backdrop-blur-md">
      <div className="container mx-auto flex items-center justify-between px-4 py-4">
        <Link to="/" className="flex items-center gap-2 text-2xl font-bold text-green-600">
          <div className="h-8 w-8 rounded-lg bg-green-600"></div>
          villadao.id
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <Link to="/" className="flex items-center gap-1 font-medium hover:text-green-600">
            <Home size={18} /> Home
          </Link>
          <Link to="/blog" className="flex items-center gap-1 font-medium hover:text-green-600">
            <BookOpen size={18} /> Blog
          </Link>
          {user && (
            <Link to="/dashboard" className="flex items-center gap-1 font-medium hover:text-green-600">
              <LayoutDashboard size={18} /> Dashboard
            </Link>
          )}
        </div>

        <div className="flex items-center gap-4">
          <TonConnectButton />
          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-slate-200"></div>
                <span className="hidden text-sm font-medium md:block">{user.name}</span>
              </div>
              <button onClick={logout} className="text-slate-400 hover:text-red-500">
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="rounded-lg bg-green-600 px-6 py-2 font-semibold text-white transition-all hover:bg-green-700 hover:shadow-lg">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
