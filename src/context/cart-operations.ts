import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

// Pure cart operations: each takes the current rows and returns NEW rows, never changing the old
// array or the old row objects. CartContext calls them inside functional setState updates, and
// tests/cart-operations.test.mjs runs them directly with plain Node.
//
// A product is identified only by its normalised Product.id. Two products that happen to share a
// display name (e.g. two different "Spiral Notebook"s) are different rows.

/** Add one unit: update the existing row (map) or append a new row with count 1. */
export function addProduct(items: CartItem[], product: Product): CartItem[] {
  const existing = items.find((item) => item.product.id === product.id);
  if (existing) {
    return items.map((item) => (item.product.id === product.id ? { ...item, count: item.count + 1 } : item));
  }
  return [...items, { product, count: 1 }];
}

/** Units of one product in the cart (0 when it has no row). */
export function countOf(items: CartItem[], productId: string): number {
  return items.find((item) => item.product.id === productId)?.count ?? 0;
}

/**
 * Remove one unit. A row that reaches 0 is filtered out (never kept as an invisible zero row).
 * An id that is not in the cart is a no-op: the SAME array comes back, so nothing re-renders.
 */
export function decrementProduct(items: CartItem[], productId: string): CartItem[] {
  if (!items.some((item) => item.product.id === productId)) return items;
  return items
    .map((item) => (item.product.id === productId ? { ...item, count: item.count - 1 } : item))
    .filter((item) => item.count > 0);
}

/** Remove every unit of one product. Unknown ids return the same array (nothing else changes). */
export function removeProduct(items: CartItem[], productId: string): CartItem[] {
  if (!items.some((item) => item.product.id === productId)) return items;
  return items.filter((item) => item.product.id !== productId);
}

const sameProduct = (a: Product, b: Product) =>
  a.name === b.name &&
  a.price === b.price &&
  a.image === b.image &&
  a.quantity === b.quantity &&
  a.category_id === b.category_id;

/**
 * Replace the product snapshot of any cart row with the freshly fetched version of that product
 * (same id), so a price changed in Supabase shows the same everywhere: card, bar and cart.
 * Counts are never touched. If nothing changed, the SAME array comes back (no re-render).
 */
export function refreshProducts(items: CartItem[], fresh: Product[]): CartItem[] {
  const latestById = new Map(fresh.map((product) => [product.id, product]));
  let changed = false;
  const next = items.map((item) => {
    const latest = latestById.get(item.product.id);
    if (!latest || sameProduct(latest, item.product)) return item;
    changed = true;
    return { ...item, product: latest };
  });
  return changed ? next : items;
}

/**
 * Totals are DERIVED from the rows every time they are needed, never stored separately:
 * - totalItems: units, so 2 notebooks + 1 pen = 3 (but only 2 rows)
 * - totalAmount: sum of price × count for every row
 */
export function cartTotals(items: CartItem[]): { totalItems: number; totalAmount: number } {
  const totalItems = items.reduce((sum, item) => sum + item.count, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.product.price * item.count, 0);
  return { totalItems, totalAmount };
}
