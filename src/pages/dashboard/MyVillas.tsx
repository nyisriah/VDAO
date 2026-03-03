import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Edit, Trash2, ShieldCheck } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function MyVillas() {
  const [villas, setVillas] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVillas = async () => {
    try {
      const res = await axios.get('/api/villas/my');
      if (res.data && Array.isArray(res.data.data)) {
        setVillas(res.data.data);
      } else {
        setVillas([]);
      }
    } catch (err) {
      console.error(err);
      setVillas([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVillas();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this villa?')) return;
    try {
      await axios.delete(`/api/villas/${id}`);
      toast.success('Villa deleted successfully');
      fetchVillas();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete villa');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">My Villas</h2>
        <Link to="/dashboard/add-villa" className="rounded-xl bg-green-600 px-6 py-2 font-bold text-white hover:bg-green-700">
          Add New Villa
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {villas.map((villa: any) => (
          <div key={villa._id} className="flex gap-4 rounded-3xl border border-slate-100 bg-white p-4 shadow-md">
            <img src={villa.images[0]} className="h-24 w-24 rounded-2xl object-cover" alt={villa.name} />
            <div className="flex-1 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">{villa.name}</h3>
                {villa.isDaoVilla && <ShieldCheck size={16} className="text-green-600" />}
              </div>
              <p className="text-xs text-slate-400">{villa.location.city}, {villa.location.country}</p>
              <div className="flex items-center gap-4 pt-2">
                <Link to={`/dashboard/edit-villa/${villa._id}`} className="text-slate-400 hover:text-blue-600">
                  <Edit size={18} />
                </Link>
                <button 
                  onClick={() => handleDelete(villa._id)}
                  className="text-slate-400 hover:text-red-500"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
