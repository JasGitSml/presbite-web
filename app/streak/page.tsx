'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2, Eye, Gift, Sparkles, Store } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { useLoyalty } from '@/context/LoyaltyContext';
import { formatRelativeTime, getMilestoneProgress } from '@/lib/format';

export default function BiteStreakPage() {
  const { completedOrders, availableVouchers, redemptions } = useLoyalty();
  const progress = getMilestoneProgress(completedOrders);

  const firstMilestoneUnlocked = completedOrders >= 10;

  return (
    <AppShell>
      <div className="animate-fade-up space-y-6">
        <PageHeader
          title="Bite Streak"
          backHref="/home"
          backLabel="Back to home"
          rightSlot={
            <Link
              href="/streak/milestone-preview"
              className="type-caption inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-amber-300 bg-[#FBF0D9] px-3 font-medium text-amber-900 transition duration-200 hover:bg-amber-200/70 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <Eye className="h-4 w-4" />
              <span>Preview 20</span>
            </Link>
          }
        />

        {/* Main Progress Hero Card */}
        <section className="rounded-2xl border border-amber-200/80 bg-[#FBF0D9] p-6 dark:border-amber-500/30 dark:bg-amber-500/15">
          <h2 className="type-heading text-[#111827] dark:text-[#FAF8F5]">
            {completedOrders} completed orders
          </h2>
          <p className="type-caption mt-1 text-slate-700 dark:text-slate-300">
            Only completed orders count. Lifetime progress never resets.
          </p>

          {/* 10-order milestone row */}
          <div className="mt-4 space-y-4">
            <div>
              <div className="type-caption flex items-center justify-between font-medium text-[#111827] dark:text-[#FAF8F5]">
                <span>10 orders · Free Iced Tea unlocked</span>
                {firstMilestoneUnlocked && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                )}
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-amber-200/80 dark:bg-slate-800">
                <div
                  className="progress-morph h-full rounded-full bg-[#111827] dark:bg-[#F5B82E]"
                  style={{
                    width: `${Math.min(100, (completedOrders / 10) * 100)}%`,
                  }}
                />
              </div>
            </div>

            {/* Next milestone row */}
            <div>
              <div className="type-caption flex items-center justify-between font-medium text-[#111827] dark:text-[#FAF8F5]">
                <span>
                  {progress.nextMilestone} orders · {completedOrders} /{' '}
                  {progress.nextMilestone} completed
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-amber-200/80 dark:bg-slate-800">
                <div
                  className="progress-morph h-full rounded-full bg-[#111827] dark:bg-[#F5B82E]"
                  style={{ width: `${Math.max(4, progress.percent)}%` }}
                />
              </div>
            </div>
          </div>

          <p className="type-label mt-4 text-[#111827] dark:text-amber-200">
            {progress.remaining} more order{progress.remaining === 1 ? '' : 's'} → your next
            Free Iced Tea
          </p>
          <p className="type-caption mt-1 text-slate-700 dark:text-slate-300">
            Lifetime progress never resets. You are {progress.currentInCycle} / 10 into your
            next reward.
          </p>
        </section>

        {/* Unlocked Vouchers Section */}
        {availableVouchers > 0 ? (
          <section className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="type-caption flex items-center gap-2 font-medium tracking-widest text-amber-700 uppercase dark:text-[#F5B82E]">
              <Gift className="h-4 w-4" />
              <span>UNLOCKED · 10-ORDER MILESTONE</span>
            </div>
            <h3 className="type-section mt-2 text-[#111827] dark:text-[#FAF8F5]">
              Free Iced Tea
            </h3>
            <p className="type-caption mt-1 font-medium text-slate-700 dark:text-slate-300">
              {availableVouchers} voucher{availableVouchers === 1 ? '' : 's'} available · One
              regular iced tea
            </p>
            <p className="type-caption mt-0.5 text-slate-500 dark:text-slate-400">
              Use once at a participating stall.
            </p>

            <Link href="/streak/redeem" className="pb-btn-primary mt-4 w-full">
              Redeem Free Iced Tea
            </Link>
          </section>
        ) : (
          <section className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="type-label font-semibold text-[#111827] dark:text-[#FAF8F5]">
              Unlocked vouchers · 0 available
            </h3>
            <p className="type-caption mt-1 text-slate-600 dark:text-slate-400">
              {completedOrders >= 10
                ? `Your 10-order voucher has been redeemed. Complete ${progress.remaining} more orders to unlock another.`
                : `Complete ${progress.remaining} more completed orders to unlock your first Free Iced Tea voucher.`}
            </p>
          </section>
        )}

        {/* Upcoming Rewards & Participating Stalls */}
        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#F5B82E]" />
              <h3 className="type-label font-semibold text-[#111827] dark:text-[#FAF8F5]">
                Upcoming rewards
              </h3>
            </div>
            <p className="type-caption mt-2 font-medium text-slate-800 dark:text-slate-200">
              {progress.nextMilestone} completed orders → Free Iced Tea
            </p>
            <p className="type-caption mt-1 text-slate-500 dark:text-slate-400">
              Then another at 30, 40, 50... every 10 completed orders.
            </p>
          </section>

          <section className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <Store className="h-5 w-5 text-[#F5B82E]" />
              <h3 className="type-label font-semibold text-[#111827] dark:text-[#FAF8F5]">
                Participating stalls
              </h3>
            </div>
            <p className="type-caption mt-2 font-medium text-slate-800 dark:text-slate-200">
              Kantin Star · Dapur Kita
            </p>
            <p className="type-caption mt-1 text-slate-500 dark:text-slate-400">
              Both accept your Free Iced Tea voucher.
            </p>
          </section>
        </div>

        {/* Redemption History */}
        <section className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="type-label font-semibold text-[#111827] dark:text-[#FAF8F5]">
            Redemption history
          </h3>
          {redemptions.length === 0 ? (
            <p className="type-caption mt-2 text-slate-500 dark:text-slate-400">
              No vouchers redeemed yet. Your redeemed Free Iced Tea receipts will appear here.
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              {redemptions.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-stone-100 bg-stone-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/70"
                >
                  <p className="type-caption font-semibold text-[#111827] dark:text-[#FAF8F5]">
                    {r.rewardName} · {r.stallName}
                  </p>
                  <p className="type-caption mt-0.5 text-slate-600 dark:text-slate-300">
                    {formatRelativeTime(r.redeemedAt)} ·{' '}
                    <span className="font-mono font-medium">{r.referenceCode}</span>
                  </p>
                  <p className="type-caption mt-0.5 text-slate-500 dark:text-slate-400">
                    {r.completedOrdersAtRedemption} completed orders · Progress unchanged
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <p className="type-caption text-center text-slate-500 dark:text-slate-400">
          Pending, cancelled and refunded orders do not count toward Bite Streak.
        </p>
      </div>
    </AppShell>
  );
}
