import { createContext, useContext, useState, type ReactNode } from 'react';
import { BRAND } from '../config/brand';

export interface User {
  name: string;
  email: string;
  role: string;
}

interface AuthContextValue {
  user: User | null;
  login: () => void;
  logout: () => void;
  updateUser: (patch: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const KEY = 'carefold.demo.session';

function readSession(): User | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readSession);

  const login = () => {
    const demo: User = { ...BRAND.demoUser };
    setUser(demo);
    try {
      sessionStorage.setItem(KEY, JSON.stringify(demo));
    } catch {}
  };

  const logout = () => {
    setUser(null);
    try {
      sessionStorage.removeItem(KEY);
    } catch {}
  };

  const updateUser = (patch: Partial<User>) => {
    setUser((u) => {
      if (!u) return u;
      const next = { ...u, ...patch };
      try {
        sessionStorage.setItem(KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  return <AuthContext.Provider value={{ user, login, logout, updateUser }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
