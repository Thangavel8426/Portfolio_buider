import { useCallback, useMemo, useState } from 'react';
import { AuthContext } from './AuthContext';
import { apiRequest } from '../lib/api';

const STORAGE_KEY = 'spb:auth:v1';

function loadAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveAuth(value) {
  if (!value) localStorage.removeItem(STORAGE_KEY);
  else localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => loadAuth());

  const token = session?.token || null;
  const user = session?.user || null;

  const logout = useCallback(() => {
    setSession(null);
    saveAuth(null);
  }, []);

  const login = useCallback(async ({ emailOrUsername, password }) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { emailOrUsername, password },
    });
    const next = { token: data.token, user: data.user };
    setSession(next);
    saveAuth(next);
    return next;
  }, []);

  const signup = useCallback(async ({ username, email, password }) => {
    const data = await apiRequest('/api/auth/signup', {
      method: 'POST',
      body: { username, email, password },
    });
    const next = { token: data.token, user: data.user };
    setSession(next);
    saveAuth(next);
    return next;
  }, []);

  const value = useMemo(() => ({ token, user, login, signup, logout }), [token, user, login, signup, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

