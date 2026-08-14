import { useState } from 'react';
import type { CustomColumn } from '../../types';
import { v4 as uuidv4 } from 'uuid';
import { X, Plus, GripVertical } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (column: CustomColumn) => void;
  existingColumns: CustomColumn[];
}

export default function CustomColumnModal({ isOpen, onClose, onAdd, existingColumns }: Props) {
  const [label, setLabel] = useState('');
  const [type, setType] = useState<'text' | 'number' | 'image'>('text');
  const [position, setPosition] = useState(1);

  if (!isOpen) return null;

  const handleAdd = () => {
    if (!label.trim()) return;

    const column: CustomColumn = {
      id: uuidv4(),
      label: label.trim(),
      type,
      position,
    };

    onAdd(column);
    setLabel('');
    setType('text');
    setPosition(existingColumns.length + 1);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-md rounded-2xl animate-scaleIn"
        style={{ padding: '24px', backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow-xl)' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            Tambah Kolom Kustom
          </h3>
          <button onClick={onClose} className="btn-icon">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label className="label">Nama Kolom</label>
            <input
              className="input-field"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Contoh: SKU, Foto, Catatan Item"
              autoFocus
            />
          </div>

          <div>
            <label className="label">Tipe Data</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {([
                { value: 'text', label: 'Teks', icon: 'Aa' },
                { value: 'number', label: 'Angka', icon: '#' },
                { value: 'image', label: 'Gambar', icon: '🖼' },
              ] as const).map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setType(opt.value)}
                  className="flex flex-col items-center gap-1 py-3 rounded-xl border-2 transition-all font-medium text-sm"
                  style={{
                    borderColor: type === opt.value ? 'var(--color-primary)' : 'var(--border-color)',
                    backgroundColor: type === opt.value ? 'rgba(99, 102, 241, 0.08)' : 'transparent',
                    color: type === opt.value ? 'var(--color-primary)' : 'var(--text-secondary)',
                  }}
                >
                  <span className="text-lg">{opt.icon}</span>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Posisi (urutan setelah Description)</label>
            <input
              className="input-field"
              type="number"
              min={1}
              value={position}
              onChange={(e) => setPosition(parseInt(e.target.value) || 1)}
            />
            <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>
              1 = setelah Description, 2 = setelah kolom kustom pertama, dst.
            </p>
          </div>

          {existingColumns.length > 0 && (
            <div>
              <label className="label">Kolom yang sudah ada</label>
              <div className="space-y-1">
                {existingColumns
                  .sort((a, b) => a.position - b.position)
                  .map((col) => (
                    <div
                      key={col.id}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
                      style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
                    >
                      <GripVertical size={14} style={{ color: 'var(--text-tertiary)' }} />
                      <span className="font-medium">{col.label}</span>
                      <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                        ({col.type})
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '12px', marginTop: '24px', width: '100%' }}>
          <button onClick={onClose} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
            Batal
          </button>
          <button
            onClick={handleAdd}
            className="btn-primary"
            disabled={!label.trim()}
            style={{ flex: 1, justifyContent: 'center', opacity: label.trim() ? 1 : 0.5 }}
          >
            <Plus size={16} />
            Tambah Kolom
          </button>
        </div>
      </div>
    </div>
  );
}
