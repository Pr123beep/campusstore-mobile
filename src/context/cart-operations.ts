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
