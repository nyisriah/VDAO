import React, { useState, useEffect } from "react";
import axios from "axios";
import { Search, MapPin, Calendar, Users, AlertTriangle, ShieldCheck, Wallet, Info } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";

const Home = () => {
  const [villas, setVillas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState(false);

  useEffect(() => {
    const fetchVillas = async () => {
      try {
        const res = await axios.get("/api/villas");
        if (res.data.success) {
          setVillas(Array.isArray(res.data.data) ? res.data.data : []);
        }
      } catch (err: any) {
        if (err.response?.status === 503) {
          setDbError(true);
        }
        setVillas([]);
      } finally {
        setLoading(false);
      }
    };
    fetchVillas();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Database Warning Banner */}
      {dbError && (
        <div className="bg-red-600 text-white py-3 px-6 flex items-center justify-center gap-3 sticky top-0 z-50 shadow-lg">
          <AlertTriangle size={20} className="animate-pulse" />
          <p className="text-sm font-medium">
            Database connection is not established. Please check your <code className="bg-red-700 px-1 rounded">MONGODB_URI</code> in the environment settings.
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="text-xs bg-white text-red-600 px-3 py-1 rounded-full font-bold hover:bg-stone-100 transition-colors"
          >
            RETRY
          </button>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center text-white overflow-hidden">
        <div className="absolute inset-0 bg-stone-900/40 z-10" />
        <img 
          src="https://picsum.photos/seed/villa-bali/1920/1080" 
          alt="Hero" 
          className="absolute inset-0 w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        
        <div className="relative z-20 max-w-4xl mx-auto text-center px-6">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-bold mb-6 tracking-tight"
          >
            Decentralized <span className="text-emerald-400 italic">Villa Booking</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-stone-200 mb-12 max-w-2xl mx-auto"
          >
            Secure, transparent, and powered by TON. Experience the future of travel with Villadao.id.
          </motion.p>

          {/* Search Bar */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-4 rounded-2xl shadow-2xl flex flex-col md:flex-row gap-4 max-w-3xl mx-auto"
          >
            <div className="flex-1 flex items-center gap-3 px-4 py-2 border-b md:border-b-0 md:border-r border-stone-100">
              <MapPin className="text-emerald-600" size={20} />
              <input type="text" placeholder="Where are you going?" className="w-full outline-none text-stone-800" />
            </div>
            <div className="flex-1 flex items-center gap-3 px-4 py-2 border-b md:border-b-0 md:border-r border-stone-100">
              <Calendar className="text-emerald-600" size={20} />
              <input type="text" placeholder="Check-in - Check-out" className="w-full outline-none text-stone-800" />
            </div>
            <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2">
              <Search size={20} />
              Search
            </button>
          </motion.div>
        </div>
      </section>

      {/* Featured Villas */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-3xl font-bold text-stone-900 mb-2">Featured Villas</h2>
            <p className="text-stone-500">Handpicked luxury stays for your next adventure.</p>
          </div>
          <Link to="/villas" className="text-emerald-600 font-bold hover:underline">View All</Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse space-y-4">
                <div className="aspect-[4/3] bg-stone-200 rounded-2xl" />
                <div className="h-6 bg-stone-200 rounded w-3/4" />
                <div className="h-4 bg-stone-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : villas.length === 0 ? (
          <div className="text-center py-24 bg-stone-100 rounded-3xl border-2 border-dashed border-stone-200">
            <Info size={48} className="mx-auto text-stone-400 mb-4" />
            <h3 className="text-xl font-bold text-stone-900">No villas found</h3>
            <p className="text-stone-500">Try adjusting your search or check back later.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {villas.map((villa) => (
              <motion.div 
                key={villa._id}
                whileHover={{ y: -10 }}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-xl transition-all"
              >
                <div className="relative aspect-[4/3]">
                  <img 
                    src={villa.images?.[0] || "https://picsum.photos/seed/villa/800/600"} 
                    alt={villa.name} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-sm font-bold text-emerald-700">
                    ${villa.pricePerNight}/night
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">
                    <MapPin size={12} />
                    {villa.location}
                  </div>
                  <h3 className="text-xl font-bold text-stone-900 mb-2">{villa.name}</h3>
                  <p className="text-stone-500 text-sm line-clamp-2 mb-6">{villa.description}</p>
                  <Link 
                    to={`/villas/${villa._id}`}
                    className="block w-full text-center bg-stone-900 text-white py-3 rounded-xl font-bold hover:bg-stone-800 transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Trust Section */}
      <section className="bg-stone-900 text-white py-24 px-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 relative z-10">
          <div className="space-y-4">
            <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl w-fit">
              <ShieldCheck size={32} />
            </div>
            <h3 className="text-2xl font-bold">Secure Escrow</h3>
            <p className="text-stone-400 leading-relaxed">Payments are held in a secure smart contract escrow and only released after your stay is confirmed.</p>
          </div>
          <div className="space-y-4">
            <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl w-fit">
              <Wallet size={32} />
            </div>
            <h3 className="text-2xl font-bold">TON Integration</h3>
            <p className="text-stone-400 leading-relaxed">Pay with TON or USDT on the TON network for low fees and instant settlements.</p>
          </div>
          <div className="space-y-4">
            <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl w-fit">
              <Users size={32} />
            </div>
            <h3 className="text-2xl font-bold">Community DAO</h3>
            <p className="text-stone-400 leading-relaxed">Villadao.id is governed by its users. Vote on platform improvements and fee structures.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
