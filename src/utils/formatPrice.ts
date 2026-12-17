export function formatPrice(amount: number): string {
  if (!Number.isFinite(amount)) return 'S/ 0.00';
  if (amount < 0) return `-S/ ${Math.abs(amount).toFixed(2)}`;
  return `S/ ${amount.toFixed(2)}`;
}
