/**
 * Indian digit grouping for the whole-rupee part: the last three digits, then pairs.
 * 1478 → "1,478", 123456 → "1,23,456". Done by hand (no Intl), so iOS, Android and web agree.
 */
function groupRupees(whole: string): string {
  if (whole.length <= 3) return whole;
  const lastThree = whole.slice(-3);
  const rest = whole.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${rest},${lastThree}`;
}

/** Cart amounts and line totals always show two decimals, e.g. ₹155.00 or ₹1,478.00. */
export function formatPrice(amount: number): string {
  const [whole, paise] = Math.abs(amount).toFixed(2).split('.');
  return `${amount < 0 ? '−' : ''}₹${groupRupees(whole)}.${paise}`;
}

/** Shelf prices stay short (₹30, ₹1,299); only a fractional price shows paise (₹12.50). */
export function formatUnitPrice(price: number): string {
  return Number.isInteger(price) ? `₹${groupRupees(String(price))}` : formatPrice(price);
}

/** "1 item" / "3 items" */
export function formatItemCount(count: number): string {
  return `${count} ${count === 1 ? 'item' : 'items'}`;
}
