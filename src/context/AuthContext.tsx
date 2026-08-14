import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { ReactNode } from 'react';
import { supabase } from '../utils/supabaseClient';

export interface UserAccount {
  username: string;
  password: string;
  role: 'superadmin' | 'user';
  created_at?: string;
}

interface AuthSession {
  username: string;
  role: 'superadmin' | 'user';
}

interface AuthContextType {
  session: AuthSession | null;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  accounts: UserAccount[];
  addAccount: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  removeAccount: (username: string) => Promise<void>;
  isSuperAdmin: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const SUPER_ADMIN: UserAccount = {
  username: 'KIPLI',
  password: 'Lab3ILKOM',
  role: 'superadmin',
};

const SESSION_KEY = 'kipli_session';

function loadSession(): AuthSession | null {
  try {
    const data = sessionStorage.getItem(SESSION_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

function saveSession(session: AuthSession | null) {
  if (session) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } else {
    sessionStorage.removeItem(SESSION_KEY);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(loadSession);
  const [accounts, setAccounts] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch accounts from Supabase on mount
  useEffect(() => {
    const fetchAccounts = async () => {
      const { data, error } = await supabase.from('app_accounts').select('*');
      if (!error && data) {
        setAccounts(data);
      }
      setLoading(false);
    };
    fetchAccounts();
  }, []);

  // Validate session
  useEffect(() => {
    if (session && !loading) {
      if (session.role === 'superadmin' && session.username === SUPER_ADMIN.username) {
        return; 
      }
      const found = accounts.find((a) => a.username === session.username);
      if (!found) {
        setSession(null);
        saveSession(null);
      }
    }
  }, [session, accounts, loading]);

  const login = useCallback(
    async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
      if (username === SUPER_ADMIN.username && password === SUPER_ADMIN.password) {
        const newSession: AuthSession = { username: SUPER_ADMIN.username, role: 'superadmin' };
        setSession(newSession);
        saveSession(newSession);
        return { success: true };
      }

      // Check against supabase accounts
      const account = accounts.find((a) => a.username === username);
      if (!account) {
        return { success: false, error: 'Username tidak ditemukan.' };
      }
      if (account.password !== password) {
        return { success: false, error: 'Password salah.' };
      }

      const newSession: AuthSession = { username: account.username, role: 'user' };
      setSession(newSession);
      saveSession(newSession);
      return { success: true };
    },
    [accounts]
  );

  const logout = useCallback(() => {
    setSession(null);
    saveSession(null);
  }, []);

  const addAccount = useCallback(
    async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
      if (!username.trim() || !password.trim()) {
        return { success: false, error: 'Username dan password wajib diisi.' };
      }
      if (username.toUpperCase() === SUPER_ADMIN.username.toUpperCase()) {
        return { success: false, error: 'Username ini sudah digunakan.' };
      }
      const exists = accounts.find((a) => a.username.toLowerCase() === username.toLowerCase());
      if (exists) {
        return { success: false, error: 'Username sudah terdaftar.' };
      }

      const newAccount = {
        username: username.trim(),
        password,
        role: 'user',
        created_at: new Date().toISOString(),
      };

      const { error } = await supabase.from('app_accounts').insert([newAccount]);
      if (error) {
        return { success: false, error: error.message };
      }

      setAccounts((prev) => [...prev, newAccount as UserAccount]);
      return { success: true };
    },
    [accounts]
  );

  const removeAccount = useCallback(
    async (username: string) => {
      const { error } = await supabase.from('app_accounts').delete().eq('username', username);
      if (!error) {
        setAccounts((prev) => prev.filter((a) => a.username !== username));
      }
    },
    []
  );

  const isSuperAdmin = session?.role === 'superadmin';

  return (
    <AuthContext.Provider
      value={{ session, login, logout, accounts, addAccount, removeAccount, isSuperAdmin, loading }}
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
