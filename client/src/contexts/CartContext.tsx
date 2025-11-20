import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { SimpleCartItem, CartTotals } from '@/lib/cart-types';

interface CartContextType {
  items: SimpleCartItem[];
  totals: CartTotals;
  addItem: (item: SimpleCartItem) => void;
  removeItem: (itemId: string) => void;
  clearCart: () => void;
  itemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'elitememorials_simple_cart';

function calculateTotals(items: SimpleCartItem[]): CartTotals {
  const subtotal = items.reduce((sum, item) => sum + item.basePrice, 0);

  return {
    subtotal,
    totalDeliveryFees: 0, // No delivery fees until details are filled
    totalDiscount: 0, // No discounts at this stage
    grandTotal: subtotal,
  };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<SimpleCartItem[]>([]);
  const [totals, setTotals] = useState<CartTotals>({
    subtotal: 0,
    totalDeliveryFees: 0,
    totalDiscount: 0,
    grandTotal: 0,
  });

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart) as SimpleCartItem[];
        setItems(parsedCart);
        setTotals(calculateTotals(parsedCart));
      }
    } catch (error) {
      console.error('Failed to load cart from localStorage:', error);
    }
  }, []);

  // Save cart to localStorage whenever items change
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      setTotals(calculateTotals(items));
    } catch (error) {
      console.error('Failed to save cart to localStorage:', error);
    }
  }, [items]);

  const addItem = (item: SimpleCartItem) => {
    setItems((prev) => [...prev, item]);
  };

  const removeItem = (itemId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  const clearCart = () => {
    setItems([]);
    localStorage.removeItem(CART_STORAGE_KEY);
  };

  const value: CartContextType = {
    items,
    totals,
    addItem,
    removeItem,
    clearCart,
    itemCount: items.length,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
