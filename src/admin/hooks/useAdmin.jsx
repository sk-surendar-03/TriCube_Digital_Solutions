import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { api, setUnauthorizedHandler } from '../utils/api';
import { useToast } from '../context/ToastContext';

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const wasAuthenticatedRef = useRef(false);
  const loggingOutRef = useRef(false);

  const handleUnauthorized = useCallback(() => {
    if (loggingOutRef.current) return;
    const hadSession = wasAuthenticatedRef.current;
    wasAuthenticatedRef.current = false;
    setAdmin(null);
    if (hadSession) {
      toast.error('Your session has expired. Please sign in again.');
    }
  }, [toast]);

  useEffect(() => {
    setUnauthorizedHandler(handleUnauthorized);
    return () => setUnauthorizedHandler(null);
  }, [handleUnauthorized]);

  const refresh = useCallback(async () => {
    try {
      const res = await api.get('/api/auth/me');
      wasAuthenticatedRef.current = !!res.data;
      setAdmin(res.data);
    } catch {
      wasAuthenticatedRef.current = false;
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const login = async (username, password) => {
    const res = await api.post('/api/auth/login', { username, password });
    wasAuthenticatedRef.current = true;
    setAdmin(res.data);
    toast.success('Signed in successfully.');
    return res;
  };

  const logout = async () => {
    loggingOutRef.current = true;
    let serverLoggedOut = false;
    try {
      await api.post('/api/auth/logout');
      serverLoggedOut = true;
    } catch {
      // Still clear client session state if backend session already expired or failed
    } finally {
      wasAuthenticatedRef.current = false;
      setAdmin(null);
      loggingOutRef.current = false;
    }
    if (serverLoggedOut) {
      toast.success('Signed out successfully.');
    } else {
      toast.info('Session cleared locally. Please sign in again.');
    }
  };

  return (
    <AdminContext.Provider value={{ admin, loading, login, logout, refresh }}>
      {children}
    </AdminContext.Provider>
  );
}

export const useAdmin = () => useContext(AdminContext);
