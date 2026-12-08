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
      <div className="animate-fade-up space-y-5">
        <header>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            My orders
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Track live campus pickups and revisit past meals.
          </p>
        </header>

        {/* Tabs */}
        <div className="grid grid-cols-2 rounded-2xl border border-stone-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          {(['Ongoing', 'Past orders'] as const).map((t) => {
            const active = tab === t;
            const count = t === 'Ongoing' ? ongoingOrders.length : pastOrders.length;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
                  active
                    ? 'bg-[#111827] text-white dark:bg-[#F5B82E] dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <span>{t}</span>
                {count > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                      active
                        ? 'bg-white/20 text-white dark:bg-slate-950/15 dark:text-slate-950'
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
          <div className="space-y-3">
            <div className="h-24 animate-pulse rounded-2xl bg-stone-200 dark:bg-slate-800" />
            <div className="h-24 animate-pulse rounded-2xl bg-stone-200 dark:bg-slate-800" />
          </div>
        ) : displayed.length === 0 ? (
          <div className="rounded-3xl border border-stone-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E4ECE9] text-slate-700 dark:bg-slate-800 dark:text-amber-400">
              <ReceiptText className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-extrabold text-slate-900 dark:text-white">
              {tab === 'Ongoing' ? 'No ongoing orders' : 'No past orders yet'}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {tab === 'Ongoing'
                ? 'Start an order between classes to track pickup live.'
                : 'Completed campus pickup orders will appear here.'}
            </p>
            <Link
              href="/home"
              className="mt-5 inline-flex rounded-2xl bg-[#111827] px-5 py-2.5 text-xs font-bold text-white dark:bg-[#F5B82E] dark:text-slate-950"
            >
              Explore food
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {displayed.map((order) => (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="block rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs transition hover:border-amber-300 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E4ECE9] text-slate-800 dark:bg-slate-800 dark:text-amber-400">
                      <Store className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {order.stallName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {order.id} · {formatRelativeTime(order.createdAt)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      order.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : order.status === 'Ready'
                        ? 'bg-[#FBF0D9] text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                        : 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
                    }`}
                  >
                    {order.status === 'Completed' ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Clock className="h-3 w-3" />
                    )}
                    {order.status === 'Ready' ? 'Ready to pick up' : order.status}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3 text-xs dark:border-slate-800">
                  <span className="truncate text-slate-600 dark:text-slate-300">
                    {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-extrabold text-slate-900 dark:text-white">
                    {formatRupiah(order.total)}
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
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
