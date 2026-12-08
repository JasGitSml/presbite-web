'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Banknote, CheckCircle2, QrCode, Smartphone } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { PaymentMethod } from '@/types';

const METHODS: Array<{
  id: PaymentMethod;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'QRIS', label: 'QRIS', desc: 'Scan from any banking or e-wallet app', icon: QrCode },
  { id: 'E-Wallet', label: 'E-Wallet', desc: 'GoPay, OVO, DANA, ShopeePay', icon: Smartphone },
  { id: 'Cash at Pickup', label: 'Cash at Pickup', desc: 'Pay in person when picking up', icon: Banknote },
];

export default function PaymentMethodsPage() {
  const { user, updatePreferences } = useAuth();
  const { showToast } = useToast();

  const handleSelect = async (method: PaymentMethod) => {
    await updatePreferences({ defaultPayment: method });
    showToast({
      title: 'Default payment updated',
      description: `${method} will be preselected at checkout.`,
    });
  };

  return (
    <AppShell>
      <div className="animate-fade-up space-y-5">
        <header className="flex items-center gap-3">
          <Link
            href="/profile"
            aria-label="Back to profile"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-slate-700 hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Payment methods
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose a payment method for pickup.
            </p>
          </div>
        </header>

        <div className="space-y-3">
          {METHODS.map((m) => {
            const Icon = m.icon;
            const selected = user?.defaultPayment === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelect(m.id)}
                className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition ${
                  selected
                    ? 'border-[#111827] bg-[#FBF0D9] dark:border-[#F5B82E] dark:bg-amber-500/15'
                    : 'border-stone-200 bg-white hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E4ECE9] text-slate-800 dark:bg-slate-800 dark:text-amber-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {m.label}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{m.desc}</p>
                  </div>
                </div>
                {selected && (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
