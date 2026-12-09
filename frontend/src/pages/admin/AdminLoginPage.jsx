import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { useAuth } from '../../hooks/useAuth';
import { useSEO } from '../../hooks/useSEO';
import { adminRoute, getPublicSiteUrl } from '../../utils/adminRouting';

export default function AdminLoginPage() {
  const { login, admin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const requestedFrom = location.state?.from?.pathname;
  const from = requestedFrom && requestedFrom !== adminRoute('login') ? requestedFrom : adminRoute();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useSEO({ title: 'Admin Login', description: 'SP INDUSTRIES Administrative Control Portal' });

  useEffect(() => {
    if (admin) {
      navigate(from, { replace: true });
    }
  }, [admin, from, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err.message || 'Authentication failed.';
      if (msg.toLowerCase().includes('invalid login credentials')) {
        setError(
          'Invalid login credentials. Ensure this email & password exist in your Supabase project (Authentication → Users with Auto Confirm enabled) and that its user_id is authorized in public.admin_users.'
        );
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 bg-navy-grid flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <a href={getPublicSiteUrl()} className="inline-block">
            <BrandLogo variant="light" size="lg" />
          </a>
        </div>

        <div className="rounded-2xl border border-navy-800 bg-white p-7 sm:p-8 shadow-2xl">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amberforge-600">
            <ShieldCheck className="h-4 w-4" /> Protected Administrator Access
          </div>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-navy-900">
            Admin Dashboard Sign In
          </h1>
          <p className="mt-1 text-xs text-steel-600">
            Sign in with your authorized Supabase Admin credentials to view and manage customer enquiries, quotations, and callbacks.
          </p>

          {error && (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@company.com"
                className="mt-1 w-full rounded-md border border-steel-300 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="mt-1 w-full rounded-md border border-steel-300 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-navy-900 py-3 text-sm font-bold text-white shadow hover:bg-navy-800 disabled:opacity-60"
            >
              <Lock className="h-4 w-4 text-amberforge-400" />
              <span>{submitting ? 'Authenticating...' : 'Sign In to Console'}</span>
            </button>
          </form>

          <div className="mt-6 border-t border-steel-100 pt-4 text-center">
            <a
              href={getPublicSiteUrl()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-steel-600 hover:text-navy-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Return to Public Website
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
