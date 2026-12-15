'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { useLoyalty } from '@/context/LoyaltyContext';

export default function MilestonePreviewPage() {
  const { completedOrders } = useLoyalty();

  return (
    <AppShell>
      <div className="animate-fade-up space-y-6">
        <PageHeader
          title="Milestone reached"
          backHref="/streak"
          backLabel="Back to Bite Streak"
        />

        <p className="type-caption font-medium tracking-widest text-slate-500 uppercase dark:text-slate-400">
          MILESTONE PREVIEW · NO ORDER ADDED
        </p>

        <div className="rounded-2xl bg-[#F5B82E] p-6 text-[#111827]">
          <p className="type-display text-[#111827]">20</p>
          <h2 className="type-section mt-1">Bites worth celebrating.</h2>
          <p className="type-caption mt-2 font-medium text-[#111827]/85">
            20 completed orders. Another Free Iced Tea unlocked!
          </p>
        </div>

        <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="type-caption flex items-center justify-between font-medium text-[#111827] dark:text-[#FAF8F5]">
            <span>10 orders · Voucher 01 unlocked</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="type-caption flex items-center justify-between font-medium text-[#111827] dark:text-[#FAF8F5]">
            <span>20 orders · Voucher 02 unlocked</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
        </div>

        <div className="type-caption space-y-3 rounded-2xl border border-stone-200 bg-white p-6 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <p className="type-label font-semibold text-[#111827] dark:text-[#FAF8F5]">
            Lifetime completed orders: 20
          </p>
          <p>
            Your progress stays at 20. Next reward: Free Iced Tea at 30 completed orders.
          </p>
          <p>
            Each additional 10 completed orders unlocks another voucher. Only completed orders
            count.
          </p>
          <p className="rounded-2xl bg-[#FBF0D9] p-4 font-medium text-amber-900 dark:bg-amber-500/15 dark:text-amber-300">
            This preview illustrates the next milestone. Your current streak remains at{' '}
            {completedOrders} orders.
          </p>
        </div>

        <Link href="/streak" className="pb-btn-primary w-full">
          Back to current streak
        </Link>
      </div>
    </AppShell>
  );
}
