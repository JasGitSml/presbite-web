'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, ChevronRight, Clock, ReceiptText, Store } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useOrders } from '@/context/OrdersContext';
import { formatRelativeTime, formatRupiah } from '@/lib/format';

export default function OrdersPage() {
  const { ongoingOrders, pastOrders, isLoading } = useOrders();
  const [tab, setTab] = useState<'Ongoing' | 'Past orders'>('Ongoing');

  const displayed = tab === 'Ongoing' ? ongoingOrders : pastOrders;

  return (
    <AppShell>
      <div className="animate-fade-up space-y-6">
        <header>
          <h1 className="type-heading text-[#111827] dark:text-[#FAF8F5]">
            My orders
          </h1>
          <p className="type-caption mt-1 text-slate-500 dark:text-slate-400">
            Track live campus pickups and revisit past meals.
          </p>
        </header>

        {/* Tabs */}
        <div className="grid grid-cols-2 rounded-2xl border border-stone-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
          {(['Ongoing', 'Past orders'] as const).map((t) => {
            const active = tab === t;
            const count = t === 'Ongoing' ? ongoingOrders.length : pastOrders.length;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`type-label flex min-h-[44px] items-center justify-center gap-2 rounded-xl transition duration-200 ${
                  active
                    ? 'bg-[#111827] text-[#FAF8F5] dark:bg-[#F5B82E] dark:text-[#111827]'
                    : 'text-slate-600 hover:text-[#111827] dark:text-slate-400 dark:hover:text-[#FAF8F5]'
                }`}
              >
                <span>{t}</span>
                {count > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      active
                        ? 'bg-white/20 text-white dark:bg-[#111827]/15 dark:text-[#111827]'
                        : 'bg-stone-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* List */}
        {isLoading ? (
          <div className="space-y-4">
            <div className="h-24 animate-pulse rounded-2xl bg-stone-200 dark:bg-slate-800" />
            <div className="h-24 animate-pulse rounded-2xl bg-stone-200 dark:bg-slate-800" />
          </div>
        ) : displayed.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E4ECE9] text-[#111827] dark:bg-slate-800 dark:text-[#F5B82E]">
              <ReceiptText className="h-6 w-6" />
            </div>
            <h2 className="type-section mt-4 text-[#111827] dark:text-[#FAF8F5]">
              {tab === 'Ongoing' ? 'No ongoing orders' : 'No past orders yet'}
            </h2>
            <p className="type-caption mt-1 text-slate-500 dark:text-slate-400">
              {tab === 'Ongoing'
                ? 'Start an order between classes to track pickup live.'
                : 'Completed campus pickup orders will appear here.'}
            </p>
            <Link href="/home" className="pb-btn-primary mt-6">
              Explore food
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {displayed.map((order) => (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="pb-card block border border-stone-200/80 bg-white p-4 hover:border-[#F5B82E] dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E4ECE9] text-[#111827] dark:bg-slate-800 dark:text-[#F5B82E]">
                      <Store className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="type-label font-semibold text-[#111827] dark:text-[#FAF8F5]">
                        {order.stallName}
                      </p>
                      <p className="type-caption text-slate-500 dark:text-slate-400">
                        {order.id} · {formatRelativeTime(order.createdAt)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`type-caption inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium ${
                      order.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : order.status === 'Ready'
                        ? 'bg-[#FBF0D9] text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                        : 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
                    }`}
                  >
                    {order.status === 'Completed' ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" />
                    )}
                    {order.status === 'Ready' ? 'Ready to pick up' : order.status}
                  </span>
                </div>

                <div className="type-caption mt-3 flex items-center justify-between border-t border-stone-100 pt-3 dark:border-slate-800">
                  <span className="truncate text-slate-600 dark:text-slate-300">
                    {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                  </span>
                  <span className="type-label inline-flex shrink-0 items-center gap-1 font-semibold text-[#111827] dark:text-[#FAF8F5]">
                    {formatRupiah(order.total)}
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
