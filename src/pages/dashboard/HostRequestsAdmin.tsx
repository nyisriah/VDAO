import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Check, X, User, MessageSquare } from 'lucide-react';

export default function HostRequestsAdmin() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const res = await axios.get('/api/auth/host-requests');
      setRequests(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAction = async (id: string, status: string) => {
    const adminNote = status === 'REJECTED' ? prompt('Enter reason for rejection:') : '';
    if (status === 'REJECTED' && adminNote === null) return;

    try {
      await axios.patch(`/api/auth/host-requests/${id}`, { status, adminNote });
      toast.success(`Request ${status.toLowerCase()} successfully`);
      fetchRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update request');
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-green-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Host Applications</h2>
      
      <div className="grid gap-6">
        {requests.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 p-12 text-center text-slate-400">
            No applications found
          </div>
        ) : (
          requests.map((request: any) => (
            <div key={request._id} className="rounded-3xl border border-slate-100 bg-white p-6 shadow-lg">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                    <User size={24} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-slate-900">{request.userId?.name}</h3>
                    <p className="text-sm text-slate-500">{request.userId?.email}</p>
                    <div className="flex items-center gap-2 pt-2 text-sm text-slate-600">
                      <MessageSquare size={16} className="text-slate-400" />
                      <span className="italic">"{request.reason}"</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {request.status === 'PENDING' ? (
                    <>
                      <button
                        onClick={() => handleAction(request._id, 'APPROVED')}
                        className="flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2 text-sm font-bold text-white hover:bg-green-700"
                      >
                        <Check size={18} /> Approve
                      </button>
                      <button
                        onClick={() => handleAction(request._id, 'REJECTED')}
                        className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-100"
                      >
                        <X size={18} /> Reject
                      </button>
                    </>
                  ) : (
                    <span className={`rounded-full px-4 py-1 text-xs font-bold ${
                      request.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {request.status}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
