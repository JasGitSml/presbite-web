'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, ShieldCheck, Store } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { useLoyalty } from '@/context/LoyaltyContext';
import { useStalls } from '@/context/StallsContext';
import { useToast } from '@/context/ToastContext';
import { getMilestoneProgress } from '@/lib/format';
import { RedemptionRecord, Stall } from '@/types';

type RedeemStep = 'choose-stall' | 'confirm-reward' | 'show-code' | 'confirmed';

export default function RedeemVoucherPage() {
  const { completedOrders, availableVouchers, vouchers, redemptions, redeemVoucher } =
    useLoyalty();
  const {
    stalls,
    isLoading: isLoadingStalls,
    error: stallsError,
    refreshStalls,
  } = useStalls();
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
        <div className="animate-fade-up space-y-6">
          <PageHeader
            title="Redeem reward"
            backHref="/streak"
            backLabel="Back to Bite Streak"
          />

          <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <h2 className="type-section text-[#111827] dark:text-[#FAF8F5]">
              No vouchers available right now
            </h2>
            <p className="type-caption mt-1.5 text-slate-500 dark:text-slate-400">
              Complete {progress.remaining} more completed orders to unlock your next Free Iced
              Tea voucher.
            </p>
            <Link href="/streak" className="pb-btn-primary mt-6">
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
        <div className="animate-fade-up space-y-6">
          <PageHeader
            title="Reward redeemed"
            backHref="/streak"
            backLabel="Back to Bite Streak"
          />

          <div className="rounded-2xl bg-[#F5B82E] p-6 text-[#111827]">
            <p className="type-caption font-medium tracking-widest uppercase text-[#111827]/80">
              REDEMPTION CONFIRMED
            </p>
            <h2 className="type-heading mt-2 text-[#111827]">
              Enjoy your iced tea!
            </h2>
            <p className="type-label mt-1 text-[#111827]/90">
              1 Free Iced Tea · {confirmedRecord.stallName}
            </p>
            <p className="type-caption mt-0.5 text-[#111827]/80">
              Your {milestone}-order voucher is now used.
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="type-label font-semibold text-[#111827] dark:text-[#FAF8F5]">
                Redemption receipt
              </h3>
            </div>
            <div className="type-caption mt-3 space-y-1.5 text-slate-600 dark:text-slate-300">
              <p>
                Reward · <strong className="font-medium text-[#111827] dark:text-[#FAF8F5]">{confirmedRecord.rewardName}</strong>
              </p>
              <p>
                Stall · <strong className="font-medium text-[#111827] dark:text-[#FAF8F5]">{confirmedRecord.stallName}</strong>
              </p>
              <p>
                Reference ·{' '}
                <strong className="font-mono font-medium text-[#111827] dark:text-[#FAF8F5]">
                  {confirmedRecord.referenceCode}
                </strong>
              </p>
              <p>
                Status · <strong className="font-medium text-emerald-600 dark:text-emerald-400">Redeemed just now</strong>
              </p>
            </div>
          </div>

          <div className="type-caption space-y-1 text-slate-600 dark:text-slate-300">
            <p className="type-label text-[#111827] dark:text-[#FAF8F5]">
              Completed orders · Still {completedOrders}
            </p>
            <p className="font-medium">Available vouchers · {availableVouchers}</p>
            <p className="font-medium">
              Next reward · {progress.nextMilestone} completed orders
            </p>
            <p className="pt-2 text-slate-500 dark:text-slate-400">
              {progress.remaining} more completed orders unlock your next Free Iced Tea. Your
              progress never resets.
            </p>
          </div>

          <Link href="/streak" className="pb-btn-primary w-full">
            Back to Bite Streak
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="animate-fade-up space-y-6">
        <PageHeader
          title={
            step === 'choose-stall'
              ? 'Choose a stall'
              : step === 'confirm-reward'
              ? 'Confirm reward'
              : 'Your reward code'
          }
          onBack={() => {
            if (step === 'show-code') setStep('confirm-reward');
            else if (step === 'confirm-reward') setStep('choose-stall');
            else window.history.back();
          }}
        />

        {/* Step indicator + Voucher header */}
        <div>
          <p className="type-caption font-medium text-slate-500 dark:text-slate-400">
            {step === 'choose-stall'
              ? '1 / 3 · Choose a stall'
              : step === 'confirm-reward'
              ? '2 / 3 · Confirm your reward'
              : '3 / 3 · Show your code'}
          </p>
          <h2 className="type-heading mt-1 text-[#111827] dark:text-[#FAF8F5]">
            Free Iced Tea
          </h2>
          <p className="type-caption mt-0.5 text-slate-500 dark:text-slate-400">
            Unlocked at {milestone} completed orders · {availableVouchers} available
          </p>
        </div>

        {/* STEP 1/3: Choose a stall */}
        {step === 'choose-stall' && (
          <div className="space-y-4">
            <h3 className="type-label font-semibold text-[#111827] dark:text-[#FAF8F5]">
              Where would you like to redeem?
            </h3>

            <div className="space-y-4">
              {isLoadingStalls ? (
                <p className="rounded-2xl border border-stone-200 bg-white p-4 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                  Loading participating stalls...
                </p>
              ) : stallsError && stalls.length === 0 ? (
                <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                  <p>{stallsError}</p>
                  <button type="button" onClick={() => void refreshStalls()} className="pb-btn-outline mt-3">
                    Try again
                  </button>
                </div>
              ) : stalls.length === 0 ? (
                <p className="rounded-2xl border border-stone-200 bg-white p-4 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                  No participating stalls are available right now.
                </p>
              ) : stalls.map((stall) => (
                <button
                  key={stall.id}
                  type="button"
                  onClick={() => {
                    setSelectedStall(stall);
                    setStep('confirm-reward');
                  }}
                  className="pb-card flex w-full items-center justify-between border border-stone-200 bg-white p-4 text-left hover:border-[#F5B82E] dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <p className="type-section text-[#111827] dark:text-[#FAF8F5]">
                      {stall.name}
                    </p>
                    <p className="type-caption mt-0.5 text-slate-500 dark:text-slate-400">
                      Free Iced Tea · Participating stall
                    </p>
                    <p className="type-caption mt-2 font-medium text-[#111827] dark:text-[#F5B82E]">
                      Choose stall →
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E4ECE9] text-[#111827] dark:bg-slate-800 dark:text-[#F5B82E]">
                    <Store className="h-6 w-6" />
                  </div>
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-stone-200 bg-stone-100/70 p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="type-label text-[#111827] dark:text-[#FAF8F5]">
                One regular iced tea. On us.
              </p>
              <p className="type-caption mt-1 text-slate-600 dark:text-slate-400">
                Choose one participating stall. Confirm before generating your one-time
                redemption code. Your {completedOrders} completed orders stay unchanged.
              </p>
            </div>
          </div>
        )}

        {/* STEP 2/3: Confirm reward */}
        {step === 'confirm-reward' && selectedStall && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <p className="type-caption font-medium tracking-widest text-slate-500 uppercase dark:text-slate-400">
                PARTICIPATING STALL
              </p>
              <h3 className="type-section mt-1.5 text-[#111827] dark:text-[#FAF8F5]">
                {selectedStall.name}
              </h3>
              <div className="type-caption mt-3 space-y-1 text-slate-600 dark:text-slate-300">
                <p>
                  <strong className="font-medium text-[#111827] dark:text-[#FAF8F5]">Reward · 1 Free Iced Tea</strong>
                </p>
                <p>Milestone · {milestone} completed orders</p>
                <p>Payment · Free</p>
              </div>
            </div>

            <div className="type-caption space-y-2 text-slate-600 dark:text-slate-300">
              <p className="type-label text-[#111827] dark:text-[#FAF8F5]">
                Ready for a refreshing reward?
              </p>
              <p>
                Generate a code when you are at the stall. The voucher is used only after the
                stall confirms redemption.
              </p>
              <p className="font-medium text-slate-800 dark:text-slate-200">
                Completed orders: {completedOrders} · Next milestone: {progress.nextMilestone}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => setStep('show-code')}
                className="pb-btn-primary w-full"
              >
                Confirm &amp; generate code
              </button>
              <button
                type="button"
                onClick={() => setStep('choose-stall')}
                className="pb-btn-outline w-full"
              >
                Choose a different stall
              </button>
            </div>
          </div>
        )}

        {/* STEP 3/3: Show your code */}
        {step === 'show-code' && selectedStall && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <p className="type-caption font-medium tracking-widest text-slate-500 uppercase dark:text-slate-400">
                PARTICIPATING STALL
              </p>
              <h3 className="type-section mt-1.5 text-[#111827] dark:text-[#FAF8F5]">
                {selectedStall.name}
              </h3>
              <div className="type-caption mt-2 space-y-1 text-slate-600 dark:text-slate-300">
                <p>
                  <strong className="font-medium text-[#111827] dark:text-[#FAF8F5]">Reward · 1 Free Iced Tea</strong>
                </p>
                <p>Milestone · {milestone} completed orders</p>
                <p>Payment · Free</p>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-[#FBF0D9] p-6 dark:border-amber-500/30 dark:bg-amber-500/15">
              <p className="type-caption font-medium tracking-widest text-amber-800 uppercase dark:text-amber-300">
                ONE-TIME CODE · SHOW AT COUNTER
              </p>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-wider text-[#111827] dark:text-[#FAF8F5]">
                {generatedCode}
              </p>
              <p className="type-caption mt-2 font-medium text-slate-800 dark:text-slate-200">
                Show this code to {selectedStall.name} staff.
              </p>
              <p className="type-caption mt-1 text-slate-600 dark:text-slate-400">
                Voucher remains unconsumed until staff confirms.
              </p>
            </div>

            <div className="type-caption space-y-1.5">
              <div className="flex items-center gap-2 font-medium text-[#111827] dark:text-[#FAF8F5]">
                <ShieldCheck className="h-5 w-5 text-amber-600 dark:text-[#F5B82E]" />
                <span>Waiting for stall verification</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                Your voucher remains available until staff confirms it. Do not share your code.
              </p>
            </div>

            <button
              type="button"
              disabled={isVerifying}
              data-loading={isVerifying ? 'true' : undefined}
              onClick={handleSimulateVerification}
              className="pb-btn-primary w-full"
            >
              {isVerifying && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              )}
              <span>
                {isVerifying ? 'Please wait...' : 'Simulate Stall Verification'}
              </span>
            </button>
          </div>
        )}
      </div>
    </AppShell>
  );
}
