import type { Invoice } from '../types';

/**
 * Generate invoice number from format pattern.
 * Supported tokens: {YYYY}, {MM}, {DD}, {SEQ}
 */
export function generateInvoiceNumber(
  format: string,
  existingInvoices: Invoice[]
): string {
  const now = new Date();
  const year = now.getFullYear().toString();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');

  // Count invoices in current month to determine sequence
  const currentMonthInvoices = existingInvoices.filter((inv) => {
    const invDate = new Date(inv.createdAt);
    return (
      invDate.getFullYear() === now.getFullYear() &&
      invDate.getMonth() === now.getMonth()
    );
  });

  const seq = (currentMonthInvoices.length + 1).toString().padStart(4, '0');

  return format
    .replace('{YYYY}', year)
    .replace('{MM}', month)
    .replace('{DD}', day)
    .replace('{SEQ}', seq);
}
