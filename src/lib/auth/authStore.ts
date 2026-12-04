'use client';

import { useState, useEffect, useCallback } from 'react';
import { UserSession, UserRole, DEMO_PERSONAS } from './types';

const AUTH_STORAGE_KEY = 'campus_erp_session';

export function getStoredSession(): UserSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredSession(session: UserSession | null) {
  if (typeof window === 'undefined') return;
  if (!session) {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } else {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  }
}

export function useAuth() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = getStoredSession();
    setSession(stored || null);
    setLoading(false);
  }, []);

  const loginAs = useCallback((role: UserRole): UserSession => {
    const persona = DEMO_PERSONAS[role];
    setSession(persona);
    setStoredSession(persona);
    return persona;
  }, []);

  const logout = useCallback(() => {
    setSession(null);
    setStoredSession(null);
  }, []);

  return {
    session,
    role: session?.role ?? null,
    loading,
    loginAs,
    logout,
  };
}
