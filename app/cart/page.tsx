'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Minus, Plus, ShoppingBag, Store, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { MenuItemPhoto } from '@/components/MenuItemPhoto';
import { useCart } from '@/context/CartContext';
import { formatRupiah } from '@/lib/format';
import { CartItem } from '@/types';

export default function CartPage() {
  const { items, stallName, subtotal, serviceFee, total, updateQuantity, removeItem } =
    useCart();
  const [itemToRemove, setItemToRemove] = useState<CartItem | null>(null);

  return (
    <AppShell>
      <div className="animate-fade-up space-y-6">
        <header>
          <h1 className="type-heading text-[#111827] dark:text-[#FAF8F5]">
            Your cart
          </h1>
          {stallName && (
            <p className="type-caption mt-1 inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400">
              <Store className="h-4 w-4" />
              Pickup at stall · {stallName}
            </p>
          )}
        </header>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E4ECE9] text-[#111827] dark:bg-slate-800 dark:text-[#F5B82E]">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h2 className="type-section mt-4 text-[#111827] dark:text-[#FAF8F5]">
              Your cart is empty
            </h2>
            <p className="type-caption mt-1 text-slate-500 dark:text-slate-400">
              Ready for a fresh start
            </p>
            <Link href="/home" className="pb-btn-primary mt-6">
              Explore food
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="pb-card flex items-start justify-between gap-3 border border-stone-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-start gap-3">
                    <MenuItemPhoto
                      name={item.name}
                      imageUrl={item.imageUrl}
                      className="h-12 w-12"
                      sizes="48px"
                    />
                    <div>
                      <h2 className="type-label font-semibold text-[#111827] dark:text-[#FAF8F5]">
                        {item.name}
                      </h2>
                      <p className="type-caption font-medium text-amber-600 dark:text-[#F5B82E]">
                        {formatRupiah(item.price)}
                      </p>
                      {item.notes && (
                        <p className="type-caption mt-1 italic text-slate-500 dark:text-slate-400">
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
                      className="pb-icon-btn -mt-2 -mr-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>

                    <div className="flex items-center gap-1.5">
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
                        className="pb-icon-btn border border-stone-200 bg-stone-50 text-[#111827] hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-[#FAF8F5]"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="type-label min-w-[24px] text-center text-[#111827] dark:text-[#FAF8F5]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="pb-icon-btn border border-stone-200 bg-stone-50 text-[#111827] hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-[#FAF8F5]"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="type-section text-[#111827] dark:text-[#FAF8F5]">
                Order summary
              </h2>
              <div className="type-caption mt-4 space-y-2">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#111827] dark:text-[#FAF8F5]">
                    {formatRupiah(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Service Fee</span>
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">
                    {formatRupiah(serviceFee)}
                  </span>
                </div>
                <div className="type-label flex justify-between border-t border-stone-100 pt-3 font-semibold text-[#111827] dark:border-slate-800 dark:text-[#FAF8F5]">
                  <span>Total</span>
                  <span>{formatRupiah(total)}</span>
                </div>
              </div>
            </div>

            <Link href="/checkout" className="pb-btn-primary w-full">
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
