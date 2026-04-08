import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { clearSession, getStoredSession, unlockApp } from '../services/auth';

type AuthContextValue = {
  isReady: boolean;
  isAuthenticated: boolean;
  biometricAvailable: boolean;
  unlock: () => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(true);

  useEffect(() => {
    let mounted = true;

    getStoredSession()
      .then((session) => {
        if (!mounted) return;
        setIsAuthenticated(Boolean(session));
      })
      .finally(() => {
        if (mounted) {
          setIsReady(true);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const unlock = async () => {
    const result = await unlockApp();
    if (result.success) {
      setIsAuthenticated(true);
      setBiometricAvailable(true);
    } else {
      setBiometricAvailable(false);
    }

    return result;
  };

  const logout = async () => {
    await clearSession();
    setIsAuthenticated(false);
  };

  const value = useMemo(
    () => ({ isReady, isAuthenticated, biometricAvailable, unlock, logout }),
    [biometricAvailable, isAuthenticated, isReady],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
