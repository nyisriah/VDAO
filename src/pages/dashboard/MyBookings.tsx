import { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { CreditCard, CheckCircle, Clock, XCircle, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const res = await axios.get('/api/bookings/my');
      if (res.data && Array.isArray(res.data.data)) {
        setBookings(res.data.data);
      } else {
        setBookings([]);
      }
    } catch (err) {
      console.error(err);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await axios.patch(`/api/bookings/${id}/cancel`);
      toast.success('Booking cancelled successfully');
      fetchBookings();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to cancel booking');
    }
  };

  const handlePay = async (id: string) => {
    try {
      const res = await axios.post(`/api/bookings/${id}/pay`, { method: 'FIAT' });
      if (res.data.data.invoiceUrl) {
        window.open(res.data.data.invoiceUrl, '_blank');
      } else {
        toast.error('Payment URL not found');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to initiate payment');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CONFIRMED': return <span className="flex items-center gap-1 text-green-600 font-bold"><CheckCircle size={16} /> Confirmed</span>;
      case 'PENDING_APPROVAL': return <span className="flex items-center gap-1 text-yellow-600 font-bold"><Clock size={16} /> Pending Approval</span>;
      case 'WAITING_PAYMENT': return <span className="flex items-center gap-1 text-blue-600 font-bold"><CreditCard size={16} /> Waiting Payment</span>;
      case 'CANCELLED': return <span className="flex items-center gap-1 text-red-500 font-bold"><XCircle size={16} /> Cancelled</span>;
      default: return <span className="flex items-center gap-1 text-slate-400 font-bold"><XCircle size={16} /> {status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">My Bookings</h2>
      <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-sm font-bold text-slate-500">
            <tr>
              <th className="px-6 py-4">Villa</th>
              <th className="px-6 py-4">Dates</th>
              <th className="px-6 py-4">Total Price</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {bookings.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400">No bookings found</td>
              </tr>
            ) : (
              bookings.map((booking: any) => (
                <tr key={booking._id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4 font-bold text-slate-900">{booking.villaId?.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {format(new Date(booking.dateStart), 'MMM dd')} - {format(new Date(booking.dateEnd), 'MMM dd, yyyy')}
                  </td>
                  <td className="px-6 py-4 font-bold text-green-600">${booking.totalPrice}</td>
                  <td className="px-6 py-4 font-medium">{getStatusBadge(booking.status)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {booking.status === 'WAITING_PAYMENT' && (
                        <button 
                          onClick={() => handlePay(booking._id)}
                          className="rounded-lg bg-green-600 px-4 py-2 text-xs font-bold text-white hover:bg-green-700"
                        >
                          Pay Now
                        </button>
                      )}
                      {['WAITING_PAYMENT', 'PENDING_APPROVAL', 'CONFIRMED'].includes(booking.status) && (
                        <button 
                          onClick={() => handleCancel(booking._id)}
                          className="flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700"
                        >
                          <Trash2 size={14} /> Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
