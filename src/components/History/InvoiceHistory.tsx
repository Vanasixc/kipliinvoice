import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatCurrency';
import {
  Search,
  FileText,
  Edit3,
  Trash2,
  Copy,
  Download,
  Eye,
  CheckCircle2,
  Clock,
  AlertCircle,
  FilePlus,
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';

export default function InvoiceHistory() {
  const { invoices, deleteInvoice, saveInvoice } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = invoices.filter((inv) => {
    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      inv.customer.name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleDuplicate = (inv: typeof invoices[0]) => {
    const duplicated = {
      ...inv,
      id: uuidv4(),
      invoiceNumber: `${inv.invoiceNumber}-COPY`,
      status: 'draft' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveInvoice(duplicated);
    toast.success('Invoice berhasil diduplikasi');
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Yakin ingin menghapus invoice ini?')) {
      deleteInvoice(id);
      toast.success('Invoice berhasil dihapus');
    }
  };

  const handleStatusChange = (inv: typeof invoices[0], newStatus: string) => {
    saveInvoice({ ...inv, status: newStatus as 'draft' | 'sent' | 'paid' | 'unpaid' });
    toast.success(`Status diubah menjadi ${newStatus}`);
  };

  const handleExportJSON = () => {
    const data = JSON.stringify(invoices, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoices-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Backup berhasil diunduh');
  };

  const statusConfig = {
    draft: { label: 'Draft', color: '#94a3b8', icon: <Clock size={14} /> },
    sent: { label: 'Terkirim', color: '#3b82f6', icon: <FileText size={14} /> },
    paid: { label: 'Lunas', color: '#10b981', icon: <CheckCircle2 size={14} /> },
    unpaid: { label: 'Belum Lunas', color: '#f59e0b', icon: <AlertCircle size={14} /> },
  };

  return (
    <div className="animate-fadeIn">
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Riwayat Invoice
          </h1>
          <p style={{ fontSize: '14px', marginTop: '4px', color: 'var(--text-secondary)' }}>
            {invoices.length} invoice tersimpan
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {invoices.length > 0 && (
            <button onClick={handleExportJSON} className="btn-secondary">
              <Download size={16} />
              Export JSON
            </button>
          )}
          <button onClick={() => navigate('/')} className="btn-primary">
            <FilePlus size={16} />
            Buat Baru
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="glass-card" style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ flex: 1, position: 'relative', minWidth: '200px' }}>
            <Search
              size={16}
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}
            />
            <input
              className="input-field"
              style={{ paddingLeft: '40px' }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nomor invoice atau nama pelanggan..."
            />
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['all', 'draft', 'paid', 'unpaid'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: 600,
                  textTransform: 'uppercase' as const,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  backgroundColor:
                    statusFilter === status ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                  color: statusFilter === status ? 'var(--color-primary)' : 'var(--text-tertiary)',
                  border: `1.5px solid ${statusFilter === status ? 'var(--color-primary)' : 'var(--border-color)'}`,
                }}
              >
                {status === 'all' ? 'Semua' : statusConfig[status as keyof typeof statusConfig]?.label || status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Invoice List */}
      {filtered.length === 0 ? (
        <div className="glass-card" style={{ padding: '48px 24px', textAlign: 'center' }}>
          <FileText size={48} style={{ color: 'var(--text-tertiary)', margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px', color: 'var(--text-secondary)' }}>
            {search ? 'Tidak ada invoice yang cocok' : 'Belum ada invoice'}
          </h3>
          <p style={{ fontSize: '14px', marginBottom: '16px', color: 'var(--text-tertiary)' }}>
            {search
              ? 'Coba ubah kata kunci pencarian'
              : 'Mulai buat invoice pertama Anda'}
          </p>
          {!search && (
            <button onClick={() => navigate('/')} className="btn-primary">
              <FilePlus size={16} />
              Buat Invoice
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filtered.map((inv) => {
            const sc = statusConfig[inv.status as keyof typeof statusConfig] || statusConfig.draft;
            return (
              <div
                key={inv.id}
                className="glass-card animate-slideIn group"
                style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px' }}
              >
                {/* Invoice Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                    <span
                      style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}
                    >
                      {inv.invoiceNumber}
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '2px 10px',
                        borderRadius: '9999px',
                        fontSize: '12px',
                        fontWeight: 600,
                        backgroundColor: `${sc.color}20`,
                        color: sc.color,
                      }}
                    >
                      {sc.icon}
                      {sc.label}
                    </span>
                  </div>
                  <p style={{ fontSize: '14px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {inv.customer.name || 'Tanpa nama pelanggan'}
                  </p>
                  <p style={{ fontSize: '12px', marginTop: '4px', color: 'var(--text-tertiary)' }}>
                    {new Date(inv.createdAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>

                {/* Amount */}
                <div style={{ textAlign: 'right', minWidth: '140px' }}>
                  <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)' }}>
                    {formatCurrency(inv.grandTotal)}
                  </span>
                  <p style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                    {inv.items.length} item
                  </p>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', opacity: 1, transition: 'opacity 0.2s' }}>
                  <select
                    value={inv.status || 'draft'}
                    onChange={(e) => handleStatusChange(inv, e.target.value)}
                    className="input-field"
                    style={{ width: 'auto', fontSize: '11px', padding: '6px 8px' }}
                  >
                    <option value="draft">Draft</option>
                    <option value="sent">Terkirim</option>
                    <option value="paid">Lunas</option>
                    <option value="unpaid">Belum Lunas</option>
                  </select>
                  <button
                    onClick={() => navigate(`/invoice/${inv.id}`)}
                    className="btn-icon"
                    title="Edit"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button
                    onClick={() => handleDuplicate(inv)}
                    className="btn-icon"
                    title="Duplikasi"
                  >
                    <Copy size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(inv.id)}
                    className="btn-icon"
                    title="Hapus"
                    style={{ color: 'var(--color-danger)' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
