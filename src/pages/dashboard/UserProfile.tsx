import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext.tsx";
import axios from "axios";
import { User, Mail, Phone, Wallet, Info, Save, ShieldCheck } from "lucide-react";

const UserProfile = () => {
  const { user, refreshUser } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    bio: "",
    role: "GUEST",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        phoneNumber: (user as any).phoneNumber || "",
        bio: (user as any).bio || "",
        role: user.role || "GUEST",
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const res = await axios.put("/api/auth/profile", formData);
      if (res.data.success) {
        setMessage("Profile updated successfully!");
        await refreshUser();
      }
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handleBecomeHost = async () => {
    if (window.confirm("Are you sure you want to become a Host? This will allow you to list your own villas.")) {
      setFormData({ ...formData, role: "HOST" });
      // The handleSubmit will be triggered by the user clicking "Save Changes"
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-stone-900">My Profile</h1>
        <p className="text-stone-500">Manage your personal information and account settings.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="md:col-span-1">
          <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center shadow-sm">
            <div className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-4xl font-bold mx-auto mb-4">
              {user?.name?.[0] || "U"}
            </div>
            <h2 className="text-xl font-bold text-stone-900">{user?.name}</h2>
            <p className="text-stone-500 mb-4 capitalize">{user?.role}</p>
            
            <div className="flex items-center justify-center gap-2 text-sm text-stone-600 bg-stone-50 py-2 px-4 rounded-xl border border-stone-100">
              <Wallet size={16} />
              <span className="truncate max-w-[150px]">{user?.walletAddress || "No wallet connected"}</span>
            </div>
          </div>

          {user?.role === "GUEST" && (
            <button
              onClick={handleBecomeHost}
              className="w-full mt-4 bg-emerald-600 text-white py-3 px-6 rounded-xl font-medium hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <ShieldCheck size={20} />
              Become a Host
            </button>
          )}
        </div>

        {/* Edit Form */}
        <div className="md:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl border border-stone-200 shadow-sm space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                  <User size={16} /> Full Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-stone-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                  placeholder="John Doe"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                  <Mail size={16} /> Email Address
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-stone-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                  placeholder="john@example.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                  <Phone size={16} /> Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-stone-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                  placeholder="+62 812 3456 7890"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                  <Info size={16} /> Account Role
                </label>
                <input
                  type="text"
                  value={formData.role}
                  disabled
                  className="w-full px-4 py-2 rounded-xl border border-stone-200 bg-stone-50 text-stone-500 cursor-not-allowed outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-stone-700">Bio / About Me</label>
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                rows={4}
                className="w-full px-4 py-2 rounded-xl border border-stone-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                placeholder="Tell us about yourself..."
              />
            </div>

            {message && (
              <div className={`p-4 rounded-xl text-sm font-medium ${message.includes("success") ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-stone-900 text-white py-3 px-6 rounded-xl font-medium hover:bg-stone-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
            >
              {loading ? "Saving..." : <><Save size={20} /> Save Changes</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
