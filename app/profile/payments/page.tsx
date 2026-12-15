'use client';

import React from 'react';
import { Banknote, CheckCircle2, QrCode, Smartphone } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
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
      <div className="animate-fade-up space-y-6">
        <PageHeader
          title="Payment methods"
          subtitle="Choose a payment method for pickup."
          backHref="/profile"
          backLabel="Back to profile"
        />

        <div className="space-y-4">
          {METHODS.map((m) => {
            const Icon = m.icon;
            const selected = user?.defaultPayment === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelect(m.id)}
                className={`flex min-h-[68px] w-full items-center justify-between rounded-2xl border p-4 text-left transition duration-200 ${
                  selected
                    ? 'border-[#111827] bg-[#FBF0D9] dark:border-[#F5B82E] dark:bg-amber-500/15'
                    : 'border-stone-200 bg-white hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E4ECE9] text-[#111827] dark:bg-slate-800 dark:text-[#F5B82E]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="type-label font-semibold text-[#111827] dark:text-[#FAF8F5]">
                      {m.label}
                    </p>
                    <p className="type-caption text-slate-500 dark:text-slate-400">{m.desc}</p>
                  </div>
                </div>
                {selected && (
                  <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
