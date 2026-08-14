import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Settings, Invoice } from '../types';
import { DEFAULT_SETTINGS } from '../types';
import { supabase } from '../utils/supabaseClient';

interface AppContextType {
  settings: Settings;
  setSettings: (s: Settings | ((prev: Settings) => Settings)) => void;
  invoices: Invoice[];
  setInvoices: (inv: Invoice[] | ((prev: Invoice[]) => Invoice[])) => void;
  saveInvoice: (invoice: Invoice) => void;
  deleteInvoice: (id: string) => void;
  loading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS);
  const [settingsId, setSettingsId] = useState<string | null>(null);
  const [invoices, setInvoicesState] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      // Fetch Settings
      const { data: settsData, error: settsErr } = await supabase.from('settings').select('*').limit(1).single();
      if (!settsErr && settsData) {
        setSettingsId(settsData.id);
        setSettingsState({
          logoUrl: settsData.logo_url || '',
          companyName: settsData.company_name,
          title: settsData.title,
          subtitle: settsData.subtitle || '',
          address: settsData.address || '',
          phone: settsData.phone || '',
          email: settsData.email || '',
          defaultMargin: settsData.default_margin || DEFAULT_SETTINGS.defaultMargin,
          defaultSales: settsData.default_sales || DEFAULT_SETTINGS.defaultSales,
          invoiceNumberFormat: settsData.invoice_number_format || DEFAULT_SETTINGS.invoiceNumberFormat,
          bankInfo: settsData.bank_info || '',
          defaultNotes: settsData.default_notes || '',
          defaultTaxRate: settsData.default_tax_rate ? Number(settsData.default_tax_rate) : DEFAULT_SETTINGS.defaultTaxRate,
          taxEnabled: settsData.tax_enabled || false,
        });
      }

      // Fetch Invoices
      const { data: invsData, error: invsErr } = await supabase.from('invoices').select('*').order('created_at', { ascending: false });
      if (!invsErr && invsData) {
        const mappedInvoices: Invoice[] = invsData.map((inv) => ({
          id: inv.id,
          invoiceNumber: inv.invoice_number,
          date: inv.date,
          dueDate: inv.due_date || undefined,
          company: inv.company,
          customer: inv.customer,
          customColumns: inv.custom_columns,
          items: inv.items,
          subtotal: Number(inv.subtotal),
          discount: inv.discount ? Number(inv.discount) : undefined,
          tax: inv.tax ? Number(inv.tax) : undefined,
          taxRate: inv.tax_rate ? Number(inv.tax_rate) : undefined,
          grandTotal: Number(inv.grand_total),
          sales: inv.sales,
          includeSignature: inv.include_signature,
          notes: inv.notes || undefined,
          margin: inv.margin,
          status: inv.status,
          createdAt: inv.created_at,
          updatedAt: inv.updated_at,
        }));
        setInvoicesState(mappedInvoices);
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  const setSettings = (s: Settings | ((prev: Settings) => Settings)) => {
    setSettingsState((prev) => {
      const next = typeof s === 'function' ? s(prev) : s;
      // Sync to supabase
      if (settingsId) {
        supabase.from('settings').update({
          logo_url: next.logoUrl,
          company_name: next.companyName,
          title: next.title,
          subtitle: next.subtitle,
          address: next.address,
          phone: next.phone,
          email: next.email,
          default_margin: next.defaultMargin,
          default_sales: next.defaultSales,
          invoice_number_format: next.invoiceNumberFormat,
          bank_info: next.bankInfo,
          default_notes: next.defaultNotes,
          default_tax_rate: next.defaultTaxRate,
          tax_enabled: next.taxEnabled,
          updated_at: new Date().toISOString()
        }).eq('id', settingsId).then();
      }
      return next;
    });
  };

  const setInvoices = (inv: Invoice[] | ((prev: Invoice[]) => Invoice[])) => {
    setInvoicesState(inv);
  };

  const saveInvoice = async (invoice: Invoice) => {
    const isExisting = invoices.some((inv) => inv.id === invoice.id);
    const now = new Date().toISOString();
    
    const dbPayload = {
      id: invoice.id,
      invoice_number: invoice.invoiceNumber,
      date: invoice.date,
      due_date: invoice.dueDate,
      company: invoice.company,
      customer: invoice.customer,
      custom_columns: invoice.customColumns,
      items: invoice.items,
      subtotal: invoice.subtotal,
      discount: invoice.discount,
      tax: invoice.tax,
      tax_rate: invoice.taxRate,
      grand_total: invoice.grandTotal,
      sales: invoice.sales,
      include_signature: invoice.includeSignature,
      notes: invoice.notes,
      margin: invoice.margin,
      status: invoice.status || 'draft',
      updated_at: now
    };

    if (isExisting) {
      setInvoicesState((prev) => prev.map(i => i.id === invoice.id ? { ...invoice, updatedAt: now } : i));
      await supabase.from('invoices').update(dbPayload).eq('id', invoice.id);
    } else {
      const newInvoice = { ...invoice, createdAt: now, updatedAt: now };
      setInvoicesState((prev) => [newInvoice, ...prev]);
      await supabase.from('invoices').insert([{ ...dbPayload, created_at: now }]);
    }
  };

  const deleteInvoice = async (id: string) => {
    setInvoicesState((prev) => prev.filter((inv) => inv.id !== id));
    await supabase.from('invoices').delete().eq('id', id);
  };

  return (
    <AppContext.Provider
      value={{ settings, setSettings, invoices, setInvoices, saveInvoice, deleteInvoice, loading }}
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
