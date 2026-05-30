'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import type { CartItem, CartContextType } from '@/types/cart';

// We map Django's CartOut schema to our local CartItem interface
interface BackendCartOut {
  id: string;
  items: Array<{
    id: number;
    quantity: number;
    variant: {
      id: number;
      sku: string;
      price_override: number | null;
      attributes: any;
    };
  }>;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth(); // Triggers a re-fetch if the user logs in/out
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartLoading, setIsCartLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  // Helper to sync Django's schema format to our local state format
  const syncWithBackend = (backendCart: BackendCartOut) => {
    const mappedItems: CartItem[] = backendCart.items.map((item) => ({
      variantId: item.variant.id,
      sku: item.variant.sku,
      price: item.variant.price_override ?? 0,
      quantity: item.quantity,
    }));
    setItems(mappedItems);
  };

  // --- Initial Load ---
  useEffect(() => {
    const fetchCart = async () => {
      setIsCartLoading(true);
      try {
        const cart = await api.get<BackendCartOut>('/cart/');
        syncWithBackend(cart);
      } catch (err) {
        console.error('Failed to fetch cart:', err);
      } finally {
        setIsCartLoading(false);
      }
    };

    fetchCart();
  }, [user]);

  // --- Mutations (Pessimistic) ---
  const addItem = async (newItem: CartItem) => {
    setIsCartLoading(true);
    try {
      const updatedCart = await api.post<BackendCartOut>('/cart/add', {
        variant_id: newItem.variantId,
        quantity: newItem.quantity,
      });
      syncWithBackend(updatedCart);
    } catch (err) {
      console.error('Failed to add item:', err);
      throw err;
    } finally {
      setIsCartLoading(false);
    }
  };

  const removeItem = async (variantId: number) => {
    setIsCartLoading(true);
    try {
      const updatedCart = await api.post<BackendCartOut>('/cart/remove', {
        variant_id: variantId,
      });
      syncWithBackend(updatedCart);
    } catch (err) {
      console.error('Failed to remove item:', err);
    } finally {
      setIsCartLoading(false);
    }
  };

  const updateQuantity = async (variantId: number, quantity: number) => {
    if (quantity < 1) return;
    setIsCartLoading(true);
    try {
      const updatedCart = await api.post<BackendCartOut>('/cart/update', {
        variant_id: variantId,
        quantity: quantity,
      });
      syncWithBackend(updatedCart);
    } catch (err) {
      console.error('Failed to update quantity:', err);
    } finally {
      setIsCartLoading(false);
    }
  };

  const clearCart = () => setItems([]);

  // Computed properties
  const itemCount = useMemo(() => items.reduce((total, item) => total + item.quantity, 0), [items]);
  const cartTotal = useMemo(() => items.reduce((total, item) => total + (item.price * item.quantity), 0), [items]);

  const value: CartContextType = {
    items,
    itemCount,
    cartTotal,
    isCartLoading,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    isCartOpen,
    openCart,
    closeCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}
