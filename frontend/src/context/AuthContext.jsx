import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, subscribeToAuthExpired } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return subscribeToAuthExpired(() => {
      setUser((currentUser) => (currentUser ? null : currentUser));
    });
  }, []);

  const fetchCurrentUser = useCallback(async () => {
    try {
      await api.get('/auth/csrf').catch(() => {});
      const res = await api.get('/auth/me');
      setUser(res.data?.data?.user || null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const login = async (email, password) => {
    await api.get('/auth/csrf').catch(() => {});
    const res = await api.post('/auth/login', { email, password });
    const loggedInUser = res.data?.data?.user;
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (name, email, password, confirmPassword) => {
    const res = await api.post('/auth/register', { name, email, password, confirmPassword });
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser: fetchCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
