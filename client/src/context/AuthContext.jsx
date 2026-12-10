import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

/**
 * Holds the logged-in organization. The session itself is an httpOnly cookie the
 * browser sends automatically; here we only keep the profile returned by /auth/me.
 */
export function AuthProvider({ children }) {
  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setOrg(data.organization);
    } catch {
      setOrg(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setOrg(data.organization);
    return data.organization;
  }, []);

  // Sign-up creates an unverified account and emails a code; there's no session until verifyEmail.
  const signup = useCallback(async (formData) => {
    const { data } = await api.post('/auth/register', formData);
    return data; // { verificationRequired, email }
  }, []);

  const verifyEmail = useCallback(async (email, code) => {
    const { data } = await api.post('/auth/verify-email', { email, code });
    setOrg(data.organization);
    return data.organization;
  }, []);

  const resetPassword = useCallback(async (email, code, password) => {
    const { data } = await api.post('/auth/reset-password', { email, code, password });
    setOrg(data.organization);
    return data.organization;
  }, []);

  const logout = useCallback(async () => {
    await api.post('/auth/logout').catch(() => {});
    setOrg(null);
  }, []);

  const value = useMemo(
    () => ({ org, setOrg, loading, login, signup, verifyEmail, resetPassword, logout, refresh }),
    [org, loading, login, signup, verifyEmail, resetPassword, logout, refresh]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
