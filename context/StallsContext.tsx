'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Stall } from '@/types';

interface StallsContextValue {
  stalls: Stall[];
  isLoading: boolean;
  error: string | null;
  refreshStalls: (silent?: boolean) => Promise<void>;
}

const StallsContext = createContext<StallsContextValue | null>(null);

export function StallsProvider({ children }: { children: React.ReactNode }) {
  const [stalls, setStalls] = useState<Stall[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshStalls = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const response = await fetch('/api/stalls', { cache: 'no-store' });
      const data = (await response.json()) as { stalls?: Stall[]; error?: string };
      if (!response.ok || !Array.isArray(data.stalls)) {
        throw new Error(data.error ?? 'Could not load the current stall menu.');
      }
      setStalls(data.stalls);
      setError(null);
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : 'Could not load the current stall menu.';
      setError(message);
      console.error('[stalls] Failed to refresh catalog:', caught);
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStalls();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refreshStalls(true);
    }, 15000);
    const handleFocus = () => void refreshStalls(true);
    window.addEventListener('focus', handleFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', handleFocus);
    };
  }, [refreshStalls]);

  return (
    <StallsContext.Provider value={{ stalls, isLoading, error, refreshStalls }}>
      {children}
    </StallsContext.Provider>
  );
}

export function useStalls() {
  const context = useContext(StallsContext);
  if (!context) throw new Error('useStalls must be used within StallsProvider');
  return context;
}
