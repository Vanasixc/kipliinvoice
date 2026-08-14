import { useRef } from 'react';
import type { InvoiceItem, CustomColumn } from '../../types';
import { formatCurrency } from '../../utils/formatCurrency';
import { Plus, Trash2, ImagePlus } from 'lucide-react';

interface Props {
  items: InvoiceItem[];
  customColumns: CustomColumn[];
  onUpdateItem: (id: string, field: string, value: string | number) => void;
  onAddItem: () => void;
  onRemoveItem: (id: string) => void;
  onUpdateCustomValue: (itemId: string, columnId: string, value: string) => void;
  showErrors?: boolean;
}

export default function InvoiceTable({
  items,
  customColumns,
  onUpdateItem,
  onAddItem,
  onRemoveItem,
  onUpdateCustomValue,
  showErrors = false,
}: Props) {
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const sortedCustomColumns = [...customColumns].sort((a, b) => a.position - b.position);

  const handleImageUpload = (itemId: string, columnId: string, file: File) => {
    if (file.size > 5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      onUpdateCustomValue(itemId, columnId, e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="glass-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--bg-tertiary)' }}>
              <th
                className="text-left text-xs font-bold uppercase tracking-wider"
                style={{ padding: '16px 20px', color: 'var(--text-secondary)', minWidth: '200px' }}
              >
                Description
              </th>
              {sortedCustomColumns.map((col) => (
                <th
                  key={col.id}
                  className="text-left text-xs font-bold uppercase tracking-wider"
                  style={{ padding: '16px 20px', color: 'var(--text-secondary)', minWidth: col.type === 'image' ? '100px' : '120px' }}
                >
                  {col.label}
                </th>
              ))}
              <th
                className="text-center text-xs font-bold uppercase tracking-wider"
                style={{ padding: '16px 20px', color: 'var(--text-secondary)', width: '100px' }}
              >
                Qty
              </th>
              <th
                className="text-right text-xs font-bold uppercase tracking-wider"
                style={{ padding: '16px 20px', color: 'var(--text-secondary)', width: '150px' }}
              >
                Price (Rp.)
              </th>
              <th
                className="text-right text-xs font-bold uppercase tracking-wider"
                style={{ padding: '16px 20px', color: 'var(--text-secondary)', width: '150px' }}
              >
                Total (Rp.)
              </th>
              <th style={{ width: '50px' }}></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr
                key={item.id}
                className="group transition-colors"
                style={{
                  borderBottom: '1px solid var(--border-color)',
                  backgroundColor: index % 2 === 0 ? 'transparent' : 'var(--bg-secondary)',
                }}
              >
                <td style={{ padding: '12px 20px' }}>
                  <input
                    className={`input-field text-sm ${showErrors && !item.description.trim() ? '!border-2 border-red-500 rounded-md' : ''}`}
                    value={item.description}
                    onChange={(e) => onUpdateItem(item.id, 'description', e.target.value)}
                    placeholder="Deskripsi item... *"
                    style={showErrors && !item.description.trim() ? { padding: '6px' } : { border: 'none', background: 'transparent', padding: '6px 0', boxShadow: 'none' }}
                  />
                </td>
                {sortedCustomColumns.map((col) => (
                  <td key={col.id} style={{ padding: '12px 20px' }}>
                    {col.type === 'image' ? (
                      <div className="flex items-center gap-2">
                        {item.customValues?.[col.id] ? (
                          <img
                            src={item.customValues[col.id]}
                            alt=""
                            className="h-10 w-10 object-cover rounded-lg cursor-pointer"
                            onClick={() => {
                              const refKey = `${item.id}-${col.id}`;
                              fileInputRefs.current[refKey]?.click();
                            }}
                          />
                        ) : (
                          <button
                            onClick={() => {
                              const refKey = `${item.id}-${col.id}`;
                              fileInputRefs.current[refKey]?.click();
                            }}
                            className="h-10 w-10 rounded-lg border-2 border-dashed flex items-center justify-center transition-all hover:border-indigo-400"
                            style={{ borderColor: 'var(--border-color)', color: 'var(--text-tertiary)' }}
                          >
                            <ImagePlus size={14} />
                          </button>
                        )}
                        <input
                          ref={(el) => {
                            fileInputRefs.current[`${item.id}-${col.id}`] = el;
                          }}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleImageUpload(item.id, col.id, file);
                          }}
                        />
                      </div>
                    ) : (
                      <input
                        className="input-field text-sm"
                        type={col.type === 'number' ? 'number' : 'text'}
                        value={item.customValues?.[col.id] || ''}
                        onChange={(e) => onUpdateCustomValue(item.id, col.id, e.target.value)}
                        placeholder={col.label}
                        style={{ border: 'none', background: 'transparent', padding: '6px 0', boxShadow: 'none' }}
                      />
                    )}
                  </td>
                ))}
                <td style={{ padding: '12px 20px' }}>
                  <input
                    className={`input-field text-sm text-center ${showErrors && (!item.qty || item.qty <= 0) ? '!border-2 border-red-500 rounded-md' : ''}`}
                    type="number"
                    min={0}
                    value={item.qty || ''}
                    onChange={(e) => onUpdateItem(item.id, 'qty', parseFloat(e.target.value) || 0)}
                    placeholder="0 *"
                    style={showErrors && (!item.qty || item.qty <= 0) ? { padding: '6px' } : { border: 'none', background: 'transparent', padding: '6px 0', boxShadow: 'none' }}
                  />
                </td>
                <td style={{ padding: '12px 20px' }}>
                  <input
                    className={`input-field text-sm text-right ${showErrors && (!item.price || item.price < 0) ? '!border-2 border-red-500 rounded-md' : ''}`}
                    type="number"
                    min={0}
                    value={item.price || ''}
                    onChange={(e) => onUpdateItem(item.id, 'price', parseFloat(e.target.value) || 0)}
                    placeholder="0 *"
                    style={showErrors && (!item.price || item.price < 0) ? { padding: '6px' } : { border: 'none', background: 'transparent', padding: '6px 0', boxShadow: 'none' }}
                  />
                </td>
                <td
                  className="text-right text-sm font-semibold"
                  style={{ padding: '12px 20px', color: 'var(--text-primary)' }}
                >
                  {formatCurrency(item.qty * item.price)}
                </td>
                <td style={{ padding: '12px' }}>
                  {items.length > 1 && (
                    <button
                      onClick={() => onRemoveItem(item.id)}
                      className="btn-icon opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ color: 'var(--color-danger)' }}
                      title="Hapus item"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border-color)' }}>
        <button
          onClick={onAddItem}
          className="flex items-center gap-2 text-sm font-medium transition-colors hover:text-indigo-400"
          style={{ color: 'var(--color-primary)' }}
        >
          <Plus size={16} />
          Tambah Item
        </button>
      </div>
    </div>
  );
}
