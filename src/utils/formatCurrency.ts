/**
 * Format number to Indonesian Rupiah style: Rp1.000.000
 */
export function formatCurrency(value: number): string {
  const formatted = Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Rp${formatted}`;
}

/**
 * Parse formatted currency string back to number
 */
export function parseCurrency(value: string): number {
  const cleaned = value.replace(/[^0-9]/g, '');
  return parseInt(cleaned, 10) || 0;
}
