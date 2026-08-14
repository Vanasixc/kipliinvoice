import { createContext, useContext, type ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { Settings, Invoice } from '../types';
import { DEFAULT_SETTINGS } from '../types';

interface AppContextType {
  settings: Settings;
  setSettings: (s: Settings | ((prev: Settings) => Settings)) => void;
  invoices: Invoice[];
  setInvoices: (inv: Invoice[] | ((prev: Invoice[]) => Invoice[])) => void;
  saveInvoice: (invoice: Invoice) => void;
  deleteInvoice: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useLocalStorage<Settings>('invoice-settings', DEFAULT_SETTINGS);
  const [invoices, setInvoices] = useLocalStorage<Invoice[]>('invoice-history', []);

  const saveInvoice = (invoice: Invoice) => {
    setInvoices((prev) => {
      const existingIndex = prev.findIndex((inv) => inv.id === invoice.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = { ...invoice, updatedAt: new Date().toISOString() };
        return updated;
      }
      return [{ ...invoice, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...prev];
    });
  };

  const deleteInvoice = (id: string) => {
    setInvoices((prev) => prev.filter((inv) => inv.id !== id));
  };

  return (
    <AppContext.Provider
      value={{ settings, setSettings, invoices, setInvoices, saveInvoice, deleteInvoice }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
