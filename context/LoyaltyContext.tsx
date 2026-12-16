'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { RedemptionRecord, UserProfile, Voucher } from '@/types';

interface LoyaltyContextValue {
  completedOrders: number;
  availableVouchers: number;
  vouchers: Voucher[];
  redemptions: RedemptionRecord[];
  isLoading: boolean;
  refreshLoyalty: () => Promise<void>;
  redeemVoucher: (
    stallId: string,
    referenceCode?: string
  ) => Promise<{ record?: RedemptionRecord; error?: string }>;
}

const LoyaltyContext = createContext<LoyaltyContextValue | null>(null);

export function LoyaltyProvider({ children }: { children: React.ReactNode }) {
  const { user, setUser } = useAuth();
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [redemptions, setRedemptions] = useState<RedemptionRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const refreshLoyalty = useCallback(async () => {
    if (!user) {
      setVouchers([]);
      setRedemptions([]);
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch('/api/loyalty', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as {
          completedOrders: number;
          availableVouchers: number;
          vouchers: Voucher[];
          redemptions: RedemptionRecord[];
        };
        setVouchers(data.vouchers);
        setRedemptions(data.redemptions);
        setUser((current) =>
          !current ||
          (current.completedOrders === data.completedOrders &&
            current.availableVouchers === data.availableVouchers)
            ? current
            : {
                ...current,
                completedOrders: data.completedOrders,
                availableVouchers: data.availableVouchers,
              }
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [setUser, user]);

  useEffect(() => {
    void refreshLoyalty();
  }, [refreshLoyalty]);

  const redeemVoucher = async (stallId: string, referenceCode?: string) => {
    const res = await fetch('/api/loyalty/redeem', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stallId, referenceCode }),
    });

    const data = (await res.json()) as {
      user?: UserProfile;
      record?: RedemptionRecord;
      vouchers?: Voucher[];
      redemptions?: RedemptionRecord[];
      error?: string;
    };

    if (!res.ok || !data.record) {
      return { error: data.error ?? 'Unable to redeem voucher.' };
    }

    if (data.user) setUser(data.user);
    if (data.vouchers) setVouchers(data.vouchers);
    if (data.redemptions) setRedemptions(data.redemptions);

    return { record: data.record };
  };

  return (
    <LoyaltyContext.Provider
      value={{
        completedOrders: user?.completedOrders ?? 0,
        availableVouchers: user?.availableVouchers ?? 0,
        vouchers,
        redemptions,
        isLoading,
        refreshLoyalty,
        redeemVoucher,
      }}
    >
      {children}
    </LoyaltyContext.Provider>
  );
}

export function useLoyalty() {
  const ctx = useContext(LoyaltyContext);
  if (!ctx) throw new Error('useLoyalty must be used within LoyaltyProvider');
  return ctx;
}
