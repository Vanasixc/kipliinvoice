import { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useReactToPrint } from 'react-to-print';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';
import type { Invoice, InvoiceItem, CustomColumn } from '../../types';
import { generateInvoiceNumber } from '../../utils/generateInvoiceNumber';
import { formatCurrency } from '../../utils/formatCurrency';
import { exportToPDF } from '../../utils/pdfExport';
import InvoiceTable from './InvoiceTable';
import InvoicePreview from './InvoicePreview';
import CustomColumnModal from './CustomColumnModal';
import {
  Save,
  Printer,
  Download,
  Eye,
  EyeOff,
  Columns3,
  X,
  Trash2,
  Upload,
  Image as ImageIcon,
  Building2,
  Hash,
  User,
  FileText,
  PenTool,
  Receipt,
} from 'lucide-react';

export default function InvoiceForm() {
  const { settings, invoices, saveInvoice } = useApp();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const previewRef = useRef<HTMLDivElement>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const signatureInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Initialize invoice state
  const getInitialInvoice = useCallback((): Invoice => {
    if (id) {
      const existing = invoices.find((inv) => inv.id === id);
      if (existing) return { ...existing };
    }

    const newId = uuidv4();
    return {
      id: newId,
      invoiceNumber: generateInvoiceNumber(settings.invoiceNumberFormat, invoices),
      date: new Date().toISOString().split('T')[0],
      dueDate: '',
      company: {
        logoUrl: settings.logoUrl,
        companyName: settings.companyName,
        title: settings.title,
        subtitle: settings.subtitle,
        address: settings.address,
        phone: settings.phone,
        email: settings.email,
      },
      customer: { name: '', address: '', phone: '', email: '' },
      customColumns: [],
      items: [{ id: uuidv4(), description: '', qty: 1, price: 0, customValues: {} }],
      subtotal: 0,
      discount: 0,
      tax: 0,
      taxRate: settings.taxEnabled ? (settings.defaultTaxRate || 11) : 0,
      grandTotal: 0,
      sales: { ...settings.defaultSales },
      includeSignature: true,
      notes: settings.defaultNotes || '',
      margin: { ...settings.defaultMargin },
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }, [id, invoices, settings]);

  const [invoice, setInvoice] = useState<Invoice>(getInitialInvoice);

  // Recalculate totals
  useEffect(() => {
    const subtotal = invoice.items.reduce((sum, item) => sum + item.qty * item.price, 0);
    const discountAmount = invoice.discount || 0;
    const afterDiscount = subtotal - discountAmount;
    const taxAmount = invoice.taxRate ? afterDiscount * (invoice.taxRate / 100) : 0;
    const grandTotal = afterDiscount + taxAmount;

    setInvoice((prev) => ({
      ...prev,
      subtotal,
      tax: taxAmount,
      grandTotal,
    }));
  }, [invoice.items, invoice.discount, invoice.taxRate]);

  // Autosave draft
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem('invoice-draft', JSON.stringify(invoice));
      } catch {
        // ignore
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [invoice]);

  const updateField = (field: string, value: unknown) => {
    setInvoice((prev) => ({ ...prev, [field]: value }));
  };

  const updateCompany = (field: string, value: string) => {
    setInvoice((prev) => ({
      ...prev,
      company: { ...prev.company, [field]: value },
    }));
  };

  const updateCustomer = (field: string, value: string) => {
    setInvoice((prev) => ({
      ...prev,
      customer: { ...prev.customer, [field]: value },
    }));
  };

  const updateSales = (field: string, value: string) => {
    setInvoice((prev) => ({
      ...prev,
      sales: { ...prev.sales, [field]: value },
    }));
  };

  const updateItem = (itemId: string, field: string, value: string | number) => {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === itemId ? { ...item, [field]: value } : item
      ),
    }));
  };

  const addItem = () => {
    setInvoice((prev) => ({
      ...prev,
      items: [...prev.items, { id: uuidv4(), description: '', qty: 1, price: 0, customValues: {} }],
    }));
  };

  const removeItem = (itemId: string) => {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== itemId),
    }));
  };

  const updateCustomValue = (itemId: string, columnId: string, value: string) => {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === itemId
          ? { ...item, customValues: { ...item.customValues, [columnId]: value } }
          : item
      ),
    }));
  };

  const addCustomColumn = (column: CustomColumn) => {
    setInvoice((prev) => ({
      ...prev,
      customColumns: [...(prev.customColumns || []), column],
    }));
  };

  const removeCustomColumn = (columnId: string) => {
    setInvoice((prev) => ({
      ...prev,
      customColumns: (prev.customColumns || []).filter((c) => c.id !== columnId),
      items: prev.items.map((item) => {
        const newCustomValues = { ...item.customValues };
        delete newCustomValues[columnId];
        return { ...item, customValues: newCustomValues };
      }),
    }));
  };

  const handleSave = () => {
    let hasError = false;

    if (!invoice.customer.name.trim() || !invoice.invoiceNumber.trim() || !invoice.date || !invoice.company.companyName.trim()) {
      hasError = true;
    }

    const hasValidItem = invoice.items.some((item) => item.description.trim() && item.qty > 0 && item.price >= 0);
    if (!hasValidItem) {
      toast.error('Setidaknya satu item harus diisi lengkap (Deskripsi, Qty, Harga)');
      hasError = true;
    }

    if (hasError) {
      setShowErrors(true);
      if (!hasValidItem) return; // already toasted
      toast.error('Mohon lengkapi form yang ditandai warna merah');
      return;
    }

    setShowErrors(false);
    saveInvoice(invoice);
    toast.success('Invoice berhasil disimpan!');
    localStorage.removeItem('invoice-draft');
    navigate('/history');
  };

  const handlePrint = useReactToPrint({
    contentRef: previewRef,
    documentTitle: `${invoice.invoiceNumber} - ${invoice.customer.name}`,
  });

  const handleExportPDF = async () => {
    if (!previewRef.current) return;
    toast.loading('Membuat PDF...', { id: 'pdf-export' });
    try {
      await exportToPDF(previewRef.current, `${invoice.invoiceNumber}.pdf`);
      toast.success('PDF berhasil diunduh!', { id: 'pdf-export' });
    } catch {
      toast.error('Gagal membuat PDF', { id: 'pdf-export' });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'logo' | 'signature') => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File terlalu besar. Maksimal 5MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      if (target === 'logo') {
        updateCompany('logoUrl', result);
      } else {
        updateSales('signatureUrl', result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div style={{ marginBottom: '16px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>
            {id ? 'Edit Invoice' : 'Buat Invoice Baru'}
          </h1>
          <p style={{ fontSize: '14px', marginTop: '4px', color: 'var(--text-secondary)' }}>
            Isi data lalu simpan atau cetak langsung
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="btn-secondary"
          >
            {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
            {showPreview ? 'Form' : 'Preview'}
          </button>
          <button onClick={() => setShowColumnModal(true)} className="btn-secondary">
            <Columns3 size={16} />
            Tambah Kolom
          </button>
          <button onClick={handleSave} className="btn-primary">
            <Save size={16} />
            Simpan
          </button>
        </div>
      </div>

      {/* Custom columns list */}
      {invoice.customColumns && invoice.customColumns.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="text-xs font-semibold uppercase" style={{ color: 'var(--text-tertiary)', lineHeight: '28px' }}>
            Kolom kustom:
          </span>
          {invoice.customColumns.sort((a, b) => a.position - b.position).map((col) => (
            <span
              key={col.id}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
              style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', color: 'var(--color-primary)' }}
            >
              {col.label}
              <span style={{ color: 'var(--text-tertiary)' }}>({col.type})</span>
              <button
                onClick={() => removeCustomColumn(col.id)}
                className="hover:text-red-500 transition-colors ml-1"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}

      {showPreview ? (
        /* Preview Mode */
        <div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginBottom: '32px' }}>
            <button onClick={() => handlePrint()} className="btn-primary">
              <Printer size={16} />
              Print
            </button>
            <button onClick={handleExportPDF} className="btn-secondary">
              <Download size={16} />
              Download PDF
            </button>
          </div>
          <div
            className="invoice-preview-wrapper"
            style={{
              maxWidth: '100%',
              overflow: 'auto',
            }}
          >
            <div style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.12)', borderRadius: '4px', overflow: 'hidden' }}>
              <InvoicePreview ref={previewRef} invoice={invoice} />
            </div>
          </div>
        </div>
      ) : (
        /* Form Mode */
        <div className="flex flex-col gap-8">
          {/* Invoice Header Info */}
          <div className="settings-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', alignItems: 'flex-start' }}>
            {/* Company Info (editable per-invoice) */}
            <div className="glass-card">
              <div className="section-header">
                <div className="section-icon" style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))' }}>
                  <Building2 size={20} />
                </div>
                <div>
                  <h3 className="section-title">Identitas Perusahaan</h3>
                  <p className="section-subtitle">Logo, nama, dan kontak perusahaan</p>
                </div>
              </div>
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3 mb-3">
                  {invoice.company.logoUrl ? (
                    <div className="relative group">
                      <img
                        src={invoice.company.logoUrl}
                        alt="Logo"
                        className="h-14 w-14 object-contain rounded-lg border"
                        style={{ borderColor: 'var(--border-color)' }}
                      />
                      <button
                        onClick={() => updateCompany('logoUrl', '')}
                        className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => logoInputRef.current?.click()}
                      className="h-14 w-14 rounded-lg border-2 border-dashed flex items-center justify-center"
                      style={{ borderColor: 'var(--border-color)', color: 'var(--text-tertiary)' }}
                    >
                      <ImageIcon size={18} />
                    </button>
                  )}
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload(e, 'logo')}
                  />
                  <div className="flex-1">
                    <input
                      className="input-field font-semibold"
                      style={{ borderColor: showErrors && !invoice.company.companyName.trim() ? 'var(--color-danger)' : undefined }}
                      value={invoice.company.companyName}
                      onChange={(e) => updateCompany('companyName', e.target.value)}
                      placeholder="Nama Perusahaan *"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Title</label>
                    <input
                      className="input-field"
                      value={invoice.company.title}
                      onChange={(e) => updateCompany('title', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="label">Subtitle</label>
                    <input
                      className="input-field"
                      value={invoice.company.subtitle}
                      onChange={(e) => updateCompany('subtitle', e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="label">Alamat</label>
                  <textarea
                    className="input-field"
                    rows={2}
                    value={invoice.company.address}
                    onChange={(e) => updateCompany('address', e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Telepon</label>
                    <input
                      className="input-field"
                      value={invoice.company.phone}
                      onChange={(e) => updateCompany('phone', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="label">Email</label>
                    <input
                      className="input-field"
                      value={invoice.company.email}
                      onChange={(e) => updateCompany('email', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Invoice Details & Customer */}
            <div className="flex flex-col gap-8">
              <div className="glass-card">
                <div className="section-header">
                  <div className="section-icon" style={{ background: 'linear-gradient(135deg, var(--color-accent), #0891b2)' }}>
                    <Hash size={20} />
                  </div>
                  <div>
                    <h3 className="section-title">Detail Invoice</h3>
                    <p className="section-subtitle">Nomor, tanggal, dan jatuh tempo</p>
                  </div>
                </div>
                <div className="flex flex-col gap-4">
                  <div>
                    <label className="label">Nomor Invoice *</label>
                    <input
                      className="input-field"
                      style={{ borderColor: showErrors && !invoice.invoiceNumber.trim() ? 'var(--color-danger)' : undefined }}
                      value={invoice.invoiceNumber}
                      onChange={(e) => updateField('invoiceNumber', e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">Tanggal *</label>
                      <input
                        className="input-field"
                        style={{ borderColor: showErrors && !invoice.date ? 'var(--color-danger)' : undefined }}
                        type="date"
                        value={invoice.date}
                        onChange={(e) => updateField('date', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="label">Jatuh Tempo</label>
                      <input
                        className="input-field"
                        type="date"
                        value={invoice.dueDate || ''}
                        onChange={(e) => updateField('dueDate', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-card">
                <div className="section-header">
                  <div className="section-icon" style={{ background: 'linear-gradient(135deg, var(--color-warning), #d97706)' }}>
                    <User size={20} />
                  </div>
                  <div>
                    <h3 className="section-title">Kepada (Bill To)</h3>
                    <p className="section-subtitle">Data dan alamat pelanggan</p>
                  </div>
                </div>
                <div className="flex flex-col gap-4">
                  <div>
                    <label className="label">Nama Pelanggan *</label>
                    <input
                      className="input-field"
                      style={{ borderColor: showErrors && !invoice.customer.name.trim() ? 'var(--color-danger)' : undefined }}
                      value={invoice.customer.name}
                      onChange={(e) => updateCustomer('name', e.target.value)}
                      placeholder="Nama lengkap / Perusahaan"
                    />
                  </div>
                  <div>
                    <label className="label">Alamat</label>
                    <textarea
                      className="input-field"
                      rows={2}
                      value={invoice.customer.address || ''}
                      onChange={(e) => updateCustomer('address', e.target.value)}
                      placeholder="Alamat pelanggan"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">Telepon</label>
                      <input
                        className="input-field"
                        value={invoice.customer.phone || ''}
                        onChange={(e) => updateCustomer('phone', e.target.value)}
                        placeholder="08xxxx"
                      />
                    </div>
                    <div>
                      <label className="label">Email</label>
                      <input
                        className="input-field"
                        type="email"
                        value={invoice.customer.email || ''}
                        onChange={(e) => updateCustomer('email', e.target.value)}
                        placeholder="email@contoh.com"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <InvoiceTable
            items={invoice.items}
            customColumns={invoice.customColumns || []}
            onUpdateItem={updateItem}
            onAddItem={addItem}
            onRemoveItem={removeItem}
            onUpdateCustomValue={updateCustomValue}
            showErrors={showErrors}
          />

          {/* Totals & Additional Info */}
          <div className="settings-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', alignItems: 'flex-start' }}>
            {/* Notes & Sales */}
            <div className="flex flex-col gap-6">
              <div className="glass-card">
                <div className="section-header">
                  <div className="section-icon" style={{ background: 'linear-gradient(135deg, #ec4899, #be185d)' }}>
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3 className="section-title">Catatan & Ketentuan</h3>
                    <p className="section-subtitle">Syarat pembayaran dan info lainnya</p>
                  </div>
                </div>
                <textarea
                  className="input-field"
                  rows={3}
                  value={invoice.notes || ''}
                  onChange={(e) => updateField('notes', e.target.value)}
                  placeholder="Catatan tambahan untuk invoice ini..."
                />
              </div>

              <div className="glass-card">
                <div className="section-header">
                  <div className="section-icon" style={{ background: 'linear-gradient(135deg, var(--color-success), #059669)' }}>
                    <PenTool size={20} />
                  </div>
                  <div>
                    <h3 className="section-title">Penandatangan Sales</h3>
                    <p className="section-subtitle">Data dan tanda tangan pihak penjual</p>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label className="label">Nama</label>
                      <input
                        className="input-field"
                        value={invoice.sales.name}
                        onChange={(e) => updateSales('name', e.target.value)}
                        placeholder="Nama sales"
                      />
                    </div>
                    <div>
                      <label className="label">Jabatan</label>
                      <input
                        className="input-field"
                        value={invoice.sales.position}
                        onChange={(e) => updateSales('position', e.target.value)}
                        placeholder="Jabatan"
                      />
                    </div>
                  </div>

                  {/* Signature Toggle */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px 16px',
                      borderRadius: '10px',
                      backgroundColor: invoice.includeSignature ? 'rgba(16, 185, 129, 0.08)' : 'var(--bg-tertiary)',
                      border: `1.5px solid ${invoice.includeSignature ? 'var(--color-success)' : 'var(--border-color)'}`,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                    onClick={() => updateField('includeSignature', !invoice.includeSignature)}
                  >
                    <div
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '6px',
                        border: `2px solid ${invoice.includeSignature ? 'var(--color-success)' : 'var(--text-tertiary)'}`,
                        backgroundColor: invoice.includeSignature ? 'var(--color-success)' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s ease',
                        flexShrink: 0,
                      }}
                    >
                      {invoice.includeSignature && (
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                          <path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                    </div>
                    <div>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        Sertakan Tanda Tangan
                      </span>
                      <p style={{ fontSize: '11px', color: 'var(--text-tertiary)', margin: '2px 0 0' }}>
                        {invoice.includeSignature
                          ? 'Tanda tangan akan ditampilkan di invoice'
                          : 'Tanda tangan tidak akan ditampilkan di invoice'}
                      </p>
                    </div>
                  </div>

                  {/* Signature Upload (only visible when toggle is on) */}
                  {invoice.includeSignature && (
                    <div>
                      <label className="label">Tanda Tangan</label>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        {invoice.sales.signatureUrl ? (
                          <div className="relative group">
                            <img
                              src={invoice.sales.signatureUrl}
                              alt="Signature"
                              style={{
                                height: '48px',
                                width: '96px',
                                objectFit: 'contain',
                                borderRadius: '8px',
                                border: '1.5px solid var(--border-color)',
                              }}
                            />
                            <button
                              onClick={() => updateSales('signatureUrl', '')}
                              style={{
                                position: 'absolute',
                                top: '-4px',
                                right: '-4px',
                                width: '20px',
                                height: '20px',
                                borderRadius: '50%',
                                backgroundColor: '#ef4444',
                                color: 'white',
                                border: 'none',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                opacity: 0,
                                transition: 'opacity 0.2s',
                              }}
                              className="group-hover:!opacity-100"
                            >
                              <X size={10} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => signatureInputRef.current?.click()}
                            style={{
                              height: '48px',
                              width: '96px',
                              borderRadius: '8px',
                              border: '2px dashed var(--border-color)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'var(--text-tertiary)',
                              background: 'transparent',
                              cursor: 'pointer',
                            }}
                          >
                            <Upload size={16} />
                          </button>
                        )}
                        <input
                          ref={signatureInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageUpload(e, 'signature')}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="glass-card">
              <div className="section-header">
                <div className="section-icon" style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))' }}>
                  <Receipt size={20} />
                </div>
                <div>
                  <h3 className="section-title">Ringkasan</h3>
                  <p className="section-subtitle">Subtotal, pajak, dan grand total</p>
                </div>
              </div>
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center py-2" style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
                  <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {formatCurrency(invoice.subtotal)}
                  </span>
                </div>

                <div className="py-2" style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <div className="flex justify-between items-center">
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Diskon</span>
                    <div style={{ width: '140px' }}>
                      <input
                        className="input-field text-right text-sm"
                        type="number"
                        min={0}
                        value={invoice.discount || ''}
                        onChange={(e) => updateField('discount', parseFloat(e.target.value) || 0)}
                        placeholder="0"
                      />
                    </div>
                  </div>
                </div>

                <div className="py-2" style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <div className="flex justify-between items-center">
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      PPN (%)
                    </span>
                    <div style={{ width: '140px' }}>
                      <input
                        className="input-field text-right text-sm"
                        type="number"
                        min={0}
                        max={100}
                        value={invoice.taxRate || ''}
                        onChange={(e) => updateField('taxRate', parseFloat(e.target.value) || 0)}
                        placeholder="0"
                      />
                    </div>
                  </div>
                  {(invoice.tax || 0) > 0 && (
                    <p className="text-xs text-right mt-1" style={{ color: 'var(--text-tertiary)' }}>
                      = {formatCurrency(invoice.tax || 0)}
                    </p>
                  )}
                </div>

                <div
                  className="flex justify-between items-center py-3 rounded-xl px-4"
                  style={{ background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(6, 182, 212, 0.1))' }}
                >
                  <span className="text-lg font-bold" style={{ color: 'var(--color-primary)' }}>
                    Grand Total
                  </span>
                  <span className="text-lg font-black" style={{ color: 'var(--color-primary)' }}>
                    {formatCurrency(invoice.grandTotal)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '32px' }}>
                <button onClick={handleSave} className="btn-primary" style={{ justifyContent: 'center', padding: '16px', fontSize: '16px' }}>
                  <Save size={18} />
                  Simpan Invoice
                </button>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <button
                    onClick={() => {
                      setShowPreview(true);
                      setTimeout(() => handlePrint(), 500);
                    }}
                    className="btn-secondary"
                    style={{ justifyContent: 'center', padding: '12px' }}
                  >
                    <Printer size={16} />
                    Print
                  </button>
                  <button
                    onClick={() => {
                      setShowPreview(true);
                      setTimeout(() => handleExportPDF(), 500);
                    }}
                    className="btn-secondary"
                    style={{ justifyContent: 'center', padding: '12px' }}
                  >
                    <Download size={16} />
                    PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden print preview */}
      {!showPreview && (
        <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
          <InvoicePreview ref={previewRef} invoice={invoice} />
        </div>
      )}

      {/* Custom Column Modal */}
      <CustomColumnModal
        isOpen={showColumnModal}
        onClose={() => setShowColumnModal(false)}
        onAdd={addCustomColumn}
        existingColumns={invoice.customColumns || []}
      />
    </div>
  );
}
