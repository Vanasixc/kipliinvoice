import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { ReactNode } from 'react';

export interface UserAccount {
  username: string;
  password: string;
  role: 'superadmin' | 'user';
  createdAt: string;
}

interface AuthSession {
  username: string;
  role: 'superadmin' | 'user';
}

interface AuthContextType {
  session: AuthSession | null;
  login: (username: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  accounts: UserAccount[];
  addAccount: (username: string, password: string) => { success: boolean; error?: string };
  removeAccount: (username: string) => void;
  isSuperAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const SUPER_ADMIN: UserAccount = {
  username: 'KIPLI',
  password: 'Lab3ILKOM',
  role: 'superadmin',
  createdAt: new Date().toISOString(),
};

const ACCOUNTS_KEY = 'kipli_accounts';
const SESSION_KEY = 'kipli_session';

function loadAccounts(): UserAccount[] {
  try {
    const data = localStorage.getItem(ACCOUNTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: UserAccount[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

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
  const [accounts, setAccounts] = useState<UserAccount[]>(loadAccounts);

  // Validate that saved session still has a matching account
  useEffect(() => {
    if (session) {
      if (session.role === 'superadmin' && session.username === SUPER_ADMIN.username) {
        return; // superadmin is always valid
      }
      const found = accounts.find((a) => a.username === session.username);
      if (!found) {
        // Account was removed, clear session
        setSession(null);
        saveSession(null);
      }
    }
  }, [session, accounts]);

  const login = useCallback(
    (username: string, password: string): { success: boolean; error?: string } => {
      // Check superadmin
      if (username === SUPER_ADMIN.username && password === SUPER_ADMIN.password) {
        const newSession: AuthSession = { username: SUPER_ADMIN.username, role: 'superadmin' };
        setSession(newSession);
        saveSession(newSession);
        return { success: true };
      }

      // Check regular accounts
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
    (username: string, password: string): { success: boolean; error?: string } => {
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

      const newAccount: UserAccount = {
        username: username.trim(),
        password,
        role: 'user',
        createdAt: new Date().toISOString(),
      };
      const updated = [...accounts, newAccount];
      setAccounts(updated);
      saveAccounts(updated);
      return { success: true };
    },
    [accounts]
  );

  const removeAccount = useCallback(
    (username: string) => {
      const updated = accounts.filter((a) => a.username !== username);
      setAccounts(updated);
      saveAccounts(updated);
    },
    [accounts]
  );

  const isSuperAdmin = session?.role === 'superadmin';

  return (
    <AuthContext.Provider
      value={{ session, login, logout, accounts, addAccount, removeAccount, isSuperAdmin }}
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
