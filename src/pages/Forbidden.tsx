import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function Forbidden() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center space-y-6 text-center">
      <div className="rounded-full bg-red-50 p-6 text-red-600">
        <ShieldAlert size={64} />
      </div>
      <h1 className="text-4xl font-bold text-slate-900">Access Denied</h1>
      <p className="max-w-md text-slate-500">
        You do not have permission to access this page. Please contact support if you believe this is an error.
      </p>
      <Link
        to="/"
        className="rounded-xl bg-green-600 px-8 py-3 font-bold text-white transition-all hover:bg-green-700 hover:shadow-lg"
      >
        Back to Home
      </Link>
    </div>
  );
}
