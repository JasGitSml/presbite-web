'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useLoyalty } from '@/context/LoyaltyContext';

export default function MilestonePreviewPage() {
  const { completedOrders } = useLoyalty();

  return (
    <AppShell>
      <div className="animate-fade-up space-y-5">
        <header className="flex items-center gap-3">
          <Link
            href="/streak"
            aria-label="Back to Bite Streak"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-slate-700 hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Milestone reached
          </h1>
        </header>

        <p className="text-[11px] font-extrabold tracking-widest text-slate-500 uppercase dark:text-slate-400">
          MILESTONE PREVIEW · NO ORDER ADDED
        </p>

        <div className="rounded-3xl bg-[#F5B82E] p-6 text-slate-950 shadow-sm">
          <p className="text-4xl font-extrabold tracking-tight">20</p>
          <h2 className="mt-1 text-xl font-extrabold">Bites worth celebrating.</h2>
          <p className="mt-2 text-xs font-semibold text-slate-900/85">
            20 completed orders. Another Free Iced Tea unlocked!
          </p>
        </div>

        <div className="space-y-2 rounded-2xl border border-stone-200 bg-white p-4 text-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
            <span>10 orders · Voucher 01 unlocked</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
            <span>20 orders · Voucher 02 unlocked</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
        </div>

        <div className="space-y-2.5 rounded-2xl border border-stone-200 bg-white p-5 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <p className="text-sm font-extrabold text-slate-900 dark:text-white">
            Lifetime completed orders: 20
          </p>
          <p>
            Your progress stays at 20. Next reward: Free Iced Tea at 30 completed orders.
          </p>
          <p>
            Each additional 10 completed orders unlocks another voucher. Only completed orders
            count.
          </p>
          <p className="rounded-xl bg-[#FBF0D9] p-3 font-semibold text-amber-900 dark:bg-amber-500/15 dark:text-amber-300">
            This preview illustrates the next milestone. Your current streak remains at{' '}
            {completedOrders} orders.
          </p>
        </div>

        <Link
          href="/streak"
          className="flex w-full items-center justify-center rounded-2xl bg-[#111827] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-slate-800 dark:bg-[#F5B82E] dark:text-slate-950"
        >
          Back to current streak
        </Link>
      </div>
    </AppShell>
  );
}
