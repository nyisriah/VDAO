import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';

export default function CreateVilla() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    city: '',
    country: '',
    weekdayPrice: '',
    weekendPrice: '',
    amenities: '',
    imageUrl: '',
    isDaoVilla: false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/api/villas', {
        ...formData,
        location: {
          address: formData.address,
          city: formData.city,
          country: formData.country
        },
        pricing: {
          weekday: Number(formData.weekdayPrice),
          weekend: Number(formData.weekendPrice)
        },
        amenities: formData.amenities.split(',').map(s => s.trim()),
        images: [formData.imageUrl]
      });
      toast.success('Villa created successfully');
      navigate('/dashboard/villas');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create villa');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Add New Villa</h2>
      <form onSubmit={handleSubmit} className="grid gap-6 rounded-3xl border border-slate-100 bg-white p-8 shadow-xl md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-bold text-slate-600">Villa Name</label>
          <input 
            type="text" 
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            className="w-full rounded-xl border border-slate-200 p-3 focus:border-green-500 focus:outline-none"
            required
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-bold text-slate-600">Address</label>
          <input 
            type="text" 
            value={formData.address}
            onChange={(e) => setFormData({...formData, address: e.target.value})}
            className="w-full rounded-xl border border-slate-200 p-3 focus:border-green-500 focus:outline-none"
            required
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-bold text-slate-600">Description</label>
          <textarea 
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            className="h-32 w-full rounded-xl border border-slate-200 p-3 focus:border-green-500 focus:outline-none"
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-600">City</label>
          <input 
            type="text" 
            value={formData.city}
            onChange={(e) => setFormData({...formData, city: e.target.value})}
            className="w-full rounded-xl border border-slate-200 p-3 focus:border-green-500 focus:outline-none"
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-600">Country</label>
          <input 
            type="text" 
            value={formData.country}
            onChange={(e) => setFormData({...formData, country: e.target.value})}
            className="w-full rounded-xl border border-slate-200 p-3 focus:border-green-500 focus:outline-none"
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-600">Weekday Price ($)</label>
          <input 
            type="number" 
            value={formData.weekdayPrice}
            onChange={(e) => setFormData({...formData, weekdayPrice: e.target.value})}
            className="w-full rounded-xl border border-slate-200 p-3 focus:border-green-500 focus:outline-none"
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-600">Weekend Price ($)</label>
          <input 
            type="number" 
            value={formData.weekendPrice}
            onChange={(e) => setFormData({...formData, weekendPrice: e.target.value})}
            className="w-full rounded-xl border border-slate-200 p-3 focus:border-green-500 focus:outline-none"
            required
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-bold text-slate-600">Image URL</label>
          <input 
            type="text" 
            value={formData.imageUrl}
            onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
            className="w-full rounded-xl border border-slate-200 p-3 focus:border-green-500 focus:outline-none"
            placeholder="https://..."
            required
          />
        </div>
        <div className="flex items-center gap-2 md:col-span-2">
          <input 
            type="checkbox" 
            checked={formData.isDaoVilla}
            onChange={(e) => setFormData({...formData, isDaoVilla: e.target.checked})}
            className="h-5 w-5 rounded border-slate-300 text-green-600 focus:ring-green-500"
          />
          <label className="text-sm font-bold text-slate-600">Mark as DAO Villa</label>
        </div>
        <button 
          disabled={loading}
          className="rounded-2xl bg-green-600 py-4 font-bold text-white transition-all hover:bg-green-700 md:col-span-2 disabled:opacity-50"
        >
          {loading ? 'Creating...' : 'Create Villa'}
        </button>
      </form>
    </div>
  );
}
