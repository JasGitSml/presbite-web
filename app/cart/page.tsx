'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Minus, Plus, ShoppingBag, Store, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useCart } from '@/context/CartContext';
import { formatRupiah } from '@/lib/format';
import { CartItem } from '@/types';

export default function CartPage() {
  const { items, stallName, subtotal, serviceFee, total, updateQuantity, removeItem } =
    useCart();
  const [itemToRemove, setItemToRemove] = useState<CartItem | null>(null);

  return (
    <AppShell>
      <div className="animate-fade-up space-y-5">
        <header>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Your cart
          </h1>
          {stallName && (
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Store className="h-3.5 w-3.5" />
              Pickup at stall · {stallName}
            </p>
          )}
        </header>

        {items.length === 0 ? (
          <div className="rounded-3xl border border-stone-200 bg-white px-6 py-14 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E4ECE9] text-slate-700 dark:bg-slate-800 dark:text-amber-400">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-extrabold text-slate-900 dark:text-white">
              Your cart is empty
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Ready for a fresh start
            </p>
            <Link
              href="/home"
              className="mt-6 inline-flex items-center justify-center rounded-2xl bg-[#111827] px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800 dark:bg-[#F5B82E] dark:text-slate-950"
            >
              Explore food
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E4ECE9] text-2xl dark:bg-slate-800">
                      {item.emoji}
                    </div>
                    <div>
                      <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {item.name}
                      </h2>
                      <p className="text-xs font-bold text-amber-600 dark:text-amber-400">
                        {formatRupiah(item.price)}
                      </p>
                      {item.notes && (
                        <p className="mt-1 text-xs italic text-slate-500 dark:text-slate-400">
                          &ldquo;{item.notes}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <button
                      type="button"
                      onClick={() => setItemToRemove(item)}
                      aria-label={`Remove ${item.name}`}
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (item.quantity <= 1) {
                            setItemToRemove(item);
                          } else {
                            updateQuantity(item.id, item.quantity - 1);
                          }
                        }}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 bg-stone-50 text-slate-700 hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[20px] text-center text-xs font-bold text-slate-900 dark:text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 bg-stone-50 text-slate-700 hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Order summary
              </h2>
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formatRupiah(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Service Fee</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {formatRupiah(serviceFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-stone-100 pt-2.5 text-sm font-extrabold text-slate-900 dark:border-slate-800 dark:text-white">
                  <span>Total</span>
                  <span>{formatRupiah(total)}</span>
                </div>
              </div>
            </div>

            <Link
              href="/checkout"
              className="flex w-full items-center justify-center rounded-2xl bg-[#111827] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-slate-800 dark:bg-[#F5B82E] dark:text-slate-950 dark:hover:bg-amber-400"
            >
              Proceed to checkout
            </Link>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(itemToRemove)}
        title="Remove this item?"
        description={
          itemToRemove
            ? `Remove ${itemToRemove.name} from your cart? You can always add it again from the menu.`
            : ''
        }
        confirmLabel="Remove item"
        cancelLabel="Keep item"
        destructive
        onConfirm={() => {
          if (itemToRemove) {
            removeItem(itemToRemove.id);
          }
          setItemToRemove(null);
        }}
        onCancel={() => setItemToRemove(null)}
      />
    </AppShell>
  );
}
