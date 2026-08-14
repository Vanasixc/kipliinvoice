import { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import toast from 'react-hot-toast';
import {
  Save,
  Upload,
  Building2,
  User,
  FileText,
  CreditCard,
  Printer,
  Image,
  X,
} from 'lucide-react';

export default function SettingsPage() {
  const { settings, setSettings } = useApp();
  const [form, setForm] = useState({ ...settings });
  const logoInputRef = useRef<HTMLInputElement>(null);
  const signatureInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (field: string, value: string | number | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleMarginChange = (side: string, value: string) => {
    const num = parseFloat(value) || 0;
    setForm((prev) => ({
      ...prev,
      defaultMargin: { ...prev.defaultMargin, [side]: num },
    }));
  };

  const handleSalesChange = (field: string, value: string) => {
    setForm((prev) => ({
      ...prev,
      defaultSales: { ...prev.defaultSales, [field]: value },
    }));
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'logoUrl' | 'signatureUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File terlalu besar. Maksimal 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      if (field === 'logoUrl') {
        setForm((prev) => ({ ...prev, logoUrl: result }));
      } else {
        setForm((prev) => ({
          ...prev,
          defaultSales: { ...prev.defaultSales, signatureUrl: result },
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    setSettings(form);
    toast.success('Settings berhasil disimpan!');
  };

  return (
    <div className="animate-fadeIn">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>
          Settings
        </h1>
        <p style={{ marginTop: '4px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          Atur identitas perusahaan dan nilai default untuk invoice baru
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
        {/* Column 1 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Company Identity */}
          <div className="glass-card">
            <div className="section-header">
              <div
                className="section-icon"
                style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))' }}
              >
                <Building2 size={20} />
              </div>
              <div>
                <h2 className="section-title">Identitas Perusahaan</h2>
                <p className="section-subtitle">Logo, nama, dan kontak perusahaan</p>
              </div>
            </div>

            {/* Logo Upload */}
            <div style={{ marginBottom: '16px' }}>
              <label className="label">Logo Perusahaan</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                {form.logoUrl ? (
                  <div className="relative group">
                    <img
                      src={form.logoUrl}
                      alt="Logo"
                      style={{
                        height: '80px', width: '80px', objectFit: 'contain',
                        borderRadius: '12px', border: '2px solid var(--border-color)',
                        backgroundColor: 'var(--bg-tertiary)',
                      }}
                    />
                    <button
                      onClick={() => setForm((prev) => ({ ...prev, logoUrl: '' }))}
                      style={{
                        position: 'absolute', top: '-8px', right: '-8px',
                        width: '24px', height: '24px', borderRadius: '50%',
                        backgroundColor: '#ef4444', color: 'white', border: 'none',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', opacity: 0, transition: 'opacity 0.2s',
                      }}
                      className="group-hover:!opacity-100"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => logoInputRef.current?.click()}
                    style={{
                      height: '80px', width: '80px', borderRadius: '12px',
                      border: '2px dashed var(--border-color)',
                      display: 'flex', flexDirection: 'column', alignItems: 'center',
                      justifyContent: 'center', gap: '4px',
                      color: 'var(--text-tertiary)', background: 'transparent', cursor: 'pointer',
                    }}
                  >
                    <Image size={20} />
                    <span style={{ fontSize: '12px' }}>Upload</span>
                  </button>
                )}
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e, 'logoUrl')}
                />
                {form.logoUrl && (
                  <button
                    onClick={() => logoInputRef.current?.click()}
                    className="btn-secondary"
                    style={{ fontSize: '12px', padding: '8px 12px' }}
                  >
                    <Upload size={14} /> Ganti
                  </button>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="label">Nama Perusahaan</label>
                <input
                  className="input-field"
                  value={form.companyName}
                  onChange={(e) => handleChange('companyName', e.target.value)}
                  placeholder="PT. Contoh Perusahaan"
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label">Title Nota</label>
                  <input
                    className="input-field"
                    value={form.title}
                    onChange={(e) => handleChange('title', e.target.value)}
                    placeholder="INVOICE"
                  />
                </div>
                <div>
                  <label className="label">Subtitle</label>
                  <input
                    className="input-field"
                    value={form.subtitle}
                    onChange={(e) => handleChange('subtitle', e.target.value)}
                    placeholder="Subtitle (opsional)"
                  />
                </div>
              </div>
              <div>
                <label className="label">Alamat</label>
                <textarea
                  className="input-field"
                  rows={2}
                  value={form.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="Alamat lengkap perusahaan"
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label">Telepon</label>
                  <input
                    className="input-field"
                    value={form.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="(021) 123-4567"
                  />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input
                    className="input-field"
                    type="email"
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="info@perusahaan.com"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bank Info */}
          <div className="glass-card">
            <div className="section-header">
              <div
                className="section-icon"
                style={{ background: 'linear-gradient(135deg, var(--color-warning), #d97706)' }}
              >
                <CreditCard size={20} />
              </div>
              <div>
                <h2 className="section-title">Info Rekening Bank</h2>
                <p className="section-subtitle">Untuk informasi pembayaran di invoice</p>
              </div>
            </div>
            <textarea
              className="input-field"
              rows={3}
              value={form.bankInfo || ''}
              onChange={(e) => handleChange('bankInfo', e.target.value)}
              placeholder={"Bank BCA\nNo. Rek: 123-456-7890\na/n PT. Contoh Perusahaan"}
            />
          </div>
        </div>

        {/* Column 2 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Sales Default */}
          <div className="glass-card">
            <div className="section-header">
              <div
                className="section-icon"
                style={{ background: 'linear-gradient(135deg, var(--color-success), #059669)' }}
              >
                <User size={20} />
              </div>
              <div>
                <h2 className="section-title">Data Sales Default</h2>
                <p className="section-subtitle">Nama, jabatan, dan tanda tangan</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label">Nama Sales</label>
                  <input
                    className="input-field"
                    value={form.defaultSales.name}
                    onChange={(e) => handleSalesChange('name', e.target.value)}
                    placeholder="Nama lengkap"
                  />
                </div>
                <div>
                  <label className="label">Jabatan</label>
                  <input
                    className="input-field"
                    value={form.defaultSales.position}
                    onChange={(e) => handleSalesChange('position', e.target.value)}
                    placeholder="Sales Manager"
                  />
                </div>
              </div>

              <div>
                <label className="label">Tanda Tangan / Paraf</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  {form.defaultSales.signatureUrl ? (
                    <div className="relative group">
                      <img
                        src={form.defaultSales.signatureUrl}
                        alt="Signature"
                        style={{
                          height: '64px', width: '128px', objectFit: 'contain',
                          borderRadius: '8px', border: '1px solid var(--border-color)',
                          backgroundColor: 'var(--bg-tertiary)',
                        }}
                      />
                      <button
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            defaultSales: { ...prev.defaultSales, signatureUrl: '' },
                          }))
                        }
                        style={{
                          position: 'absolute', top: '-8px', right: '-8px',
                          width: '24px', height: '24px', borderRadius: '50%',
                          backgroundColor: '#ef4444', color: 'white', border: 'none',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          cursor: 'pointer', opacity: 0, transition: 'opacity 0.2s',
                        }}
                        className="group-hover:!opacity-100"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => signatureInputRef.current?.click()}
                      style={{
                        height: '64px', width: '128px', borderRadius: '8px',
                        border: '2px dashed var(--border-color)',
                        display: 'flex', flexDirection: 'column', alignItems: 'center',
                        justifyContent: 'center', gap: '4px',
                        color: 'var(--text-tertiary)', background: 'transparent', cursor: 'pointer',
                      }}
                    >
                      <Upload size={16} />
                      <span style={{ fontSize: '12px' }}>Upload</span>
                    </button>
                  )}
                  <input
                    ref={signatureInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload(e, 'signatureUrl')}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Invoice Format */}
          <div className="glass-card">
            <div className="section-header">
              <div
                className="section-icon"
                style={{ background: 'linear-gradient(135deg, var(--color-accent), #0891b2)' }}
              >
                <FileText size={20} />
              </div>
              <div>
                <h2 className="section-title">Format Invoice</h2>
                <p className="section-subtitle">Nomor otomatis, pajak, dan catatan</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="label">Format Nomor Invoice</label>
                <input
                  className="input-field"
                  value={form.invoiceNumberFormat}
                  onChange={(e) => handleChange('invoiceNumberFormat', e.target.value)}
                  placeholder="INV/{YYYY}/{MM}/{SEQ}"
                />
                <p style={{ fontSize: '12px', marginTop: '4px', color: 'var(--text-tertiary)' }}>
                  Token: {'{YYYY}'} = tahun, {'{MM}'} = bulan, {'{DD}'} = hari, {'{SEQ}'} = urutan
                </p>
              </div>

              <div
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '12px 16px', borderRadius: '10px',
                  backgroundColor: form.taxEnabled ? 'rgba(99, 102, 241, 0.08)' : 'var(--bg-tertiary)',
                  border: `1.5px solid ${form.taxEnabled ? 'var(--color-primary)' : 'var(--border-color)'}`,
                  cursor: 'pointer', transition: 'all 0.2s ease',
                }}
                onClick={() => handleChange('taxEnabled', !form.taxEnabled)}
              >
                <div
                  style={{
                    width: '20px', height: '20px', borderRadius: '6px',
                    border: `2px solid ${form.taxEnabled ? 'var(--color-primary)' : 'var(--text-tertiary)'}`,
                    backgroundColor: form.taxEnabled ? 'var(--color-primary)' : 'transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.2s ease', flexShrink: 0,
                  }}
                >
                  {form.taxEnabled && (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Aktifkan Pajak/PPN
                </span>
              </div>

              {form.taxEnabled && (
                <div>
                  <label className="label">Tarif Pajak (%)</label>
                  <input
                    className="input-field"
                    type="number"
                    value={form.defaultTaxRate || 11}
                    onChange={(e) => handleChange('defaultTaxRate', parseFloat(e.target.value) || 0)}
                    placeholder="11"
                    min={0}
                    max={100}
                  />
                </div>
              )}

              <div>
                <label className="label">Template Catatan / Syarat & Ketentuan</label>
                <textarea
                  className="input-field"
                  rows={3}
                  value={form.defaultNotes || ''}
                  onChange={(e) => handleChange('defaultNotes', e.target.value)}
                  placeholder="Contoh: Pembayaran dilakukan paling lambat 30 hari setelah tanggal invoice."
                />
              </div>
            </div>
          </div>

          {/* Print Margins */}
          <div className="glass-card">
            <div className="section-header">
              <div
                className="section-icon"
                style={{ background: 'linear-gradient(135deg, #ec4899, #be185d)' }}
              >
                <Printer size={20} />
              </div>
              <div>
                <h2 className="section-title">Margin Halaman Cetak</h2>
                <p className="section-subtitle">Dalam centimeter (cm)</p>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
                <div key={side}>
                  <label className="label">
                    {side === 'top' ? 'Atas' : side === 'right' ? 'Kanan' : side === 'bottom' ? 'Bawah' : 'Kiri'}
                  </label>
                  <input
                    className="input-field"
                    type="number"
                    step={0.1}
                    min={0}
                    value={form.defaultMargin[side]}
                    onChange={(e) => handleMarginChange(side, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div style={{ marginTop: '32px', display: 'flex', justifyContent: 'flex-end' }}>
        <button onClick={handleSave} className="btn-primary" style={{ fontSize: '16px', padding: '12px 32px' }}>
          <Save size={18} />
          Simpan Settings
        </button>
      </div>
    </div>
  );
}
