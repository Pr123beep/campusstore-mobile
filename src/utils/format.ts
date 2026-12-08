/** Cart amounts and line subtotals always show two decimals, e.g. ₹155.00. */
export function formatPrice(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}

/** Shelf prices stay short (₹30); only a fractional price shows paise (₹12.50). */
export function formatUnitPrice(price: number): string {
  return Number.isInteger(price) ? `₹${price}` : formatPrice(price);
}

/** "1 item" / "3 items" */
export function formatItemCount(count: number): string {
  return `${count} ${count === 1 ? 'item' : 'items'}`;
}
