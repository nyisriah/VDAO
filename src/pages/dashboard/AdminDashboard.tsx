import React, { useState, useEffect } from "react";
import axios from "axios";
import { Users, Home, Calendar, TrendingUp, ShieldAlert, UserPlus } from "lucide-react";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalVillas: 0,
    totalBookings: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [adminEmail, setAdminEmail] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get("/api/admin/stats");
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch {
        console.error("Failed to fetch stats");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    try {
      const res = await axios.post("/api/admin/promote", { email: adminEmail });
      if (res.data.success) {
        setMessage(`Successfully promoted ${adminEmail} to Admin!`);
        setAdminEmail("");
      }
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Failed to promote user");
    }
  };

  const statCards = [
    { name: "Total Users", value: stats.totalUsers, icon: Users, color: "bg-blue-500" },
    { name: "Total Villas", value: stats.totalVillas, icon: Home, color: "bg-emerald-500" },
    { name: "Total Bookings", value: stats.totalBookings, icon: Calendar, color: "bg-purple-500" },
    { name: "Total Revenue", value: `$${stats.revenue.toLocaleString()}`, icon: TrendingUp, color: "bg-orange-500" },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-stone-900">Admin Dashboard</h1>
        <p className="text-stone-500">Platform-wide overview and management tools.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <div key={stat.name} className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm flex items-center gap-4">
            <div className={`p-3 rounded-xl text-white ${stat.color}`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-sm text-stone-500 font-medium">{stat.name}</p>
              <p className="text-2xl font-bold text-stone-900">{loading ? "..." : stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Add Admin Section */}
        <section className="bg-white p-8 rounded-2xl border border-stone-200 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-red-100 text-red-600 rounded-lg">
              <ShieldAlert size={20} />
            </div>
            <h2 className="text-xl font-bold text-stone-900">Manage Administrators</h2>
          </div>
          
          <p className="text-stone-600 mb-6 text-sm">
            To grant admin access, enter the email address of an existing user. 
            Administrators have full access to all platform data and settings.
          </p>

          <form onSubmit={handleAddAdmin} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-stone-700">User Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                  placeholder="admin@villadao.id"
                  required
                />
              </div>
            </div>

            {message && (
              <div className={`p-4 rounded-xl text-sm font-medium ${message.includes("Success") ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
                {message}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-red-600 text-white py-3 px-6 rounded-xl font-medium hover:bg-red-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <UserPlus size={20} />
              Promote to Admin
            </button>
          </form>
        </section>

        {/* Admin Access Info */}
        <section className="bg-stone-900 text-white p-8 rounded-2xl shadow-xl">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <ShieldAlert className="text-red-500" />
            Admin Access Instructions
          </h2>
          <div className="space-y-4 text-stone-300 text-sm leading-relaxed">
            <p>
              <strong className="text-white">1. Initial Admin:</strong> The first admin account must be created manually in the database by setting the <code className="bg-stone-800 px-1 rounded text-red-400">role</code> field to <code className="bg-stone-800 px-1 rounded text-red-400">"ADMIN"</code> for a specific user record.
            </p>
            <p>
              <strong className="text-white">2. Accessing the Panel:</strong> Once logged in as an admin, a "Admin Panel" link will appear in your dashboard sidebar. You can also navigate directly to <code className="bg-stone-800 px-1 rounded text-emerald-400">/dashboard/admin</code>.
            </p>
            <p>
              <strong className="text-white">3. Adding More Admins:</strong> Use the form on the left to promote existing users to the admin role. Only existing admins can promote other users.
            </p>
            <div className="p-4 bg-stone-800 rounded-xl border border-stone-700 mt-6">
              <p className="text-xs font-mono text-stone-400 mb-2 uppercase tracking-wider">Database Command Example:</p>
              <code className="text-emerald-400 block break-all">
                db.users.updateOne({"{"} email: "your@email.com" {"}"}, {"{"} $set: {"{"} role: "ADMIN" {"}"} {"}"})
              </code>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

// Helper components
const Mail = ({ className, size }: { className?: string, size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
);

export default AdminDashboard;
