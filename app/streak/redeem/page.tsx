'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, ShieldCheck, Store } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useLoyalty } from '@/context/LoyaltyContext';
import { useToast } from '@/context/ToastContext';
import { SEED_STALLS } from '@/data/seed';
import { getMilestoneProgress } from '@/lib/format';
import { RedemptionRecord, Stall } from '@/types';

type RedeemStep = 'choose-stall' | 'confirm-reward' | 'show-code' | 'confirmed';

export default function RedeemVoucherPage() {
  const { completedOrders, availableVouchers, vouchers, redemptions, redeemVoucher } =
    useLoyalty();
  const { showToast } = useToast();

  const [step, setStep] = useState<RedeemStep>('choose-stall');
  const [selectedStall, setSelectedStall] = useState<Stall | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [confirmedRecord, setConfirmedRecord] = useState<RedemptionRecord | null>(null);

  const activeVoucher = useMemo(
    () => vouchers.find((v) => v.status === 'available'),
    [vouchers]
  );
  const milestone = activeVoucher?.milestone ?? 10;

  const generatedCode = useMemo(() => {
    if (!selectedStall) return '';
    const stallRedemptions = redemptions.filter((r) => r.stallId === selectedStall.id).length;
    const seq = String(stallRedemptions + 1).padStart(4, '0');
    return `BS${milestone}-${selectedStall.codePrefix}-${seq}`;
  }, [selectedStall, redemptions, milestone]);

  const progress = getMilestoneProgress(completedOrders);

  // If no vouchers available and not on confirmed view
  if (availableVouchers <= 0 && step !== 'confirmed') {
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
              Redeem reward
            </h1>
          </header>

          <div className="rounded-3xl border border-stone-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              No vouchers available right now
            </h2>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Complete {progress.remaining} more completed orders to unlock your next Free Iced
              Tea voucher.
            </p>
            <Link
              href="/streak"
              className="mt-5 inline-flex rounded-2xl bg-[#111827] px-5 py-3 text-xs font-bold text-white dark:bg-[#F5B82E] dark:text-slate-950"
            >
              Back to Bite Streak
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const handleSimulateVerification = async () => {
    if (!selectedStall) return;
    setIsVerifying(true);
    await new Promise((r) => setTimeout(r, 500));
    const res = await redeemVoucher(selectedStall.id, generatedCode);
    setIsVerifying(false);

    if (res.error || !res.record) {
      showToast({
        title: 'Verification failed',
        description: res.error ?? 'Could not verify voucher.',
        variant: 'error',
      });
      return;
    }

    setConfirmedRecord(res.record);
    setStep('confirmed');
  };

  // STEP 4: Confirmed Receipt
  if (step === 'confirmed' && confirmedRecord) {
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
              Reward redeemed
            </h1>
          </header>

          <div className="rounded-3xl bg-[#F5B82E] p-5 text-slate-950 shadow-sm">
            <p className="text-[11px] font-extrabold tracking-widest uppercase text-slate-900/80">
              REDEMPTION CONFIRMED
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight">
              Enjoy your iced tea!
            </h2>
            <p className="mt-1 text-xs font-bold text-slate-900/90">
              1 Free Iced Tea · {confirmedRecord.stallName}
            </p>
            <p className="mt-0.5 text-xs text-slate-900/80">
              Your {milestone}-order voucher is now used.
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Redemption receipt
              </h3>
            </div>
            <div className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              <p>
                Reward · <strong className="text-slate-900 dark:text-white">{confirmedRecord.rewardName}</strong>
              </p>
              <p>
                Stall · <strong className="text-slate-900 dark:text-white">{confirmedRecord.stallName}</strong>
              </p>
              <p>
                Reference ·{' '}
                <strong className="font-mono text-slate-900 dark:text-white">
                  {confirmedRecord.referenceCode}
                </strong>
              </p>
              <p>
                Status · <strong className="text-emerald-600 dark:text-emerald-400">Redeemed just now</strong>
              </p>
            </div>
          </div>

          <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
            <p className="font-extrabold text-slate-900 dark:text-white">
              Completed orders · Still {completedOrders}
            </p>
            <p className="font-semibold">Available vouchers · {availableVouchers}</p>
            <p className="font-semibold">
              Next reward · {progress.nextMilestone} completed orders
            </p>
            <p className="pt-2 text-slate-500 dark:text-slate-400">
              {progress.remaining} more completed orders unlock your next Free Iced Tea. Your
              progress never resets.
            </p>
          </div>

          <Link
            href="/streak"
            className="flex w-full items-center justify-center rounded-2xl bg-[#111827] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-slate-800 dark:bg-[#F5B82E] dark:text-slate-950"
          >
            Back to Bite Streak
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="animate-fade-up space-y-5">
        <header className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (step === 'show-code') setStep('confirm-reward');
              else if (step === 'confirm-reward') setStep('choose-stall');
              else window.history.back();
            }}
            aria-label="Go back"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-slate-700 hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            {step === 'choose-stall'
              ? 'Choose a stall'
              : step === 'confirm-reward'
              ? 'Confirm reward'
              : 'Your reward code'}
          </h1>
        </header>

        {/* Step indicator + Voucher header */}
        <div>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
            {step === 'choose-stall'
              ? '1 / 3 · Choose a stall'
              : step === 'confirm-reward'
              ? '2 / 3 · Confirm your reward'
              : '3 / 3 · Show your code'}
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            Free Iced Tea
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Unlocked at {milestone} completed orders · {availableVouchers} available
          </p>
        </div>

        {/* STEP 1/3: Choose a stall */}
        {step === 'choose-stall' && (
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Where would you like to redeem?
            </h3>

            <div className="space-y-3">
              {SEED_STALLS.map((stall) => (
                <button
                  key={stall.id}
                  type="button"
                  onClick={() => {
                    setSelectedStall(stall);
                    setStep('confirm-reward');
                  }}
                  className="flex w-full items-center justify-between rounded-2xl border border-stone-200 bg-white p-4 text-left shadow-xs transition hover:border-amber-400 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <p className="text-base font-extrabold text-slate-900 dark:text-white">
                      {stall.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Free Iced Tea · Participating stall
                    </p>
                    <p className="mt-2 text-xs font-bold text-slate-900 dark:text-amber-400">
                      Choose stall →
                    </p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E4ECE9] text-slate-700 dark:bg-slate-800 dark:text-amber-400">
                    <Store className="h-5 w-5" />
                  </div>
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-stone-200 bg-stone-100/70 p-4 text-xs dark:border-slate-800 dark:bg-slate-900">
              <p className="font-extrabold text-slate-900 dark:text-white">
                One regular iced tea. On us.
              </p>
              <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-400">
                Choose one participating stall. Confirm before generating your one-time
                redemption code. Your {completedOrders} completed orders stay unchanged.
              </p>
            </div>
          </div>
        )}

        {/* STEP 2/3: Confirm reward */}
        {step === 'confirm-reward' && selectedStall && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-[11px] font-extrabold tracking-widest text-slate-500 uppercase dark:text-slate-400">
                PARTICIPATING STALL
              </p>
              <h3 className="mt-1.5 text-lg font-extrabold text-slate-900 dark:text-white">
                {selectedStall.name}
              </h3>
              <div className="mt-2.5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                <p>
                  <strong className="text-slate-900 dark:text-white">Reward · 1 Free Iced Tea</strong>
                </p>
                <p>Milestone · {milestone} completed orders</p>
                <p>Payment · Free</p>
              </div>
            </div>

            <div className="space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                Ready for a refreshing reward?
              </p>
              <p>
                Generate a code when you are at the stall. The voucher is used only after the
                stall confirms redemption.
              </p>
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                Completed orders: {completedOrders} · Next milestone: {progress.nextMilestone}
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => setStep('show-code')}
                className="w-full rounded-2xl bg-[#111827] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-slate-800 dark:bg-[#F5B82E] dark:text-slate-950"
              >
                Confirm &amp; generate code
              </button>
              <button
                type="button"
                onClick={() => setStep('choose-stall')}
                className="w-full rounded-2xl py-2.5 text-xs font-bold text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              >
                Choose a different stall
              </button>
            </div>
          </div>
        )}

        {/* STEP 3/3: Show your code */}
        {step === 'show-code' && selectedStall && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-[11px] font-extrabold tracking-widest text-slate-500 uppercase dark:text-slate-400">
                PARTICIPATING STALL
              </p>
              <h3 className="mt-1.5 text-lg font-extrabold text-slate-900 dark:text-white">
                {selectedStall.name}
              </h3>
              <div className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                <p>
                  <strong className="text-slate-900 dark:text-white">Reward · 1 Free Iced Tea</strong>
                </p>
                <p>Milestone · {milestone} completed orders</p>
                <p>Payment · Free</p>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-[#FBF0D9] p-5 dark:border-amber-500/30 dark:bg-amber-500/15">
              <p className="text-[11px] font-extrabold tracking-widest text-amber-800 uppercase dark:text-amber-300">
                ONE-TIME CODE · SHOW AT COUNTER
              </p>
              <p className="mt-2 font-mono text-2xl font-extrabold tracking-wider text-slate-900 dark:text-white">
                {generatedCode}
              </p>
              <p className="mt-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                Show this code to {selectedStall.name} staff.
              </p>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                Voucher remains unconsumed until staff confirms.
              </p>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 font-extrabold text-slate-900 dark:text-white">
                <ShieldCheck className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <span>Waiting for stall verification</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                Your voucher remains available until staff confirms it. Do not share your code.
              </p>
            </div>

            <button
              type="button"
              disabled={isVerifying}
              onClick={handleSimulateVerification}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#111827] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-slate-800 disabled:opacity-70 dark:bg-[#F5B82E] dark:text-slate-950"
            >
              {isVerifying && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              )}
              <span>
                {isVerifying ? 'Verifying with stall...' : 'Simulate Stall Verification'}
              </span>
            </button>
          </div>
        )}
      </div>
    </AppShell>
  );
}
