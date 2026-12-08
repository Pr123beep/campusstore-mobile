import { createContext, useContext, useState, type ReactNode } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

type CartContextType = {
  cartItems: CartItem[];
  totalItems: number;
  totalAmount: number;
  addToCart: (product: Product) => void;
  decrementQuantity: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  getProductCount: (productId: string) => number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  // cartItems is the only cart state. Everything else is derived from it.
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Derived values: recalculated from cartItems on every render, never stored in their own state,
  // so they can't drift out of sync with the items.
  // Units, not distinct products: 2 notebooks + 1 pack of chips = 3.
  const totalItems = cartItems.reduce((sum, item) => sum + item.count, 0);
  // Sum of each line subtotal (unit price × count).
  const totalAmount = cartItems.reduce((sum, item) => sum + item.product.price * item.count, 0);

  // Add a new product, or increment its count if it's already in the cart.
  const addToCart = (product: Product) => {
    setCartItems((prev) => {
      const existingItem = prev.find((item) => item.product.id === product.id);

      if (existingItem) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, count: item.count + 1 } : item
        );
      }

      return [...prev, { product, count: 1 }];
    });
  };

  // Decrease the count by one; the product leaves the cart when it reaches zero.
  const decrementQuantity = (productId: string) => {
    setCartItems((prev) =>
      prev
        .map((item) => (item.product.id === productId ? { ...item, count: item.count - 1 } : item))
        .filter((item) => item.count > 0)
    );
  };

  // Remove every unit of one product.
  const removeFromCart = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  // Empty the whole cart.
  const clearCart = () => {
    setCartItems([]);
  };

  // How many units of a product are in the cart (0 if none).
  const getProductCount = (productId: string) => {
    const item = cartItems.find((cartItem) => cartItem.product.id === productId);

    return item?.count ?? 0;
  };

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
        getProductCount,
      }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }

  return context;
}
