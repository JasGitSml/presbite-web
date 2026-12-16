'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CartItem, MenuItem, Stall } from '@/types';

interface PendingCartAddition {
  item: MenuItem;
  stall: Stall;
  quantity: number;
  notes: string;
}

interface CartContextValue {
  items: CartItem[];
  stallId: string | null;
  stallName: string | null;
  itemCount: number;
  subtotal: number;
  serviceFee: number;
  total: number;
  pendingConflict: PendingCartAddition | null;
  addItem: (item: MenuItem, stall: Stall, quantity?: number, notes?: string) => boolean;
  replaceCartWithPending: () => void;
  dismissConflict: () => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const CART_STORAGE_KEY = 'presbite-cart';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [pendingConflict, setPendingConflict] = useState<PendingCartAddition | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // Ignore invalid local storage
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  const stallId = items.length > 0 ? items[0].stallId : null;
  const stallName = items.length > 0 ? items[0].stallName : null;

  const insertItem = (item: MenuItem, stall: Stall, quantity: number, notes: string) => {
    const cleanNotes = notes.trim();
    const lineId = `${item.id}::${cleanNotes.toLowerCase()}`;

    setItems((prev) => {
      const existing = prev.find((c) => c.id === lineId);
      if (existing) {
        return prev.map((c) =>
          c.id === lineId ? { ...c, quantity: c.quantity + quantity } : c
        );
      }
      return [
        ...prev,
        {
          id: lineId,
          menuItemId: item.id,
          stallId: stall.id,
          stallName: stall.name,
          name: item.name,
          price: item.price,
          quantity,
          notes: cleanNotes,
          emoji: item.emoji,
          imageUrl: item.imageUrl,
        },
      ];
    });
  };

  const addItem = (item: MenuItem, stall: Stall, quantity = 1, notes = ''): boolean => {
    if (stallId && stallId !== stall.id) {
      setPendingConflict({ item, stall, quantity, notes });
      return false;
    }
    insertItem(item, stall, quantity, notes);
    return true;
  };

  const replaceCartWithPending = () => {
    if (!pendingConflict) return;
    const { item, stall, quantity, notes } = pendingConflict;
    const cleanNotes = notes.trim();
    setItems([
      {
        id: `${item.id}::${cleanNotes.toLowerCase()}`,
        menuItemId: item.id,
        stallId: stall.id,
        stallName: stall.name,
        name: item.name,
        price: item.price,
        quantity,
        notes: cleanNotes,
        emoji: item.emoji,
        imageUrl: item.imageUrl,
      },
    ]);
    setPendingConflict(null);
  };

  const dismissConflict = () => setPendingConflict(null);

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.id !== cartItemId));
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.id === cartItemId ? { ...item, quantity } : item))
    );
  };

  const removeItem = (cartItemId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const clearCart = () => setItems([]);

  const { itemCount, subtotal, serviceFee, total } = useMemo(() => {
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const sub = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const fee = 0; // Free campus pickup
    return {
      itemCount: count,
      subtotal: sub,
      serviceFee: fee,
      total: sub + fee,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        stallId,
        stallName,
        itemCount,
        subtotal,
        serviceFee,
        total,
        pendingConflict,
        addItem,
        replaceCartWithPending,
        dismissConflict,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
