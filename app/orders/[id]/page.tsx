'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChefHat,
  Flame,
  MapPin,
  PackageCheck,
  Store,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/context/AuthContext';
import { useOrders } from '@/context/OrdersContext';
import { useToast } from '@/context/ToastContext';
import { formatRupiah, getFirstName } from '@/lib/format';
import { Order, OrderStatus } from '@/types';

const STATUS_INDEX: Record<OrderStatus, number> = {
  Preparing: 0,
  Ready: 1,
  Completed: 2,
};

function OrderTrackingPage() {
  const params = useParams<{ id: string }>();
  const { user } = useAuth();
  const { getOrderById, advanceOrder, refreshOrders } = useOrders();
  const { showToast } = useToast();

  const [fetchedOrder, setFetchedOrder] = useState<Order | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [justUnlockedMilestone, setJustUnlockedMilestone] = useState<number | null>(null);

  const order = getOrderById(params.id) ?? fetchedOrder;

  useEffect(() => {
    if (!order && params.id) {
      fetch(`/api/orders/${encodeURIComponent(params.id)}`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { order?: Order } | null) => {
          if (data?.order) setFetchedOrder(data.order);
        })
        .catch(() => {});
    }
  }, [order, params.id]);

  if (!order) {
    return (
      <AppShell>
        <div className="rounded-3xl border border-stone-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            Loading order details...
          </p>
          <Link
            href="/orders"
            className="mt-4 inline-flex rounded-xl bg-[#111827] px-4 py-2 text-xs font-bold text-white dark:bg-[#F5B82E] dark:text-slate-950"
          >
            Back to My Orders
          </Link>
        </div>
      </AppShell>
    );
  }

  const stepIndex = STATUS_INDEX[order.status];
  const firstName = getFirstName(user?.fullName);

  const steps = [
    {
      key: 'Preparing',
      title: 'Preparing your order',
      subtitle: 'Your food is being prepared by the stall',
      icon: ChefHat,
    },
    {
      key: 'Ready',
      title: 'Ready to pick up',
      subtitle: 'Your next bite is waiting — Show your order ID at the stall',
      icon: PackageCheck,
    },
    {
      key: 'Completed',
      title: 'Completed',
      subtitle: `Enjoy your meal — Thanks, ${firstName}`,
      icon: CheckCircle2,
    },
  ];

  const handleAdvance = async () => {
    setIsUpdating(true);
    await new Promise((r) => setTimeout(r, 350));
    const res = await advanceOrder(order.id);
    setIsUpdating(false);

    if (res.error) {
      showToast({ title: 'Could not update order', description: res.error, variant: 'error' });
      return;
    }

    if (res.order) {
      setFetchedOrder(res.order);
      await refreshOrders();
    }

    if (res.unlockedVoucher) {
      setJustUnlockedMilestone(res.unlockedVoucher.milestone);
      showToast({
        title: `${res.unlockedVoucher.milestone}-Order Milestone Reached!`,
        description: 'You unlocked a new Free Iced Tea voucher on Bite Streak.',
      });
    } else if (res.order?.status === 'Completed') {
      showToast({
        title: 'Order completed!',
        description: 'Your Bite Streak progress increased by +1 order.',
      });
    }
  };

  return (
    <AppShell>
      <div className="animate-fade-up space-y-5">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/orders"
              aria-label="Back to orders"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-slate-700 hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Order tracking
              </h1>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {order.id}
              </p>
            </div>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              order.status === 'Completed'
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                : order.status === 'Ready'
                ? 'bg-[#FBF0D9] text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                : 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
            }`}
          >
            {order.status === 'Ready' ? 'Ready to pick up' : order.status}
          </span>
        </header>

        {/* Hero Status Banner */}
        <div
          className={`rounded-3xl p-5 shadow-sm ${
            order.status === 'Completed'
              ? 'bg-emerald-600 text-white'
              : order.status === 'Ready'
              ? 'bg-[#F5B82E] text-slate-950'
              : 'bg-[#FBF0D9] text-slate-950 dark:bg-amber-500/15 dark:text-white'
          }`}
        >
          <p className="text-[11px] font-extrabold tracking-widest uppercase opacity-80">
            {order.status === 'Completed'
              ? 'ORDER COMPLETED'
              : order.status === 'Ready'
              ? 'READY FOR PICKUP'
              : 'IN THE KITCHEN'}
          </p>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight">
            {steps[stepIndex].title}
          </h2>
          <p className="mt-1 text-xs font-medium opacity-90">
            {steps[stepIndex].subtitle}
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-black/10 px-3 py-1.5 text-xs font-bold dark:bg-white/10">
            <span>Order ID: {order.id}</span>
          </div>
        </div>

        {/* Newly Unlocked Voucher Celebration */}
        {justUnlockedMilestone && (
          <Link
            href="/streak"
            className="flex items-center justify-between rounded-2xl border border-amber-300 bg-[#FBF0D9] p-4 text-slate-900 shadow-xs dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200"
          >
            <div className="flex items-center gap-3">
              <Flame className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="text-xs font-extrabold uppercase">
                  {justUnlockedMilestone}-Order Milestone Unlocked!
                </p>
                <p className="text-xs">
                  New Free Iced Tea voucher added to your Bite Streak.
                </p>
              </div>
            </div>
            <span className="text-xs font-bold">Redeem →</span>
          </Link>
        )}

        {/* Step-by-Step Progress */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-xs font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Live progress
          </h3>
          <div className="mt-4 space-y-5">
            {steps.map((s, idx) => {
              const Icon = s.icon;
              const done = idx <= stepIndex;
              const current = idx === stepIndex;
              return (
                <div key={s.key} className="flex items-start gap-3.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition ${
                      done
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-stone-200 bg-stone-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800'
                    }`}
                  >
                    {idx < stepIndex ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p
                      className={`text-sm font-bold ${
                        done
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {s.title}
                      {current && order.status !== 'Completed' && (
                        <span className="ml-2 inline-block h-2 w-2 animate-pulse rounded-full bg-amber-500" />
                      )}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {s.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Stall & Order Items */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start gap-3 border-b border-stone-100 pb-3.5 dark:border-slate-800">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E4ECE9] text-slate-800 dark:bg-slate-800 dark:text-amber-400">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                {order.stallName}
              </p>
              <p className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <MapPin className="h-3.5 w-3.5" />
                {order.pickupLocation}
              </p>
            </div>
          </div>

          <div className="mt-3.5 space-y-2 text-xs">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between gap-2">
                <div>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {item.quantity}x {item.name}
                  </span>
                  {item.notes && (
                    <p className="text-[11px] italic text-slate-500 dark:text-slate-400">
                      &ldquo;{item.notes}&rdquo;
                    </p>
                  )}
                </div>
                <span className="font-bold text-slate-900 dark:text-white">
                  {formatRupiah(item.price * item.quantity)}
                </span>
              </div>
            ))}
            <div className="flex justify-between border-t border-stone-100 pt-2.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <span>Payment ({order.paymentMethod})</span>
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                {formatRupiah(order.total)}
              </span>
            </div>
          </div>
        </section>

        {/* Interactive Progression CTA */}
        {order.status !== 'Completed' ? (
          <button
            type="button"
            disabled={isUpdating}
            onClick={handleAdvance}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#111827] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-slate-800 disabled:opacity-60 dark:bg-[#F5B82E] dark:text-slate-950 dark:hover:bg-amber-400"
          >
            {isUpdating && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            )}
            <span>
              {order.status === 'Preparing'
                ? 'Advance Order Status → Ready to pick up'
                : "I've picked up my order"}
            </span>
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/streak"
              className="flex items-center justify-center rounded-2xl border border-stone-200 bg-white px-4 py-3 text-xs font-bold text-slate-900 hover:bg-stone-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              View Bite Streak
            </Link>
            <Link
              href="/home"
              className="flex items-center justify-center rounded-2xl bg-[#111827] px-4 py-3 text-xs font-bold text-white hover:bg-slate-800 dark:bg-[#F5B82E] dark:text-slate-950"
            >
              Back to Home
            </Link>
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default function OrderTrackingPageWithSuspense() {
  return (
    <Suspense
      fallback={
        <div className="rounded-3xl border border-stone-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            Loading order details...
          </p>
        </div>
      }
    >
      <OrderTrackingPage />
    </Suspense>
  );
}
