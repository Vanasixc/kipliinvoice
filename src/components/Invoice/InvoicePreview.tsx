import { forwardRef } from 'react';
import type { Invoice } from '../../types';
import { formatCurrency } from '../../utils/formatCurrency';

interface Props {
  invoice: Invoice;
}

const InvoicePreview = forwardRef<HTMLDivElement, Props>(({ invoice }, ref) => {
  const { margin, company, customer, items, customColumns, subtotal, discount, tax, taxRate, grandTotal, sales, notes, invoiceNumber, date, dueDate } = invoice;

  const sortedCustomColumns = [...(customColumns || [])].sort((a, b) => a.position - b.position);

  return (
    <div
      ref={ref}
      className="invoice-preview-container"
      style={{
        position: 'relative',
        padding: `${margin.top}cm ${margin.right}cm ${margin.bottom}cm ${margin.left}cm`,
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
        fontSize: '11px',
        lineHeight: 1.5,
        color: '#1a1a1a',
      }}
    >
      {/* Watermark Logo */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          opacity: 0.25,
          pointerEvents: 'none',
          zIndex: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          height: '100%'
        }}
      >
        <img 
          src="/logo.png" 
          alt="Watermark" 
          style={{ width: '350px', maxWidth: '80%', objectFit: 'contain' }} 
        />
      </div>

      {/* Container untuk konten utama (di atas watermark) */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', height: company.logoUrl ? '60px' : 'auto' }}>
          {company.logoUrl && (
            <img
              src={company.logoUrl}
              alt="Logo"
              style={{ height: '60px', width: 'auto', display: 'block' }}
            />
          )}
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: company.logoUrl ? '60px' : 'auto' }}>
            <h1 style={{ fontSize: '18px', fontWeight: 800, color: '#1a1a1a', margin: 0, letterSpacing: '-0.025em', lineHeight: 1.2 }}>
              {company.companyName}
            </h1>
            {company.subtitle && (
              <p style={{ fontSize: '11px', color: '#666', margin: '4px 0 0 0', lineHeight: 1.2 }}>{company.subtitle}</p>
            )}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#4f46e5', margin: 0, letterSpacing: '0.05em' }}>
            {company.title}
          </h2>
        </div>
      </div>

      {/* Company & Customer Info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px', gap: '20px' }}>
        <div style={{ fontSize: '10px', color: '#555', lineHeight: 1.6 }}>
          <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{company.address}</p>
          {company.phone && <p style={{ margin: 0 }}>Tel: {company.phone}</p>}
          {company.email && <p style={{ margin: 0 }}>Email: {company.email}</p>}
        </div>
        <div style={{ textAlign: 'right', fontSize: '10px', minWidth: '220px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'auto auto', gap: '4px 12px', justifyContent: 'end', alignItems: 'center' }}>
            <span style={{ color: '#888', fontWeight: 600, whiteSpace: 'nowrap' }}>No. Invoice:</span>
            <span style={{ fontWeight: 700, color: '#1a1a1a' }}>{invoiceNumber}</span>
            <span style={{ color: '#888', fontWeight: 600, whiteSpace: 'nowrap' }}>Tanggal:</span>
            <span style={{ color: '#1a1a1a' }}>{date}</span>
            {dueDate && (
              <>
                <span style={{ color: '#888', fontWeight: 600, whiteSpace: 'nowrap' }}>Jatuh Tempo:</span>
                <span style={{ color: '#1a1a1a' }}>{dueDate}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bill To */}
      <div
        style={{
          marginBottom: '20px',
          padding: '12px 16px',
          backgroundColor: '#f8f9fc',
          borderRadius: '8px',
          borderLeft: '4px solid #4f46e5',
        }}
      >
        <p style={{ fontSize: '9px', fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 4px 0' }}>
          Kepada
        </p>
        <p style={{ fontSize: '13px', fontWeight: 700, color: '#1a1a1a', margin: '0 0 2px 0' }}>
          {customer.name || 'Nama Pelanggan'}
        </p>
        {customer.address && (
          <p style={{ fontSize: '10px', color: '#555', margin: 0, whiteSpace: 'pre-line' }}>{customer.address}</p>
        )}
        {customer.phone && <p style={{ fontSize: '10px', color: '#555', margin: 0 }}>Tel: {customer.phone}</p>}
        {customer.email && <p style={{ fontSize: '10px', color: '#555', margin: 0 }}>Email: {customer.email}</p>}
      </div>

      {/* Items Table */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '16px' }}>
        <thead>
          <tr style={{ backgroundColor: '#4f46e5' }}>
            <th style={{ padding: '8px 12px', textAlign: 'left', color: 'white', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Description
            </th>
            {sortedCustomColumns.map((col) => (
              <th
                key={col.id}
                style={{
                  padding: '8px 12px',
                  textAlign: col.type === 'number' ? 'right' : 'left',
                  color: 'white',
                  fontSize: '9px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                {col.label}
              </th>
            ))}
            <th style={{ padding: '8px 12px', textAlign: 'center', color: 'white', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', width: '60px' }}>
              Qty
            </th>
            <th style={{ padding: '8px 12px', textAlign: 'right', color: 'white', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', width: '110px' }}>
              Price (Rp.)
            </th>
            <th style={{ padding: '8px 12px', textAlign: 'right', color: 'white', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', width: '110px' }}>
              Total (Rp.)
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => (
            <tr
              key={item.id}
              style={{
                backgroundColor: idx % 2 === 0 ? 'transparent' : 'rgba(248, 249, 252, 0.5)',
                borderBottom: '1px solid rgba(238, 238, 238, 0.5)',
              }}
            >
              <td style={{ padding: '8px 12px', fontSize: '10px', color: '#333' }}>
                {item.description}
              </td>
              {sortedCustomColumns.map((col) => (
                <td
                  key={col.id}
                  style={{
                    padding: '8px 12px',
                    fontSize: '10px',
                    color: '#333',
                    textAlign: col.type === 'number' ? 'right' : 'left',
                  }}
                >
                  {col.type === 'image' && item.customValues?.[col.id] ? (
                    <img
                      src={item.customValues[col.id]}
                      alt=""
                      style={{ height: '40px', width: '40px', objectFit: 'cover', borderRadius: '4px' }}
                    />
                  ) : (
                    item.customValues?.[col.id] || ''
                  )}
                </td>
              ))}
              <td style={{ padding: '8px 12px', fontSize: '10px', textAlign: 'center', color: '#333' }}>
                {item.qty}
              </td>
              <td style={{ padding: '8px 12px', fontSize: '10px', textAlign: 'right', color: '#333' }}>
                {formatCurrency(item.price)}
              </td>
              <td style={{ padding: '8px 12px', fontSize: '10px', textAlign: 'right', fontWeight: 600, color: '#1a1a1a' }}>
                {formatCurrency(item.qty * item.price)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
        <div style={{ width: '260px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '11px', color: '#555' }}>
            <span>Subtotal</span>
            <span style={{ fontWeight: 600, color: '#1a1a1a' }}>{formatCurrency(subtotal)}</span>
          </div>
          {(discount !== undefined && discount > 0) && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '11px', color: '#555' }}>
              <span>Diskon</span>
              <span style={{ fontWeight: 600, color: '#ef4444' }}>-{formatCurrency(discount)}</span>
            </div>
          )}
          {(tax !== undefined && tax > 0) && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '11px', color: '#555' }}>
              <span>PPN ({taxRate || 11}%)</span>
              <span style={{ fontWeight: 600, color: '#1a1a1a' }}>{formatCurrency(tax)}</span>
            </div>
          )}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '10px 0',
              fontSize: '14px',
              fontWeight: 800,
              borderTop: '2px solid #4f46e5',
              marginTop: '4px',
              color: '#4f46e5',
            }}
          >
            <span>Grand Total</span>
            <span>{formatCurrency(grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* Bank Info */}
      {invoice.company && invoice.notes && (
        <div style={{ marginBottom: '24px' }}>
          <p style={{ fontSize: '10px', fontWeight: 700, color: '#333', marginBottom: '4px' }}>Catatan:</p>
          <p style={{ fontSize: '10px', color: '#555', whiteSpace: 'pre-line', margin: 0 }}>{notes}</p>
        </div>
      )}

      {/* Signatures */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '48px', paddingTop: '20px' }}>
        <div style={{ textAlign: 'center', width: '180px' }}>
          <p style={{ fontSize: '10px', fontWeight: 600, color: '#333', margin: '0 0 60px 0' }}>Customer</p>
          <div style={{ borderTop: '1px solid #ccc', paddingTop: '8px' }}>
            <p style={{ fontSize: '10px', fontWeight: 700, color: '#1a1a1a', margin: 0, textTransform: 'uppercase' }}>
              {customer.name || '(..................................)'}
            </p>
          </div>
        </div>
        <div style={{ textAlign: 'center', width: '180px' }}>
          <p style={{ fontSize: '10px', fontWeight: 600, color: '#333', margin: '0 0 8px 0' }}>
            {company.title === 'INVOICE' ? 'Hormat kami' : 'Sales'}
          </p>
          {invoice.includeSignature && sales.signatureUrl ? (
            <img
              src={sales.signatureUrl}
              alt="Signature"
              style={{ height: '50px', width: 'auto', margin: '0 auto 4px', display: 'block', objectFit: 'contain' }}
            />
          ) : (
            <div style={{ height: '50px' }} />
          )}
          <div style={{ borderTop: '1px solid #ccc', paddingTop: '8px' }}>
            <p style={{ fontSize: '10px', fontWeight: 700, color: '#1a1a1a', margin: 0 }}>{sales.name || '(.................................)'}</p>
            {sales.position && (
              <p style={{ fontSize: '9px', color: '#888', margin: '2px 0 0 0' }}>{sales.position}</p>
            )}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
});

InvoicePreview.displayName = 'InvoicePreview';

export default InvoicePreview;
