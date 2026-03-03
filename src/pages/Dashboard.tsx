import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { LayoutDashboard, Home, BookOpen, Settings, List, PlusCircle, User, ShieldCheck, ClipboardList } from 'lucide-react';
import MyBookings from './dashboard/MyBookings';
import MyVillas from './dashboard/MyVillas';
import CreateVilla from './dashboard/CreateVilla';
import EditVilla from './dashboard/EditVilla';
import BlogAdmin from './dashboard/BlogAdmin';
import Profile from './dashboard/Profile';
import HostApplication from './dashboard/HostApplication';
import HostRequestsAdmin from './dashboard/HostRequestsAdmin';

export default function Dashboard() {
  const { user } = useAuth();
  const location = useLocation();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Overview', path: '/dashboard' },
    { icon: List, label: 'My Bookings', path: '/dashboard/bookings' },
    { icon: User, label: 'Profile', path: '/dashboard/profile' },
  ];

  if (user?.role === 'GUEST') {
    menuItems.push(
      { icon: ShieldCheck, label: 'Become a Host', path: '/dashboard/apply-host' }
    );
  }

  if (user?.role === 'HOST' || user?.role === 'ADMIN') {
    menuItems.push(
      { icon: Home, label: 'My Villas', path: '/dashboard/villas' },
      { icon: PlusCircle, label: 'Add Villa', path: '/dashboard/add-villa' }
    );
  }

  if (user?.role === 'ADMIN') {
    menuItems.push(
      { icon: ClipboardList, label: 'Host Requests', path: '/dashboard/host-requests' },
      { icon: BookOpen, label: 'Blog Admin', path: '/dashboard/blog' }
    );
  }

  return (
    <div className="flex flex-col gap-8 md:flex-row">
      <aside className="w-full md:w-64">
        <div className="sticky top-24 space-y-2 rounded-3xl border border-slate-100 bg-white p-4 shadow-lg">
          {menuItems.map((item) => (
            <Link 
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 font-medium transition-all ${location.pathname === item.path ? 'bg-green-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <item.icon size={20} />
              {item.label}
            </Link>
          ))}
        </div>
      </aside>

      <div className="flex-1 space-y-8">
        <Routes>
          <Route path="/" element={<DashboardOverview />} />
          <Route path="/bookings" element={<MyBookings />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/apply-host" element={<HostApplication />} />
          <Route path="/villas" element={<MyVillas />} />
          <Route path="/add-villa" element={<CreateVilla />} />
          <Route path="/edit-villa/:id" element={<EditVilla />} />
          <Route path="/host-requests" element={<HostRequestsAdmin />} />
          <Route path="/blog" element={<BlogAdmin />} />
        </Routes>
      </div>
    </div>
  );
}

function DashboardOverview() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalBookings: 0,
    activeStays: 0,
    totalRevenue: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get('/api/bookings/my');
        const bookings = res.data.data;
        
        let totalRevenue = 0;
        if (user.role !== 'GUEST') {
          const villaRes = await axios.get('/api/villas/my');
          const villas = villaRes.data.data;
          
          // For host, we'd ideally have a dedicated stats endpoint, 
          // but we can calculate from bookings of owned villas if we had them.
          // For now, let's just show total bookings count.
        }

        setStats({
          totalBookings: bookings.length,
          activeStays: bookings.filter((b: any) => b.status === 'CONFIRMED').length,
          totalRevenue: bookings.reduce((acc: number, b: any) => acc + (b.status === 'CONFIRMED' ? b.totalPrice : 0), 0)
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [user.role]);

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-slate-900 p-8 text-white shadow-xl">
        <h2 className="text-3xl font-bold">Hello, {user?.name}!</h2>
        <p className="mt-2 text-slate-400">Welcome to your Villadao dashboard. Manage your bookings and villas here.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-md">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Total Bookings</h3>
          <p className="mt-2 text-4xl font-extrabold text-slate-900">{stats.totalBookings}</p>
        </div>
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-md">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Active Stays</h3>
          <p className="mt-2 text-4xl font-extrabold text-slate-900">{stats.activeStays}</p>
        </div>
        {user?.role !== 'GUEST' && (
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-md">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Total Revenue</h3>
            <p className="mt-2 text-4xl font-extrabold text-green-600">${stats.totalRevenue}</p>
          </div>
        )}
      </div>
    </div>
  );
}
