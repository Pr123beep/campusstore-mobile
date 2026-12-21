import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

import {
  addProduct,
  cartTotals,
  countOf,
  decrementProduct,
  refreshProducts,
  removeProduct,
} from '@/context/cart-operations';
import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

// What every screen can read and call through useCart().
type CartContextType = {
  cartItems: CartItem[];
  totalItems: number; // derived: sum of counts
  totalAmount: number; // derived: sum of price × count
  addToCart: (product: Product) => void;
  decrementQuantity: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  syncWithCatalogue: (freshProducts: Product[]) => void;
  getProductCount: (productId: string) => number;
};

// undefined until a CartProvider is above the component, so useCart can report a clear error.
const CartContext = createContext<CartContextType | undefined>(undefined);

/**
 * Holds the one shared basket. It is mounted once, around the root Stack in src/app/_layout.tsx,
 * so the basket survives moving between Home and any category. A provider inside a category
 * screen would be created again (empty) every time that screen opened.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  // The only cart state in the app. It starts empty and lives in memory.
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Recalculated from cartItems on every render. There is deliberately no useState for totals:
  // a second piece of state could be forgotten in one update and drift out of sync.
  const { totalItems, totalAmount } = cartTotals(cartItems);

  // Functional update: React passes the latest rows, so quick repeated taps never work from an
  // old copy, and addProduct returns a new array instead of changing the old one.
  const addToCart = (product: Product) => {
    setCartItems((prev) => addProduct(prev, product));
  };

  // One unit less; the row disappears at zero. Unknown ids change nothing.
  const decrementQuantity = (productId: string) => {
    setCartItems((prev) => decrementProduct(prev, productId));
  };

  // Every unit of one product leaves the cart; other rows are untouched.
  const removeFromCart = (productId: string) => {
    setCartItems((prev) => removeProduct(prev, productId));
  };

  // Empty the whole basket: the cart screen's Clear cart (after confirmation), and every sign-out
  // (A19), so the next person on this device never sees the previous shopper's selection.
  // useCallback keeps it stable for the auth listener in SessionLifecycle.
  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  // Called by a category screen after it loads products from Supabase: rows for those products
  // pick up the latest price/name/image. useCallback keeps it stable for the screen's effect.
  const syncWithCatalogue = useCallback((freshProducts: Product[]) => {
    setCartItems((prev) => refreshProducts(prev, freshProducts));
  }, []);

  const getProductCount = (productId: string) => countOf(cartItems, productId);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalItems,
        totalAmount,
        addToCart,
        decrementQuantity,
        removeFromCart,
        clearCart,
        syncWithCatalogue,
        getProductCount,
      }}>
      {children}
    </CartContext.Provider>
  );
}

/** Read the shared cart. Throws a readable error if a screen is rendered outside CartProvider. */
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
