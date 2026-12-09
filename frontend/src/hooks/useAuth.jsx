import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authApi } from '../services/api';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';
import {
  getAuthorizedAdminProfile,
  signInSupabaseAdmin,
  signOutSupabaseAdmin,
} from '../services/supabaseService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkSession = useCallback(async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user) {
          const profile = await getAuthorizedAdminProfile(session.user);
          setAdmin(profile);
          return;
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
  }, []);

  useEffect(() => {
    checkSession();

    if (!isSupabaseConfigured || !supabase) return undefined;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        getAuthorizedAdminProfile(session.user).then(setAdmin).catch(() => setAdmin(null));
      } else {
        setAdmin(null);
      }
    });

    return () => subscription?.unsubscribe();
  }, [checkSession]);

  const login = async (email, password) => {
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

  const logout = async () => {
    await signOutSupabaseAdmin().catch(() => {});
    await authApi.logout().catch(() => {});
    localStorage.removeItem('sp_admin_jwt');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout, checkSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
