'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api } from '@/lib/api';
import type { User, AuthContextType } from '@/types/auth';

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true); // Start true to prevent flicker

  // On mount, silently validate the existing session cookie with the backend
  useEffect(() => {
    const checkSession = async () => {
      try {
        const userData = await api.get<User>('/auth/me');
        setUser(userData);
      } catch {
        // No valid session — user is a guest. This is the expected happy path.
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkSession();
  }, []);

  const login = async (username: string, password: string): Promise<void> => {
    // Phase 15 will implement the full OTP flow here.
    // For now, this is a placeholder for a standard credential login.
    const userData = await api.post<User>('/auth/login', { username, password });
    setUser(userData);
  };

  const logout = async (): Promise<void> => {
    await api.post('/auth/logout', {});
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook — enforces that the context is consumed inside the provider
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
