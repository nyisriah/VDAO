import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapPin, ShieldCheck, Coins, Calendar, Users, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';

export default function VillaDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [villa, setVilla] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    const fetchVilla = async () => {
      try {
        const res = await axios.get(`/api/villas/${id}`);
        setVilla(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchVilla();
  }, [id]);

  const handleBooking = async () => {
    if (!user) return navigate('/login');
    if (!dateStart || !dateEnd) return toast.error('Please select dates');

    setBookingLoading(true);
    try {
      await axios.post('/api/bookings', {
        villaId: id,
        dateStart,
        dateEnd
      });
      toast.success('Booking request sent! Please wait for host approval.');
      navigate('/dashboard/bookings');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <div className="flex h-96 items-center justify-center">Loading...</div>;
  if (!villa) return <div>Villa not found</div>;

  return (
    <div className="grid gap-12 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-8">
        <div className="overflow-hidden rounded-3xl shadow-xl">
          <img src={villa.images[0]} className="h-[500px] w-full object-cover" alt={villa.name} />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-4xl font-extrabold text-slate-900">{villa.name}</h1>
            {villa.isDaoVilla && (
              <div className="flex gap-2">
                <span className="flex items-center gap-1 rounded-full bg-green-600 px-4 py-1 text-sm font-bold text-white">
                  <ShieldCheck size={16} /> DAO VILLA
                </span>
              </div>
            )}
          </div>
          <p className="flex items-center gap-2 text-lg text-slate-500">
            <MapPin size={20} /> {villa.location.address}, {villa.location.city}, {villa.location.country}
          </p>
        </div>

        <div className="border-t border-slate-100 pt-8">
          <h2 className="text-2xl font-bold text-slate-900">Description</h2>
          <p className="mt-4 leading-relaxed text-slate-600">{villa.description}</p>
        </div>

        <div className="border-t border-slate-100 pt-8">
          <h2 className="text-2xl font-bold text-slate-900">Amenities</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
            {villa.amenities.map((item: string) => (
              <div key={item} className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-slate-700">
                <div className="h-2 w-2 rounded-full bg-green-500"></div>
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="sticky top-24 rounded-3xl border border-slate-100 bg-white p-8 shadow-2xl">
          <div className="flex items-end justify-between">
            <div>
              <span className="text-3xl font-bold text-green-600">${villa.pricing.weekday}</span>
              <span className="text-slate-400"> / night</span>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-600">Check-in</label>
              <input 
                type="date" 
                value={dateStart}
                onChange={(e) => setDateStart(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3 focus:border-green-500 focus:outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-600">Check-out</label>
              <input 
                type="date" 
                value={dateEnd}
                onChange={(e) => setDateEnd(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3 focus:border-green-500 focus:outline-none"
              />
            </div>
          </div>

          <button 
            onClick={handleBooking}
            disabled={bookingLoading}
            className="mt-8 w-full rounded-2xl bg-green-600 py-4 text-lg font-bold text-white transition-all hover:bg-green-700 hover:shadow-xl disabled:opacity-50"
          >
            {bookingLoading ? 'Processing...' : 'Reserve Now'}
          </button>

          <p className="mt-4 text-center text-sm text-slate-400">
            You won't be charged yet
          </p>

          {villa.isDaoVilla && (
            <div className="mt-8 rounded-2xl bg-blue-50 p-4">
              <div className="flex items-start gap-3">
                <Coins className="mt-1 text-blue-600" size={20} />
                <div>
                  <h4 className="font-bold text-blue-900">DAO Benefits</h4>
                  <p className="text-xs text-blue-700">
                    Pay with $VSTAY for 10% discount. NFT holders get free stays!
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
