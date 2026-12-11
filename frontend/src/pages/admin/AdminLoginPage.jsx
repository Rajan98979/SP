import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { useAuth } from '../../hooks/useAuth';
import { useSEO } from '../../hooks/useSEO';
import { sendSupabasePasswordReset } from '../../services/supabaseService';
import { isSupabaseConfigured } from '../../services/supabaseClient';
import { adminRoute, getPublicSiteUrl } from '../../utils/adminRouting';

export default function AdminLoginPage() {
  const { login, admin, recoveryMode, completePasswordRecovery } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const requestedFrom = location.state?.from?.pathname;
  const from = requestedFrom && requestedFrom !== adminRoute('login') ? requestedFrom : adminRoute();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  useSEO({ title: 'Admin Login', description: 'SP INDUSTRIES Administrative Control Portal' });

  useEffect(() => {
    if (admin && !recoveryMode) {
      navigate(from, { replace: true });
    }
  }, [admin, recoveryMode, from, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setInfoMsg('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err.message || 'Authentication failed.';
      const lower = msg.toLowerCase();
      if (lower.includes('email not confirmed')) {
        setError(
          'Your admin email is registered in Supabase Authentication but not confirmed yet. Enable Auto Confirm or confirm the user in Supabase Dashboard → Authentication → Users.'
        );
      } else if (lower.includes('invalid login credentials')) {
        setError(
          'Invalid email or password. Sign in with the exact email & password created in Supabase (Authentication → Users with Auto Confirm enabled) whose user_id is authorized in public.admin_users, or use "Forgot Password" below to send a reset link.'
        );
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendReset = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setInfoMsg('');
    setSubmitting(true);
    try {
      const redirectTo = `${window.location.origin}${adminRoute('login')}?recovery=1`;
      const res = await sendSupabasePasswordReset(email.trim(), redirectTo);
      setInfoMsg(res.message);
      setForgotOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecoverySave = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setInfoMsg('');
    setSubmitting(true);
    try {
      await completePasswordRecovery(newPassword);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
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
            {recoveryMode ? 'Set New Admin Password' : 'Admin Dashboard Sign In'}
          </h1>
          <p className="mt-1 text-xs text-steel-600">
            {recoveryMode
              ? 'Enter a new password (minimum 8 characters) for your authorized Supabase Admin account.'
              : 'Sign in with your authorized Supabase Admin credentials to view and manage customer enquiries, quotations, and callbacks.'}
          </p>

          {error && (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          {infoMsg && (
            <div className="mt-4 flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          {recoveryMode ? (
            <form onSubmit={handleRecoverySave} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (min 8 chars)"
                  className="mt-1 w-full rounded-md border border-steel-300 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-navy-900 py-3 text-sm font-bold text-white shadow hover:bg-navy-800 disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4 text-amberforge-400" />
                <span>{submitting ? 'Updating Password...' : 'Update Password & Enter Console'}</span>
              </button>
            </form>
          ) : forgotOpen ? (
            <form onSubmit={handleSendReset} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
                  Registered Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your Supabase admin email"
                  className="mt-1 w-full rounded-md border border-steel-300 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-navy-900 py-3 text-sm font-bold text-white shadow hover:bg-navy-800 disabled:opacity-60"
              >
                <Mail className="h-4 w-4 text-amberforge-400" />
                <span>{submitting ? 'Sending Reset Link...' : 'Send Password Reset Email'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setForgotOpen(false);
                  setError('');
                }}
                className="w-full text-center text-xs font-semibold text-steel-600 hover:text-navy-900"
              >
                Back to Sign In
              </button>
            </form>
          ) : (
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
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wide text-steel-700">
                    Password
                  </label>
                  {isSupabaseConfigured && (
                    <button
                      type="button"
                      onClick={() => {
                        setForgotOpen(true);
                        setError('');
                        setInfoMsg('');
                      }}
                      className="text-xs font-semibold text-navy-700 hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative mt-1">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full rounded-md border border-steel-300 px-3.5 py-2.5 pr-10 text-sm focus:border-navy-800 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-steel-500 hover:text-navy-900"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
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
          )}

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
