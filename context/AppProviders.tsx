'use client';

import React from 'react';
import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/context/ToastContext';
import { StallsProvider } from '@/context/StallsContext';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { LoyaltyProvider } from '@/context/LoyaltyContext';
import { OrdersProvider } from '@/context/OrdersContext';
import { NavigationMotion } from '@/components/NavigationMotion';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <StallsProvider>
          <AuthProvider>
            <CartProvider>
              <LoyaltyProvider>
                <OrdersProvider><NavigationMotion />{children}</OrdersProvider>
              </LoyaltyProvider>
            </CartProvider>
          </AuthProvider>
        </StallsProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
