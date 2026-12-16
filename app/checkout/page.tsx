'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Banknote,
  MapPin,
  QrCode,
  Smartphone,
  Store,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useOrders } from '@/context/OrdersContext';
import { useStalls } from '@/context/StallsContext';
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
  const { stalls, isLoading: isLoadingStalls, error: stallError } = useStalls();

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

  const stall = stalls.find((s) => s.id === stallId);

  const handlePlaceOrder = async () => {
    if (!stallId || items.length === 0) return;
    if (!stall || !stall.isOpen) {
      setPaymentError(
        stall
          ? 'This stall is closed right now. Please try again when it reopens.'
          : stallError ?? 'Could not verify this stall. Refresh the page and try again.'
      );
      return;
    }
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
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <h1 className="type-section text-[#111827] dark:text-[#FAF8F5]">
            Nothing to check out yet
          </h1>
          <p className="type-caption mt-1 text-slate-500 dark:text-slate-400">
            Add items to your cart before proceeding to checkout.
          </p>
          <Link href="/home" className="pb-btn-primary mt-6">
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
        <div className="animate-fade-up space-y-6 pt-2">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-500/30 dark:bg-rose-500/10">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="type-heading mt-4 text-[#111827] dark:text-[#FAF8F5]">
              Payment didn&apos;t go through
            </h1>
            <p className="type-label mt-2 text-slate-600 dark:text-slate-300">
              {paymentError}
            </p>
            <p className="type-caption mt-3 text-slate-500 dark:text-slate-400">
              Tip: Turn off &ldquo;Simulate Payment Failure&rdquo; below to complete the order.
            </p>
          </div>

          {/* Toggle accessible right on error screen too */}
          <label className="type-caption flex min-h-[48px] cursor-pointer items-center justify-between rounded-2xl border border-stone-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Simulate Payment Failure (Demo)
            </span>
            <input
              type="checkbox"
              checked={simulateFailure}
              onChange={(e) => setSimulateFailure(e.target.checked)}
              className="h-5 w-5 accent-rose-600"
            />
          </label>

          <div className="space-y-3">
            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={isPlacing || isLoadingStalls || !stall?.isOpen}
              data-loading={isPlacing ? 'true' : undefined}
              className="pb-btn-primary w-full"
            >
              {isPlacing ? 'Please wait...' : 'Try again'}
            </button>
            <button
              type="button"
              onClick={() => setPaymentError(null)}
              className="pb-btn-outline w-full"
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
      <div className="animate-fade-up space-y-6">
        <PageHeader title="Checkout" backHref="/cart" backLabel="Back to cart" />

        {/* Pickup Method */}
        <section className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="type-caption font-medium tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Delivery / Pickup
          </p>
          <div className="mt-3 flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E4ECE9] text-[#111827] dark:bg-slate-800 dark:text-[#F5B82E]">
              <Store className="h-6 w-6" />
            </div>
            <div>
              <p className="type-label font-semibold text-[#111827] dark:text-[#FAF8F5]">
                Pickup at stall: {stallName}
              </p>
              {stall && (
                <p className="type-caption mt-0.5 inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <MapPin className="h-4 w-4" />
                  {stall.location}
                </p>
              )}
              <p className="type-caption mt-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                No delivery fee. Just a short walk
              </p>
            </div>
          </div>
          {isLoadingStalls ? (
            <p className="type-caption mt-3 text-slate-500 dark:text-slate-400">
              Checking stall availability...
            </p>
          ) : !stall?.isOpen ? (
            <p role="alert" className="type-caption mt-3 text-rose-700 dark:text-rose-300">
              {stall ? 'This stall is currently closed.' : stallError ?? 'This stall is unavailable.'}
            </p>
          ) : null}
        </section>

        {/* Payment Method Selector */}
        <section className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="type-caption font-medium tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Payment method
          </p>
          <div className="mt-3 space-y-3">
            {PAYMENT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const selected = paymentMethod === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaymentMethod(opt.id)}
                  className={`flex min-h-[60px] w-full items-center justify-between rounded-2xl border p-4 text-left transition duration-200 ${
                    selected
                      ? 'border-[#111827] bg-[#FBF0D9]/70 dark:border-[#F5B82E] dark:bg-amber-500/15'
                      : 'border-stone-200 bg-stone-50/70 hover:bg-stone-100/70 dark:border-slate-800 dark:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#111827] dark:bg-slate-800 dark:text-[#F5B82E]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="type-label text-[#111827] dark:text-[#FAF8F5]">
                        {opt.label}
                      </p>
                      <p className="type-caption text-slate-500 dark:text-slate-400">
                        {opt.subtitle}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      selected
                        ? 'border-[#111827] bg-[#111827] dark:border-[#F5B82E] dark:bg-[#F5B82E]'
                        : 'border-stone-300 dark:border-slate-600'
                    }`}
                  >
                    {selected && (
                      <span className="h-2 w-2 rounded-full bg-white dark:bg-[#111827]" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Order Summary */}
        <section className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="type-section text-[#111827] dark:text-[#FAF8F5]">
            Order summary
          </p>
          <div className="type-caption mt-3 space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex justify-between text-slate-600 dark:text-slate-300"
              >
                <span>
                  {item.quantity}x {item.name}
                </span>
                <span className="font-medium">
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
            <div className="type-label flex justify-between border-t border-stone-100 pt-3 font-semibold text-[#111827] dark:border-slate-800 dark:text-[#FAF8F5]">
              <span>Total</span>
              <span>{formatRupiah(total)}</span>
            </div>
          </div>
        </section>

        {/* Subtle Demo Bar for Payment Failure Simulation */}
        <label className="type-caption flex min-h-[48px] cursor-pointer items-center justify-between rounded-2xl border border-dashed border-stone-300 bg-stone-100/70 px-4 py-3 dark:border-slate-700 dark:bg-slate-900/60">
          <span className="font-medium text-slate-600 dark:text-slate-400">
            Demo toggle: Simulate Payment Failure
          </span>
          <input
            type="checkbox"
            checked={simulateFailure}
            onChange={(e) => setSimulateFailure(e.target.checked)}
            className="h-5 w-5 accent-rose-600"
          />
        </label>

        <button
          type="button"
          onClick={handlePlaceOrder}
          disabled={isPlacing || isLoadingStalls || !stall?.isOpen}
          data-loading={isPlacing ? 'true' : undefined}
          className="pb-btn-primary w-full"
        >
          {isPlacing && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          )}
          <span>
            {isPlacing ? 'Please wait...' : `Place order · ${formatRupiah(total)}`}
          </span>
        </button>
      </div>
    </AppShell>
  );
}
