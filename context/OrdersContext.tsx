'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useLoyalty } from '@/context/LoyaltyContext';
import { CartItem, Order, PaymentMethod, UserProfile, Voucher } from '@/types';

interface OrdersContextValue {
  orders: Order[];
  ongoingOrders: Order[];
  pastOrders: Order[];
  isLoading: boolean;
  refreshOrders: () => Promise<void>;
  getOrderById: (id: string) => Order | undefined;
  placeOrder: (params: {
    stallId: string;
    paymentMethod: PaymentMethod;
    items: CartItem[];
    simulateFailure?: boolean;
  }) => Promise<{ order?: Order; error?: string }>;
  advanceOrder: (orderId: string) => Promise<{
    order?: Order;
    unlockedVoucher?: Voucher | null;
    error?: string;
  }>;
}

const OrdersContext = createContext<OrdersContextValue | null>(null);

export function OrdersProvider({ children }: { children: React.ReactNode }) {
  const { user, setUser } = useAuth();
  const { refreshLoyalty } = useLoyalty();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const refreshOrders = useCallback(async () => {
    if (!user) {
      setOrders([]);
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch('/api/orders', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { orders: Order[] };
        setOrders(data.orders ?? []);
      }
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refreshOrders();
  }, [refreshOrders]);

  const placeOrder = async (params: {
    stallId: string;
    paymentMethod: PaymentMethod;
    items: CartItem[];
    simulateFailure?: boolean;
  }) => {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    const data = (await res.json()) as { order?: Order; error?: string };
    if (!res.ok || !data.order) {
      return {
        error:
          data.error ?? "Payment didn't go through. Please try again or change payment method.",
      };
    }

    setOrders((prev) => [data.order!, ...prev]);
    return { order: data.order };
  };

  const advanceOrder = async (orderId: string) => {
    const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
    });

    const data = (await res.json()) as {
      order?: Order;
      user?: UserProfile;
      unlockedVoucher?: Voucher | null;
      error?: string;
    };

    if (!res.ok || !data.order) {
      return { error: data.error ?? 'Failed to update order.' };
    }

    setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order! : o)));
    if (data.user) {
      setUser(data.user);
    }
    if (data.order.status === 'Completed') {
      await refreshLoyalty();
    }

    return { order: data.order, unlockedVoucher: data.unlockedVoucher ?? null };
  };

  const ongoingOrders = useMemo(
    () => orders.filter((o) => o.status !== 'Completed'),
    [orders]
  );

  const pastOrders = useMemo(
    () => orders.filter((o) => o.status === 'Completed'),
    [orders]
  );

  const getOrderById = useCallback(
    (id: string) => orders.find((o) => o.id === id),
    [orders]
  );

  return (
    <OrdersContext.Provider
      value={{
        orders,
        ongoingOrders,
        pastOrders,
        isLoading,
        refreshOrders,
        getOrderById,
        placeOrder,
        advanceOrder,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error('useOrders must be used within OrdersProvider');
  return ctx;
}
