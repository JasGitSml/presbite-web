'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useAuth } from '@/context/AuthContext';
import { useLoyalty } from '@/context/LoyaltyContext';
import { CartItem, Order, PaymentMethod } from '@/types';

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
}

const OrdersContext = createContext<OrdersContextValue | null>(null);

export function OrdersProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { refreshLoyalty } = useLoyalty();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const previousOrderStatuses = useRef(new Map<string, Order['status']>());

  const refreshOrders = useCallback(async (silent = false) => {
    if (!user || user.role !== 'user') {
      setOrders([]);
      if (!silent) setIsLoading(false);
      return;
    }
    if (!silent) setIsLoading(true);
    try {
      const res = await fetch('/api/orders', { cache: 'no-store' });
      if (!res.ok) throw new Error(`Order refresh failed (${res.status}).`);
      const data = (await res.json()) as { orders: Order[] };
      setOrders(data.orders ?? []);
    } catch (error) {
      console.error('[orders] Failed to refresh orders:', error);
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refreshOrders();
  }, [refreshOrders]);

  const ongoingOrderCount = orders.filter((order) => order.status !== 'Completed').length;
  useEffect(() => {
    if (!user || user.role !== 'user' || ongoingOrderCount === 0) return;
    const timer = window.setInterval(() => {
      void refreshOrders(true);
    }, 10000);
    return () => window.clearInterval(timer);
  }, [ongoingOrderCount, refreshOrders, user]);

  useEffect(() => {
    let orderWasCompleted = false;
    for (const order of orders) {
      const previousStatus = previousOrderStatuses.current.get(order.id);
      if (previousStatus && previousStatus !== 'Completed' && order.status === 'Completed') {
        orderWasCompleted = true;
      }
    }
    previousOrderStatuses.current = new Map(orders.map((order) => [order.id, order.status]));
    if (orderWasCompleted) void refreshLoyalty();
  }, [orders, refreshLoyalty]);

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
