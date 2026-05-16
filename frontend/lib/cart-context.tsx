'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { api } from './api';
import { useAuth } from './auth';
import type { Cart, Country } from './types';

interface CartContextValue {
  cartCount: number;
  refreshCart: () => Promise<void>;
  itemCounts: Record<string, number>; // menuItemId -> quantity
  cartCountry: Country | null; // country of items currently in cart
}

const CartContext = createContext<CartContextValue>({
  cartCount: 0,
  refreshCart: async () => {},
  itemCounts: {},
  cartCountry: null,
});

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [cartCount, setCartCount] = useState(0);
  const [itemCounts, setItemCounts] = useState<Record<string, number>>({});
  const [cartCountry, setCartCountry] = useState<Country | null>(null);

  const refreshCart = useCallback(async () => {
    if (!user) {
      // No user logged in — reset everything
      setCartCount(0);
      setItemCounts({});
      setCartCountry(null);
      return;
    }
    try {
      const data = await api<Cart>('/cart');
      const total = data.items.reduce((sum, i) => sum + i.quantity, 0);
      setCartCount(total);
      const counts: Record<string, number> = {};
      data.items.forEach((i) => {
        counts[i.menuItemId] = i.quantity;
      });
      setItemCounts(counts);
      // Determine the country of items in cart (all items share the same country)
      if (data.items.length > 0) {
        setCartCountry(data.items[0].country);
      } else {
        setCartCountry(null);
      }
    } catch {
      // silently ignore – token may not be ready yet
      setCartCount(0);
      setItemCounts({});
      setCartCountry(null);
    }
  }, [user]);

  // Re-fetch cart whenever the logged-in user changes
  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  return (
    <CartContext.Provider value={{ cartCount, refreshCart, itemCounts, cartCountry }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  return useContext(CartContext);
}
