import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { ShieldCheck, Clock, CheckCircle, XCircle } from 'lucide-react';

export default function HostApplication() {
  const { user } = useAuth();
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [request, setRequest] = useState<any>(null);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchRequest = async () => {
      try {
        const res = await axios.get('/api/auth/host-requests');
        const myRequest = res.data.data.find((r: any) => r.userId._id === user.id);
        setRequest(myRequest);
      } catch (err) {
        console.error(err);
      } finally {
        setFetching(false);
      }
    };
    if (user.role === 'GUEST') fetchRequest();
    else setFetching(false);
  }, [user.id, user.role]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/apply-host', { reason });
      if (res.data.success) {
        setRequest(res.data.data);
        toast.success('Application submitted successfully');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-green-600 border-t-transparent"></div>
      </div>
    );
  }

  if (user.role === 'HOST') {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center space-y-6 text-center">
        <div className="rounded-full bg-green-50 p-6 text-green-600">
          <ShieldCheck size={64} />
        </div>
        <h1 className="text-3xl font-bold text-slate-900">You are already a Host!</h1>
        <p className="max-w-md text-slate-500">
          You have full access to the host dashboard. You can start listing your villas and managing bookings.
        </p>
      </div>
    );
  }

  if (request) {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-lg text-center space-y-6">
          {request.status === 'PENDING' && (
            <>
              <div className="mx-auto w-16 h-16 rounded-full bg-yellow-50 text-yellow-600 flex items-center justify-center">
                <Clock size={32} />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Application Pending</h2>
              <p className="text-slate-500">
                Your application to become a host is currently under review by our admin team. We'll notify you once a decision is made.
              </p>
              <div className="rounded-2xl bg-slate-50 p-6 text-left">
                <h4 className="font-bold text-slate-700 mb-2">Your Reason:</h4>
                <p className="text-slate-600 italic">"{request.reason}"</p>
              </div>
            </>
          )}
          {request.status === 'REJECTED' && (
            <>
              <div className="mx-auto w-16 h-16 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                <XCircle size={32} />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Application Rejected</h2>
              <p className="text-slate-500">
                Unfortunately, your application was not approved at this time.
              </p>
              {request.adminNote && (
                <div className="rounded-2xl bg-red-50 p-6 text-left">
                  <h4 className="font-bold text-red-700 mb-2">Admin Note:</h4>
                  <p className="text-red-600">{request.adminNote}</p>
                </div>
              )}
              <button 
                onClick={() => setRequest(null)}
                className="w-full rounded-xl bg-slate-900 py-3 font-bold text-white hover:bg-slate-800"
              >
                Try Again
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold text-slate-900">Become a Host</h2>
        <p className="text-slate-500">
          Share your beautiful villa with our community and start earning. Fill out the form below to apply.
        </p>
      </div>

      <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="mb-2 block font-bold text-slate-700">Why do you want to become a host?</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Tell us about your experience and the villas you plan to list..."
              className="w-full min-h-[150px] rounded-2xl border border-slate-200 p-4 focus:border-green-500 focus:outline-none"
              required
            />
          </div>
          <div className="rounded-2xl bg-blue-50 p-4 flex gap-3 text-blue-700 text-sm">
            <ShieldCheck size={20} className="shrink-0" />
            <p>
              By applying, you agree to our Host Terms of Service and quality standards. Our team will review your application within 24-48 hours.
            </p>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-green-600 py-4 font-bold text-white hover:bg-green-700 disabled:opacity-50 shadow-lg shadow-green-200"
          >
            {loading ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>
      </div>
    </div>
  );
}
