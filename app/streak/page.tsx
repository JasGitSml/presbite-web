'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Eye, Gift, Sparkles, Store } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useLoyalty } from '@/context/LoyaltyContext';
import { formatRelativeTime, getMilestoneProgress } from '@/lib/format';

export default function BiteStreakPage() {
  const { completedOrders, availableVouchers, redemptions } = useLoyalty();
  const progress = getMilestoneProgress(completedOrders);

  const firstMilestoneUnlocked = completedOrders >= 10;

  return (
    <AppShell>
      <div className="animate-fade-up space-y-5">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/home"
              aria-label="Back to home"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-slate-700 hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Bite Streak
            </h1>
          </div>

          <Link
            href="/streak/milestone-preview"
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-[#FBF0D9] px-3 py-1.5 text-xs font-bold text-amber-900 transition hover:bg-amber-200/70 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Preview 20-Order Milestone</span>
          </Link>
        </header>

        {/* Main Progress Hero Card */}
        <section className="rounded-3xl border border-amber-200/80 bg-[#FBF0D9] p-5 shadow-xs dark:border-amber-500/30 dark:bg-amber-500/15">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {completedOrders} completed orders
          </h2>
          <p className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-300">
            Only completed orders count. Lifetime progress never resets.
          </p>

          {/* 10-order milestone row */}
          <div className="mt-4 space-y-3">
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
                <span>10 orders · Free Iced Tea unlocked</span>
                {firstMilestoneUnlocked && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                )}
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-amber-200/80 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-[#111827] transition-all dark:bg-[#F5B82E]"
                  style={{
                    width: `${Math.min(100, (completedOrders / 10) * 100)}%`,
                  }}
                />
              </div>
            </div>

            {/* Next milestone row */}
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
                <span>
                  {progress.nextMilestone} orders · {completedOrders} /{' '}
                  {progress.nextMilestone} completed
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-amber-200/80 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-[#111827] transition-all dark:bg-[#F5B82E]"
                  style={{ width: `${Math.max(4, progress.percent)}%` }}
                />
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs font-bold text-slate-900 dark:text-amber-200">
            {progress.remaining} more order{progress.remaining === 1 ? '' : 's'} → your next
            Free Iced Tea
          </p>
          <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
            Lifetime progress never resets. You are {progress.currentInCycle} / 10 into your
            next reward.
          </p>
        </section>

        {/* Unlocked Vouchers Section */}
        {availableVouchers > 0 ? (
          <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-[11px] font-extrabold tracking-widest text-amber-700 uppercase dark:text-amber-400">
              <Gift className="h-3.5 w-3.5" />
              <span>UNLOCKED · 10-ORDER MILESTONE</span>
            </div>
            <h3 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
              Free Iced Tea
            </h3>
            <p className="mt-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
              {availableVouchers} voucher{availableVouchers === 1 ? '' : 's'} available · One
              regular iced tea
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Use once at a participating stall.
            </p>

            <Link
              href="/streak/redeem"
              className="mt-4 flex w-full items-center justify-center rounded-2xl bg-[#111827] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 dark:bg-[#F5B82E] dark:text-slate-950 dark:hover:bg-amber-400"
            >
              Redeem Free Iced Tea
            </Link>
          </section>
        ) : (
          <section className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Unlocked vouchers · 0 available
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {completedOrders >= 10
                ? `Your 10-order voucher has been redeemed. Complete ${progress.remaining} more orders to unlock another.`
                : `Complete ${progress.remaining} more completed orders to unlock your first Free Iced Tea voucher.`}
            </p>
          </section>
        )}

        {/* Upcoming Rewards & Participating Stalls */}
        <div className="grid gap-3 md:grid-cols-2">
          <section className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Upcoming rewards
              </h3>
            </div>
            <p className="mt-2 text-xs font-bold text-slate-800 dark:text-slate-200">
              {progress.nextMilestone} completed orders → Free Iced Tea
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Then another at 30, 40, 50... every 10 completed orders.
            </p>
          </section>

          <section className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <Store className="h-4 w-4 text-amber-500" />
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Participating stalls
              </h3>
            </div>
            <p className="mt-2 text-xs font-bold text-slate-800 dark:text-slate-200">
              Kantin Star · Dapur Kita
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Both accept your Free Iced Tea voucher.
            </p>
          </section>
        </div>

        {/* Redemption History */}
        <section className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Redemption history
          </h3>
          {redemptions.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              No vouchers redeemed yet. Your redeemed Free Iced Tea receipts will appear here.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {redemptions.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-stone-100 bg-stone-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/70"
                >
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {r.rewardName} · {r.stallName}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    {formatRelativeTime(r.redeemedAt)} ·{' '}
                    <span className="font-mono font-semibold">{r.referenceCode}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {r.completedOrdersAtRedemption} completed orders · Progress unchanged
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
          Pending, cancelled and refunded orders do not count toward Bite Streak.
        </p>
      </div>
    </AppShell>
  );
}
