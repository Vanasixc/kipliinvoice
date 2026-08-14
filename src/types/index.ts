export interface Settings {
  logoUrl: string;
  companyName: string;
  title: string;
  subtitle: string;
  address: string;
  phone: string;
  email: string;
  defaultMargin: { top: number; right: number; bottom: number; left: number };
  defaultSales: { name: string; position: string; signatureUrl?: string };
  invoiceNumberFormat: string;
  bankInfo?: string;
  defaultNotes?: string;
  defaultTaxRate?: number;
  taxEnabled?: boolean;
}

export interface CustomColumn {
  id: string;
  label: string;
  type: 'text' | 'number' | 'image';
  position: number;
}

export interface InvoiceItem {
  id: string;
  description: string;
  qty: number;
  price: number;
  customValues?: Record<string, string>;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  dueDate?: string;
  company: {
    logoUrl: string;
    companyName: string;
    title: string;
    subtitle: string;
    address: string;
    phone: string;
    email: string;
  };
  customer: {
    name: string;
    address?: string;
    phone?: string;
    email?: string;
  };
  customColumns?: CustomColumn[];
  items: InvoiceItem[];
  subtotal: number;
  discount?: number;
  tax?: number;
  taxRate?: number;
  grandTotal: number;
  sales: { name: string; position: string; signatureUrl?: string };
  includeSignature: boolean;
  notes?: string;
  margin: { top: number; right: number; bottom: number; left: number };
  status?: 'draft' | 'sent' | 'paid' | 'unpaid';
  createdAt: string;
  updatedAt: string;
}

export const DEFAULT_SETTINGS: Settings = {
  logoUrl: '',
  companyName: 'Nama Perusahaan Anda',
  title: 'INVOICE',
  subtitle: '',
  address: 'Jl. Contoh No. 123, Jakarta',
  phone: '(021) 123-4567',
  email: 'info@perusahaan.com',
  defaultMargin: { top: 3, right: 3, bottom: 3, left: 3 },
  defaultSales: { name: '', position: '', signatureUrl: '' },
  invoiceNumberFormat: 'INV/{YYYY}/{MM}/{SEQ}',
  bankInfo: '',
  defaultNotes: '',
  defaultTaxRate: 11,
  taxEnabled: false,
};
