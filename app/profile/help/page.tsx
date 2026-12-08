'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Flame, HelpCircle, Store } from 'lucide-react';
import { AppShell } from '@/components/AppShell';

const FAQS = [
  {
    q: 'How does campus pickup work?',
    a: 'Place your order before or between classes, then head to the participating stall counter once your status switches to Ready to pick up. Show your Order ID at the stall.',
  },
  {
    q: 'How do Bite Streak rewards work?',
    a: 'Every completed pickup order counts +1 toward your lifetime Bite Streak. Every 10 completed orders (10, 20, 30...) unlocks a Free Iced Tea voucher you can redeem at Kantin Star or Dapur Kita.',
  },
  {
    q: 'When is my voucher consumed?',
    a: 'Your Free Iced Tea voucher stays available while you choose a stall and generate a one-time code. It is only consumed after stall staff verify your code.',
  },
];

export default function HelpSupportPage() {
  return (
    <AppShell>
      <div className="animate-fade-up space-y-5">
        <header className="flex items-center gap-3">
          <Link
            href="/profile"
            aria-label="Back to profile"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-slate-700 hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Help &amp; Support
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Need help with your order?
            </p>
          </div>
        </header>

        <div className="rounded-3xl bg-[#FBF0D9] p-5 dark:border dark:border-amber-500/30 dark:bg-amber-500/15">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-amber-700 dark:text-amber-300" />
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Check your order status or contact the stall directly
            </h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            For urgent order changes between classes, visit the stall pickup counter with your
            PRESBITE Order ID.
          </p>
          <div className="mt-4 flex gap-2.5">
            <Link
              href="/orders"
              className="rounded-xl bg-[#111827] px-4 py-2 text-xs font-bold text-white dark:bg-[#F5B82E] dark:text-slate-950"
            >
              View my orders
            </Link>
            <Link
              href="/streak"
              className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-white px-4 py-2 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              Bite Streak
            </Link>
          </div>
        </div>

        <section className="space-y-3">
          {FAQS.map((faq) => (
            <div
              key={faq.q}
              className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {faq.q}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {faq.a}
              </p>
            </div>
          ))}
        </section>

        <div className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 text-xs dark:border-slate-800 dark:bg-slate-900">
          <Store className="h-5 w-5 shrink-0 text-amber-500" />
          <p className="text-slate-600 dark:text-slate-300">
            Campus Support Desk: <strong>support@presbite.campus.edu</strong> · Mon–Sat 08:00–17:00
            WIB
          </p>
        </div>
      </div>
    </AppShell>
  );
}
