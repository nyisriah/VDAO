import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center space-y-6 text-center">
      <div className="rounded-full bg-slate-50 p-6 text-slate-400">
        <Search size={64} />
      </div>
      <h1 className="text-4xl font-bold text-slate-900">Page Not Found</h1>
      <p className="max-w-md text-slate-500">
        The page you are looking for doesn't exist or has been moved.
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
