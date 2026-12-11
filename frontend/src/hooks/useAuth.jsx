import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authApi } from '../services/api';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';
import {
  getAuthorizedAdminProfile,
  signInSupabaseAdmin,
  signOutSupabaseAdmin,
  updateSupabasePassword,
} from '../services/supabaseService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recoveryMode, setRecoveryMode] = useState(
    () =>
      typeof window !== 'undefined' &&
      (window.location.hash.includes('type=recovery') ||
        new URLSearchParams(window.location.search).get('type') === 'recovery' ||
        new URLSearchParams(window.location.search).get('recovery') === '1')
  );

  const checkSession = useCallback(async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user && !recoveryMode) {
          const profile = await getAuthorizedAdminProfile(session.user);
          setAdmin(profile);
          return;
        }
        if (!session?.user && recoveryMode) {
          setRecoveryMode(false);
        }
        setAdmin(null);
        return;
      }

      if (localStorage.getItem('sp_admin_jwt')) {
        const res = await authApi.me();
        setAdmin(res.admin);
      } else {
        setAdmin(null);
      }
    } catch {
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, [recoveryMode]);

  useEffect(() => {
    checkSession();

    if (!isSupabaseConfigured || !supabase) return undefined;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
        setAdmin(null);
        return;
      }
      if (session?.user) {
        if (recoveryMode) return;
        getAuthorizedAdminProfile(session.user).then(setAdmin).catch(() => setAdmin(null));
      } else {
        setAdmin(null);
      }
    });

    return () => subscription?.unsubscribe();
  }, [checkSession, recoveryMode]);

  const login = async (email, password) => {
    setRecoveryMode(false);
    if (isSupabaseConfigured && supabase) {
      const profile = await signInSupabaseAdmin(email, password);
      setAdmin(profile);

      // Best-effort sync with Express CMS token when backend has matching credentials
      authApi
        .login({ email, password })
        .then((res) => {
          if (res?.token) localStorage.setItem('sp_admin_jwt', res.token);
        })
        .catch(() => {});

      return profile;
    }

    const res = await authApi.login({ email, password });
    if (res.token) {
      localStorage.setItem('sp_admin_jwt', res.token);
    }
    setAdmin(res.admin);
    return res.admin;
  };

  const completePasswordRecovery = async (newPassword) => {
    const res = await updateSupabasePassword(newPassword);
    setRecoveryMode(false);
    if (res?.user) {
      const profile = await getAuthorizedAdminProfile(res.user);
      if (!profile) {
        await signOutSupabaseAdmin();
        throw new Error(
          'Password updated, but this user is not authorized in public.admin_users.'
        );
      }
      setAdmin(profile);
      return profile;
    }
    return null;
  };

  const logout = async () => {
    setRecoveryMode(false);
    await signOutSupabaseAdmin().catch(() => {});
    await authApi.logout().catch(() => {});
    localStorage.removeItem('sp_admin_jwt');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{ admin, loading, recoveryMode, login, logout, checkSession, completePasswordRecovery }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
