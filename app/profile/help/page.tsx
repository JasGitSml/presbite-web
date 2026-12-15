'use client';

import React from 'react';
import Link from 'next/link';
import { Flame, HelpCircle, Store } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';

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
      <div className="animate-fade-up space-y-6">
        <PageHeader
          title="Help & Support"
          subtitle="Need help with your order?"
          backHref="/profile"
          backLabel="Back to profile"
        />

        <div className="rounded-2xl bg-[#FBF0D9] p-6 dark:border dark:border-amber-500/30 dark:bg-amber-500/15">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-amber-700 dark:text-[#F5B82E]" />
            <h2 className="type-label font-semibold text-[#111827] dark:text-[#FAF8F5]">
              Check your order status or contact the stall directly
            </h2>
          </div>
          <p className="type-caption mt-2 text-slate-700 dark:text-slate-300">
            For urgent order changes between classes, visit the stall pickup counter with your
            PRESBITE Order ID.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/orders" className="pb-btn-primary">
              View my orders
            </Link>
            <Link href="/streak" className="pb-btn-outline">
              <Flame className="h-5 w-5 text-[#F5B82E]" />
              Bite Streak
            </Link>
          </div>
        </div>

        <section className="space-y-4">
          {FAQS.map((faq) => (
            <div
              key={faq.q}
              className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <h3 className="type-label font-semibold text-[#111827] dark:text-[#FAF8F5]">
                {faq.q}
              </h3>
              <p className="type-caption mt-1.5 text-slate-600 dark:text-slate-300">
                {faq.a}
              </p>
            </div>
          ))}
        </section>

        <div className="type-caption flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <Store className="h-5 w-5 shrink-0 text-[#F5B82E]" />
          <p className="text-slate-600 dark:text-slate-300">
            Campus Support Desk: <strong className="font-medium">support@presbite.campus.edu</strong> · Mon–Sat 08:00–17:00
            WIB
          </p>
        </div>
      </div>
    </AppShell>
  );
}
