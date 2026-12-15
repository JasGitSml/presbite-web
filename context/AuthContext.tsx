'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { PaymentMethod, UserProfile } from '@/types';

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  refreshSession: () => Promise<UserProfile | null>;
  login: (email: string, password: string) => Promise<{ user?: UserProfile; error?: string }>;
  signup: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<{ user?: UserProfile; error?: string }>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ ok?: boolean; error?: string }>;
  updatePreferences: (
    patch: Partial<{
      defaultPayment: PaymentMethod;
      notificationsEnabled: boolean;
      favorites: string[];
      fullName: string;
    }>
  ) => Promise<UserProfile | null>;
  toggleFavorite: (id: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (!res.ok) {
        setUser(null);
        return null;
      }
      const data = (await res.json()) as { user: UserProfile | null };
      setUser(data.user ?? null);
      return data.user ?? null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { user?: UserProfile; error?: string };
      if (!res.ok || !data.user) {
        return { error: data.error ?? 'Email or password is incorrect. Try again or reset your password.' };
      }
      setUser(data.user);
      return { user: data.user };
    } catch {
      return { error: 'Unable to reach the server. Please try again.' };
    }
  };

  const signup = async (fullName: string, email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { user?: UserProfile; error?: string };
      if (!res.ok || !data.user) {
        return { error: data.error ?? 'Unable to create account.' };
      }
      setUser(data.user);
      return { user: data.user };
    } catch {
      return { error: 'Unable to reach the server. Please try again.' };
    }
  };

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
  };

  const requestPasswordReset = async (email: string) => {
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      return { error: data.error ?? 'Unable to send reset link.' };
    }
    return { ok: true };
  };

  const updatePreferences = async (
    patch: Partial<{
      defaultPayment: PaymentMethod;
      notificationsEnabled: boolean;
      favorites: string[];
      fullName: string;
    }>
  ) => {
    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { user: UserProfile };
    setUser(data.user);
    return data.user;
  };

  const toggleFavorite = async (id: string) => {
    if (!user) return;
    const exists = user.favorites.includes(id);
    const next = exists
      ? user.favorites.filter((f) => f !== id)
      : [...user.favorites, id];
    await updatePreferences({ favorites: next });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        setUser,
        refreshSession,
        login,
        signup,
        logout,
        requestPasswordReset,
        updatePreferences,
        toggleFavorite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
