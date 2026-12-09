import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <span className="font-mono text-sm font-bold uppercase tracking-widest text-amberforge-600">
        404 — Page Not Found
      </span>
      <h1 className="mt-2 font-display text-4xl font-extrabold text-navy-900">
        Requested Page Unavailable
      </h1>
      <p className="mt-2 max-w-md text-sm text-steel-600">
        The industrial solution page you requested could not be found. Explore our heavy-duty doors catalogue or return to the homepage.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-md bg-navy-900 px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Return Home
        </Link>
        <Link
          to="/products"
          className="rounded-md border border-steel-300 px-5 py-2.5 text-sm font-bold text-navy-900"
        >
          Explore Products
        </Link>
      </div>
    </div>
  );
}
