'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  Banknote,
  MapPin,
  QrCode,
  Smartphone,
  Store,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useOrders } from '@/context/OrdersContext';
import { SEED_STALLS } from '@/data/seed';
import { formatRupiah } from '@/lib/format';
import { PaymentMethod } from '@/types';

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'QRIS', label: 'QRIS', subtitle: 'Instant scan with any Indonesian e-wallet or bank', icon: QrCode },
  { id: 'E-Wallet', label: 'E-Wallet', subtitle: 'GoPay, OVO, DANA, or ShopeePay', icon: Smartphone },
  { id: 'Cash at Pickup', label: 'Cash at Pickup', subtitle: 'Pay directly at the stall counter', icon: Banknote },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, stallId, stallName, subtotal, serviceFee, total, clearCart } = useCart();
  const { placeOrder } = useOrders();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    user?.defaultPayment ?? 'QRIS'
  );
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [isPlacing, setIsPlacing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.defaultPayment) {
      setPaymentMethod(user.defaultPayment);
    }
  }, [user?.defaultPayment]);

  const stall = SEED_STALLS.find((s) => s.id === stallId);

  const handlePlaceOrder = async () => {
    if (!stallId || items.length === 0) return;
    setPaymentError(null);
    setIsPlacing(true);
    await new Promise((r) => setTimeout(r, 700));

    const result = await placeOrder({
      stallId,
      paymentMethod,
      items,
      simulateFailure,
    });

    setIsPlacing(false);

    if (result.error || !result.order) {
      setPaymentError(
        result.error ?? "Payment didn't go through. Please try again or switch payment method."
      );
      return;
    }

    clearCart();
    router.push(`/orders/${result.order.id}`);
  };

  if (items.length === 0) {
    return (
      <AppShell>
        <div className="rounded-3xl border border-stone-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Nothing to check out yet
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Add items to your cart before proceeding to checkout.
          </p>
          <Link
            href="/home"
            className="mt-5 inline-flex rounded-2xl bg-[#111827] px-5 py-3 text-xs font-bold text-white dark:bg-[#F5B82E] dark:text-slate-950"
          >
            Explore food
          </Link>
        </div>
      </AppShell>
    );
  }

  // Error view for failed payment
  if (paymentError) {
    return (
      <AppShell>
        <div className="animate-fade-up space-y-5 pt-4">
          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-500/30 dark:bg-rose-500/10">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
              Payment didn&apos;t go through
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {paymentError}
            </p>
            <p className="mt-3 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Tip: Turn off &ldquo;Simulate Payment Failure&rdquo; below to complete the order.
            </p>
          </div>

          {/* Toggle accessible right on error screen too */}
          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-stone-200 bg-white px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-900">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Simulate Payment Failure (Demo)
            </span>
            <input
              type="checkbox"
              checked={simulateFailure}
              onChange={(e) => setSimulateFailure(e.target.checked)}
              className="h-4 w-4 accent-rose-600"
            />
          </label>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={isPlacing}
              className="w-full rounded-2xl bg-[#111827] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-[#F5B82E] dark:text-slate-950"
            >
              {isPlacing ? 'Placing your order...' : 'Try again'}
            </button>
            <button
              type="button"
              onClick={() => setPaymentError(null)}
              className="w-full rounded-2xl border border-stone-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-800 transition hover:bg-stone-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              Change payment method
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="animate-fade-up space-y-5">
        <header className="flex items-center gap-3">
          <Link
            href="/cart"
            aria-label="Back to cart"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-slate-700 hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Checkout
          </h1>
        </header>

        {/* Pickup Method */}
        <section className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[11px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Delivery / Pickup
          </p>
          <div className="mt-2.5 flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E4ECE9] text-slate-800 dark:bg-slate-800 dark:text-amber-400">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                Pickup at stall: {stallName}
              </p>
              {stall && (
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <MapPin className="h-3.5 w-3.5" />
                  {stall.location}
                </p>
              )}
              <p className="mt-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                No delivery fee. Just a short walk
              </p>
            </div>
          </div>
        </section>

        {/* Payment Method Selector */}
        <section className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[11px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Payment method
          </p>
          <div className="mt-3 space-y-2.5">
            {PAYMENT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const selected = paymentMethod === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaymentMethod(opt.id)}
                  className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition ${
                    selected
                      ? 'border-[#111827] bg-[#FBF0D9]/70 dark:border-[#F5B82E] dark:bg-amber-500/15'
                      : 'border-stone-200 bg-stone-50/70 hover:bg-stone-100/70 dark:border-slate-800 dark:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-800 shadow-2xs dark:bg-slate-800 dark:text-amber-400">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {opt.label}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {opt.subtitle}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                      selected
                        ? 'border-[#111827] bg-[#111827] dark:border-[#F5B82E] dark:bg-[#F5B82E]'
                        : 'border-stone-300 dark:border-slate-600'
                    }`}
                  >
                    {selected && (
                      <span className="h-2 w-2 rounded-full bg-white dark:bg-slate-950" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Order Summary */}
        <section className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-extrabold text-slate-900 dark:text-white">
            Order summary
          </p>
          <div className="mt-3 space-y-2 text-xs">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex justify-between text-slate-600 dark:text-slate-300"
              >
                <span>
                  {item.quantity}x {item.name}
                </span>
                <span className="font-semibold">
                  {formatRupiah(item.price * item.quantity)}
                </span>
              </div>
            ))}
            <div className="border-t border-stone-100 pt-2 dark:border-slate-800" />
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Subtotal</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Service Fee</span>
              <span className="text-emerald-600 dark:text-emerald-400">
                {formatRupiah(serviceFee)}
              </span>
            </div>
            <div className="flex justify-between border-t border-stone-100 pt-2 text-sm font-extrabold text-slate-900 dark:border-slate-800 dark:text-white">
              <span>Total</span>
              <span>{formatRupiah(total)}</span>
            </div>
          </div>
        </section>

        {/* Subtle Demo Bar for Payment Failure Simulation */}
        <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-dashed border-stone-300 bg-stone-100/70 px-4 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-900/60">
          <span className="font-medium text-slate-600 dark:text-slate-400">
            Demo toggle: Simulate Payment Failure
          </span>
          <input
            type="checkbox"
            checked={simulateFailure}
            onChange={(e) => setSimulateFailure(e.target.checked)}
            className="h-4 w-4 accent-rose-600"
          />
        </label>

        <button
          type="button"
          onClick={handlePlaceOrder}
          disabled={isPlacing}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#111827] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-slate-800 disabled:opacity-70 dark:bg-[#F5B82E] dark:text-slate-950 dark:hover:bg-amber-400"
        >
          {isPlacing && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          )}
          <span>
            {isPlacing ? 'Placing your order...' : `Place order · ${formatRupiah(total)}`}
          </span>
        </button>
      </div>
    </AppShell>
  );
}
